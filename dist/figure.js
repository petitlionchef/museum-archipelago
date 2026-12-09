import * as THREE from './vendor/three.module.js';

// The study asset has embedded, uncompressed mesh geometry and solid materials.
export async function loadFigure(url = new URL('./vanessa.glb', import.meta.url)) {
 const response = await fetch(url);
 if (!response.ok) throw new Error('The character model could not be loaded.');
 const bytes = await response.arrayBuffer(), view = new DataView(bytes);
 if (view.getUint32(0,true)!==0x46546c67) throw new Error('Invalid GLB header.');
 const jsonLength = view.getUint32(12,true), binStart = 28 + jsonLength;
 const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,jsonLength)));
 const component = {5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
 const size = {SCALAR:1,VEC3:3};
 function attribute(i) {
  const a=gltf.accessors[i], range=gltf.bufferViews[a.bufferView], Type=component[a.componentType];
  return new THREE.BufferAttribute(new Type(bytes,binStart+(range.byteOffset??0)+(a.byteOffset??0),a.count*size[a.type]),size[a.type]);
 }
 const materials=gltf.materials.map(m=>{
  const p=m.pbrMetallicRoughness;
  return new THREE.MeshStandardMaterial({color:new THREE.Color().fromArray(p.baseColorFactor??[1,1,1]),roughness:p.roughnessFactor??1,metalness:p.metallicFactor??0,side:m.doubleSided?THREE.DoubleSide:THREE.FrontSide});
 });
 function node(i){
  const def=gltf.nodes[i], group=new THREE.Group();
  group.name=def.name??'';
  if(def.translation)group.position.fromArray(def.translation);
  if(def.rotation)group.quaternion.fromArray(def.rotation);
  if(def.scale)group.scale.fromArray(def.scale);
  if(def.mesh!==undefined)for(const p of gltf.meshes[def.mesh].primitives){
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',attribute(p.attributes.POSITION));
   g.setAttribute('normal',attribute(p.attributes.NORMAL));
   if(p.indices!==undefined)g.setIndex(attribute(p.indices));
   const mesh=new THREE.Mesh(g,materials[p.material]);
   mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  }
  for(const child of def.children??[])group.add(node(child));
  return group;
 }
 const model=new THREE.Group();
 for(const id of gltf.scenes[gltf.scene??0].nodes)model.add(node(id));
 return model;
}
