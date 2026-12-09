import * as T from '../vendor/three.module.js';
import {legPath} from './data.js';
// Rounded corners stay inside the water corridor; long splines can overshoot onto land.
export function seaCurve(a,b,berth=0){
 const points=legPath(a,b,berth).map(([x,z])=>new T.Vector3(x,-.33,z)).filter((p,i,all)=>i===0||p.distanceTo(all[i-1])>.001),path=new T.CurvePath();let current=points[0];
 for(let i=1;i<points.length-1;i++){const p=points[i],prev=points[i-1],next=points[i+1],radius=Math.min(.9,p.distanceTo(prev)*.3,p.distanceTo(next)*.3),entry=p.clone().lerp(prev,radius/p.distanceTo(prev)),exit=p.clone().lerp(next,radius/p.distanceTo(next));path.add(new T.LineCurve3(current,entry));path.add(new T.QuadraticBezierCurve3(entry,p,exit));current=exit;}
 path.add(new T.LineCurve3(current,points.at(-1)));return path;
}

// Check the hulls' extents in the direction between them, taking their heading into account.
function hullRadius(heading,x,z){
 const forward=Math.abs(Math.sin(heading)*x+Math.cos(heading)*z);
 return Math.hypot(.78*forward,.30*Math.sqrt(Math.max(0,1-forward*forward)));
}

export function separateFleet(boats){
 for(let pass=0;pass<96;pass++){
  let overlap=0;
  for(let i=0;i<boats.length;i++)for(let j=i+1;j<boats.length;j++){
   const a=boats[i],b=boats[j];
   const dx=b.g.position.x-a.g.position.x,dz=b.g.position.z-a.g.position.z;
   const distance=Math.hypot(dx,dz);
   const x=distance>.0001?dx/distance:1,z=distance>.0001?dz/distance:0;
   const minimum=hullRadius(a.restYaw,x,z)+hullRadius(b.restYaw,x,z)+.09;
   if(distance>=minimum)continue;
   overlap=Math.max(overlap,minimum-distance);
   const bothMoving=a.underway&&b.underway;
   const bothDocked=!a.underway&&!b.underway;
   const correction=(minimum-distance)/(bothMoving||bothDocked?2:1);
   if(a.underway||bothDocked)shift(a,-correction*x,-correction*z);
   if(b.underway||bothDocked)shift(b,correction*x,correction*z);
  }
  if(overlap<.005)break;
 }
}

function shift(boat,x,z){
 boat.g.position.x+=x;
 boat.g.position.z+=z;
 boat.actor.position.x+=x;
 boat.actor.position.z+=z;
}
