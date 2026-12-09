import {loadFigure} from '../figure.js';
import * as T from '../vendor/three.module.js';
import {museums,routes,positions,port,legPath,explorerBerth} from './data.js';
import {initializeUI} from './ui.js';
import {buildStudy} from './scenery.js';
import {buildLandscape} from './landscape.js';
import {buildCommunity} from './community.js';
import {compassAngle} from './coastal-motion.js';
import {buildPlayfulSea} from './playful-sea.js';
import {seaCurve,separateFleet} from './navigation.js';
import {createReader} from './characters.js';
import {geometryKey} from './geometry-key.js';
import {createDepthPainter} from './depth-painter.js';
import {fitMapFrame} from './map-framing.js';
import {createFlagLayout} from './flag-layout.js';
import {createFade,applyFade} from './focus-emphasis.js';
import {wavePose} from './explorer-greeting.js';
import {sourcePairs,sourceStatus} from './route-reading.js';
import {boatEmphasis} from './route-emphasis.js';
import {createGuideLighting} from './guide-lighting.js';
const $=s=>document.querySelector(s),scene=new T.Scene(),camera=new T.OrthographicCamera(-30,30,22,-22,.1,200);
const overviewAngle=.22, overviewElevation=.72;
const overviewCenter=new T.Vector3(0,.65,0);
function overviewZoom(width,height){return fitMapFrame(width,height,0,overviewAngle,overviewElevation).zoom;}
let w=innerWidth,h=innerHeight,angle=overviewAngle,elevation=overviewElevation,zoom=overviewZoom(w,h),paused=false,mode='day',elapsed=0,last=0,renderer,ctx,fallback=false;
const state={activeRoute:null,allRoutes:false,selected:null,guide:null},picks=[],tags=[],boats=[],islands=[],routeObjects=new Map();
const ambientRoots=[],swayPlants=[],shoreWaves=[];let treeCount=0;
const mats=new Map(),geos=new Map(),C={ground:0xe7d6b1,cliff:0xbc9f7c,cream:0xf1e3c7,path:0xf6e8c8,green:0x92ac77};
try{renderer=new T.WebGLRenderer({canvas:$('#world'),antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0,0);}catch{fallback=true;const el=$('#world').cloneNode();$('#world').replaceWith(el);ctx=el.getContext('2d');}
const surface=$('#world');const sky=new T.HemisphereLight(0xfff8e1,0x718f8b,2);scene.add(sky);
const sun=new T.DirectionalLight(0xffecd0,3);sun.position.set(-15,35,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-28,right:28,top:25,bottom:-25,near:1,far:90});sun.shadow.normalBias=.05;scene.add(sun);
const guideLighting=createGuideLighting(T,{sun,sky,surface,body:document.body});
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));return mats.get(c);}
function geo(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key);}
function mesh(g,c,x,y,z,parent=scene){let m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function box(x,y,z,a,b,c,color,p=scene){return mesh(geo(`b${a},${b},${c}`,()=>new T.BoxGeometry(a,b,c)),color,x,y,z,p);}
function cyl(x,y,z,a,b,h,c,n=8,p=scene){return mesh(geo(`c${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,n)),c,x,y,z,p);}
function ball(x,y,z,r,c,p=scene){return mesh(geo(`i${r}`,()=>new T.IcosahedronGeometry(r)),c,x,y,z,p);}
function line(a,b,width,c,y,p=scene){const dx=b[0]-a[0],dz=b[1]-a[1],m=box((a[0]+b[0])/2,y,(a[1]+b[1])/2,width,.04,Math.hypot(dx,dz),c,p);m.rotation.y=Math.atan2(dx,dz);return m;}
function anchor(p,x,y,z){const a=new T.Object3D();a.position.set(x,y,z);p.add(a);return a;}
function label(obj,text,kind,action,height=0){const el=document.createElement('button');el.className=`map-label ${kind}`;el.innerHTML=text;el.setAttribute('aria-label',el.textContent);el.dataset.action=action;el.onclick=()=>ui.open(action);$('#labels').append(el);const tag={obj,el,height,kind};tags.push(tag);return tag;}
function hit(obj,action){picks.push({obj,action});}
function tree(x,z,s=1,p=scene){let g=new T.Group();g.position.set(x,.84,z);p.add(g);cyl(0,.35*s,0,.055*s,.08*s,.7*s,0x897052,5,g);const crown=new T.Group();g.add(crown);ball(0,.96*s,0,.46*s,C.green,crown);ball(.18*s,1.18*s,.04*s,.29*s,0xacc089,crown);if(treeCount++<12){ambientRoots.push(crown);swayPlants.push({g:crown,phase:treeCount*.7});}}
function bench(x,z,p){const g=new T.Group();g.position.set(x,.84,z);p.add(g);box(0,.23,0,.6,.07,.25,0xad835e,g);box(0,.42,-.11,.6,.25,.05,0xad835e,g);for(let a of [-.21,.21])box(a,.11,0,.045,.22,.19,0x60776a,g);}
function lamp(x,z,p){cyl(x,1.2,z,.025,.035,.75,0x58766d,5,p);cyl(x,1.62,z,.1,.1,.13,0xf3dfaa,6,p);cyl(x,1.73,z,0,.15,.1,0x58766d,6,p);}
function pot(x,z,p){cyl(x,.94,z,.14,.11,.22,0xc58965,6,p);ball(x,1.13,z,.17,0x7e9c6a,p);}
function building(p,id){
 const g=new T.Group();p.add(g);g.position.set(0,.84,-.65);g.scale.setScalar(.72);const type=(id-1)%3,roof=[0xbc7051,0x5c8981,0xcd995d][type];
 let entrance;
 if(id<=3){entrance=buildStudy(id,g,{T,box,cyl,ball,mesh,geo,line});}
 else if(type===0){box(0,.85,0,3.1,1.7,2.05,C.cream,g);box(0,1.8,0,3.4,.18,2.32,roof,g);box(0,1.94,0,2.96,.1,1.9,0xd7a57c,g);for(let x of [-1.3,1.3])box(x,.75,1.1,.16,1.5,.2,0xd29c78,g);cyl(-.9,2.17,-.46,.36,.36,.53,0xf3d8ad,8,g);cyl(-.9,2.56,-.46,0,.48,.3,roof,8,g);}
 else if(type===1){box(-.65,.85,0,1.7,1.7,2.1,0x81a298,g);box(.85,.72,.1,1.35,1.44,1.9,0xf2dfb7,g);box(-.65,1.78,0,1.95,.15,2.32,roof,g);const r=cyl(.85,1.65,.1,0,1.13,.5,0xd18b68,4,g);r.rotation.y=Math.PI/4;ball(-.65,2.1,0,.25,0xdcb962,g);}
 else{box(0,.77,0,3.15,1.54,1.95,0xe5d5b3,g);box(0,1.62,0,3.35,.16,2.18,roof,g);box(-1.1,1.02,-.25,.55,2.05,1.25,0xc57c59,g);box(-1.1,2.11,-.25,.72,.13,1.44,0xa65f48,g);ball(-1.1,2.37,-.25,.18,0xe3bf63,g);}
 if(id>3){for(let x of [-1,-.5,.5,1]){box(x,1.02,1.035,.32,.59,.04,0x8eafa6,g);box(x,.7,1.08,.42,.07,.13,0xc79f78,g);}box(0,.56,1.065,.62,1.12,.06,0x426f69,g);box(0,.57,1.11,.03,1.1,.025,0xe5d4b1,g);box(0,1.42,1.1,1.22,.18,.06,roof,g);
 for(let i=0;i<3;i++)box(0,.06-i*.06,1.31+i*.17,1.05+i*.2,.12,.4,0xf2e3c3,g);for(let z of [-.6,.05,.65])box(-1.57,1,z,.04,.6,.34,0x8caaa3,g);
 }
 hit(g,`island:${id}`);label(anchor(p,0,id<=3?3.8:3,-.6),`<b>${String(id).padStart(2,'0')}</b> ${museums[id-1].short}`,'museum-label',`island:${id}`);
 return entrance;
}
for(const [i,m]of museums.entries()){
 const[x,z]=positions[i],islandRoot=new T.Group(),g=new T.Group();islandRoot.position.set(x,0,z);islandRoot.add(g);scene.add(islandRoot);const sides=i===0?8:i===1?6:i===2?16:6,ground=i===0?0xe1d5b4:i===1?0xe5ccab:i===2?0xd8dcc0:C.ground;
 const coast=new T.Group();g.add(coast);coast.scale.x=i===0?1.1:i===1?.96:1;coast.scale.z=i===1?1.08:1;
 cyl(0,.1,0,3,2.72,1.05,i===0?0xa5a68c:i===2?0xa8b69b:C.cliff,sides,coast);cyl(0,.69,0,3.05,3,.17,0xd5c49f,sides,coast);cyl(0,.8,0,3.04,3.04,.05,ground,sides,coast);
 const rim=mesh(new T.RingGeometry(3.03,3.13,sides),0xe5b864,0,.86,0,coast);rim.rotation.set(-Math.PI/2,0,Math.PI/2);rim.visible=false;rim.castShadow=false;if(i===0){const rimRoot=new T.Group();rimRoot.scale.copy(coast.scale);islandRoot.add(rimRoot);rimRoot.add(rim);}const entrance=building(g,m.id);
 for(let j=0;j<2;j++){const wave=mesh(new T.RingGeometry(3.23,3.29,22,1,j*Math.PI+.15,Math.PI*.64),0xd4eee4,x,-.45,z);wave.rotation.x=-Math.PI/2;wave.material=new T.MeshBasicMaterial({color:0xd4eee4,transparent:true,opacity:.45,depthWrite:false});ambientRoots.push(wave);shoreWaves.push({g:wave,phase:i*.6+j*2});}
 line([0,.35],[0,2.5],.55,C.path,.85,g);line([-2,1.4],[2,1.4],.4,C.path,.85,g);cyl(0,.88,1.4,.58,.58,.035,0xe7ce9f,12,g);
 for(let[t,z,s]of[[-2,-.4,.88],[2,-1,.85],[-1.5,-2,.75],[1.65,1.6,.75]])tree(t,z,s,g);bench(-1.25,1.9,g);bench(1.25,2,g);lamp(-1.65,.65,g);lamp(1.7,.7,g);pot(-.7,.4,g);pot(.7,.4,g);
 if(i<3){for(let a=0;a<6;a++)for(let b=0;b<2;b++)box(-.18+b*.36,.88,.65+a*.28,.3,.025,.22,0xebdfc6,g);for(let j=0;j<6;j++)ball(-1.1+j*.38,.94,2.5,.055,[0xd7a57b,0xe4c868,0xf1dfbe][j%3],g);line([-2.2,1],[-2.2,1.9],.045,0xe9debf,1.3,g);for(let j=0;j<3;j++)box(-2.2,1.06,1+j*.45,.045,.5,.045,0xc9b58c,g);}
 if(i===0){box(1.77,.86,.55,.61,.035,1.42,0x8eb5af,g);line([1.77,-.27],[1.77,1.34],.36,0xc3a17a,.97,g);for(let j=0;j<8;j++)box(1.77,1,-.2+j*.2,.4,.035,.1,0xd9bd91,g);for(let j=0;j<3;j++){box(-1.8+j*.35,.94,2.23,.29,.15,.33,0xb78a68,g);ball(-1.8+j*.35,1.09,2.23,.17,0x8f9d6b,g);}}
 if(i===1){for(let j=0;j<4;j++)pot(-1.75+j*.4,-1.8,g);for(let j=0;j<3;j++){const seat=cyl(-1.9+j*.48,.98,1.28,.17,.17,.25,[0xdca868,0x779b91,0xb56d50][j],8,g);}box(1.45,1.25,1.2,.85,.05,.6,0xe9c18c,g);for(let x of[1.12,1.78])box(x,1.05,1.2,.05,.4,.4,0xa98160,g);}
 if(i===2){for(let j=0;j<9;j++){const a=j*.26+.1;ball(Math.cos(a)*2.35,.88,Math.sin(a)*2.35,.17,0xa6ad8d,g);}for(let j=0;j<3;j++){const x=-1.65+j*.35;box(x,.95,1.5,.27,.22,.27,[0xd8af5b,0x7fa198,0xc88162][j],g);}for(let j=0;j<5;j++)box(-1.7,1.03+j*.13,-1.3,.8,.1,.24,0xece1c8,g);}
 line([0,2.45],[0,3.37],.57,0xb38c63,.58,g);for(let j=0;j<6;j++)box(0,.62,2.47+j*.16,.64,.04,.12,0xd0ab7e,g);for(let s of[-.31,.31])cyl(s,.54,3.25,.045,.045,.7,0x947550,5,g);islands.push({g,islandRoot,rim,id:m.id,entrance});
 if(m.visited===true){const f=new T.Group();g.add(f);f.position.set(-1.4,.84,1);cyl(0,.6,0,.025,.025,1.2,0x6d7157,5,f);box(.19,.98,0,.38,.22,.025,0xb66a4e,f);hit(f,`visited:${m.id}`);label(anchor(f,.1,1.45,0),'Visited','visited',`visited:${m.id}`);}
}
let seed=19;const rand=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
const {lighthouse,discussionPlatform}=buildLandscape({T,scene,mesh,geo,box,cyl,ball,tree});
hit(lighthouse,'findings');
const findingsLabel=label(anchor(lighthouse,0,.7,0),'Images of the Child','lighthouse-label','findings');
findingsLabel.screenOffset={x:0,y:50};
hit(discussionPlatform,'discussion');
const discussionLabel=label(anchor(discussionPlatform,0,.6,1.2),'Discussion and<br>Implications','lighthouse-label discussion-label','discussion');
discussionLabel.screenOffset={x:14,y:35};
discussionLabel.el.setAttribute('aria-label','Discussion and Implications');
for(const t of [discussionLabel]){t.leader=document.createElement('div');t.leader.className='map-leader';$('#labels').append(t.leader);}
// Restore the original school, playground, court and benches as distant context.
const community=buildCommunity({T,scene,mesh,geo,box,cyl,ball,line,tree});
ambientRoots.push(...community.roots);
const reflectionDesk=community.stampDesk;hit(reflectionDesk,'reflection');
const reflectionLabel=label(anchor(reflectionDesk,0,.8,.4),'Reflection','lighthouse-label reflection-label','reflection');
reflectionLabel.screenOffset={x:0,y:48};reflectionLabel.leader=document.createElement('div');reflectionLabel.leader.className='map-leader';$('#labels').append(reflectionLabel.leader);
const compassNeedle=$('.compass svg');
const playfulSea=buildPlayfulSea({T,scene,mesh,geo,ball,box,lighthouse,avoid:[...positions,[14.2,4.5]]});
ambientRoots.push(...playfulSea.roots);
const telescope=discussionPlatform.getObjectByName('Discussion telescope'),telescopeRestYaw=telescope.rotation.y;
ambientRoots.push(telescope);


function curve(a,b,berth=0){return seaCurve(a,b,berth);}
function journey(stops,speed,phase,researcher=false){const g=new T.Group();scene.add(g);const c=researcher?0xb4674e:0x528d86;cyl(0,0,0,.4,.32,.23,c,6,g).scale.set(.92,1,1.8);box(0,.11,0,.56,.07,1.05,0xe4c994,g);box(0,.2,-.24,.54,.07,.18,0xaa8059,g);const bow=mesh(geo('bow',()=>new T.ConeGeometry(.32,.5,3)),c,0,.01,.73,g);bow.rotation.x=Math.PI/2;bow.scale.y=.7;const{p,arms,head,feet,eyes,bookHeight}=createReader(researcher,boats.length);const actor=new T.Group();scene.add(actor);actor.add(p);const paddle=new T.Group();paddle.position.set(.36,.25,.15);g.add(paddle);box(0,.18,0,.025,.9,.035,0x9c7953,paddle);box(0,-.31,0,.13,.24,.035,0xbb9868,paddle);paddle.rotation.z=-.5;
const book=new T.Group();book.position.set(0,bookHeight,.24);actor.add(book);box(-.1,0,0,.19,.025,.25,0xf7ebc9,book);box(.1,0,0,.19,.025,.25,0xf7ebc9,book);box(0,.015,0,.018,.015,.25,0xb77c54,book);for(let j=0;j<3;j++)box(.1,.018,-.07+j*.05,.13,.006,.008,0xb7b49a,book);const page=box(-.1,.025,0,.18,.007,.24,0xfff5db,book);book.visible=false;
 const berth=researcher?0:explorerBerth(boats.length);
 let total=0;const legs=stops.map((id,i)=>{const to=stops[(i+1)%stops.length],c=curve(id,to,berth),length=c.getLength(),sailDuration=length/speed,leg={from:id,to,curve:c,length,sailDuration,start:total};total+=sailDuration+24;return leg;});const b={g,actor,feet,arms,head,eyes,book,page,paddle,researcher,berth,travelTime:0,restYaw:0,stage:"Sailing",legs,total,speed,phase,from:stops[0],to:stops[1]};b.travelTime=researcher?legs[0].sailDuration+4:phase===0?legs[0].sailDuration+9:phase*total;boats.push(b);return b;}
const segmentKey=(a,b)=>[a,b].sort((x,y)=>x-y).join(':');
function addRoutePath(definition,boat=null){
 const group=new T.Group(),segments=new Map(),color=definition.color||0x527c79;
 scene.add(group);group.visible=false;
 const links=[...(definition.sourcePairs??[]),...definition.stops.slice(1).map((to,i)=>({from:definition.stops[i],to}))];
 for(const {from,to}of links){
  const key=segmentKey(from,to);if(segments.has(key)||from===to)continue;
  const c=curve(from,to,boat?.berth||0),material=new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false});
  const travelMaterial=new T.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false});
  group.add(new T.Mesh(new T.TubeGeometry(c,96,.04,6,false),material));
  group.add(new T.Mesh(new T.TubeGeometry(c,96,.075,6,false),travelMaterial));
  segments.set(key,{from,to,curve:c,material,travelMaterial});
 }
 const arrow=new T.Mesh(new T.ConeGeometry(.19,.58,3),new T.MeshBasicMaterial({color,transparent:true,opacity:1,depthWrite:false}));
 group.add(arrow);arrow.visible=false;
 routeObjects.set(definition.id,{definition,group,segments,arrow,opacity:0,boat});
}
for(const [i,r] of routes.entries()){
 const boat=journey(r.stops.slice(0,-1),1.4+i*.15,i/4);
 boat.travelTime=boat.legs[Math.floor(i*boat.legs.length/4)].start+boat.legs[Math.floor(i*boat.legs.length/4)].sailDuration*(.18+i*.15);
 boat.routeId=r.id;
 boat.actor.scale.setScalar(.46);
 hit(boat.g,`image:${r.id}`);hit(boat.actor,`image:${r.id}`);
 const flag=label(boat.g,r.word,'word-label concept image-flag',`image:${r.id}`,1.25);
 flag.el.title=r.title;
 flag.el.setAttribute('aria-label',r.title);
 flag.el.dataset.image=r.id;
 flag.el.style.setProperty('--route',r.color);
 flag.el.style.borderStyle='solid';
 addRoutePath(r,boat);
}

const vanessa=journey([1,2,3,5,4],1.45,.01,true);hit(vanessa.g,'researcher');hit(vanessa.actor,'researcher');const vanessaLabel=label(vanessa.actor,'Vanessa · Researcher','person','researcher',2.05);
const arrival=vanessa.legs.find(leg=>leg.to===1);
const studyIsland=islands.find(island=>island.id===arrival.to);
vanessa.travelTime=arrival.start+arrival.sailDuration+16.1;
const researcherAsset=loadFigure().then(model=>{
 const entranceHeight=new T.Box3().setFromObject(studyIsland.entrance).getSize(new T.Vector3()).y;
 const modelBounds=new T.Box3().setFromObject(model);
 const legParts=['Tapered trouser','Trouser hem','Leather shoe','Warm sole','Shoe stitch'];
 const legs=[-.09,.09].map((x,i)=>{
  const leg=new T.Group();
  leg.position.set(x,.62,0);
  model.add(leg);
  for(const name of legParts){
   const part=model.getObjectByName(name+(i?'.001':''));
   if(part)leg.attach(part);
  }
  return leg;
 });
 vanessa.feet=legs;
 const modelHeight=modelBounds.max.y-modelBounds.min.y;
 const standingHeight=entranceHeight*.82;
 const scale=standingHeight/modelHeight;
 model.scale.setScalar(scale);
 model.position.y=-modelBounds.min.y*scale;
 vanessaLabel.height=standingHeight+.12;
 vanessa.actor.children[0].visible=false;
 vanessa.actor.add(model);
 vanessa.studyModel=model;
});


// CPU-compatible projection: static world transforms are cached; moving boats stay dynamic.
const triCache=new WeakMap(),staticFaces=[],dynamic=new Set([...ambientRoots,...boats.flatMap(b=>[b.g,b.actor]),...[...routeObjects.values()].map(r=>r.group)]),light=new T.Vector3(-.5,1,.4).normalize();
function triangles(geometry){
 if(triCache.has(geometry))return triCache.get(geometry);
 const {position,normal}=geometry.attributes,index=geometry.index,triangles=[];
 for(let i=0;i<(index?.count??position.count);i+=3){
  const vertices=[i,i+1,i+2].map(n=>index?index.getX(n):n);
  const positions=vertices.map(n=>new T.Vector3().fromBufferAttribute(position,n));
  const shading=normal?vertices.reduce((sum,n)=>sum.add(new T.Vector3().fromBufferAttribute(normal,n)),new T.Vector3()).normalize():null;
  triangles.push({positions,shading});
 }
 triCache.set(geometry,triangles);
 return triangles;
}
function isVisible(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;}
function faces(root,includeHidden=false){
 const out=[];
 if(!includeHidden&&!isVisible(root))return out;
 const collect=o=>{
  if(!o.isMesh)return;
  const normalMatrix=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  for(const triangle of triangles(o.geometry)){
   const v=triangle.positions.map(a=>a.clone().applyMatrix4(o.matrixWorld));
   const n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();
   const shading=triangle.shading?.clone().applyNormalMatrix(normalMatrix)??n;
   out.push({v,n,shading,o});
  }
 };
 if(includeHidden)root.traverse(collect);else root.traverseVisible(collect);
 return out;
}
const sceneryMeshes=[];
scene.traverse(object=>{if(object.isMesh)sceneryMeshes.push(object);});
const sceneryAsset=loadFigure(new URL('./archipelago-meshes.glb',import.meta.url)).then(library=>{
 const processed=new Map(library.children.map(group=>[group.name,group.children.find(child=>child.isMesh)?.geometry]));
 const originals=new Map();
 for(const object of sceneryMeshes){
  if(originals.has(object.geometry))continue;
  const key=geometryKey(object.geometry),geometry=processed.get(key);
  if(!geometry)throw new Error('Missing Blender mesh '+key);
  originals.set(object.geometry,geometry);
 }
 for(const object of sceneryMeshes){
  object.geometry=originals.get(object.geometry);
  if(object.material.isMeshStandardMaterial&&!object.userData.keepFlatShading)object.material.flatShading=false;
 }
});
const islandFiles=['marbles','chicago','houston','stepping-stones','westchester'];
const islandAssets=islands.map(async (island,index)=>{
 const model=await loadFigure(new URL('./'+islandFiles[index]+'-island.glb',import.meta.url));
 const museum=model.getObjectByName('Museum');
 if(!museum)throw new Error('Missing museum geometry for '+islandFiles[index]);
 const marker=model.getObjectByName('Route marker');
 if(marker){
  marker.visible=false;
  marker.traverse(node=>{if(node.isMesh)node.castShadow=false;});
  island.rim=marker;
 }
 island.islandRoot.add(model);
 hit(museum,'island:'+island.id);
 island.g.visible=false;
});
const guideAsset=loadFigure(new URL('./reading-guides.glb',import.meta.url)).then(models=>{
 for(const [key,{boat}] of routeObjects){
  if(!boat)continue;
  const template=key;
  const model=models.getObjectByName(template)?.clone(true);
  if(!model)throw new Error('Missing reading guide '+key);
  const joints=part=>['left','right'].map(side=>model.getObjectByName(template+'-'+part+'-'+side));
  const arms=joints('arm'),feet=joints('leg'),eyes=joints('eye'),head=model.getObjectByName(template+'-head');
  if(!head||[...arms,...feet,...eyes].some(joint=>!joint))throw new Error('Missing articulation for '+key);
  boat.actor.children[0].visible=false;
  model.scale.setScalar(.87);
  boat.actor.add(model);
  Object.assign(boat,{arms,feet,eyes,head});
 }
});
const boatAsset=loadFigure(new URL('./rowing-boat.glb',import.meta.url)).then(asset=>{
 const oarParts=['Cedar oar shaft','Oar grip','Rounded oar blade','Ivory mark on oar'];
 if(!asset.getObjectByName('Carved hollow hull')||oarParts.some(name=>!asset.getObjectByName(name))){
  throw new Error('Missing boat geometry.');
 }
 for(const boat of boats){
  const model=asset.clone(true);
  const oar=new T.Group();
  // The pivot lies on the exported shaft where it crosses the gunwale.
  oar.position.set(-.465,.355,-.13);
  model.add(oar);
  for(const name of oarParts)oar.attach(model.getObjectByName(name));
  if(boat.researcher){
   const hull=model.getObjectByName('Carved hollow hull');
   hull.traverse(node=>{
    if(!node.isMesh)return;
    node.material=node.material.clone();
    node.material.color.setHex(0xb4674e);
   });
  }
  const scale=.58,keel=-.12;
  model.scale.setScalar(scale);
  model.rotation.y=Math.PI;
  model.position.y=keel;
  // The top of the wooden flooring is .1525 in the Blender asset.
  boat.deck=new T.Vector3(0,keel+.1525*scale,0);
  boat.oar=oar;
  for(const part of boat.g.children)part.visible=false;
  boat.g.add(model);
 }
});
let assetsReady=false,firstFrame=true;
Promise.allSettled([researcherAsset,sceneryAsset,guideAsset,boatAsset,...islandAssets]).then(results=>{
 scene.updateMatrixWorld(true);
 for(const island of islands)guideLighting.register('island:'+island.id,[island.islandRoot]);
 for(const [id,r] of routeObjects)guideLighting.beacon('image:'+id,r.boat.g,[0,.42,.48],1.15,1.1);
 guideLighting.register('reflection',[reflectionDesk]);guideLighting.beacon('reflection',reflectionDesk,[1.08,1.4,.38],1.35,1.8);
 guideLighting.beacon('researcher',vanessa.actor,[0,.8,0],1.1,1.1);
 guideLighting.register('findings',[lighthouse]);
 guideLighting.beacon('findings',lighthouse,[0,2.3,0],1.25,1.5);
 guideLighting.beacon('discussion',discussionPlatform,[-.65,1.05,.45],1.15,1.8);
 for(const island of islands){const glass=[];island.islandRoot.traverse(n=>{if(n.isMesh&&/^(Glazed panel|Atrium glass|Curved gallery glazing)/.test(n.name||n.parent?.name||''))glass.push(n);});for(const n of glass.filter((_,i)=>i%3===0)){const p=n.getWorldPosition(new T.Vector3());island.islandRoot.worldToLocal(p);p.z+=.08;guideLighting.beacon('island:'+island.id,island.islandRoot,p.toArray(),.8,1.1);}}

 const errors=results.filter(result=>result.status==='rejected');
 for(const error of errors)console.error(error.reason);
 if(fallback){
  scene.updateMatrixWorld(true);
  scene.traverseVisible(object=>{
   if(!object.isMesh)return;
   for(let ancestor=object;ancestor;ancestor=ancestor.parent)if(dynamic.has(ancestor))return;
   staticFaces.push(...faces(object));
  });
  for(const island of islands)if(!island.rim.visible)staticFaces.push(...faces(island.rim,true));
 }
 const status=$('#sceneAssetStatus');
 status.textContent=errors.length?'Some 3D models could not load.':'';
 assetsReady=true;
 ui.welcome();
});
const paintWithDepth=fallback?createDepthPainter():null;
const vp=new T.Matrix4(),view=new T.Vector3(),colors=new Map(),target=new T.Vector3();
function paint(){
 ctx.clearRect(0,0,w,h);
 vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 view.copy(camera.position).sub(target).normalize();
 const batches=[staticFaces];
 for(const object of ambientRoots)batches.push(faces(object));
 for(const boat of boats)batches.push(faces(boat.g),faces(boat.actor));
 for(const route of routeObjects.values())if(route.group.visible)batches.push(faces(route.group));
 const draw=[];
 for(const batch of batches)for(const f of batch){if(!isVisible(f.o)||(f.n.dot(view)<=0&&f.o.material.side!==T.DoubleSide))continue;const p=f.v.map(v=>v.clone().applyMatrix4(vp));if(p.every(a=>a.x<-1.03)||p.every(a=>a.x>1.03)||p.every(a=>a.y<-1.03)||p.every(a=>a.y>1.03))continue;const shade=f.o.material.isMeshBasicMaterial?1:.67+Math.max(0,f.shading.dot(light))*.33,key=`${f.o.material.color.getHex()}:${shade.toFixed(2)}:${f.o.material.userData.guideLit?0:Math.round(guideLighting.night*20)}:${Math.round((f.o.userData.guideGlow||0)*10)}`;let color=colors.get(key);if(!color){const c=f.o.material.color.clone().multiplyScalar(shade);const night=f.o.material.userData.guideLit?0:Math.round(guideLighting.night*20)/20,glow=Math.round((f.o.userData.guideGlow||0)*10)/10;c.lerp(c.clone().multiply(new T.Color(0x668b9c)).multiplyScalar(.52),night);if(glow)c.lerp(new T.Color(0xffdfa0),glow*.9);color='#'+c.getHexString(T.SRGBColorSpace);colors.set(key,color);}draw.push({p,z:(p[0].z+p[1].z+p[2].z)/3,color,alpha:f.o.material.opacity});}
 paintWithDepth(ctx,draw,w,h);
 guideLighting.paintGlows(ctx,camera,w,h);
}
let focusPoint=null,savedView=null,cameraHalf=22/zoom;
let greetingStarted=0,greetingFromYaw=0,telescopeTurnStarted=-Infinity;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const motionReduced=()=>paused||motionPreference.matches;
let routeStop=null,crossing=null;
function selectFocus(type){
 if(type==='discussion'&&!motionReduced())telescopeTurnStarted=elapsed;
 if(!type.startsWith('route:'))cancelCrossing();
 if(type==='researcher'&&state.selected!=='researcher'){
  greetingStarted=elapsed;
  greetingFromYaw=vanessa.actor.rotation.y;
 }
 if(!savedView)savedView={angle,elevation,zoom,isOverview:Math.abs(zoom-overviewZoom(w,h))<.001};state.selected=type;angle=overviewAngle;elevation=overviewElevation;
 if(type.startsWith('island:')||type.startsWith('visited:')){const id=Number(type.split(':')[1]),[x,z]=positions[id-1];focusPoint=new T.Vector3(x,.8,z);zoom=id<=3?3.5:2.8;}
 else if(type==='findings'||type==='discussion'||type==='reflection'){
  const object=type==='findings'?lighthouse:type==='reflection'?reflectionDesk:discussionPlatform;
  focusPoint=object.getWorldPosition(new T.Vector3());
  focusPoint.y+=type==='findings'?1.2:.7;
  const panelWidth=!$('#panel').hidden&&w>850?$('#panel').getBoundingClientRect().width:0;
  zoom=Math.min(4.5,44*Math.max(180,w-panelWidth-70)/(h*6.5));
 }
 else if(type==='researcher'){
  focusPoint=vanessa.actor.position.clone();
  focusPoint.y+=.3;
  elevation=.48;
  zoom=8;
 }
 else if(type.startsWith('explorer:')){const boat=routeObjects.get(type.split(':')[1])?.boat;if(boat){
  boat.greetingStarted=motionReduced()?null:elapsed;boat.greetingFromYaw=boat.actor.rotation.y;
  focusPoint=boat.actor.position.clone();focusPoint.y+=.3;elevation=.48;zoom=12;
 }}
 else if(type.startsWith('route:')){focusPoint=null;elevation=overviewElevation;zoom=overviewZoom(w,h);}
 else{focusPoint=null;zoom=overviewZoom(w,h);}
}
function clearFocus(){cancelCrossing();state.selected=null;focusPoint=null;savedView=null;angle=overviewAngle;elevation=overviewElevation;zoom=overviewZoom(w,h);}
function guide(type){state.guide=type;guideLighting.select(type);for(const t of tags)t.el.classList.toggle('guide-focus',type!==null&&t.el.dataset.action===type);$('#about').classList.toggle('guide-focus',type==='about');document.querySelector('[data-open="researcher"]').classList.toggle('guide-focus',type==='researcher');}
function updateCamera(dt=0){
 const reading=!$('#panel').hidden,aspect=w/h;
 const overviewReading=reading&&!focusPoint;
 const panelWidth=reading&&w>850?$('#panel').getBoundingClientRect().width:0;
 const frame=fitMapFrame(w,h,panelWidth,angle,elevation);
 const framedZoom=overviewReading?Math.min(zoom,frame.zoom):zoom;
 const half=22/Math.max(.15,framedZoom),cameraEase=motionReduced()?1:1-Math.exp(-7*dt);
 cameraHalf=T.MathUtils.lerp(cameraHalf,half,cameraEase);
 camera.left=-cameraHalf*aspect;camera.right=cameraHalf*aspect;camera.top=cameraHalf;camera.bottom=-cameraHalf;camera.updateProjectionMatrix();
 const desired=focusPoint?focusPoint.clone():new T.Vector3(...frame.center);
 if(focusPoint&&panelWidth){const offset=cameraHalf*aspect*(panelWidth+28)/w;desired.x+=Math.cos(angle)*offset;desired.z-=Math.sin(angle)*offset;}
 if(reading&&w<=850&&state.selected==='researcher'){
  const sheetTop=$('#panel').getBoundingClientRect().top;
  const headerBottom=$('header').getBoundingClientRect().bottom;
  const visibleCenter=(sheetTop+headerBottom)/2;
  desired.y-=cameraHalf*(1-2*visibleCenter/h)*Math.hypot(1,elevation);
 }
 target.lerp(desired,cameraEase);camera.position.set(target.x+Math.sin(angle)*60,target.y+60*elevation,target.z+Math.cos(angle)*60);camera.lookAt(target);camera.updateMatrixWorld();
}
function resize(){
 const wasOverview=!focusPoint&&Math.abs(zoom-overviewZoom(w,h))<.001;
 w=innerWidth;h=innerHeight;
 if(wasOverview)zoom=overviewZoom(w,h);
 if(savedView?.isOverview)savedView.zoom=overviewZoom(w,h);
 if(renderer)renderer.setSize(w,h);else{surface.width=w;surface.height=h;}updateCamera();}addEventListener('resize',resize);resize();
function shorePosition(id,t,berth){
 const [x,z]=positions[id-1];
 const stops=[
  new T.Vector3(...[port(id,berth)[0],-.18,port(id,berth)[1]]),
  new T.Vector3(x+berth*.39,.62,z+3.1),
  new T.Vector3(x+berth*.55,.88,z+2.3),
  new T.Vector3(x+berth*.66,.88,z+1.45)
 ];
 const n=Math.min(2,Math.floor(t*3)),f=Math.min(1,t*3-n);
 const point=stops[n].clone().lerp(stops[n+1],f);
 if(id===6)point.y-=.8*t;
 return point;
}
function advanceCruiseTime(boat,dt){
 // Map to a sailing-only clock, then back. Avoid subtracting tiny remaining
 // distances at floating-point leg boundaries, which can leave a boat stuck.
 const sailTotal=boat.legs.reduce((sum,leg)=>sum+leg.sailDuration,0);
 const round=Math.floor(boat.travelTime/boat.total),local=boat.travelTime-round*boat.total;
 let sailed=0;
 for(const leg of boat.legs){
  if(local<leg.start+leg.sailDuration+24){sailed+=Math.max(0,Math.min(leg.sailDuration,local-leg.start));break;}
  sailed+=leg.sailDuration;
 }
 const clock=round*sailTotal+sailed+dt,nextRound=Math.floor(clock/sailTotal);
 let offset=clock-nextRound*sailTotal;
 for(const leg of boat.legs){
  if(offset<leg.sailDuration-1e-8)return nextRound*boat.total+leg.start+Math.max(0,offset);
  offset=Math.max(0,offset-leg.sailDuration);
 }
 return (nextRound+1)*boat.total;
}
function move(dt){
 for(const b of boats){
 const selected=(state.selected==='researcher'&&b===vanessa)||((state.selected?.startsWith('route:')||state.selected?.startsWith('explorer:'))&&b===routeObjects.get(state.selected.split(':')[1])?.boat);
 if(b.researcher&&!state.selected&&!motionReduced())b.travelTime+=dt;
 const cruising=!b.researcher&&!selected&&crossing?.boat!==b;
 if(cruising&&!motionReduced())b.travelTime=advanceCruiseTime(b,dt);
 const d=b.travelTime%b.total,l=b.legs.find(s=>d>=s.start&&d<s.start+s.sailDuration+24)||b.legs[0],time=d-l.start;let sailing=time<l.sailDuration;
 b.underway=sailing&&!selected;
 b.from=l.from;b.to=l.to;let walking=false,reading=false;
 if(sailing){const t=T.MathUtils.clamp(time/l.sailDuration,0,1),v=l.curve.getTangentAt(t);b.g.position.copy(l.curve.getPointAt(t));b.restYaw=Math.atan2(v.x,v.z);b.actor.position.copy(b.g.position);b.actor.position.y+=.15;b.actor.rotation.y=b.restYaw;b.stage='Sailing';}
 else{const t=time-l.sailDuration;b.g.position.copy(l.curve.getPointAt(1));b.restYaw=0;let f;if(t<7){f=t/7;walking=true;b.stage='Walking to the reading point';}else if(t<17){f=1;reading=true;b.stage='Reading materials';}else{f=1-(t-17)/7;walking=true;b.stage='Returning to the boat';}b.actor.position.copy(shorePosition(l.to,f,b.berth));b.actor.rotation.y=t<17?Math.PI-.12:-.12;}
 const crossingHere=crossing?.boat===b;
 const harbor=!b.researcher&&l.to===6&&!sailing;
 if(harbor){b.actor.position.copy(b.g.position);b.actor.position.y+=.15;b.actor.rotation.y=Math.PI;sailing=true;b.underway=false;b.stage='At the lighthouse';}
 const read=reading||(selected&&!crossingHere),walk=walking&&(!selected||crossingHere);
 b.g.position.y=-.33+Math.sin(elapsed*1.4+b.phase*10)*.032;b.g.rotation.set(Math.sin(elapsed*1.3+b.phase)*.025,b.restYaw+Math.sin(elapsed*.7)*.025,Math.sin(elapsed*1.2)*.026);
 if(sailing){
  if(b.deck)b.actor.position.copy(b.g.localToWorld(b.deck.clone()));
  else b.actor.position.y=b.g.position.y+.15;
  b.actor.rotation.z=b.g.rotation.z;
 }else{b.actor.rotation.z=walk?Math.sin(elapsed*7)*.015:0;b.actor.position.y+=walk?Math.abs(Math.sin(elapsed*7))*.025:0;}
 b.book.visible=read&&b.researcher&&!b.studyModel;
 const rowing=sailing&&!harbor&&(!selected||crossingHere)&&!motionReduced();
 if(b.oar){
  const stroke=elapsed*4+b.phase*9;
  b.oar.rotation.z=rowing?.31+.22*Math.sin(stroke):0;
  b.oar.rotation.y=rowing?.22*Math.cos(stroke):-1.095;
  b.oar.position.set(rowing?-.465:0,.355,rowing?-.13:-.15);
 }else{
  b.paddle.rotation.set(rowing?Math.sin(elapsed*2)*.45:.9,0,rowing?-.5:1.25);
  b.paddle.position.y=rowing?.25:.04;
 }
 b.feet.forEach((leg,i)=>leg.rotation.x=walk?Math.sin(elapsed*7+i*Math.PI)*.48:sailing&&!b.deck?-.8:0);
 b.arms.forEach((arm,i)=>{arm.rotation.x=read&&b.researcher?-1.12+Math.sin(elapsed*(b.researcher?3:1.2)+i)*.075:walk?Math.sin(elapsed*7+i*Math.PI+Math.PI)*.35:Math.sin(elapsed*2+i)*.25;arm.rotation.z=read&&b.researcher?(i===0?-.25:.25):0;});
 if(selected&&!crossingHere){
  const facing=Math.atan2(camera.position.x-b.actor.position.x,camera.position.z-b.actor.position.z);
  if(b===vanessa&&!motionReduced()){
   const age=elapsed-greetingStarted;
   const turn=T.MathUtils.smoothstep(age,0,.62);
   const difference=Math.atan2(Math.sin(facing-greetingFromYaw),Math.cos(facing-greetingFromYaw));
   b.actor.rotation.y=greetingFromYaw+difference*turn;
   const nod=T.MathUtils.clamp((age-.42)/.66,0,1);
   if(b.studyModel)b.studyModel.rotation.x=.18*Math.sin(Math.PI*nod)**2;
  }else{
   const greetingAge=typeof b.greetingStarted==='number'?elapsed-b.greetingStarted:Infinity;
   const turn=T.MathUtils.smoothstep(greetingAge,0,.6);
   const from=b.greetingFromYaw??facing,difference=Math.atan2(Math.sin(facing-from),Math.cos(facing-from));
   b.actor.rotation.y=from+difference*turn;
   const pose=!b.researcher&&!motionPreference.matches?wavePose(greetingAge):null;
   if(pose&&b.arms[1]){b.arms[1].rotation.x=T.MathUtils.lerp(b.arms[1].rotation.x,pose.x,pose.strength);b.arms[1].rotation.z=pose.z;}
   if(b.studyModel)b.studyModel.rotation.x=0;
  }
  if(!sailing)b.actor.position.y=Math.max(.88,b.actor.position.y);
 }else if(b.studyModel){
  b.studyModel.rotation.x=0;
 }
 const blink=(elapsed+b.phase*7)%5.2;for(const eye of b.eyes)eye.scale.y=blink<.14?.15:1;
 b.head.rotation.x=selected?-.2:read?.2+Math.sin(elapsed*.9)*.04:0;b.head.rotation.y=Math.sin(elapsed*.6+b.phase)*(read?.18:.05);b.book.rotation.x=.18+Math.sin(elapsed*.8)*.045;b.page.rotation.z=read&&b.researcher?Math.max(0,Math.sin(elapsed*.6))*.55:0;
 }
 separateFleet(boats);
}
function animateEnvironment(){
 community.update(elapsed,{reduced:motionPreference.matches});
 compassNeedle.style.transform=`rotate(${compassAngle(elapsed,motionPreference.matches)}deg)`;
 playfulSea.update(elapsed,{reduced:motionPreference.matches,paused,camera});
 const turnAge=elapsed-telescopeTurnStarted;
 telescope.rotation.y=telescopeRestYaw+(turnAge>=0&&turnAge<2.4?.4*Math.sin(Math.PI*turnAge/2.4)**2:0);
for(const {g,phase}of swayPlants){g.rotation.z=Math.sin(elapsed*.75+phase)*.042;g.rotation.x=Math.sin(elapsed*.55+phase)*.032;}for(const{g,phase}of shoreWaves){const t=(elapsed*.16+phase)%1;g.scale.setScalar(1+t*.13);g.material.opacity=(1-t)*.6;}}
const routeLegend=$('#routeLegend');
const legendKeys=routeLegend.querySelectorAll?.('[data-kind]')??[];
function updateRoutes(dt){
 const closeup=state.selected?.startsWith('explorer:')?state.selected.split(':')[1]:null;
 const blend=(current,desired)=>motionReduced()?desired:T.MathUtils.damp(current,desired,7,dt);
 for(const boat of boats){
  const desired=boatEmphasis(state.activeStop,state.activeRoute,boat.routeId,closeup);
  boat.emphasisMaterials??=createFade([boat.g,boat.actor]);
  boat.emphasis=blend(boat.emphasis??1,desired);
  applyFade(boat.emphasisMaterials,boat.emphasis);
  boat.g.visible=boat.emphasis>.008;boat.actor.visible=boat.emphasis>.008;
 }
 // In a character portrait the large cropped buildings become quiet context.
 // Route reading, museum close-ups and the overview retain their normal opacity.
 for(const landmark of [...islands.map(i=>i.islandRoot),lighthouse,discussionPlatform]){
  if(!closeup&&(!landmark.userData.focusMaterials||landmark.userData.focusOpacity===1))continue;
  landmark.userData.focusMaterials??=createFade([landmark]);
  landmark.userData.focusOpacity=blend(landmark.userData.focusOpacity??1,closeup?0:1);
  if(!closeup&&landmark.userData.focusOpacity>.999)landmark.userData.focusOpacity=1;
  landmark.visible=landmark.userData.focusOpacity>.008;
  applyFade(landmark.userData.focusMaterials,landmark.userData.focusOpacity);
 }
 const visibleKinds=new Set(),highlighted=new Set(state.activeStop?.museums??[]);
 for(const tag of tags.filter(t=>t.kind==='museum-label')){const id=Number(tag.el.dataset.action.split(':')[1]);tag.el.classList.toggle('current-station',highlighted.has(id));tag.el.dataset.stop='';}
 for(const [id,r] of routeObjects){
  const guideDemo=state.guide===`image:${id}`;
  const visible=state.guide?guideDemo:(id===state.activeRoute&&!state.selected?.startsWith('explorer:'))||(state.allRoutes&&id!=='guided');
  r.opacity=T.MathUtils.damp(r.opacity,visible?1:0,6,dt);
  const current=state.activeRoute===id&&state.activeStop;
  const currentPairs=new Set(current?sourcePairs(current.museums).map(p=>p.key):[]);
  const allPairs=new Set((r.definition.sourcePairs??[]).map(p=>p.key));
  const voyage=current&&crossing?.boat===r.boat&&r.boat.stage==='Sailing';
  const travelKey=voyage?segmentKey(r.boat.from,r.boat.to):null;
  for(const [key,segment]of r.segments){
   segment.material.userData.guideLit=guideDemo;segment.travelMaterial.userData.guideLit=guideDemo;
   segment.material.color.set(r.definition.color||0x527c79);segment.travelMaterial.color.copy(segment.material.color);
   if(guideDemo){segment.material.color.lerp(new T.Color(0xffe4ad),.45);segment.travelMaterial.color.copy(segment.material.color);}
   segment.material.opacity=r.opacity*(guideDemo?.85:current?(currentPairs.has(key)?.32:allPairs.has(key)?.055:0):(allPairs.has(key)?.25:0));
   segment.travelMaterial.opacity=guideDemo?r.opacity*.25:key===travelKey?r.opacity*.95:0;
  }
  r.arrow.visible=!!travelKey&&r.segments.has(travelKey);
  if(r.arrow.visible){
   const segment=r.segments.get(travelKey),forward=segment.from===r.boat.from,t=.55;
   r.arrow.position.copy(segment.curve.getPointAt(t));r.arrow.position.y=-.18;
   const direction=segment.curve.getTangentAt(t).multiplyScalar(forward?1:-1);
   r.arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());r.arrow.material.opacity=r.opacity;
  }
  r.group.visible=r.opacity>.015;
  if(visible&&!guideDemo){
   visibleKinds.add(r.definition.kind);
   if(!state.activeStop)r.definition.stops.forEach(stop=>highlighted.add(stop));
  }
 }
 for(const {id,rim} of islands){
  rim.visible=state.selected===`island:${id}`||highlighted.has(id);
 }
 routeLegend.hidden=!visibleKinds.size;
 for(const key of legendKeys)key.hidden=!visibleKinds.has(key.dataset.kind);
}
const wp=new T.Vector3(),layoutFlags=createFlagLayout();
function updateLabels(dt=0){
 const reading=!$('#panel').hidden;
 const hideLabels=reading&&document.body.classList.contains('wide-reading');
 const headerBottom=$('header').getBoundingClientRect().bottom;
 const bounds={left:12,right:w-16,top:Math.max(98,headerBottom+8),bottom:h-55};
 const portrait=state.selected?.startsWith('explorer:')?state.selected.split(':')[1]:null;
 const projected=tags.map(t=>{
  t.obj.getWorldPosition(wp);wp.y+=t.height;
  const p=wp.clone().project(camera),ax=(p.x*.5+.5)*w,ay=(-p.y*.5+.5)*h;
  const measuredWidth=t.el.offsetWidth,measuredHeight=t.el.offsetHeight;
  if(measuredWidth&&measuredHeight)t.labelSize={width:measuredWidth,height:measuredHeight};
  const {width,height}=t.labelSize||{width:160,height:38};
  return {t,p,ax,ay,x:ax+(t.screenOffset?.x||0),y:ay+(t.screenOffset?.y||0),width,height};
 });
 const offsets=layoutFlags(projected.filter(f=>f.t.el.dataset.image&&(!portrait||f.t.el.dataset.image===portrait)).map(f=>({...f,id:f.t.el.dataset.image})),dt,{reduced:motionReduced()});
 for(const {t,p,ax,ay,width,height,x:anchorX,y:anchorY} of projected){
  if(portrait&&t.el.dataset.image!==portrait){t.el.hidden=true;if(t.leader)t.leader.hidden=true;continue;}
  const routeContext=!!state.activeStop;
  const currentMuseum=t.kind==='museum-label'&&state.activeStop?.museums?.includes(Number(t.el.dataset.action.split(':')[1]));
  const routeIdentity=routeContext&&(currentMuseum||t.el.dataset.action==='researcher'||t.el.dataset.image===state.activeRoute);
  if(hideLabels&&!routeIdentity){t.el.hidden=true;if(t.leader)t.leader.hidden=true;continue;}
  let x=anchorX,y=anchorY+(offsets.get(t.el.dataset.image)||0);
  x=Math.max(bounds.left+width/2,Math.min(bounds.right-width/2,x));
  y=Math.max(bounds.top+height/2,Math.min(bounds.bottom-height/2,y));
  const box={left:x-width/2,right:x+width/2,top:y-height/2,bottom:y+height/2};
  // Controls stay above moving flags; crossing them never hides a name.
  const hidden=p.z>1||p.x<-1.1||p.x>1.1||(t.el.dataset.action==='reflection'?ay<0:ay<bounds.top-15)||ay>h-35||ax>w+20||ax<0;
  t.el.style.left=x+'px';t.el.style.top=y+'px';t.el.hidden=hidden;
  t.el.classList.toggle('active-flag',t.el.dataset.image===state.activeRoute);
  if(t.leader){
   t.leader.hidden=hidden;
   const ex=Math.max(box.left,Math.min(box.right,ax)),ey=Math.max(box.top,Math.min(box.bottom,ay));
   t.leader.style.left=ax+'px';t.leader.style.top=ay+'px';t.leader.style.width=Math.hypot(ex-ax,ey-ay)+'px';t.leader.style.transform=`rotate(${Math.atan2(ey-ay,ex-ax)}rad)`;
  }
 }
}
function cancelCrossing(){
 // Preserve the present position when a reader closes or changes the panel.
 crossing=null;
 routeStop=null;
}
function nextArrival(boat,id,after){
 const arrivals=boat.legs.filter(leg=>leg.to===id).map(leg=>{
  const arrival=leg.start+leg.sailDuration+8;
  const cycle=Math.max(0,Math.ceil((after-arrival+.001)/boat.total));
  return arrival+cycle*boat.total;
 });
 return Math.min(...arrivals);
}
function beginVoyage(boat,phases){
 const destination=phases.at(-1).to;
 if(motionReduced()){
  boat.travelTime=destination;
  crossing=null;
  move(0);
  focusPoint=null;
  zoom=overviewZoom(w,h);
  return;
 }
 crossing={boat,phases,age:0,destination};
 focusPoint=null;
 zoom=overviewZoom(w,h);
}
function arrivalStatus(){
 return routeStop?.id===6?'Arrived at the lighthouse.':sourceStatus(state.activeStop?.museums??[routeStop.id],museums);
}
function dockExplorer(routeId,id,{restart=false}={}){
 const boat=routeObjects.get(routeId).boat,previous=routeStop;
 if(!restart&&previous?.routeId===routeId&&previous.id===id){
  const status=$('#crossingStatus');
  if(status){status.hidden=false;status.textContent=crossing?crossing.phases.at(-1).label:arrivalStatus();}
  return;
 }
 cancelCrossing();
 const from=boat.travelTime,phases=[];
 if(restart){
  const leg=boat.legs.find(leg=>leg.to===6);
  const homeStart=leg.start+leg.sailDuration;
  const local=from%boat.total;
  const atHome=local>=homeStart&&local<homeStart+24;
  const home=atHome?from:nextArrival(boat,6,from);
  if(!atHome)phases.push({from,to:home,duration:3.4,label:'Returning to the lighthouse'});
  phases.push({from:home,to:home,duration:1.1,label:'Departing from the lighthouse'});
  const destination=nextArrival(boat,id,home);
  phases.push({from:home,to:destination,duration:3.4,label:'Sailing from the lighthouse to '+museums[id-1].short});
 }else{
  phases.push({from,to:nextArrival(boat,id,from),duration:3.2,label:id===6?'Returning to the lighthouse':'Sailing to '+museums[id-1].short});
 }
 routeStop={routeId,id};
 beginVoyage(boat,phases);
 if(!crossing){const status=$('#crossingStatus');if(status){status.hidden=false;status.textContent=arrivalStatus();}}
}
function advanceCrossing(dt){
 if(!crossing)return;
 const voyage=crossing,status=$('#crossingStatus');
 voyage.age+=dt;
 let age=voyage.age;
 let phase=voyage.phases[0];
 for(const item of voyage.phases){
  phase=item;
  if(age<item.duration)break;
  age-=item.duration;
 }
 const duration=voyage.phases.reduce((total,item)=>total+item.duration,0);
 if(motionReduced()||voyage.age>=duration){
  voyage.boat.travelTime=voyage.destination;
  crossing=null;zoom=overviewZoom(w,h);
  if(status){status.hidden=false;status.textContent=arrivalStatus();}
  return;
 }
 const progress=T.MathUtils.smoothstep(age,0,phase.duration);
 voyage.boat.travelTime=T.MathUtils.lerp(phase.from,phase.to,progress);
 if(status){status.hidden=false;status.textContent=phase.label;status.dataset.phase=phase.label;}
 zoom=overviewZoom(w,h);
}
const ui=initializeUI({state,onSelect:selectFocus,onClose:clearFocus,onGuide:guide,onDock:dockExplorer});
function animate(now){
 requestAnimationFrame(animate);
 if(!assetsReady||now-last<(fallback?90:25))return;
 const frameSeconds=(now-last)/1000;
 const dt=Math.min(frameSeconds,.2);
 last=now;
 if(!motionReduced())elapsed+=dt;
 const followedBoat=crossing?.boat;
 advanceCrossing(frameSeconds);
 move(motionReduced()?0:dt);
 if(followedBoat)focusPoint=null;
 if(state.selected?.startsWith('explorer:')){const b=routeObjects.get(state.selected.split(':')[1])?.boat;if(b){focusPoint=b.actor.position.clone();focusPoint.y+=.3;}}
 animateEnvironment();
 guideLighting.update(dt,elapsed,motionReduced());
 updateRoutes(dt);
 updateCamera(dt);
 scene.updateMatrixWorld(true);
 renderer?renderer.render(scene,camera):paint();
 updateLabels(dt);
 if(firstFrame){
  document.body.classList.remove('scene-loading');
  firstFrame=false;
 }
}
requestAnimationFrame(animate);
// Pointer movement cancels a pick; it never changes the camera.
const pointers=new Map();let moved=false;
surface.addEventListener('pointerdown',e=>{if(pointers.size===0)moved=false;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>1)moved=true;surface.setPointerCapture(e.pointerId);});
surface.addEventListener('pointermove',e=>{const start=pointers.get(e.pointerId);if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)moved=true;});
surface.addEventListener('pointerup',e=>{if(pointers.size===1&&!moved){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/w*2-1,-e.clientY/h*2+1),camera);let best;for(const p of picks){const hit=ray.intersectObject(p.obj,true).find(hit=>isVisible(hit.object));if(hit&&(!best||hit.distance<best.distance))best={distance:hit.distance,action:p.action};}if(best)ui.open(best.action);}pointers.delete(e.pointerId);});
surface.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);moved=true;});
$('.brand').onclick=e=>{e.preventDefault();if(!$('#panel').hidden)ui.close();clearFocus();};
function syncMotionControl(){
 const button=$('#motion');
 button.textContent=motionReduced()?'▶':'Ⅱ';
 button.setAttribute('aria-label',motionReduced()?'Resume animation':'Pause animation');
 button.disabled=motionPreference.matches;
 $('#motionText').textContent=motionPreference.matches?'Reduced motion':paused?'Motion paused':'Exploration in motion';
 document.body.classList.toggle('motion-paused',motionReduced());
}
$('#motion').onclick=()=>{paused=!paused;syncMotionControl();};
motionPreference.addEventListener('change',syncMotionControl);
syncMotionControl();
for(const b of document.querySelectorAll('[data-time]'))b.onclick=()=>{mode=b.dataset.time;document.body.classList.toggle('night',mode==='night');document.body.style.background=mode==='night'?'#284752':mode==='sunset'?'#d9bdab':'#b9dbd6';sun.color.set(mode==='sunset'?0xffb578:mode==='night'?0x8fb4d5:0xffecd0);sun.intensity=mode==='night'?1:3;for(const c of [0x8eafa6,0x8caaa3,0xf3dfaa]){const m=mats.get(c);if(m){m.color.set(mode==='night'?0xffcf78:c);m.emissive.set(mode==='night'?0xb96e20:0);m.emissiveIntensity=.45;}}for(const x of document.querySelectorAll('[data-time]')){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b);}};
