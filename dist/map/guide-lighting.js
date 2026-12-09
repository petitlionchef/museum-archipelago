// Guide-only lighting. Original materials are restored on exit; no geometry changes.
export function createGuideLighting(T,{sun,sky,surface,body}){
 let target=null,night=0;const entries=[],beacons=[];
 const daySun=new T.Color(0xffecd0),moonSun=new T.Color(0x8fb4d5),warm=new T.Color(0xffd390);
 const dayTop=new T.Color('#d8e9dd'),dayBottom=new T.Color('#a6cfca'),nightTop=new T.Color('#294653'),nightBottom=new T.Color('#173842');
 // Only optical surfaces emit light. Structural materials are never recoloured.
 function register(action,roots){for(const root of roots)root.traverse(node=>{
  if(!node.isMesh||!node.material?.emissive||! /^(Atrium glass|Glazed panel|Curved gallery glazing|Glass lantern|Courtyard lantern|Lighthouse lantern|Reflection desk lamp)(\.|$)/.test(node.name||node.parent?.name||''))return;
  node.material=node.material.clone();entries.push({action,node,base:node.material.emissive.clone(),strength:node.material.emissiveIntensity,weight:0});
 });}
 let haloTexture;
 function beacon(action,parent,position,size=.7,intensity=1.4){
  if(!haloTexture){const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,236,179,.8)');g.addColorStop(.18,'rgba(255,215,139,.3)');g.addColorStop(1,'rgba(255,215,139,0)');c.fillStyle=g;c.fillRect(0,0,64,64);haloTexture=new T.CanvasTexture(canvas);}
  const glow=new T.Sprite(new T.SpriteMaterial({map:haloTexture,color:0xffedbf,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));glow.position.set(...position);glow.scale.set(size,size,1);parent.add(glow);
  const light=new T.PointLight(0xffd69a,0,2.6,2);light.position.copy(glow.position);parent.add(light);
  beacons.push({action,glow,light,intensity,weight:0,size});
 }
 function paintGlows(ctx,camera,w,h){for(const b of beacons){if(b.weight<.01)continue;const p=b.glow.getWorldPosition(new T.Vector3()).project(camera);if(Math.abs(p.x)>1||Math.abs(p.y)>1||Math.abs(p.z)>1)continue;const scale=b.glow.getWorldScale(new T.Vector3()).x,r=scale/(camera.top-camera.bottom)*h*.5,x=(p.x+1)*w/2,y=(1-p.y)*h/2;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,235,173,${b.weight*.5})`);g.addColorStop(.25,`rgba(255,213,132,${b.weight*.18})`);g.addColorStop(1,'rgba(255,213,132,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}}
 function select(action){target=action;body.classList.toggle('guide-night',!!action);}
 function update(dt,elapsed,reduced){
  const desired=target?1:0;night=reduced?desired:T.MathUtils.damp(night,desired,4,dt);if(Math.abs(night-desired)<.002)night=desired;
  sun.color.copy(daySun).lerp(moonSun,night);sun.intensity=T.MathUtils.lerp(3,.55,night);sky.intensity=T.MathUtils.lerp(2,.4,night);
  const top=dayTop.clone().lerp(nightTop,night),bottom=dayBottom.clone().lerp(nightBottom,night);
  surface.style.background=night?`linear-gradient(${top.getStyle()},${bottom.getStyle()})`:'';surface.style.backgroundBlendMode=night?'normal':'';
  for(const b of beacons){const desired=b.action===target?1:0;b.weight=reduced?desired:T.MathUtils.damp(b.weight,desired,7,dt);if(Math.abs(b.weight-desired)<.002)b.weight=desired;b.glow.material.opacity=b.weight*.7;b.light.intensity=b.weight*b.intensity;}
  for(const e of entries){const desired=e.action===target?1:0,old=e.weight;e.weight=reduced?desired:T.MathUtils.damp(e.weight,desired,7,dt);if(Math.abs(e.weight-desired)<.002)e.weight=desired;e.node.userData.guideGlow=e.weight;if(!old&&!e.weight)continue;
   e.node.material.emissive.copy(e.base).lerp(warm,e.weight);e.node.material.emissiveIntensity=T.MathUtils.lerp(e.strength,.85+(reduced?0:.1*Math.sin(elapsed*1.6)),e.weight);
  }
 }
 return {register,beacon,paintGlows,select,update,get night(){return night;}};
}
