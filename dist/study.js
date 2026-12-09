import * as T from './vendor/three.module.js';
import {loadFigure} from './figure.js';
const $=s=>document.querySelector(s);let canvas=$('#model');const region=$('#viewer');
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
const stage=new T.Group();scene.add(stage);
let renderer,context;
try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
}catch{
 const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;context=canvas.getContext('2d');
}
scene.add(new T.HemisphereLight(0xfff4e3,0x6d827b,2.2));
const key=new T.DirectionalLight(0xffede0,2.65);key.position.set(-2.5,4,3);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.014;scene.add(key);
const rim=new T.DirectionalLight(0xc8e0eb,.8);rim.position.set(2,3,-2);scene.add(rim);
const ground=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({opacity:.19}));ground.rotation.x=-Math.PI/2;ground.position.y=-.005;ground.receiveShadow=true;scene.add(ground);
let target=0,actual=0,drag=false,lastX=0,spin=false,ready=false;
function cameraSize(){
 const {clientWidth:w,clientHeight:h}=region;if(!w||!h)return;
 const half=1.22/Number($('#zoom').value);camera.left=-half*w/h;camera.right=-camera.left;camera.top=half;camera.bottom=-half;
 camera.position.set(0,1.36,4.2);camera.lookAt(0,.80,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();renderedAngle=NaN;if(renderer)renderer.setSize(w,h,false);else{canvas.width=w;canvas.height=h;}
}
new ResizeObserver(cameraSize).observe(region);$('#zoom').oninput=cameraSize;
for(const b of document.querySelectorAll('[data-face]'))b.onclick=()=>{
 spin=false;$('#spin').setAttribute('aria-pressed','false');
 const next=Number(b.dataset.face)*Math.PI/180;
 target=next+Math.round((actual-next)/(2*Math.PI))*2*Math.PI;
 for(const c of document.querySelectorAll('[data-face]'))c.setAttribute('aria-pressed',String(c===b));
};
$('#spin').onclick=()=>{spin=!spin;$('#spin').setAttribute('aria-pressed',String(spin));if(spin)clearAngle();};
function clearAngle(){for(const b of document.querySelectorAll('[data-face]'))b.setAttribute('aria-pressed','false');}
canvas.onpointerdown=e=>{drag=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);spin=false;$('#spin').setAttribute('aria-pressed','false');clearAngle();};
canvas.onpointermove=e=>{if(drag){target+=(e.clientX-lastX)*.012;lastX=e.clientX;}};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=false;};
let faces=[];
function cacheFaces(model){
 model.updateMatrixWorld(true);
 model.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const {position,normal:normals}=mesh.geometry.attributes,index=mesh.geometry.index;
  const normalMatrix=new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for(let i=0;i<(index?.count??position.count);i+=3){
   const points=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(position,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));
   const normal=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
   const shading=[0,1,2].reduce((sum,j)=>sum.add(new T.Vector3().fromBufferAttribute(normals,index?index.getX(i+j):i+j).applyNormalMatrix(normalMatrix)),new T.Vector3()).normalize();
   faces.push({points,normal,shading,color:mesh.material.color});
  }
 });
}
const up=new T.Vector3(0,1,0), direction=new T.Vector3(-.4,.78,.55).normalize(), toward=new T.Vector3(0,.13,1).normalize();
function paint(){
 const w=canvas.width,h=canvas.height,draw=[],colorMap=new Map();
 context.clearRect(0,0,w,h);
 const foot=new T.Vector3(0,0,0).project(camera), x=(foot.x+1)*w/2,y=(1-foot.y)*h/2;
 context.fillStyle='#26443b24';context.beginPath();context.ellipse(x,y+2,h*.084,h*.014,0,0,Math.PI*2);context.fill();
 for(const face of faces){
  const normal=face.normal.clone().applyAxisAngle(up,actual);
  if(normal.dot(toward)<=0)continue;
  const pts=face.points.map(v=>v.clone().applyAxisAngle(up,actual).project(camera));
  const shade=Math.round((.73+.39*Math.max(0,face.shading.clone().applyAxisAngle(up,actual).dot(direction)))*36)/36;
  const key=face.color.getHex()+':'+shade;
  if(!colorMap.has(key))colorMap.set(key,'#'+face.color.clone().multiplyScalar(shade).getHexString());
  draw.push({pts,z:(pts[0].z+pts[1].z+pts[2].z)/3,color:colorMap.get(key)});
 }
 draw.sort((a,b)=>b.z-a.z);
 for(const f of draw){
  context.beginPath();
  f.pts.forEach((p,i)=>{const x=(p.x+1)*w/2,y=(1-p.y)*h/2;if(i===0)context.moveTo(x,y);else context.lineTo(x,y);});
  context.closePath();context.fillStyle=context.strokeStyle=f.color;context.lineWidth=.35;context.fill();context.stroke();
 }
}
let renderedAngle=NaN,renderedWidth=0,renderedHeight=0;
function frame(){
 if(!renderer)requestAnimationFrame(frame);
 if(!ready||region.hidden)return;
 if(spin)target+=.012;
 actual+=(target-actual)*.22;
 stage.rotation.y=actual;
 if(renderer){renderer.render(scene,camera);return;}
 if(renderedWidth!==canvas.width||renderedHeight!==canvas.height||!(Math.abs(renderedAngle-actual)<.001)){
  paint();renderedWidth=canvas.width;renderedHeight=canvas.height;renderedAngle=actual;
 }
}
loadFigure().then(model=>{stage.add(model);if(context)cacheFaces(model);ready=true;$('#status').hidden=true;cameraSize();}).catch(e=>{$('#status').textContent=e.message;});
if(renderer)renderer.setAnimationLoop(frame);else requestAnimationFrame(frame);
