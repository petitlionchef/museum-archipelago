export function sourcePairs(ids){return ids.flatMap((from,i)=>ids.slice(i+1).map(to=>({from,to,key:[from,to].sort((a,b)=>a-b).join(':')})));}
export function sourceStatus(ids,museums){
 const names=ids.map(id=>museums.find(m=>m.id===id).short);
 const joined=names.length<2?names[0]:names.length===2?names.join(' and '):names.slice(0,-1).join(', ')+', and '+names.at(-1);
 return 'Materials from '+joined+'.';
}
