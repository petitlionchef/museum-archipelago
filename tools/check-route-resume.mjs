import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as T from '../dist/vendor/three.module.js';
import {routes} from '../dist/map/findings.js';
import {sourceStatus} from '../dist/map/route-reading.js';
import {wavePose} from '../dist/map/explorer-greeting.js';
import {positions,port,museums} from '../dist/map/data.js';
import {seaCurve,separateFleet} from '../dist/map/navigation.js';
const app=readFileSync(new URL('../dist/map/app.js',import.meta.url),'utf8');
const extract=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to,app.indexOf(from)));
function makeBoat(route,i){
 let total=0;const stops=route.stops.slice(0,-1),speed=1.4+i*.15,berth=(i-1.5)*.4;
 const legs=stops.map((from,j)=>{const to=stops[(j+1)%stops.length],curve=seaCurve(from,to,berth),sailDuration=curve.getLength()/speed;const leg={from,to,curve,sailDuration,start:total};total+=sailDuration+24;return leg;});
 return {g:new T.Group(),actor:new T.Group(),head:new T.Group(),book:new T.Group(),page:new T.Group(),paddle:new T.Group(),feet:[],arms:[],eyes:[],legs,total,berth,phase:i/4,travelTime:0};
}
function harness(){
 const status={hidden:true,textContent:'',dataset:{}};
 const boats=routes.map(makeBoat),state={selected:null},routeObjects=new Map(routes.map((r,i)=>[r.id,{boat:boats[i]}]));
 const context=vm.createContext({T,wavePose,sourceStatus,motionPreference:{matches:false},boats,status,state,routeObjects,positions,port,museums,separateFleet,vanessa:{},camera:{position:new T.Vector3(0,50,60)},elapsed:0,motionReduced:()=>false,$:selector=>selector==='#crossingStatus'?status:null,overviewZoom:()=>1,overviewAngle:.22,overviewElevation:.72,w:1288,h:645});
 const code=`let routeStop=null,crossing=null,focusPoint=null,savedView=null,zoom=1,angle=0,elevation=.72;\n${extract('function shorePosition','function animateEnvironment')}\n${extract('function cancelCrossing','const ui=initializeUI')}\n${extract('function clearFocus','function guide')}\n({dockExplorer,advanceCrossing,move,clearFocus,state,boats,status,getCrossing:()=>crossing})`;
 return vm.runInContext(code,context);
}
let checks=0;
for(const route of routes)for(const destination of [...route.entries.map(e=>e.museum),6])for(const closeAt of [0,.5,3.3]){
 const h=harness(),boat=h.boats[routes.indexOf(route)];
 h.state.selected='route:'+route.id;
 h.dockExplorer(route.id,destination,{restart:destination!==6});
 h.advanceCrossing(closeAt);h.move(0);
 h.clearFocus();assert.equal(h.state.selected,null);assert.equal(h.getCrossing(),null);
 let distance=0;let previous=boat.g.position.clone();
 for(let frame=0;frame<360;frame++){h.advanceCrossing(1/30);h.move(1/30);distance+=boat.g.position.distanceTo(previous);previous.copy(boat.g.position);assert.equal(boat.stage,'Sailing',`${route.id} retained a shore stop after close`);}
 assert(distance>1,`${route.id} did not move during 12 seconds after close`);checks++;
}
console.log(`Route lifecycle passed: ${checks} route/destination/close-timing combinations, each observed for 12 simulated seconds after close.`);

for(const route of routes){
 const h=harness();h.state.selected='route:'+route.id;
 for(const e of route.entries){
  h.dockExplorer(route.id,e.museum);h.advanceCrossing(30);h.move(0);
  h.status.hidden=true;h.status.textContent='';
  h.dockExplorer(route.id,e.museum);
  assert.equal(h.status.hidden,false,'Same-museum status stayed hidden');
  assert.match(h.status.textContent,/Materials from/,'Same-museum source status went blank');
 }
}
console.log('Same-museum re-entry restores the arrival status for every route.');
