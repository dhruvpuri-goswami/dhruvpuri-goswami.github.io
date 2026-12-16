/* DDL Translator: Hive or SQL Server CREATE TABLE statements, rewritten for Snowflake, with a note for every change.
   Everything runs in this page. Nothing is uploaded. */
const $ = s => document.querySelector(s);

/* Split on commas that are not inside brackets or quotes */
const split = s => { const out = []; let d = 0, q = null, cur = ''; for (const ch of s) { if (q) { cur += ch; if (ch === q) q = null; continue; } if (ch === "'" || ch === '"' || ch === '`') { q = ch === '`' ? '`' : ch; cur += ch; continue; } if ('(<['.includes(ch)) d++; if (')>]'.includes(ch)) d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
/* The text inside the brackets that open at position i */
const inside = (s, i) => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; if (s[j] === ')' && !--d) return [s.slice(i + 1, j), j]; } return [s.slice(i + 1), s.length]; };
const bare = n => n.replace(/^[`"[]|[`"\]]$/g, '');
const ident = n => { const b = bare(n); return /^[A-Za-z_][A-Za-z0-9_$]*$/.test(b) ? b.toUpperCase() : `"${b}"`; };

export function detect(sql) { return /\[|\bIDENTITY\b|\bNVARCHAR\b|\bDATETIME2?\b|\bUNIQUEIDENTIFIER\b|\bGO\b|\bdbo\./i.test(sql) ? 'sqlserver' : 'hive'; }

/* Type mapping, with the reason when a type changes in a way worth knowing */
export function mapType(t, dialect) {
  const T = t.trim().replace(/\s+/g, ' '), U = T.toUpperCase(), base = U.replace(/\(.*$/, '').replace(/<.*$/, '').trim(), args = (T.match(/\(([^)]*)\)/) || [])[1];
  const hive = { STRING: ['VARCHAR', 'STRING becomes VARCHAR (no length needed in Snowflake)'], TINYINT: ['NUMBER(3,0)'], SMALLINT: ['NUMBER(5,0)'], INT: ['NUMBER(10,0)'], INTEGER: ['NUMBER(10,0)'], BIGINT: ['NUMBER(19,0)'], FLOAT: ['FLOAT'], DOUBLE: ['FLOAT', 'DOUBLE becomes FLOAT (both are 64-bit)'], BOOLEAN: ['BOOLEAN'], BINARY: ['BINARY'], DATE: ['DATE'], TIMESTAMP: ['TIMESTAMP_NTZ', 'Hive TIMESTAMP has no time zone: TIMESTAMP_NTZ'], ARRAY: ['ARRAY', 'element type is not enforced in Snowflake ARRAY'], MAP: ['OBJECT', 'MAP becomes OBJECT (keys are strings)'], STRUCT: ['OBJECT', 'STRUCT becomes OBJECT; fields are not enforced'], UNIONTYPE: ['VARIANT', 'UNIONTYPE has no equivalent: VARIANT'] };
  const mssql = { NVARCHAR: ['VARCHAR'], VARCHAR: ['VARCHAR'], NCHAR: ['CHAR'], CHAR: ['CHAR'], TEXT: ['VARCHAR', 'TEXT is deprecated: VARCHAR'], NTEXT: ['VARCHAR', 'NTEXT is deprecated: VARCHAR'], BIT: ['BOOLEAN', 'BIT becomes BOOLEAN'], TINYINT: ['NUMBER(3,0)'], SMALLINT: ['NUMBER(5,0)'], INT: ['NUMBER(10,0)'], BIGINT: ['NUMBER(19,0)'], MONEY: ['NUMBER(19,4)', 'MONEY becomes NUMBER(19,4)'], SMALLMONEY: ['NUMBER(10,4)'], REAL: ['FLOAT'], FLOAT: ['FLOAT'], DATETIME: ['TIMESTAMP_NTZ(3)', 'DATETIME keeps millisecond precision: TIMESTAMP_NTZ(3)'], DATETIME2: ['TIMESTAMP_NTZ'], SMALLDATETIME: ['TIMESTAMP_NTZ(0)'], DATETIMEOFFSET: ['TIMESTAMP_TZ', 'offset kept: TIMESTAMP_TZ'], DATE: ['DATE'], TIME: ['TIME'], UNIQUEIDENTIFIER: ['VARCHAR(36)', 'GUIDs are stored as VARCHAR(36)'], VARBINARY: ['BINARY'], BINARY: ['BINARY'], IMAGE: ['BINARY', 'IMAGE is deprecated: BINARY'], XML: ['VARIANT', 'XML becomes VARIANT; parse with PARSE_XML'], SQL_VARIANT: ['VARIANT'], ROWVERSION: ['BINARY(8)', 'ROWVERSION is not generated in Snowflake'], TIMESTAMP: ['BINARY(8)', 'SQL Server TIMESTAMP is a row version, not a date'] };
  if (base === 'DECIMAL' || base === 'NUMERIC') return [args ? `NUMBER(${args.replace(/\s/g, '')})` : 'NUMBER(38,0)', args ? null : 'no precision given: NUMBER(38,0)'];
  const m = (dialect === 'hive' ? hive : mssql)[base];
  if (!m) return ['VARIANT', `unknown type ${T}: VARIANT, check by hand`];
  let [out, note] = m;
  if ((base.includes('CHAR')) && args) { if (/max/i.test(args)) { out = 'VARCHAR'; note = `${base}(MAX) becomes VARCHAR (up to 16 MB)`; } else out = `${out}(${args.trim()})`; }
  if (base === 'VARCHAR' && dialect === 'hive' && args) out = `VARCHAR(${args.trim()})`;
  if (base === 'DATETIME2' && args) out = `TIMESTAMP_NTZ(${args.trim()})`;
  return [out, note || null];
}

export function translate(sql, dialectIn = 'auto') {
  const dialect = dialectIn === 'auto' ? detect(sql) : dialectIn, notes = [], out = [];
  const clean = sql.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*GO\s*$/gim, ';');
  const stmts = clean.split(/;\s*(?=CREATE|$)/i).map(s => s.trim()).filter(s => /^CREATE\s+(EXTERNAL\s+)?TABLE\s/i.test(s));
  for (const x of clean.match(/CREATE\s+(UNIQUE\s+)?(CLUSTERED\s+|NONCLUSTERED\s+)?INDEX\s+[^\s(]+/gi) || []) notes.push(`${x.split(/\s+/).pop()}: CREATE INDEX skipped. Snowflake has no indexes; use clustering keys or search optimisation if queries need it.`);
  if (!stmts.length) return { dialect, ddl: '', notes: ['No CREATE TABLE statement found.'] };
  for (const s of stmts) {
    const head = s.match(/^CREATE\s+(EXTERNAL\s+)?TABLE\s+(IF\s+NOT\s+EXISTS\s+)?([^\s(]+)/i); if (!head) continue;
    const name = head[3].split('.').map(ident).join('.'), open = s.indexOf('(', head[0].length), [body, end] = inside(s, open), tail = s.slice(end + 1), t = [];
    if (head[1]) notes.push(`${name}: EXTERNAL dropped. For files in cloud storage, create a stage and an external table instead.`);
    const cols = [], keys = [];
    for (const part of split(body)) {
      if (/^(CONSTRAINT\s+\S+\s+)?PRIMARY\s+KEY/i.test(part)) { const k = part.match(/\(([^)]*)\)/); if (k) keys.push(...k[1].split(',').map(x => ident(x.replace(/\s+(ASC|DESC)$/i, '').trim()))); notes.push(`${name}: primary key kept, but Snowflake does not enforce it. Check for duplicates in the load.`); continue; }
      if (/^(CONSTRAINT|INDEX|UNIQUE|FOREIGN|KEY|CHECK)\b/i.test(part)) { notes.push(`${name}: dropped "${part.slice(0, 48)}${part.length > 48 ? '…' : ''}" (Snowflake has no indexes; other constraints are not enforced).`); continue; }
      const m = part.match(/^([`"[]?[^\s`"\]]+[`"\]]?)\s+(.+?)$/s); if (!m) continue;
      let rest = m[2], typ = rest.match(/^(\w+\s*(<[^]*?>(?=\s|$)|\([^)]*\))?)/)[0]; rest = rest.slice(typ.length);
      const [st, note] = mapType(typ, dialect), cn = ident(m[1]); if (note) notes.push(`${cn}: ${note}.`);
      let extra = '';
      const id = rest.match(/IDENTITY\s*(\(\s*(\d+)\s*,\s*(\d+)\s*\))?/i); if (id) { extra += ` AUTOINCREMENT${id[1] ? ` START ${id[2]} INCREMENT ${id[3]}` : ''}`; notes.push(`${cn}: IDENTITY becomes AUTOINCREMENT. Values may not be gap-free.`); }
      if (/\bNOT\s+NULL\b/i.test(rest)) extra += ' NOT NULL';
      const df = rest.match(/DEFAULT\s+(\(*[^,]+?\)*)(\s+(NOT\s+)?NULL|\s*$)/i); if (df) { let v = df[1].replace(/^\((.*)\)$/, '$1').replace(/^\((.*)\)$/, '$1'); v = v.replace(/GETDATE\(\)|SYSDATETIME\(\)|CURRENT_TIMESTAMP/i, 'CURRENT_TIMESTAMP()').replace(/NEWID\(\)/i, 'UUID_STRING()'); if (st === 'BOOLEAN' && /^[01]$/.test(v.trim())) v = v.trim() === '1' ? 'TRUE' : 'FALSE'; extra = ` DEFAULT ${v}` + extra; }
      if (/\bPRIMARY\s+KEY\b/i.test(rest)) keys.push(cn);
      const cm = rest.match(/COMMENT\s+'([^']*)'/i); if (cm) extra += ` COMMENT '${cm[1]}'`;
      cols.push(`  ${cn} ${st}${extra}`);
    }
    if (keys.length) cols.push(`  PRIMARY KEY (${[...new Set(keys)].join(', ')})`);
    const part = tail.match(/PARTITIONED\s+BY\s*\(([^)]*)\)/i);
    if (part) { const pc = split(part[1]).map(p => { const [n, ...ty] = p.split(/\s+/); const [st] = mapType(ty.join(' ') || 'STRING', 'hive'); return [ident(n), st]; }); pc.forEach(([n, st]) => cols.push(`  ${n} ${st}`)); t.push(`CLUSTER BY (${pc.map(p => p[0]).join(', ')})`); notes.push(`${name}: partition columns ${pc.map(p => p[0]).join(', ')} become normal columns. Snowflake partitions by itself; CLUSTER BY is only worth it on large tables.`); }
    for (const [re, what] of [[/STORED\s+AS\s+\w+/i, 'STORED AS'], [/ROW\s+FORMAT[\s\S]*?(?=STORED|LOCATION|TBLPROPERTIES|$)/i, 'ROW FORMAT'], [/LOCATION\s+'[^']*'/i, 'LOCATION'], [/TBLPROPERTIES\s*\([^)]*\)/i, 'TBLPROPERTIES'], [/CLUSTERED\s+BY[\s\S]*?BUCKETS/i, 'CLUSTERED BY … BUCKETS'], [/\bON\s+\[?PRIMARY\]?/i, 'ON [PRIMARY]'], [/WITH\s*\(\s*DATA_COMPRESSION[^)]*\)/i, 'DATA_COMPRESSION']]) if (re.test(tail)) notes.push(`${name}: ${what} dropped (storage is managed by Snowflake).`);
    const cmt = tail.match(/COMMENT\s+'([^']*)'/i); if (cmt) t.push(`COMMENT = '${cmt[1]}'`);
    out.push(`CREATE OR REPLACE TABLE ${name} (\n${cols.join(',\n')}\n)${t.length ? '\n' + t.join('\n') : ''};`);
  }
  return { dialect, ddl: out.join('\n\n'), notes };
}

