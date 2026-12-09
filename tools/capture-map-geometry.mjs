import {readFile,writeFile} from 'node:fs/promises';
import {geometryKey} from '../dist/map/geometry-key.js';

const sourceUrl=new URL('../dist/map/app.js',import.meta.url);
const source=await readFile(sourceUrl,'utf8');
const end=source.indexOf('const researcherAsset=');
if(end<0)throw new Error('Cannot find the end of map construction.');
const construction=source.slice(0,end).replace(/from '(\.\.?\/[^']+)'/g,
 (_,path)=>"from '"+new URL(path,sourceUrl).href+"'");

function element(){
 return {
  dataset:{},style:{setProperty(){}},
  setAttribute(){},
  append(){},
  replaceWith(){},
  cloneNode:element,
  getContext(){return null;}
 };
}
globalThis.document={querySelector:element,createElement:element};
globalThis.innerWidth=1360;
globalThis.innerHeight=950;
const moduleUrl='data:text/javascript;base64,'+Buffer.from(construction+'\nexport {scene};').toString('base64');
const {scene}=await import(moduleUrl);
const meshes={};
scene.traverse(object=>{
 if(!object.isMesh)return;
 const g=object.geometry,key=geometryKey(g);
 meshes[key]??={
  kind:g.type,positions:Array.from(g.attributes.position.array),
  indices:g.index?Array.from(g.index.array):null
 };
});
await writeFile(process.argv[2],JSON.stringify(meshes));
console.log('Captured',Object.keys(meshes).length,'unique meshes');
