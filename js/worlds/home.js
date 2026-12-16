/* The home journey: the path data takes through my work, from source systems to the person who decides. */
import { architecture, ui } from '../arch.js';
const dash = (g, w, h) => { ui.frame(g, w, h, 'Weekly business review', 'refreshed 4 min ago', '#2f8f5b'); ui.kpis(g, 28, 104, w - 56, [['₹4.8M', 'revenue'], ['+6.2%', 'vs last week'], ['98.9%', 'orders on time']], '#f2480c'); ui.line(g, 28, 250, w * .6 - 40, h - 280, 8, '#f2480c'); ui.bars(g, w * .6, 250, w * .4 - 28, h - 280, [.4, .7, .55, .9, .6], '#f2480c'); };
export const { look, build } = architecture({
  bg: '#f5f6f4', floor: '#f5f6f4', fog: [60, 150], nodes: {
    crm: { kind: 'service', at: [-31, -4], name: 'CRM', sub: 'contacts, orders' },
    oltp: { kind: 'db', at: [-31, 3], name: 'Operational DBs', sub: 'SQL Server, PostgreSQL' },
    kafka: { kind: 'topic', at: [-31, 10], name: 'Kafka', sub: 'clicks, events', w: 3.2 },
    adf: { kind: 'job', at: [-23, -1], name: 'Data Factory', sub: 'batch loads + CDC' },
    air: { kind: 'dag', at: [-23, 7], name: 'Airflow', sub: 'runs it in order' },
    old: { kind: 'warehouse', at: [-15, -4], name: 'Old warehouse', sub: 'Hive, Oracle, SQL Server', w: 3.6 },
    mig: { kind: 'job', at: [-15, 4], name: 'Migration platform', sub: 'read, rebuild, reconcile' },
    rec: { kind: 'gate', at: [-9, 5], name: 'Reconciled', sub: 'row counts, checksums', pass: 'nothing lost', cmd: '100+ tables' },
    lake: { kind: 'warehouse', at: [-8.5, -4], name: 'New platform', sub: 'Databricks, Snowflake', w: 3.6 },
    bronze: { kind: 'layer', at: [-1, -5], name: 'Bronze', sub: 'as it arrived', metal: 'bronze', w: 3 },
    silver: { kind: 'layer', at: [-1, .5], name: 'Silver', sub: 'cleaned, joined', metal: 'silver', w: 3, seed: 3 },
    gold: { kind: 'layer', at: [-1, 6], name: 'Gold', sub: 'what the business reads', metal: 'gold', w: 3, seed: 6 },
    qc: { kind: 'gate', at: [6, .5], name: 'Quality checks', sub: 'counts, freshness, nulls', fail: 'record held back', pass: 'all checks passed', cmd: 'on every load' },
    vec: { kind: 'vector', at: [12, -4], name: 'Embeddings', sub: 'text placed by meaning' },
    llm: { kind: 'model', at: [12, 5], name: 'Language model', sub: 'answers from real passages' },
    bi: { kind: 'screen', at: [19.5, .5], name: 'Dashboard', sub: 'where someone decides', draw: dash }
  },
  links: [['crm', 'adf'], ['oltp', 'adf'], ['kafka', 'air'], ['adf', 'lake', { arc: 1.6 }], ['air', 'mig'], ['old', 'mig'], ['mig', 'lake'], ['mig', 'rec'], ['lake', 'bronze'], ['bronze', 'silver'], ['silver', 'gold'], ['gold', 'qc'], ['gold', 'vec', { arc: 1.5 }], ['vec', 'llm'], ['qc', 'bi'], ['llm', 'bi']],
  chapters: [
    { focus: ['crm', 'oltp', 'kafka'], on: ['crm', 'oltp', 'kafka'] },
    { focus: ['crm', 'oltp', 'kafka', 'adf', 'air'], flow: ['crm>adf', 'oltp>adf', 'kafka>air'] },
    { focus: ['old', 'mig', 'lake', 'rec'], flow: ['old>mig', 'mig>lake', 'mig>rec', 'air>mig'], ok: ['rec'] },
    { focus: ['lake', 'bronze', 'silver', 'gold'], flow: ['adf>lake', 'lake>bronze', 'bronze>silver', 'silver>gold'] },
    { focus: ['gold', 'qc'], warn: ['qc'], flow: ['gold>qc'], zoom: 1.1 },
    { focus: ['gold', 'vec', 'llm'], on: ['vec'], flow: ['gold>vec', 'vec>llm'] },
    { focus: ['qc', 'llm', 'bi'], ok: ['bi', 'qc'], flow: ['qc>bi', 'llm>bi'] }
  ]
});
