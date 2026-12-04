import ncba from '../data/research-snapshots/ncba-h1-2026-v1.json';
import equity from '../data/research-snapshots/equity-h1-2026-v1.json';
import kcb from '../data/research-snapshots/kcb-h1-2026-v1.json';

/** Article components never fall back to live company records. Register a new revision for corrections. */
const snapshots = { [ncba.id]: ncba, [equity.id]: equity, [kcb.id]: kcb };
export function getResearchSnapshot(id: string, ticker: string) {
 const snapshot = snapshots[id as keyof typeof snapshots];
 if (!snapshot || snapshot.ticker !== ticker.toUpperCase()) {
  throw new Error('Missing or mismatched article research snapshot: ' + id + ' / ' + ticker);
 }
 const values = snapshot.scenario;
 if (snapshot.publication !== 'illustrative' || !values ||
     ![values.low, values.base, values.high].every(v => Number.isFinite(v) && v > 0) ||
     !(values.low <= values.base && values.base <= values.high)) {
  throw new Error('Invalid or unpublished scenario snapshot: ' + id);
 }
 return snapshot;
}
