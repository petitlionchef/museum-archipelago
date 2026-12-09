import {positions} from './data.js';

// Fit the seven destinations, leaving screen space for navigation and labels.
export function destinationBounds(){
 return [...positions.slice(0,5).map(([x,z])=>({x,z,r:3.3,bottom:-.45,top:4.1})),{x:0,z:0,r:2.64,bottom:-.45,top:3.12},{x:14.2,z:4.5,r:2.58,bottom:-.45,top:2.04}];
}
export function viewBasis(angle,elevation){const n=Math.hypot(1,elevation);return {right:[Math.cos(angle),0,-Math.sin(angle)],up:[-Math.sin(angle)*elevation/n,1/n,-Math.cos(angle)*elevation/n]};}
export function fitMapFrame(width,height,panelWidth=0,angle=.22,elevation=.72){
 const {right,up}=viewBasis(angle,elevation),dot=(p,v)=>p.reduce((s,x,i)=>s+x*v[i],0);
 const points=destinationBounds().flatMap(b=>[-b.r,b.r].flatMap(dx=>[-b.r,b.r].flatMap(dz=>[b.bottom,b.top].map(y=>[b.x+dx,y,b.z+dz]))));
 const xs=points.map(p=>dot(p,right)),ys=points.map(p=>dot(p,up)),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const rect={left:38,right:width-(panelWidth?panelWidth+46:42),top:105,bottom:height-55};
 const usableWidth=Math.max(100,rect.right-rect.left),usableHeight=Math.max(100,rect.bottom-rect.top);
 const pixelsPerUnit=Math.min(usableWidth/(maxX-minX+2.2),usableHeight/(maxY-minY+1));
 const centerRight=(minX+maxX)/2-((rect.left+rect.right)/2-width/2)/pixelsPerUnit;
 const centerUp=(minY+maxY)/2-(height/2-(rect.top+rect.bottom)/2)/pixelsPerUnit;
 return {zoom:44*pixelsPerUnit/height,center:right.map((v,i)=>v*centerRight+up[i]*centerUp),rect};
}
