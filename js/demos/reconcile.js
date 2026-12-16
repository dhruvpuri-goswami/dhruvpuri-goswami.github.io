/* Data Reconciler: compare a source and a target extract the way a migration is signed off.
   Schema, row counts, keys on one side only, and changed values, then a compact JSON summary for Airflow or Slack.
   Everything runs in this page. Nothing is uploaded. */
const $ = s => document.querySelector(s);

/* RFC 4180 CSV: quotes, doubled quotes, commas and line breaks inside quotes */
export function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(c => c !== '')) rows.push(row); row = []; } else cell += ch;
  }
  row.push(cell); if (row.some(c => c !== '')) rows.push(row);
  if (!rows.length) return { cols: [], rows: [] };
  const cols = rows[0].map(c => c.trim());
  return { cols, rows: rows.slice(1).map(r => Object.fromEntries(cols.map((c, i) => [c, (r[i] ?? '').trim()]))) };
}

/* A column's type, judged from its values: the narrowest type every non-empty value fits */
export function kind(values) {
  const v = values.filter(x => x !== ''); if (!v.length) return 'empty';
  if (v.every(x => /^-?\d+$/.test(x))) return 'integer';
  if (v.every(x => /^-?\d*\.?\d+(e-?\d+)?$/i.test(x))) return 'decimal';
  if (v.every(x => /^(true|false)$/i.test(x))) return 'boolean';
  if (v.every(x => /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?)?$/.test(x))) return v.some(x => x.length > 10) ? 'timestamp' : 'date';
  return 'text';
}
const same = (a, b, tol) => { if (a === b) return true; const x = Number(a), y = Number(b); return a !== '' && b !== '' && !isNaN(x) && !isNaN(y) && Math.abs(x - y) <= tol; };

export function reconcile(src, tgt, key, tol = 0) {
  const sc = new Set(src.cols), tc = new Set(tgt.cols), shared = src.cols.filter(c => tc.has(c) && c !== key);
  const types = shared.map(c => [c, kind(src.rows.map(r => r[c])), kind(tgt.rows.map(r => r[c]))]).filter(([, a, b]) => a !== b && a !== 'empty' && b !== 'empty');
  const index = (t, side) => { const m = new Map(), dup = []; t.rows.forEach(r => { const k = r[key]; if (m.has(k)) dup.push(k); else m.set(k, r); }); return { m, dup: [...new Set(dup)], side }; };
  const S = index(src), T = index(tgt), missing = [...S.m.keys()].filter(k => !T.m.has(k)), extra = [...T.m.keys()].filter(k => !S.m.has(k));
  const changed = [], byCol = Object.fromEntries(shared.map(c => [c, 0]));
  for (const [k, a] of S.m) { const b = T.m.get(k); if (!b) continue; const d = shared.filter(c => !same(a[c], b[c], tol)); if (d.length) { changed.push({ key: k, cols: d.map(c => ({ col: c, source: a[c], target: b[c] })) }); d.forEach(c => byCol[c]++); } }
  const matched = S.m.size - missing.length, ok = !missing.length && !extra.length && !changed.length && !types.length && src.cols.length === tgt.cols.length && !S.dup.length && !T.dup.length;
  return {
    status: ok ? 'match' : 'mismatch', key,
    rows: { source: src.rows.length, target: tgt.rows.length, matched_keys: matched, identical: matched - changed.length },
    schema: { only_in_source: src.cols.filter(c => !tc.has(c)), only_in_target: tgt.cols.filter(c => !sc.has(c)), type_changes: types.map(([column, source, target]) => ({ column, source, target })) },
    keys: { missing_in_target: missing, extra_in_target: extra, duplicate_in_source: S.dup, duplicate_in_target: T.dup },
    changed_rows: changed.length, changed_by_column: Object.fromEntries(Object.entries(byCol).filter(([, n]) => n)), sample: changed.slice(0, 20)
  };
}

const SRC = `customer_id,name,city,signup_date,lifetime_value,active
1001,Asha Patel,Ahmedabad,2023-01-14,18250.50,true
1002,Ravi Mehta,Surat,2023-02-03,9400.00,true
1003,"Shah, Nirav",Vadodara,2023-02-19,22100.75,false
1004,Meera Iyer,Pune,2023-03-08,5120.00,true
1005,Kabir Singh,Jaipur,2023-03-30,13990.20,true
1006,Ananya Rao,Bengaluru,2023-04-11,7600.00,true
1007,Dev Joshi,Rajkot,2023-05-02,31050.00,false`;
const TGT = `customer_id,name,city,signup_date,lifetime_value,active,loaded_at
1001,Asha Patel,Ahmedabad,2023-01-14,18250.5,true,2026-12-16 09:30:00
1002,Ravi Mehta,Surat,2023-02-03,9400.00,true,2026-12-16 09:30:00
1003,"Shah, Nirav",Vadodara,2023-02-19,22100.75,true,2026-12-16 09:30:00
1004,Meera Iyer,Mumbai,2023-03-08,5120.00,true,2026-12-16 09:30:00
1005,Kabir Singh,Jaipur,2023-03-30,13990.20,true,2026-12-16 09:30:00
1006,Ananya Rao,Bengaluru,2023-04-11,7600.00,true,2026-12-16 09:30:00
1008,Isha Kapoor,Delhi,2023-05-21,4300.00,true,2026-12-16 09:30:00`;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const list = a => a.length ? a.map(x => `<code>${esc(x)}</code>`).join(' ') : '<span class="none">none</span>';

