/* Campaign Monitoring: events stream through Kafka and Structured Streaming into KPIs, and validation catches the one that looks wrong. */
import { architecture, ui } from '../arch.js';
const dash = bad => (g, w, h) => { ui.frame(g, w, h, 'Campaign KPIs', bad ? 'anomaly found' : 'live, 2 min old', bad ? '#d2382b' : '#2f8f5b'); ui.kpis(g, 28, 104, w - 56, [['3.8%', 'click rate'], [bad ? '0.2%' : '2.1%', 'conversion', bad], ['₹1.2M', 'spend today']], '#f2480c'); ui.line(g, 28, 250, w * .62 - 40, h - 280, 11, '#f2480c', bad ? 24 : -1); ui.bars(g, w * .62, 250, w * .38 - 28, h - 280, [.5, .8, .35, .65, .9, .45], '#f2480c'); };
export const { look, build } = architecture({
  bg: '#f6f4f0', floor: '#f6f4f0', nodes: {
    ev: { kind: 'service', at: [-15, -4], name: 'Event collectors', sub: 'web, app, ads' },
    db: { kind: 'db', at: [-15, 4], name: 'In-house DB', sub: 'campaigns, spend' },
    kafka: { kind: 'topic', at: [-9, -4], name: 'Kafka', sub: 'campaign_events' },
    al: { kind: 'job', at: [-9, 4], name: 'Auto Loader', sub: 'third-party analytics' },
    ss: { kind: 'job', at: [-3, 0], name: 'Structured Streaming', sub: 'Databricks' },
    bronze: { kind: 'layer', at: [3, -5], name: 'Bronze', sub: 'events as they came', metal: 'bronze', w: 3 },
    silver: { kind: 'layer', at: [3, 0], name: 'Silver', sub: 'cleaned, joined', metal: 'silver', w: 3, seed: 3 },
    gold: { kind: 'layer', at: [3, 5], name: 'Gold', sub: 'campaign KPIs', metal: 'gold', w: 3, seed: 6 },
    val: { kind: 'gate', at: [9.5, 5], name: 'Validation', sub: 'Python + Airflow sensors', cmd: 'freshness < 5 min' },
    sf: { kind: 'warehouse', at: [9.5, -2.5], name: 'Snowflake', sub: 'KPI tables', w: 3.6 },
    bi: { kind: 'screen', at: [16, 1], name: 'BI dashboard', sub: 'what the team watches', pics: [dash(false), dash(true), dash(false)], show: [0, 3, 4] }
  },
  links: [['ev', 'kafka'], ['db', 'al'], ['kafka', 'ss'], ['al', 'ss'], ['ss', 'bronze'], ['bronze', 'silver'], ['silver', 'gold'], ['gold', 'val'], ['gold', 'sf', { arc: 1.4 }], ['sf', 'bi'], ['val', 'bi']],
  chapters: [
    {},
    { focus: ['ev', 'db', 'kafka', 'al'], flow: ['ev>kafka', 'db>al'] },
    { focus: ['ss', 'bronze', 'silver', 'gold'], flow: ['kafka>ss', 'al>ss', 'ss>bronze', 'bronze>silver', 'silver>gold'] },
    { focus: ['gold', 'val', 'bi'], warn: ['val', 'bi'], flow: ['gold>val', 'val>bi'] },
    { focus: ['sf', 'bi', 'val'], ok: ['val', 'bi'], flow: ['gold>sf', 'sf>bi'] }
  ]
});
