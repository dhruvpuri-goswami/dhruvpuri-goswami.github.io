/* LineageLens: a rename of fct_sales.NET_AMOUNT, followed from dbt through Snowflake into the Power BI model, the measures and the reports. */
import { architecture } from '../arch.js';
export const { look, build } = architecture({
  bg: '#e9eef2', floor: '#e9eef2', nodes: {
    dbt: { kind: 'doc', at: [-15, 0], name: 'dbt project', sub: 'manifest.json, catalog.json', file: 'manifest.json' },
    fct: { kind: 'table', at: [-9.5, 0], name: 'fct_sales', sub: 'dbt model', table: 'fct_sales', cols: ['order_id', 'NET_AMOUNT', 'region'] },
    sf: { kind: 'warehouse', at: [-3, 0], name: 'Snowflake views', sub: 'vw_sales, vw_margin' },
    pbi: { kind: 'table', at: [3.5, 0], name: 'Power BI model', sub: 'columns + Power Query', table: 'Sales (model)', cols: ['NET_AMOUNT', 'Region', 'Date'] },
    dax: { kind: 'dag', at: [9.5, -2.6], name: 'DAX measures', sub: '11 depend on it' },
    rls: { kind: 'doc', at: [9.5, 3.2], name: 'RLS roles', sub: 'filters on Region', file: 'roles.tmdl', seed: 5 },
    rep: { kind: 'screen', at: [16, 0], name: 'Reports', sub: '12 visuals, 4 pages', pics: ['../img/ll-dashboard.webp', '../img/ll-impact.webp', '../img/ll-simulator.webp'], show: [0, 3, 4] },
    eng: { kind: 'service', at: [-3, -7], name: 'lineagelens', sub: 'FastAPI + sqlglot, local only' },
    ci: { kind: 'gate', at: [3.5, -7.5], name: 'Pull request', sub: 'lineagelens diff', cmd: '--fail-on breaking' }
  },
  links: [['dbt', 'fct'], ['fct', 'sf'], ['sf', 'pbi'], ['pbi', 'dax'], ['pbi', 'rls'], ['dax', 'rep'], ['pbi', 'rep', { arc: 1.6 }], ['dbt', 'eng', { arc: 1.4 }], ['eng', 'ci']],
  chapters: [
    {},
    { focus: ['dbt', 'fct'], on: ['fct'], flow: ['dbt>fct'] },
    { focus: ['fct', 'sf', 'pbi', 'eng'], flow: ['fct>sf', 'sf>pbi', 'dbt>eng'] },
    { focus: ['pbi', 'dax', 'rls', 'rep'], warn: ['dax', 'rep', 'rls'], flow: ['pbi>dax', 'pbi>rls', 'dax>rep', 'pbi>rep'] },
    { focus: ['eng', 'ci'], warn: ['ci'], flow: ['eng>ci'] },
    { focus: ['ci', 'dax', 'rep'], ok: ['ci', 'dax', 'rep', 'rls'], flow: ['pbi>rep', 'dax>rep'] }
  ]
});
