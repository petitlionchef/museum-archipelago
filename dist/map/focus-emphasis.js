// Clone shared materials before changing opacity, so one model cannot fade another.
export function createFade(roots){
 const copies=new Map();
 const copy=original=>{
  if(!copies.has(original))copies.set(original,{material:original.clone(),opacity:original.opacity,transparent:original.transparent,depthWrite:original.depthWrite});
  return copies.get(original).material;
 };
 for(const root of roots)root.traverse(node=>{if(node.isMesh)node.material=Array.isArray(node.material)?node.material.map(copy):copy(node.material);});
 return [...copies.values()];
}
export function applyFade(materials,strength){
 const opacity=strength>.999?1:strength;
 for(const item of materials){
  const transparent=item.transparent||opacity<1;
  if(item.material.transparent!==transparent){item.material.transparent=transparent;item.material.needsUpdate=true;}
  item.material.opacity=item.opacity*opacity;
  item.material.depthWrite=item.depthWrite&&opacity===1;
 }
}
