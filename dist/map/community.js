import {coastProfile} from './coastal-motion.js';
// Generic childhood settings provide context, not additional research cases.
export function buildCommunity({T,scene,mesh,geo,box,cyl,ball,line,tree}){
 const moving=[],waves=[],g=new T.Group();g.position.set(-4,.03,-22.5);scene.add(g);
 const samples=Array.from({length:66},(_,i)=>-23+49*i/65);
 const shape=new T.Shape();shape.moveTo(-23,5);shape.lineTo(25,5);shape.lineTo(26,-coastProfile(26).inland);
 for(const x of [...samples].reverse())shape.lineTo(x,-coastProfile(x).inland);shape.closePath();
 const ground=mesh(new T.ShapeGeometry(shape),0xa7b598,0,0,0,g);ground.rotation.x=-Math.PI/2;
 function band(name,inner,outer,color,material=null,range=null){
  const vertices=[],xs=range?[range[0],...samples.filter(x=>x>range[0]&&x<range[1]),range[1]]:samples;
  for(let i=0;i<xs.length-1;i++){
   const a=xs[i],b=xs[i+1],pa=coastProfile(a),pb=coastProfile(b);
   const A=inner(a,pa),B=inner(b,pb),C=outer(a,pa),D=outer(b,pb);
   vertices.push(a,...A,b,...D,b,...B,a,...A,a,...C,b,...D);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
  const m=mesh(geometry,color,0,0,0,g);m.name=name;m.castShadow=false;m.receiveShadow=false;if(material)m.material=material;return m;
 }
 const edge=p=>p.waterline-.22;
 const dryEnd=p=>p.inland+(edge(p)-p.inland)*.7;
 band('Dry beach',(x,p)=>[.002,p.inland],(x,p)=>[-.14,dryEnd(p)],0xe8d7b2);
 band('Wet sand',(x,p)=>[-.14,dryEnd(p)],(x,p)=>[-.52,edge(p)],0xcec5a5);
 // Shallow water stays inside the old coast, so Chicago's channel never narrows.
 for(let j=0;j<4;j++){
  const material=new T.MeshBasicMaterial({color:0xc5e5d7,transparent:true,opacity:.34-j*.075,depthWrite:false,side:T.DoubleSide});
  band('Shallow water '+j,(x,p)=>[-.515,edge(p)+.22*j/4],(x,p)=>[-.515,edge(p)+.22*(j+1)/4],0xc5e5d7,material);
 }
 // Two visible side stretches; keep the water immediately north of Chicago quiet.
 for(const [left,right]of[[-22,-11],[12,24]]){
  const material=new T.MeshBasicMaterial({color:0xe6f1df,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide});
  const wave=band('Coastal wash '+left,(x,p)=>[-.51,p.waterline-.13],(x,p)=>[-.51,p.waterline-.08],0xe6f1df,material,[left,right]);
  waves.push({g:wave,phase:left});
 }
 // Preserve the existing path and all buildings/equipment.
 line([-21,2],[23,2],.42,0xd9d4bb,.07,g);
 // A few low stones and grass tufts on the exposed side stretches.
 for(const x of[-21.5,-12.2,12.7,21.2]){
  const p=coastProfile(x),z=p.inland-.15;
  const stone=ball(x,.08,z,.14,0xb9bca6,g);stone.scale.set(1.4,.5,.8);stone.castShadow=false;
  for(let j=0;j<3;j++)cyl(x+.3+j*.08,.1,z-.08,.009,.016,.19+j*.025,0x9eae8c,4,g);
 }
 const school=new T.Group();school.position.set(-15,.08,-.5);g.add(school);
 box(0,1.05,0,5.8,2.1,2.5,0xc8b49b,school);box(0,2.17,0,6.15,.18,2.8,0x81928a,school);box(0,1.3,.04,1.6,2.6,2.65,0xe3d4b8,school);box(0,2.66,.04,1.85,.16,2.85,0xa58166,school);
 for(const x of[-2.3,-1.55,1.55,2.3])for(const y of[.7,1.55]){box(x,y,1.27,.49,.52,.035,0x8ca9a2,school);box(x,y-.3,1.31,.59,.045,.1,0xe6d9bd,school);}
 box(0,.55,1.4,.78,1.1,.05,0x647f7a,school);box(0,1.28,1.55,1.15,.08,.5,0xa58166,school);for(let j=0;j<3;j++)box(0,.03-j*.05,1.5+j*.15,1.4+j*.15,.1,.3,0xe5d9be,school);
 // A clock over the entrance suggests a school without borrowing a real identity.
 const clock=cyl(0,2.04,1.41,.25,.25,.045,0xf0e7cc,12,school);clock.rotation.x=Math.PI/2;box(0,2.09,1.445,.025,.16,.02,0x677d75,school);const hand=box(.065,2.02,1.45,.14,.025,.02,0x677d75,school);hand.rotation.z=-.3;
 // A quiet court: pale painted markings, no wireframe geometry.
 const court=new T.Group();court.position.set(-7,.09,-.3);g.add(court);box(0,0,0,5.6,.03,3.5,0xa7b5a5,court);
 for(const x of[-2.5,2.5])line([x,-1.45],[x,1.45],.04,0xeee5cf,.035,court);for(const z of[-1.45,0,1.45])line([-2.5,z],[2.5,z],.04,0xeee5cf,.035,court);
 const centre=mesh(new T.RingGeometry(.42,.46,24),0xeee5cf,0,.04,0,court);centre.rotation.x=-Math.PI/2;
 for(const x of[-2.75,2.75]){for(let j=0;j<3;j++)cyl(x,.21,-1.5+j*1.5,.022,.022,.42,0xa9b4a0,5,court);line([x,-1.5],[x,1.5],.025,0xa9b4a0,.41,court);}
 // Two separate, recognisable pieces of play equipment.
 function rod(a,b,r,color,parent){const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start),m=mesh(new T.CylinderGeometry(r,r,delta.length(),6),color,...start.clone().add(end).multiplyScalar(.5).toArray(),parent);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;}
 const play=new T.Group();play.position.set(5,.09,-.3);g.add(play);box(.3,0,-.15,9.3,.04,5.5,0xc4c6aa,play);
 const timber=0xb39a76,railColor=0xd7c8a6;
 // A roofed platform, stairs behind it, and a slide that meets the ground.
 for(const x of[-2.58,-1.42])for(const z of[-.85,.25])cyl(x,.56,z,.055,.055,1.12,timber,6,play);
 box(-2,1.12,-.3,1.4,.12,1.35,0xd6bc8f,play);
 for(const x of[-2.63,-1.37]){for(const z of[-.85,.25])cyl(x,1.5,z,.04,.04,.7,timber,6,play);box(x,1.78,-.3,.055,.06,1.2,railColor,play);box(x,1.49,-.3,.045,.045,1.2,railColor,play);}
 const roof=cyl(-2,2.07,-.3,0,1.02,.52,0xc38f6d,4,play);roof.rotation.y=Math.PI/4;
 for(let j=0;j<6;j++){const height=(j+1)*.18;box(-2,height/2,-2.55+j*.27,.77,height,.29,0xd8c6a1,play);}
 for(const x of[-2.44,-1.56])rod([x,.42,-2.67],[x,1.51,-1.06],.025,railColor,play);
 const slide=box(-2,.64,1.03,.69,.08,2.22,0x88aaa0,play);slide.rotation.x=.52;
 for(const x of[-2.39,-1.61]){const side=box(x,.76,1.03,.045,.17,2.22,0xa9bbaa,play);side.rotation.x=.52;}
 box(-2,.1,2.03,.8,.08,.35,0x88aaa0,play);
 // The swing is structurally separate, with two A-frames and two seats.
 for(const x of[1.25,4.05]){rod([x,.03,-1.1],[x,1.87,-.3],.045,timber,play);rod([x,.03,.5],[x,1.87,-.3],.045,timber,play);rod([x,.65,-.82],[x,.65,.22],.027,railColor,play);}
 rod([1.05,1.87,-.3],[4.25,1.87,-.3],.06,timber,play);
 for(const [i,x]of[2,3.3].entries()){
  const hinge=new T.Group();hinge.name="Wind swing "+(i+1);hinge.position.set(x,1.81,-.3);play.add(hinge);
  for(const dx of[-.23,.23])rod([dx,0,0],[dx,-1.38,0],.014,0xb5bca7,hinge);
  box(0,-1.41,0,.59,.065,.33,0x8fa99a,hinge);moving.push({g:hinge,kind:'swing',phase:i*1.8});
 }
 // A playful stamp desk by the coastal path, separate from the swing's reach.
 const stampDesk=new T.Group();stampDesk.name='Reflection stamp desk';stampDesk.position.set(12,.06,1.9);g.add(stampDesk);
 const deskWood=0xc69a73,deskTeal=0x81aaa1;
 box(0,.88,0,2.75,.17,1.38,deskTeal,stampDesk);box(0,.98,0,2.48,.035,1.16,0xf6ebd1,stampDesk);
 for(const x of[-1.08,1.08])for(const z of[-.45,.45])box(x,.42,z,.13,.84,.13,deskWood,stampDesk);
 const inkColors=[0x347572,0xc27e60,0x86739f,0xd7ad48,0x738c48,0x5c8ba1];
 for(let j=0;j<6;j++){const x=-1.02+j*.37;box(x,1.07,-.2,.29,.15,.28,inkColors[j],stampDesk);cyl(x,1.2,-.2,.055,.065,.18,inkColors[j],8,stampDesk);ball(x,1.35,-.2,.13,inkColors[j],stampDesk);}
 for(let j=0;j<2;j++){const paper=box(-.45+j*.73,1.02,.34,.56,.025,.36,0xfffaf0,stampDesk);paper.rotation.y=j?-.14:.12;}
 cyl(1.08,1.16,.38,.025,.035,.35,0x9e7d56,6,stampDesk);const deskLamp=ball(1.08,1.4,.38,.14,0xf6dfa4,stampDesk);deskLamp.name='Reflection desk lamp';cyl(1.08,1.55,.38,0,.22,.16,0xd4ae58,8,stampDesk);
 // Leave breathing room along the path rather than another climbing frame.
 for(const x of[10.3,10.8,11.3]){cyl(x,.19,-.6,.18,.15,.32,0xc4a582,7,g);ball(x,.43,-.6,.22,0xa2b18f,g);}
 box(16,.35,1.2,1.7,.09,.55,0xa68c6b,g);box(16,.67,1,1.7,.5,.06,0xa68c6b,g);for(const x of[15.4,16.6])box(x,.17,1.2,.08,.35,.4,0x7e8f7a,g);
 for(const[x,z]of[[-21,-2],[-5,-2],[.1,-2],[15,-1.9],[20,-1],[22,1]]){const grove=new T.Group();grove.position.set(x,-.84,z);g.add(grove);tree(0,0,.85,grove);const crown=grove.children[0]?.children.find(n=>n.isGroup);if(crown&&moving.filter(x=>x.kind==='tree').length<3)moving.push({g:crown,kind:'tree',phase:x*.3});}
 return {stampDesk,roots:[...moving.map(x=>x.g),...waves.map(x=>x.g)],update(time,{reduced=false}={}){
  for(const {g,kind,phase}of moving){g.rotation.x=reduced?0:Math.sin(time*(kind==='swing'?.72:.5)+phase)*(kind==='swing'?.13:.036);if(kind==='tree')g.rotation.z=reduced?0:Math.sin(time*.38+phase)*.024;}
  for(const {g,phase}of waves){g.position.z=reduced?0:-.025*(1+Math.sin(time*.55+phase));g.material.opacity=reduced?.25:.15+.2*(.5+.5*Math.sin(time*.55+phase));}
 }};
}
