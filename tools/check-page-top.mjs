import assert from 'node:assert/strict';
import {initializeUI} from '../dist/map/ui.js';
import {images,routes} from '../dist/map/findings.js';
import {materials} from '../dist/map/materials.js';
import {records} from '../dist/map/records.js';
import {categoryIndex} from '../dist/map/research-content.js';
class Element {
 constructor(){this.hidden=true;this.scrollTop=0;this.value='';this.dataset={};this.handlers={};this.classList={add(){},remove(){},toggle(){}};this.style={setProperty(){},removeProperty(){}};}
 setAttribute(){} addEventListener(k,f){(this.handlers[k]??=[]).push(f);} querySelectorAll(){return [];} querySelector(){return null;} focus(){} append(){}
}
const elements=new Map(),el=s=>{if(!elements.has(s))elements.set(s,new Element());return elements.get(s);};
let pending=[];
globalThis.document={querySelector:el,querySelectorAll:()=>[],body:new Element(),activeElement:new Element(),createElement:()=>{const e=new Element();e.querySelector=()=>new Element();return e;}};
globalThis.addEventListener=()=>{};globalThis.requestAnimationFrame=f=>pending.push(f);
const ui=initializeUI({state:{},onSelect(){},onClose(){},onGuide(){},onDock(){}}),panel=el('#panel');
const targets=['references','start','findings','discussion','across','about','researcher',...images.flatMap(i=>['image:'+i.id,'image:'+i.id+':complete',...routes.find(r=>r.id===i.id).entries.map((_,n)=>`route:${i.id}:${n}`)]),...materials.map(c=>'material:'+c.id),...categoryIndex.map(c=>'category:'+c.id),...[1,2,3,4,5].flatMap(i=>['island:'+i,'archive:'+i]),...Object.keys(records).map(id=>'record:'+id)];
function flush(){const frames=pending;pending=[];frames.forEach(f=>f());}
for(const target of targets){panel.scrollTop=1200;ui.open(target);assert.equal(panel.scrollTop,0,target+' initial');panel.scrollTop=37;flush();assert.equal(panel.scrollTop,0,target+' next frame');}
ui.open('discussion');flush();panel.scrollTop=900;ui.open('findings');flush();panel.scrollTop=400;
const back={target:{closest:selector=>selector==='[data-go]'?{dataset:{go:'back'}}:null},preventDefault(){}};
el('#panelContent').handlers.click[0](back);flush();assert.equal(panel.scrollTop,0,'Back starts at heading');
ui.open('material:praise');ui.close();panel.scrollTop=91;flush();assert.equal(panel.scrollTop,91,'closed page cancels delayed resets');
console.log(`Page-top checks passed: ${targets.length} page/route targets, Back, and cancellation after close.`);
