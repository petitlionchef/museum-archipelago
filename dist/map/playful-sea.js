// Decorative sea light only. All clocks come from the map elapsed time.
export function buildPlayfulSea({T,scene,mesh,geo,ball,box,lighthouse,avoid=[]}){
 const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:false,side:T.DoubleSide});
 function decoration(object){object.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.raycast=()=>{};o.userData.keepFlatShading=true;}});return object;}
 function triangles(key,vertices){return geo(key,()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return g;});}
 const streaks=[],streakMaterials=Array.from({length:6},(_,i)=>basic(i%2?0xfff6d8:0xf6fbf1,.12));
 let seed=918;const rand=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
 for(let i=0;i<66;i++){
  let x,z;for(let tries=0;tries<100;tries++){x=-26+rand()*52;z=-17+rand()*39;if((Math.abs(x)>13||z>12||i%4===0)&&avoid.every(([ax,az])=>Math.hypot(x-ax,z-az)>4.2)&&Math.hypot(x,z)>3.2)break;}
  const m=box(x,-.49,z,.5+rand()*1.1,.012,.025+rand()*.02,0xf6fbf1,scene);m.material=streakMaterials[i%6];decoration(m);streaks.push({m,x,phase:(i%6)*Math.PI/3});
 }
 // Attach to the existing 1.2-scaled landmark, including light height and reach.
 const lamp=lighthouse.getObjectByName('Lighthouse lantern');lamp.material=lamp.material.clone();lamp.material.color.setHex(0xf3dfaa);lamp.material.emissive.setHex(0xffd98a);lamp.material.emissiveIntensity=.8;lamp.castShadow=false;
 const beamRoot=new T.Group();beamRoot.position.y=2.3;lighthouse.add(beamRoot);
 for(const sign of [-1,1]){const beam=mesh(triangles('lighthouse-beam',[0,0,0,3.3,-.22,-.48,3.3,-.22,.48]),0xfff2c4,0,0,0,beamRoot);beam.rotation.y=sign===1?0:Math.PI;beam.material=basic(0xfff2c4,.13);}
 const halo=new T.Group();halo.position.y=2.3;lighthouse.add(halo);
 for(let i=0;i<7;i++){const disc=mesh(geo('lighthouse-halo-'+i,()=>new T.CircleGeometry(.22+i*.045,24)),0xfff2c4,0,0,i*.0003,halo);disc.material=basic(0xfff2c4,.025);}
 decoration(beamRoot);decoration(halo);
 function update(time,{reduced=false,paused=false,camera=null}={}){
  streakMaterials.forEach((mat,i)=>{mat.opacity=.04+.92*Math.max(0,Math.sin(time*.9+i*Math.PI/3))**2;});
  streaks.forEach(({m,x,phase})=>{m.position.x=x+Math.sin(time*.45+phase)*.25;m.scale.x=.6+.4*Math.max(0,Math.sin(time*.9+phase))**2;});
  const intensity=paused||reduced?.8:.8+.2*Math.sin(time*Math.PI/2);
  lamp.material.emissiveIntensity=intensity;
  beamRoot.visible=true;beamRoot.rotation.y=reduced?0:time*Math.PI/6;
  halo.visible=true;halo.children.forEach(m=>m.material.opacity=.025*(intensity/.8));
  if(camera){const parentRotation=lighthouse.getWorldQuaternion(new T.Quaternion());halo.quaternion.copy(parentRotation.invert().multiply(camera.quaternion));}
 }
 return {roots:[...streaks.map(x=>x.m),lamp,beamRoot,halo],update};
}
