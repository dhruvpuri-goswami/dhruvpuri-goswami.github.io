/* Customer 360: CRM contacts and orders land incrementally, are matched into one customer table, and reach Power BI through Snowflake. */
import { architecture, ui } from '../arch.js';
const report = (g, w, h) => { ui.frame(g, w, h, 'Customers', 'Power BI', '#f2480c'); ui.kpis(g, 28, 104, w - 56, [['48,210', 'customers'], ['6', 'segments'], ['1,930', 'at risk of leaving', true]], '#f2480c'); ui.bars(g, 28, 250, w * .5 - 40, h - 280, [.9, .62, .5, .38, .3, .2], '#f2480c'); ui.line(g, w * .5, 250, w * .5 - 28, h - 280, 5, '#27608f'); };
export const { look, build } = architecture({
  bg: '#f3f5f1', floor: '#f3f5f1', nodes: {
    crm: { kind: 'db', at: [-15, -4], name: 'CRM', sub: 'contacts' },
    ord: { kind: 'db', at: [-15, 4], name: 'Orders DB', sub: 'transactions' },
    adf: { kind: 'job', at: [-8.5, 0], name: 'Data Factory', sub: 'watermark + CDC' },
    adls: { kind: 'bucket', at: [-2.5, 0], name: 'ADLS Gen2', sub: 'only what is new' },
    spark: { kind: 'job', at: [3.5, -4.5], name: 'PySpark + Spark SQL', sub: 'match, merge, score' },
    c360: { kind: 'table', at: [3.8, 3], name: 'customer_360', sub: 'one row per customer', table: 'customer_360', cols: ['customer_id', 'segment', 'churn_risk', 'ltv'], w: 3.6 },
    sf: { kind: 'warehouse', at: [10.5, 0], name: 'Snowflake', sub: 'serving layer', w: 3.6 },
    pbi: { kind: 'screen', at: [16.5, 0], name: 'Power BI', sub: 'sales, segments, revenue', draw: report }
  },
  links: [['crm', 'adf'], ['ord', 'adf'], ['adf', 'adls'], ['adls', 'spark'], ['spark', 'c360'], ['c360', 'sf'], ['sf', 'pbi']],
  chapters: [
    {},
    { focus: ['crm', 'ord', 'adf', 'adls'], flow: ['crm>adf', 'ord>adf', 'adf>adls'] },
    { focus: ['adls', 'spark', 'c360'], flow: ['adls>spark', 'spark>c360'] },
    { focus: ['spark', 'c360'], on: ['c360'], zoom: .9 },
    { focus: ['c360', 'sf', 'pbi'], ok: ['pbi'], flow: ['c360>sf', 'sf>pbi'] }
  ]
});
