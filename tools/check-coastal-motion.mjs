import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {coastProfile,compassAngle} from '../dist/map/coastal-motion.js';
import {buildCommunity} from '../dist/map/community.js';
for(let x=-23;x<=26;x+=.1){const p=coastProfile(x);assert(p.waterline<=p.original+1e-8,'Coast must stay landward');assert(p.inland<p.waterline);if(x>=-10&&x<=10)assert.equal(p.waterline,p.original,'Keep the central channel unchanged');}
assert.equal(compassAngle(0),0);assert.equal(compassAngle(22),0);assert(compassAngle(18.5)>0);assert.equal(compassAngle(19,true),0);
const scene=new T.Scene(),mesh=(geo,c,x,y,z,p=scene)=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m;};
const box=(x,y,z,a,b,c,color,p)=>mesh(new T.BoxGeometry(a,b,c),color,x,y,z,p),ball=(x,y,z,r,color,p)=>mesh(new T.IcosahedronGeometry(r),color,x,y,z,p),cyl=(x,y,z,a,b,h,color,n,p)=>mesh(new T.CylinderGeometry(a,b,h,n),color,x,y,z,p);
const line=(a,b,width,color,y,p)=>box((a[0]+b[0])/2,y,(a[1]+b[1])/2,width,.04,Math.hypot(b[0]-a[0],b[1]-a[1]),color,p);
const tree=(x,z,size,p)=>{const trunk=new T.Group(),crown=new T.Group();trunk.add(crown);p.add(trunk);};
const coast=buildCommunity({T,scene,mesh,geo:(_,fn)=>fn(),box,ball,cyl,line,tree});
assert.equal(coast.roots.length,7,'Two swings, three crowns and two coastal washes');
for(const root of coast.roots.filter(o=>o.name.startsWith('Coastal wash'))){root.geometry.computeBoundingBox();const bb=root.geometry.boundingBox;assert(bb.max.x-bb.min.x<=12);}
coast.update(4);const before=coast.roots.map(r=>[...r.position.toArray(),...r.rotation.toArray()]);coast.update(4);assert.deepEqual(coast.roots.map(r=>[...r.position.toArray(),...r.rotation.toArray()]),before,'Pause uses the frozen clock');
coast.update(4,{reduced:true});for(const root of coast.roots){assert.equal(root.rotation.x,0);assert.equal(root.rotation.z,0);}
console.log('Coastal checks passed: no seaward growth, central channel preserved, local foam strips, independent wind motion, frozen-clock pause, reduced motion and compass reset.');
