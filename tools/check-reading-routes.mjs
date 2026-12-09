import assert from 'node:assert/strict';
import {images,routes} from '../dist/map/findings.js';
import {readingGroups} from '../dist/map/reading-content.js';
import {museums} from '../dist/map/data.js';
import {sourceStatus,sourcePairs} from '../dist/map/route-reading.js';
import {initializeUI} from '../dist/map/ui.js';
const expected=[[[2,1],[2,3],[2,3]],[[1,3],[3],[3,1,4]],[[1,5,3],[5,3,2]],[[3],[4,3]]];
assert.deepEqual(routes.map(r=>r.entries.length),[3,3,2,2]);
class Element{constructor(){this.hidden=true;this.scrollTop=0;this.dataset={};this.value='';this.handlers={};this.classList={add(){},remove(){},toggle(){}};this.style={setProperty(){},removeProperty(){}};}setAttribute(){}addEventListener(k,f){(this.handlers[k]??=[]).push(f);}querySelectorAll(){return [];}querySelector(){return null;}focus(){}append(){}}
const elements=new Map(),el=s=>{if(!elements.has(s))elements.set(s,new Element());return elements.get(s);};
globalThis.document={querySelector:el,querySelectorAll:()=>[],body:new Element(),activeElement:new Element(),createElement:()=>{const e=new Element();e.querySelector=()=>new Element();return e;}};globalThis.addEventListener=()=>{};globalThis.requestAnimationFrame=f=>f();
const state={},docks=[],ui=initializeUI({state,onSelect(){},onClose(){},onGuide(){},onDock(...args){docks.push(args);}});
for(const [ri,route]of routes.entries()){
 assert.deepEqual(route.entries.map(e=>e.museums),expected[ri]);
 assert.equal(new Set(route.entries.map(e=>e.group)).size,route.entries.length,'Never revisit the same reading group as a second stop');
 for(const [index,e]of route.entries.entries()){
  ui.open(`route:${route.id}:${index}`);const html=el('#panelContent').innerHTML;
  assert(html.includes(`<h2>${e.title}</h2>`));assert(html.includes(`Stop ${index+1} of ${route.entries.length}`));assert(html.includes(sourceStatus(e.museums,museums)));
  assert.deepEqual(state.activeStop.museums,e.museums);assert.equal(docks.at(-1)[1],e.museum);
  const group=readingGroups.find(g=>g.id===e.group);for(const id of group.materials)assert(html.includes(`id="material-${id}"`));
  assert.equal((html.match(/aria-current="step"/g)||[]).length,1);
  if(index<route.entries.length-1)assert(html.includes('Continue · '+route.entries[index+1].title));else assert(html.includes('Return to the finding'));
  for(const p of sourcePairs(e.museums))assert(route.sourcePairs.some(q=>q.key===p.key));
 }
 ui.open('image:'+route.id);const preview=el('#panelContent').innerHTML;assert(!preview.includes('data-go="material:'));
 for(const entry of images[ri].entries){const index=route.entries.findIndex(e=>readingGroups.find(g=>g.id===e.group).materials.includes(entry.material));assert(preview.includes(`data-go="route:${route.id}:${index}"`));}
}
assert.equal(sourceStatus([3,1,4],museums),'Materials from Houston, Marbles, and Stepping Stones.');
console.log('Ten reading stops passed: unique sections, all material cards, source order/status, correct dock, next-section navigation, source links, and image-preview destinations.');
