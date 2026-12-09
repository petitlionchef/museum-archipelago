import * as T from './vendor/three.module.js';
import {loadFigure} from './figure.js';
import {createDepthPainter} from './map/depth-painter.js';

const canvas=document.getElementById('boat');
const still=document.getElementById('still');
const status=document.getElementById('boat-status');
const rotate=document.getElementById('rotate');
const render=document.getElementById('render');
const context=canvas.getContext('2d');
const paint=createDepthPainter();
const camera=new T.OrthographicCamera(-2,2,2,-2,.01,30);
// The initial view matches the Blender studio camera and its 1100 × 880 framing.
const studioTarget=new T.Vector3(-.10,.18,-.03);
const studioOffset=new T.Vector3(-3.85,3.85,-4.6).sub(studioTarget);
const studioDistance=Math.hypot(studioOffset.x,studioOffset.z);
const keyLight=new T.Vector3(-3.8,5.3,-1.2).normalize();
const fillLight=new T.Vector3(3,3,-3.1).normalize();
const neutral=new T.Color(0xc4c6bf);
const viewing=new T.Vector3();
const faces=[];
let angle=Math.atan2(studioOffset.x,studioOffset.z),tilt=studioOffset.y/studioDistance;
let modelPromise,drag,frame;

function loadModel(){
 return loadFigure(new URL('./boat.glb',import.meta.url)).then(model=>{
  model.updateMatrixWorld(true);
  model.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const {position,normal}=mesh.geometry.attributes,index=mesh.geometry.index;
   const normalMatrix=new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
   for(let i=0;i<(index?.count??position.count);i+=3){
    const vertices=[i,i+1,i+2].map(n=>index?index.getX(n):n);
    const p=vertices.map(n=>new T.Vector3().fromBufferAttribute(position,n).applyMatrix4(mesh.matrixWorld));
    const faceNormal=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
    const shading=vertices.reduce((sum,n)=>sum.add(new T.Vector3().fromBufferAttribute(normal,n)),new T.Vector3()).applyNormalMatrix(normalMatrix);
    const energy=.69+.43*Math.max(0,keyLight.dot(shading))+.16*Math.max(0,fillLight.dot(shading));
    const color='#'+mesh.material.color.clone().multiplyScalar(energy).lerp(neutral,.13).getHexString();
    faces.push({p,faceNormal,color});
   }
  });
 });
}
function drawShadow(width,height){
 const outline=[[-.50,-.28],[-.41,-.89],[-.1,-1.21],[.18,-1.15],[.43,-.69],[.52,.1],[.37,.95],[.09,1.24],[-.22,1.09],[-.42,.61]];
 context.save();
 context.filter='blur('+Math.max(4,height*.014)+'px)';
 context.fillStyle='#334c4052';
 context.beginPath();
 for(const [i,[x,z]] of outline.entries()){
  const p=new T.Vector3(x+.12,-.025,z+.04).project(camera);
  const sx=(1+p.x)*width/2,sy=(1-p.y)*height/2;
  if(i===0)context.moveTo(sx,sy);else context.lineTo(sx,sy);
 }
 context.closePath();
 context.fill();
 context.restore();
}
function draw(){
 if(canvas.hidden||!faces.length)return;
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(!width||!height)return;
 canvas.width=width;
 canvas.height=height;
 const aspect=width/height,half=1.30*Math.max(1,1.25/aspect);
 camera.left=-half*aspect;camera.right=half*aspect;
 camera.top=half;camera.bottom=-half;
 camera.position.set(Math.sin(angle)*studioDistance,tilt*studioDistance,Math.cos(angle)*studioDistance).add(studioTarget);
 camera.lookAt(studioTarget);
 camera.updateProjectionMatrix();
 camera.updateMatrixWorld();
 viewing.copy(camera.position).sub(studioTarget).normalize();
 const drawFaces=[];
 for(const face of faces){
  if(face.faceNormal.dot(viewing)<=0)continue;
  const p=face.p.map(v=>v.clone().project(camera));
  drawFaces.push({p,color:face.color,alpha:1});
 }
 drawShadow(width,height);
 paint(context,drawFaces,width,height);
}
function redraw(){
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(draw);
}
function switchView(is3d){
 canvas.hidden=!is3d;
 still.hidden=is3d;
 rotate.setAttribute('aria-pressed',String(is3d));
 render.setAttribute('aria-pressed',String(!is3d));
 status.textContent=is3d?'拖曳船身，或用方向鍵旋轉。':'';
 if(is3d)redraw();
}
render.onclick=()=>switchView(false);
rotate.onclick=async()=>{
 rotate.disabled=true;
 status.textContent='載入 3D 模型中…';
 try{
  modelPromise??=loadModel();
  await modelPromise;
  switchView(true);
 }catch{
  faces.length=0;
  modelPromise=null;
  status.textContent='3D 模型暫時無法載入，仍可查看渲染圖。';
 }finally{
  rotate.disabled=false;
 }
};
canvas.addEventListener('pointerdown',e=>{
 drag={x:e.clientX,y:e.clientY};
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(!drag)return;
 angle-=(e.clientX-drag.x)*.012;
 tilt=T.MathUtils.clamp(tilt+(e.clientY-drag.y)*.009,.12,2.5);
 drag={x:e.clientX,y:e.clientY};
 redraw();
});
canvas.addEventListener('lostpointercapture',()=>{drag=null;});
canvas.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='ArrowLeft')angle-=.17;
 if(e.key==='ArrowRight')angle+=.17;
 if(e.key==='ArrowUp')tilt=Math.min(2.5,tilt+.12);
 if(e.key==='ArrowDown')tilt=Math.max(.12,tilt-.12);
 redraw();
});
new ResizeObserver(redraw).observe(canvas.parentElement);
