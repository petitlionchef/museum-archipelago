// A same-museum step keeps the last arrival visible without suggesting a new voyage.
export function arrivalSegment(entries,index){
 const to=entries[index]?.museum;
 if(!to)return null;
 const previous=index===0?6:entries[index-1].museum;
 let earlier=index-1;
 while(earlier>=0&&entries[earlier].museum===to)earlier--;
 const from=earlier<0?6:entries[earlier].museum;
 return {from,to,sameMuseum:previous===to,key:[from,to].sort((a,b)=>a-b).join(':')};
}
export function boatEmphasis(activeStop,activeRoute,boatRoute,portrait=null){return portrait ? (portrait===boatRoute?1:0) : activeStop&&activeRoute!==boatRoute ? .25 : 1;}
