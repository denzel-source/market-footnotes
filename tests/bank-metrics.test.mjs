import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assembleBankMetrics} from '../src/lib/bank-metrics.mjs';
const read = p => JSON.parse(readFileSync(new URL('../'+p, import.meta.url),'utf8'));
const evidence = read('src/data/banking-evidence.json');
const tickers = ['NCBA','EQTY','KCB','COOP','ABSA'];
const profiles = Object.fromEntries(tickers.map(t => [t,read('src/content/companies/'+t+'.json')]));
const rows = assembleBankMetrics(evidence.metrics, profiles, tickers);
assert.equal(rows.length,4);
assert.equal(rows[0].cells.NCBA.value,profiles.NCBA.research.fundamentals.metrics[rows[0].key]);
const key = rows[0].key;
for (const value of [0,null,23]) {
 const updated=structuredClone(profiles);
 updated.NCBA.research.fundamentals.metrics[key]=value;
 assert.equal(assembleBankMetrics(evidence.metrics,updated,tickers)[0].cells.NCBA.value,value);
}
for (const mutate of [
 f=>f.metric_metadata[key].period_end='2025-06-30',
 f=>f.period_end='2025-06-30',
 f=>f.metric_metadata[key].unit='KES',
 f=>f.metric_metadata[key].source_url='',
 f=>delete f.metric_metadata[key],
 f=>f.metrics[key]=undefined
]) {
 const updated=structuredClone(profiles);mutate(updated.NCBA.research.fundamentals);
 assert.throws(()=>assembleBankMetrics(evidence.metrics,updated,tickers),/Review metric/);
}
console.log('Bank metric propagation and validation checks passed.');
