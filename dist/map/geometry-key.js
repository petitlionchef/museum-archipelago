export function geometryKey(geometry) {
 const positions=geometry.attributes.position.array;
 const bits=new Uint32Array(positions.buffer,positions.byteOffset,positions.length);
 let hash=2166136261;
 for(const value of bits)hash=Math.imul(hash^value,16777619);
 if(geometry.index)for(const value of geometry.index.array)hash=Math.imul(hash^value,16777619);
 return 'mesh-'+(hash>>>0).toString(36)+'-'+positions.length.toString(36);
}
