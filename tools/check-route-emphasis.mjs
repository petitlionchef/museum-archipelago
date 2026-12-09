import assert from 'node:assert/strict';
import {arrivalSegment,boatEmphasis} from '../dist/map/route-emphasis.js';
import {routes} from '../dist/map/findings.js';
for(const route of routes){
 for(let index=0;index<route.entries.length;index++){
  const segment=arrivalSegment(route.entries,index);
  assert.equal(segment.to,route.entries[index].museum);
  assert.notEqual(segment.from,segment.to);
  assert(route.stops.some((s,i)=>i&&[s,route.stops[i-1]].sort((a,b)=>a-b).join(':')===segment.key));
  assert.equal(segment.sameMuseum,index>0&&route.entries[index-1].museum===segment.to);
 }
 assert.equal(boatEmphasis({},route.id,route.id),1);
 for(const other of routes.filter(r=>r!==route))assert.equal(boatEmphasis({},route.id,other.id),.25);
 assert.equal(boatEmphasis({},route.id,undefined),.25);
 assert.equal(boatEmphasis(null,null,route.id),1);
 assert.equal(boatEmphasis(null,route.id,route.id,route.id),1);
 for(const other of routes.filter(r=>r!==route))assert.equal(boatEmphasis(null,route.id,other.id,route.id),0);
 assert.equal(boatEmphasis(null,route.id,undefined,route.id),0);
}
console.log('All route steps retain the latest arrival; same-museum steps have no travel arrow; only the current boat stays at full opacity.');
