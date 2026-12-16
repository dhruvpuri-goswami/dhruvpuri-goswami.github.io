/* Employment Insights: years of history copied out of on-premise Hive, live changes streamed in, both refined into Snowflake. */
import { architecture } from '../arch.js';
export const { look, build } = architecture({
  bg: '#f6f3ee', floor: '#f6f3ee', nodes: {
    hive: { kind: 'warehouse', at: [-15, -4], name: 'Hive', sub: 'on-premise warehouse', w: 3.8 },
    sql: { kind: 'db', at: [-15, 5], name: 'SQL Server', sub: 'change data capture' },
    adf: { kind: 'job', at: [-8.5, -4], name: 'Data Factory', sub: 'history copy' },
    kafka: { kind: 'topic', at: [-8.5, 5], name: 'Kafka', sub: 'reviews, ratings, employers' },
    flink: { kind: 'job', at: [-2.5, 5], name: 'Flink', sub: 'stream processing' },
    s3: { kind: 'bucket', at: [-2.5, 11], name: 'AWS S3', sub: 'staging, versioned' },
    bronze: { kind: 'layer', at: [-1.5, -4], name: 'Bronze', sub: 'Delta Lake on ADLS Gen2', metal: 'bronze', w: 3.2 },
    silver: { kind: 'layer', at: [4.5, -4], name: 'Silver', sub: 'aligned schema', metal: 'silver', w: 3.2, seed: 4 },
    gold: { kind: 'layer', at: [10.5, -4], name: 'Gold', sub: 'ready for analysis', metal: 'gold', w: 3.2, seed: 7 },
    air: { kind: 'dag', at: [4.5, 4.5], name: 'Airflow', sub: 'dependencies, retries, backfills' },
    sf: { kind: 'warehouse', at: [16.5, 0], name: 'Snowflake', sub: 'reviews, ratings, employers' }
  },
  zones: [{ box: [4.5, -4.2, 19, 6.6], name: 'Lakehouse', mat: 'white' }],
  links: [['hive', 'adf'], ['adf', 'bronze'], ['sql', 'kafka'], ['kafka', 'flink'], ['flink', 'bronze', { arc: 1.4 }], ['flink', 's3'], ['bronze', 'silver'], ['silver', 'gold'], ['gold', 'sf'], ['air', 'silver', { arc: 1.2 }]],
  chapters: [
    {},
    { focus: ['hive', 'sql'], on: ['hive'] },
    { focus: ['hive', 'adf', 'bronze'], flow: ['hive>adf', 'adf>bronze'] },
    { focus: ['sql', 'kafka', 'flink', 's3'], flow: ['sql>kafka', 'kafka>flink', 'flink>bronze', 'flink>s3'] },
    { focus: ['air', 'bronze', 'silver', 'gold'], on: ['air'], flow: ['bronze>silver', 'silver>gold', 'air>silver'] },
    { focus: ['gold', 'sf'], ok: ['sf'], flow: ['gold>sf'] }
  ]
});