const SAMPLES = {
  hive: `-- Hive: reviews, partitioned by day
CREATE EXTERNAL TABLE IF NOT EXISTS reviews.employer_reviews (
  review_id BIGINT COMMENT 'unique review',
  employer_id INT,
  rating DECIMAL(3,1),
  title STRING,
  pros STRING,
  cons STRING,
  is_current_employee BOOLEAN,
  tags ARRAY<STRING>,
  ratings MAP<STRING, DOUBLE>,
  created_at TIMESTAMP
)
PARTITIONED BY (review_date STRING)
STORED AS ORC
LOCATION 's3://bucket/reviews/employer_reviews'
TBLPROPERTIES ('orc.compress'='SNAPPY');`,
  sqlserver: `-- SQL Server: orders
CREATE TABLE [dbo].[Orders] (
  [OrderID] INT IDENTITY(1,1) NOT NULL,
  [CustomerGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
  [OrderDate] DATETIME NOT NULL DEFAULT (GETDATE()),
  [ShippedAt] DATETIME2(3) NULL,
  [Total] MONEY NOT NULL,
  [Notes] NVARCHAR(MAX) NULL,
  [IsPaid] BIT NOT NULL DEFAULT ((0)),
  CONSTRAINT [PK_Orders] PRIMARY KEY CLUSTERED ([OrderID] ASC)
) ON [PRIMARY];
GO
CREATE INDEX IX_Orders_Date ON dbo.Orders (OrderDate);`
};
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function run() {
  const r = translate($('#in').value, $('#dialect').value);
  $('#out').textContent = r.ddl || '-- nothing to translate';
  $('#found').textContent = `Read as ${r.dialect === 'hive' ? 'Hive' : 'SQL Server'}. ${r.notes.length} ${r.notes.length === 1 ? 'note' : 'notes'}.`;
  $('#notes').innerHTML = r.notes.map(n => `<li>${esc(n)}</li>`).join('');
}
if ($('#in')) {
  $('#in').value = SAMPLES.hive;
  document.querySelectorAll('[data-sample]').forEach(b => b.addEventListener('click', () => { $('#in').value = SAMPLES[b.dataset.sample]; $('#dialect').value = 'auto'; run(); }));
  $('#form').addEventListener('submit', e => { e.preventDefault(); run(); });
  $('#copy').addEventListener('click', async () => { await navigator.clipboard.writeText($('#out').textContent); $('#copy').textContent = 'Copied'; setTimeout(() => $('#copy').textContent = 'Copy Snowflake DDL', 1500); });
  run();
}
