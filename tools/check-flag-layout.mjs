import assert from 'node:assert/strict';
import {createFlagLayout} from '../dist/map/flag-layout.js';
const flag=(id,x,y)=>({id,x,y,width:160,height:34});
const layout=createFlagLayout();let result;
for(let i=0;i<180;i++)result=layout([flag('a',100,100),flag('b',150,100)],1/60);
assert(result.get('a')<-20&&result.get('b')>20,'Both flags share the separation');
// Cross vertically and reverse input order: the same encounter keeps its order.
for(let i=0;i<100;i++)result=layout([flag('b',150,99),flag('a',100,101)],1/60);
assert(result.get('a')<0&&result.get('b')>0,'Encounter order flipped');
// Hover around the old horizontal collision boundary without releasing the encounter.
for(let i=0;i<200;i++){
 result=layout([flag('a',100,100),flag('b',100+160+(i%2?6:-6),100)],1/60);
 assert(result.get('a')<-19&&result.get('b')>19,'Boundary jitter changed the target');
}
const before=result.get('a');result=layout([flag('a',100,100),flag('b',500,100)],1/60);
assert(result.get('a')>before&&result.get('a')<0,'Return jumped instead of easing');
for(let i=0;i<300;i++)result=layout([flag('a',100,100),flag('b',500,100)],1/60);
assert(Math.abs(result.get('a'))<.001&&Math.abs(result.get('b'))<.001,'Offsets did not return');
let previous=new Map();const crowded=createFlagLayout();
for(let i=0;i<1800;i++){
 const flags=['a','b','c','d'].map((id,j)=>flag(id,100+60*Math.sin(i/90+j),100+10*Math.sin(i/100+j)));
 result=crowded(flags,1/60);
 for(const [id,offset] of result){assert(Math.abs(offset)<=30);assert(Math.abs(offset-(previous.get(id)||0))<=.751,'Offset exceeded screen speed limit');}
 previous=result;
}
console.log('Flag checks passed: shared offsets, locked order, boundary jitter, smooth return, four-flag crowding and 30px cap.');
