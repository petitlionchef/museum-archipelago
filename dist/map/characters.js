import * as T from '../vendor/three.module.js';
// Fictional reading guides, modeled as reusable articulated toy figures.
export function createReader(researcher=false,variant=0){
 const p=new T.Group(),arms=[],feet=[],eyes=[];
 const skin=researcher?0xe3b98e:variant?0xa9724f:0xefc59a,hair=researcher?0x342b29:variant?0x302b28:0x694633,shirt=researcher?0xb76d52:variant?0x739e9b:0xe1b95b;
 const materials=new Map();
 function add(geometry,color,x,y,z,parent=p){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.86}));const m=new T.Mesh(geometry,materials.get(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
 function oval(x,y,z,sx,sy,sz,color,parent=p){const m=add(new T.SphereGeometry(1,12,8),color,x,y,z,parent);m.scale.set(sx,sy,sz);return m;}
 function block(x,y,z,sx,sy,sz,color,parent=p){return add(new T.BoxGeometry(sx,sy,sz),color,x,y,z,parent);}
 const hip=researcher?.65:.4,shoulder=researcher?1.04:.71,headY=researcher?1.39:1.02,headR=researcher?.245:.27;
 oval(0,(hip+shoulder)/2,0,.205,(shoulder-hip)/2+.13,.15,shirt);
 for(const [i,x]of[-.105,.105].entries()){const g=new T.Group();g.position.set(x,hip,0);p.add(g);oval(0,-hip/2+.04,0,.075,hip/2,.075,researcher?0x455b62:0x6b796a,g);oval(0,-hip+.075,.055,.085,.075,.135,researcher?0x403b35:0xf1e5cf,g);feet.push(g);}
 for(const x of[-.245,.245]){const g=new T.Group();g.position.set(x,shoulder,0);p.add(g);const length=researcher?.38:.29;oval(0,-length/2,0,.072,length/2+.04,.075,shirt,g);oval(0,-length-.035,.012,.065,.07,.064,skin,g);arms.push(g);}
 const head=new T.Group();head.position.y=headY;p.add(head);
 oval(0,0,0,headR,headR*.96,headR*.9,skin,head);
 for(const x of[-headR*.96,headR*.96])oval(x,-.015,0,.048,.065,.047,skin,head);
 // Hair cap stays above the eyes; rear hair and side locks give a readable silhouette.
 const cap=add(new T.SphereGeometry(headR*1.08,14,7,0,Math.PI*2,0,Math.PI*.41),hair,0,.012,0,head);cap.scale.z=1;
 if(researcher||variant===0){oval(0,-.065,-.16,headR*.92,researcher?.25:.2,.105,hair,head);for(const x of[-.218,.218])oval(x,-.065,-.035,.055,researcher?.21:.16,.095,hair,head);}
 else for(const [x,y,z]of[[-.16,.17,.02],[0,.245,.01],[.17,.17,-.01],[-.2,.08,-.1],[.19,.12,-.12]])oval(x,y,z,.105,.095,.09,hair,head);
 for(const x of[-.091,.091]){const eye=new T.Group();eye.position.set(x,.005,.218);head.add(eye);oval(0,0,0,.029,.039,.018,0x292723,eye);oval(-.007,.012,.015,.008,.009,.004,0xfff7df,eye);eyes.push(eye);}
 oval(0,-.05,.242,.026,.025,.035,skin,head);
 for(const x of[-.151,.151])oval(x,-.063,.195,.034,.015,.009,0xd69481,head);
 const smile=new T.CatmullRomCurve3([new T.Vector3(-.064,-.106,.218),new T.Vector3(-.035,-.132,.225),new T.Vector3(.015,-.139,.228),new T.Vector3(.059,-.112,.218)]);
 add(new T.TubeGeometry(smile,10,.009,4,false),0x67483b,0,0,0,head);
 // Tiny eyebrows give the face expression without a fixed exaggerated grin.
 for(const x of[-.09,.09]){const brow=block(x,.067,.218,.058,.012,.013,hair,head);brow.rotation.z=x<0?.08:-.08;}
 const packY=researcher?.85:.59;oval(0,packY,-.185,.155,researcher?.21:.17,.085,researcher?0x667c70:variant?0xdcb771:0x70958b);
 for(const x of[-.14,.14])block(x,packY,.133,.022,researcher?.36:.25,.017,researcher?0x667c70:0xf0dbac);
 if(researcher){block(.07,.94,.154,.09,.12,.012,0xf1e7cf);block(.07,.965,.164,.055,.012,.008,0x73968c);}
 return{p,arms,head,feet,eyes,bookHeight:researcher?.91:.64};
}
