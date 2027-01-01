// Recompute published aggregates from local JSON. Does not access PageDrawer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const data = name => JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const {summary,rows} = data('benchmark.json');
const {observations,follow_up} = data('putcue.json');
assert.equal(rows.length,110);
assert.equal(summary.length,26);
for (const s of summary) {
  const sample = rows.filter(r => r.lane === s.lane && r.phase === (s.phase==='cold'?'first':s.phase));
  assert.equal(sample.length,s.n);
  assert.equal(new Set(sample.map(r=>r.id)).size,5);
  assert.equal(sample.filter(r=>r.status!=='plan limit').length,s.success);
  const times=sample.map(r=>{
    const setup=s.phase==='cold'?rows.find(x=>x.id===r.id && x.lane===r.lane && x.phase==='setup'):null;
    assert.equal(r.actions.length+(setup?.actions.length??0),s.actions);
    assert.equal(r.retries,s.retry);
    assert.equal(r.reads.length,s.reads);
    if(r.phase==='return')assert.deepEqual(r.reads,rows.find(x=>x.lane===r.lane&&x.id===r.id&&x.phase==='first').reads);
    return +(r.ms+(setup?.ms??0)).toFixed(3);
  }).sort((a,b)=>a-b);
  assert.deepEqual([times[0],times[2],times.at(-1)],[s.min,s.median,s.max]);
}
assert.equal(observations.length,8);
assert.equal(follow_up.length,2);
for (const f of follow_up) {
  const series=observations.filter(x=>x.url===f.url);
  assert.equal(series.length,4);
  assert.equal(new Set(series.map(x=>x.source_sha256)).size,4);
  assert(series.every(x=>x.http===200 && x.authenticated===false));
  assert.equal(f.status,200);
  assert.equal(f.matched,f.blocks);
  assert.equal(f.matched,series.at(-1).visibleBlocksMatched);
}
console.log('26 summaries match 110 local phases. Both URLs recur across four dated versions and follow-up checks.');
