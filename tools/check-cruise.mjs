import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {routes} from '../dist/map/findings.js';
import {seaCurve} from '../dist/map/navigation.js';
const app=readFileSync(new URL('../dist/map/app.js',import.meta.url),'utf8');
const code=app.slice(app.indexOf('function advanceCruiseTime'),app.indexOf('function move(dt)'));
const advance=Function(code+';return advanceCruiseTime;')();
for(const [i,route] of routes.entries()){
 const stops=route.stops.slice(0,-1),speed=1.4+i*.15,berth=(i-1.5)*.4;
 let total=0;
 const legs=stops.map((id,j)=>{const sailDuration=seaCurve(id,stops[(j+1)%stops.length],berth).getLength()/speed,leg={start:total,sailDuration};total+=sailDuration+24;return leg;});
 const boat={travelTime:0,total,legs};
 for(let frame=0;frame<15000;frame++){
  const previous=boat.travelTime;boat.travelTime=advance(boat,[.09,.017,.2,.033][frame%4]);
  assert(boat.travelTime>previous,`${route.id} stalled at frame ${frame}`);
  const local=boat.travelTime%total;
  assert(legs.some(l=>local>=l.start-1e-7&&local<=l.start+l.sailDuration+1e-7),`${route.id} entered an idle shore stop`);
 }
 for(const leg of legs){boat.travelTime=leg.start+leg.sailDuration+8;const resumed=advance(boat,.1);assert(resumed>boat.travelTime,`${route.id} failed to resume from reading`);}
}
console.log('Cruise regression passed: all four actual routes, 15,000 varied frames each, no idle shore stops, resume from every reading stop.');
