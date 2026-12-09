// Architectural studies for three placeholder islands; not real museum reconstructions.
export function buildStudy(id,g,{T,box,cyl,ball,mesh,geo,line}){
 const cream=0xf1e3c7,glass=0x8eafa6,wood=0xa98460;
 const window=(x,y,z,a,b)=>{box(x,y,z,a,b,.035,glass,g);box(x,y-b/2,z+.035,a+.09,.06,.09,cream,g);};
 if(id===1){
  // A tall glass atrium between a terracotta wing and a planted roof terrace.
  box(-1.15,.92,0,1.45,1.84,2.05,0xe5bca0,g);box(-1.15,1.9,0,1.65,.16,2.23,0xb96c51,g);
  box(1.22,.65,0,1.35,1.3,2.05,cream,g);box(1.22,1.35,0,1.52,.13,2.2,0x77937a,g);
  box(0,1.4,0,1.03,2.8,1.9,glass,g);box(0,2.84,0,1.15,.12,2.05,0xf4dfb6,g);
  for(const x of[-.52,0,.52])box(x,1.4,.98,.05,2.8,.06,0xf5e6c6,g);
  for(const y of[.85,1.75,2.72])box(0,y,.99,1.1,.05,.07,cream,g);
  for(const z of[-.8,0,.8])box(0,2.93,z,1,.09,.055,wood,g);
  for(const x of[-1.57,-1.02]){window(x,.92,1.04,.36,.95);window(x,1.52,1.04,.36,.26);}
  window(1.22,.7,1.04,.87,.74);const entrance=box(0,.52,1.03,.64,1.04,.07,0x426f69,g);
  box(0,1.18,1.39,1.45,.11,.85,0xce986d,g);for(const x of[-.65,.65])cyl(x,.58,1.68,.035,.035,1.16,wood,6,g);
  for(const x of[.9,1.35,1.7]){box(x,1.49,-.65,.28,.18,.29,0xd2b28c,g);ball(x,1.66,-.65,.2,0x7e9c6a,g);}
  for(let j=0;j<4;j++)box(0,.02-j*.055,1.31+j*.19,1.25+j*.18,.11,.35,cream,g);
  return entrance;
 }
 if(id===2){
  // Three connected gabled houses with a paved court and an open arcade.
  const houses=[[-1.3,-.15,.95,0xc98d66],[0,-.65,1.4,0x799e94],[1.3,-.15,1.03,0xe5ba70]];
  for(const[x,z,height,color]of houses){box(x,height/2,z,1.12,height,1.55,color,g);const roof=mesh(geo('gable'+height,()=>new T.CylinderGeometry(.9,.9,1.3,3)),0xb8644b,x,height+.34,z,g);roof.rotation.set(Math.PI/2,0,Math.PI/2);roof.scale.x=.78;window(x,height*.5,z+.8,.57,height*.58);box(x,height+.13,z+.88,.14,.18,.035,0xf2d9aa,g);}
  box(0,.46,.65,3.75,.92,.55,cream,g);box(0,.98,.66,3.9,.1,.68,0x5f857b,g);
  for(const x of[-1.65,-.85,0,.85,1.65])box(x,.43,1.01,.08,.86,.08,wood,g);
  for(const x of[-1.27,-.43,.43,1.27])box(x,.48,1.02,.64,.72,.035,0x426f69,g);
  box(0,.04,1.43,3.3,.08,.9,0xe9d2a8,g);for(let j=0;j<7;j++)box(-1.4+j*.46,.09,1.43,.035,.015,.85,0xc4a882,g);
  for(const x of[-1.8,1.8]){cyl(x,.19,1.58,.24,.17,.38,0xbc7a58,8,g);ball(x,.5,1.58,.3,0x8d9f70,g);}
 }
 if(id===3){
  // A circular pavilion with a central lantern, radial columns and a curved canopy.
  cyl(0,.07,0,1.85,1.95,.14,0xd3b78e,16,g);cyl(0,.88,0,1.57,1.57,1.64,cream,16,g);
  for(let j=0;j<12;j++){const a=j*Math.PI/6;const pane=box(Math.sin(a)*1.58,.94,Math.cos(a)*1.58,.53,1.02,.035,glass,g);pane.rotation.y=a;}
  cyl(0,1.78,0,1.94,2.05,.15,0x5d8d88,16,g);cyl(0,2.04,0,.72,1.94,.43,0x709e96,16,g);
  cyl(0,2.42,0,.53,.53,.5,glass,10,g);cyl(0,2.75,0,.03,.75,.26,0xc28b55,10,g);
  for(let j=0;j<10;j++){const a=j*Math.PI/5;cyl(Math.sin(a)*1.81,.88,Math.cos(a)*1.81,.045,.06,1.6,0xf5e4c1,6,g);}
  box(0,.53,1.63,.66,1.06,.07,0x3f6963,g);box(0,.12,1.96,1.15,.16,.55,cream,g);box(0,.02,2.17,1.5,.12,.5,cream,g);
  for(const x of[-.85,.85])cyl(x,.8,1.8,.035,.035,1.3,wood,5,g);
  line([-.85,1.8],[.85,1.8],.95,0xd9ae70,1.46,g);
 }
}