function render(r) {
  const out = $('#result'), bad = r.status !== 'match';
  out.innerHTML = `<p class="verdict ${bad ? 'bad' : 'ok'}">${bad ? 'Not a match' : 'Match'}<span>${r.rows.identical} of ${r.rows.source} source rows are identical in the target</span></p>
  <div class="checks">
    <div><h2>Row counts</h2><p>${r.rows.source} source, ${r.rows.target} target</p></div>
    <div><h2>Missing in target</h2><p>${list(r.keys.missing_in_target)}</p></div>
    <div><h2>Extra in target</h2><p>${list(r.keys.extra_in_target)}</p></div>
    <div><h2>Columns only in target</h2><p>${list(r.schema.only_in_target)}</p></div>
    <div><h2>Columns only in source</h2><p>${list(r.schema.only_in_source)}</p></div>
    <div><h2>Type changes</h2><p>${r.schema.type_changes.length ? r.schema.type_changes.map(t => `<code>${esc(t.column)}</code> ${t.source} → ${t.target}`).join(', ') : '<span class="none">none</span>'}</p></div>
    ${r.keys.duplicate_in_source.length || r.keys.duplicate_in_target.length ? `<div><h2>Duplicate keys</h2><p>${list([...r.keys.duplicate_in_source, ...r.keys.duplicate_in_target])}</p></div>` : ''}
  </div>
  ${r.sample.length ? `<h2 class="sub">Changed values</h2><div class="scroll" tabindex="0" role="region" aria-label="Changed values"><table><thead><tr><th scope="col">${esc(r.key)}</th><th scope="col">Column</th><th scope="col">Source</th><th scope="col">Target</th></tr></thead><tbody>${r.sample.flatMap(s => s.cols.map((c, i) => `<tr><td>${i ? '' : esc(s.key)}</td><td><code>${esc(c.col)}</code></td><td>${esc(c.source)}</td><td>${esc(c.target)}</td></tr>`)).join('')}</tbody></table></div>` : ''}
  <h2 class="sub">Run summary (JSON)</h2><pre class="json" tabindex="0" aria-label="JSON run summary">${esc(JSON.stringify({ ...r, sample: r.sample.slice(0, 3) }, null, 2))}</pre>
  <div class="row"><button class="btn btn-line" type="button" id="copy">Copy JSON</button><button class="btn btn-line" type="button" id="save">Download JSON</button></div>`;
  $('#copy').onclick = async () => { await navigator.clipboard.writeText(JSON.stringify(r, null, 2)); $('#copy').textContent = 'Copied'; };
  $('#save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' })); a.download = 'reconciliation.json'; a.click(); URL.revokeObjectURL(a.href); };
}

function keys() {
  const s = parseCSV($('#src').value).cols, t = new Set(parseCSV($('#tgt').value).cols), both = s.filter(c => t.has(c)), sel = $('#key'), was = sel.value;
  sel.innerHTML = both.map(c => `<option>${esc(c)}</option>`).join(''); if (both.includes(was)) sel.value = was;
}
function run() {
  const src = parseCSV($('#src').value), tgt = parseCSV($('#tgt').value), key = $('#key').value;
  if (!key) { $('#result').innerHTML = '<p class="verdict bad">The two tables share no column to use as a key.</p>'; return; }
  render(reconcile(src, tgt, key, Number($('#tol').value) || 0));
}
const load = (input, area) => input.addEventListener('change', async () => { const f = input.files[0]; if (f) { area.value = await f.text(); keys(); } });

if ($('#src')) {
  $('#src').value = SRC; $('#tgt').value = TGT; keys();
  ['#src', '#tgt'].forEach(s => $(s).addEventListener('input', keys)); load($('#src-file'), $('#src')); load($('#tgt-file'), $('#tgt'));
  $('#form').addEventListener('submit', e => { e.preventDefault(); run(); }); $('#reset').addEventListener('click', () => { $('#src').value = SRC; $('#tgt').value = TGT; keys(); run(); });
  run();
}
