export const museums = [
 {id:1, key:'MKM', name:'Marbles Kids Museum', short:'Marbles', featured:'MKM-05'},
 {id:2, key:'CCM', name:'Chicago Children’s Museum', short:'Chicago', featured:'CCM-11'},
 {id:3, key:'CMH', name:'Children’s Museum Houston', short:'Houston', featured:'CMH-17'},
 {id:4, key:'SSM', name:'Stepping Stones Museum for Children', short:'Stepping Stones', featured:'SSM-04'},
 {id:5, key:'WCM', name:'Westchester Children’s Museum', short:'Westchester', featured:'WCM-07'}
];
export const categories = ['All records','Museum statements','Exhibits & experiences','Visit & access'];
export const positions = [[-10.5,-3],[0,-11],[10.5,-3],[-6.5,9],[6.5,9],[0,0]];
export const questions = [
 'What images of the child are constructed through the public-facing materials of selected children’s museums in the United States?',
 'How are these images constructed through textual and visual materials?'
];
export {routes} from './findings.js';
export const explorerBerth=index=>(index-1.5)*.4;
export function port(id,berth=0){
 const [x,z]=positions[id-1];
 return [x+berth,z+(id===6?3:3.9)];
}

const pathCache=new Map();
function segmentClear(a,b,obstacles){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=dx*dx+dz*dz;
 return obstacles.every(({center,radius})=>{
  const t=Math.max(0,Math.min(1,((center[0]-a[0])*dx+(center[1]-a[1])*dz)/length));
  return Math.hypot(a[0]+t*dx-center[0],a[1]+t*dz-center[1])>=radius-.001;
 });
}
export function legPath(a,b,berth=0){
 const key=[a,b,berth].join(':');
 if(pathCache.has(key))return pathCache.get(key);
 // Project elevated land back onto the water for the fixed camera. These extra
 // clearance discs keep sailing lines out of the screen silhouettes of buildings.
 const obstacles=positions.flatMap(([x,z],i)=>[0,.5,1].map(f=>{
  const back=(i===5?2.9:4.1)/.72*f;
  return {center:[x-Math.sin(.22)*back,z-Math.cos(.22)*back],radius:f===0?(i===5?2.8:3.65):(i===5?1.2:2.2)};
 }));
 const start=port(a,berth),end=port(b,berth),nodes=[start,end];
 // Circumscribed polygons keep both straight segments and rounded corners in water.
 for(const {center,radius} of obstacles){
  const clearance=(radius+.5)/Math.cos(Math.PI/12);
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6;
   nodes.push([center[0]+Math.cos(angle)*clearance,center[1]+Math.sin(angle)*clearance]);
  }
 }
 const distances=nodes.map(()=>Infinity),previous=nodes.map(()=>-1),visited=new Set();
 distances[0]=0;
 while(!visited.has(1)){
  let nearest=-1;
  for(let i=0;i<nodes.length;i++)if(!visited.has(i)&&(nearest<0||distances[i]<distances[nearest]))nearest=i;
  if(nearest<0||!Number.isFinite(distances[nearest]))throw Error('No water route between '+a+' and '+b);
  visited.add(nearest);
  for(let i=0;i<nodes.length;i++){
   if(visited.has(i)||!segmentClear(nodes[nearest],nodes[i],obstacles))continue;
   const candidate=distances[nearest]+Math.hypot(nodes[i][0]-nodes[nearest][0],nodes[i][1]-nodes[nearest][1]);
   if(candidate<distances[i]){distances[i]=candidate;previous[i]=nearest;}
  }
 }
 const result=[];
 for(let i=1;i>=0;i=previous[i])result.unshift(nodes[i]);
 pathCache.set(key,result);
 return result;
}
