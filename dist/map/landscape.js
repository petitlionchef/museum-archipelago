// Coastal scenery includes the lighthouse used as the findings entrance.
export function buildLandscape({T,scene,mesh,geo,box,cyl,ball,tree}){
 const group=new T.Group();scene.add(group);let lighthouse,discussionPlatform;
 function ridge(z,height,color,phase){
  const points=[];const count=24;for(let i=0;i<=count;i++){const x=-52+i*4.4,peak=height*(.52+.26*Math.sin(i*.7+phase)+.18*Math.sin(i*1.67));points.push([x,peak,z+Math.sin(i*.5+phase)*1.4]);}
  const vertices=[];for(let i=0;i<count;i++){const a=points[i],b=points[i+1];vertices.push(...a,b[0],-.5,b[2]+5,...b,...a,a[0],-.5,a[2]+5,b[0],-.5,b[2]+5);}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();mesh(geometry,color,0,0,0,group);
 }
 // Quiet, overlapping shores instead of a wall of cone-shaped mountains.
 ridge(-39,4.4,0xb4cec3,.6);ridge(-34,2.7,0x9bb8a5,2.1);ridge(-29,1.3,0x96af8d,4.2);
 for(let i=0;i<32;i++){const x=-41+i*2.6,z=-28.7+Math.sin(i*.7)*.8;const g=new T.Group();g.position.set(x,1.15,z);group.add(g);g.scale.setScalar(.48+(i%5)*.055);cyl(0,.4,0,.08,.1,.8,0x8b9273,5,g);cyl(0,1.3,0,0,.65,1.7,i%3?0x789b84:0x89a98b,5,g);}
 // Sparse, asymmetric scenery; no labels, picking targets, or museum-like buildings.
 const islands=[[-27,-7,1.1,'rock',.4],[14.2,4.5,1.45,'discussion',0],[-29,9,1.85,'beach',.2],[0,0,1.6,'lighthouse',-.3],[-17,22.8,.75,'rock',-.1],[8,24,2.05,'beach',.55]];
 for(const[x,z,r,type,angle]of islands){const g=new T.Group();g.position.set(x,-.42,z);g.rotation.y=angle;if(type==='lighthouse'||type==='discussion')g.scale.setScalar(1.2);group.add(g);
  if(type==='rock'){
   for(let j=0;j<3;j++){const a=j*2.2,stone=ball(Math.cos(a)*r*.47,.12+j*.05,Math.sin(a)*r*.4,.34+j*.11,0xb6b7a4,g);stone.scale.set(1.1,.55+j*.16,.85);stone.rotation.y=j;}
   continue;
  }
  const entrance=type==='lighthouse'||type==='discussion';
  const contour=entrance?Array.from({length:32},(_,i)=>{
   const a=i*Math.PI*2/32,edge=(type==='discussion'?1.9:1.95)*(1+.025*Math.sin(a*3)+.012*Math.cos(a*5));
   return [Math.cos(a)*edge/r,Math.sin(a)*edge*.97/r];
  }):[[-1.45,-.12],[-1.04,-.65],[-.35,-.83],[.48,-.62],[1.2,-.22],[1.36,.16],[.7,.62],[-.22,.7],[-1.08,.48]],shore=new T.Shape();contour.forEach(([a,b],i)=>i?shore.lineTo(a*r,-b*r):shore.moveTo(a*r,-b*r));shore.closePath();
  const base=mesh(new T.ExtrudeGeometry(shore,{depth:.16,bevelEnabled:false}),0xd5c5a1,0,0,0,g);base.rotation.x=-Math.PI/2;const sand=mesh(new T.ShapeGeometry(shore),0xe6d8b6,0,.17,0,g);sand.rotation.x=-Math.PI/2;
  for(let j=0;j<3;j++){const stone=ball(-r*.72+j*.23,.24,-r*.29,.13+j*.045,0xb9bca6,g);stone.scale.y=.5;}
  if(type==='beach'){
   for(let j=0;j<4;j++)cyl(r*.45+j*.11,.31,-r*.3,.017,.026,.28+j%2*.1,0xa6b292,4,g);
   // A pale crescent at the waterline, not a circular museum platform.
   const foam=mesh(new T.RingGeometry(r*.92,r*.95,24,1,.4,2.1),0xcfe7dc,.15,-.02,.06,g);foam.rotation.x=-Math.PI/2;foam.scale.x=1.48;
  }else if(type==='discussion'){
   discussionPlatform=g;
   // A low deck, smaller than a museum island; the telescope looks toward the corpus.
   const wood=0xb58c69,edge=0x947254,rail=0xc8a27c,brass=0xb89249;
   cyl(0,.38,0,1.04,1.04,.22,edge,12,g);
   for(let j=-5;j<=5;j++){
    const z=j*.175,width=2*Math.sqrt(1.01**2-z*z);
    box(0,.51,z,width,.045,.16,wood,g);
   }
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,b=(j+1)*Math.PI/6;
    if(j===0||j===11)continue;
    const x=Math.sin(a)*.96,z=Math.cos(a)*.96;
    cyl(x,.79,z,.037,.045,.56,rail,6,g);
    const x2=Math.sin(b)*.96,z2=Math.cos(b)*.96;
    const m=box((x+x2)/2,1.04,(z+z2)/2,.065,.065,Math.hypot(x2-x,z2-z),rail,g);m.rotation.y=Math.atan2(x2-x,z2-z);
   }
   for(let j=0;j<3;j++)box(0,.45-j*.1,1.02+j*.19,.68,.1,.25,wood,g);
   function rod(a,b,r,color,parent){const from=new T.Vector3(...a),to=new T.Vector3(...b),d=to.clone().sub(from);const m=cyl(...from.clone().add(to).multiplyScalar(.5).toArray(),r,r,d.length(),color,8,parent);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
   for(let j=0;j<3;j++){const a=j*Math.PI*2/3;rod([0,1.35,0],[Math.cos(a)*.38,.54,Math.sin(a)*.38],.027,edge,g);cyl(Math.cos(a)*.38,.55,Math.sin(a)*.38,.045,.045,.055,0x58695e,6,g);}
   cyl(0,1.32,0,.095,.095,.13,brass,8,g);
   const scope=new T.Group();scope.name='Discussion telescope';scope.position.set(0,1.48,0);scope.rotation.y=Math.atan2(-x,-z);g.add(scope);
   rod([0,-.07,-.37],[0,.12,.49],.078,brass,scope);
   rod([0,.10,.42],[0,.13,.55],.115,0xd2b46e,scope);
   rod([0,.132,.55],[0,.135,.57],.086,0x345c58,scope);
   rod([0,-.07,-.44],[0,-.055,-.35],.043,0x515b50,scope);
  }else{
   lighthouse=g;
   cyl(0,.27,0,.64,.7,.2,0xc8b895,10,g);cyl(0,1.14,0,.32,.43,1.65,0xeee5cc,12,g);cyl(0,1.25,0,.35,.37,.27,0xbd8d6f,12,g);cyl(0,2.02,0,.43,.43,.12,0xcfbea0,12,g);
   const lantern=cyl(0,2.3,0,.26,.26,.46,0x9daf9d,8,g);lantern.name="Lighthouse lantern";for(let j=0;j<6;j++){const a=j*Math.PI/3;box(Math.sin(a)*.26,2.3,Math.cos(a)*.26,.03,.47,.03,0xe8ddbf,g);}cyl(0,2.66,0,0,.43,.31,0xb38366,8,g);
   for(let j=0;j<4;j++)box(-.18+j*.2,.2,.73,.16,.035,.16,0xd4c7a7,g);
  }
 }
 return {lighthouse,discussionPlatform};
}
