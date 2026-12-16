/* Customer Support AI: recordings become text, text becomes vectors, a question pulls the closest calls, and the model writes the summary. */
import { architecture, ui } from '../arch.js';
const consoleUI = (g, w, h) => { ui.frame(g, w, h, 'Call 48213', 'summary', '#f2480c'); ui.kpis(g, 28, 104, w - 56, [['4.2 / 5', 'quality score'], ['Negative', 'sentiment', true], ['Billing', 'topic']], '#f2480c'); ui.rows(g, 28, 250, w - 56, [['Customer charged twice', 'refund issued'], ['Similar calls this week', '37'], ['Follow-up', 'email sent']], ['Summary', '']); };
export const { look, build } = architecture({
  bg: '#f1f5f6', floor: '#f1f5f6', nodes: {
    adls: { kind: 'bucket', at: [-14, 0], name: 'ADLS', sub: 'recordings, transcripts' },
    spark: { kind: 'job', at: [-8, 0], name: 'Azure Databricks', sub: 'PySpark: clean, chunk' },
    emb: { kind: 'model', at: [-2, -4], name: 'Embeddings', sub: 'Azure OpenAI', color: '#2f8fd6' },
    vec: { kind: 'vector', at: [-2, 4], name: 'Vector store', sub: 'calls placed by meaning' },
    llm: { kind: 'model', at: [5, 0], name: 'Azure OpenAI', sub: 'summary, quality, sentiment' },
    cosmos: { kind: 'db', at: [11, -4], name: 'Cosmos DB', sub: 'results for apps' },
    app: { kind: 'screen', at: [12.5, 4], name: 'Support console', sub: 'what the agent sees', draw: consoleUI, w: 3.2 }
  },
  links: [['adls', 'spark'], ['spark', 'emb'], ['emb', 'vec'], ['vec', 'llm'], ['llm', 'cosmos'], ['cosmos', 'app']],
  chapters: [
    {},
    { focus: ['adls', 'spark'], flow: ['adls>spark'] },
    { focus: ['spark', 'emb', 'vec'], flow: ['spark>emb', 'emb>vec'] },
    { focus: ['vec', 'llm'], on: ['vec', 'llm'], flow: ['vec>llm'] },
    { focus: ['llm', 'cosmos', 'app'], ok: ['app'], flow: ['llm>cosmos', 'cosmos>app'] }
  ]
});
