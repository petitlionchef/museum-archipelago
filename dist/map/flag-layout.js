// Pair order is latched for one encounter. Bounds are boat anchors, never eased labels.
export function createFlagLayout(){
 const encounters=new Map(),offsets=new Map();
 const limit=30;
 return function layout(flags,dt,{reduced=false}={}){
  const targets=new Map(flags.map(f=>[f.id,{up:0,down:0}])),present=new Set();
  const sorted=[...flags].sort((a,b)=>a.id.localeCompare(b.id));
  for(let i=0;i<sorted.length;i++)for(let j=i+1;j<sorted.length;j++){
   const a=sorted[i],b=sorted[j],key=a.id+':'+b.id;present.add(key);
   const dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y),halfWidth=(a.width+b.width)/2,halfHeight=(a.height+b.height)/2;
   let encounter=encounters.get(key);
   if(encounter&&(dx>halfWidth+24||dy>halfHeight+60)){encounters.delete(key);encounter=null;}
   if(!encounter&&dx<halfWidth+8&&dy<halfHeight+8){
    // Stable identifier breaks ties only when anchors are almost level.
    encounter={upper:Math.abs(a.y-b.y)>2?(a.y<b.y?a.id:b.id):a.id};
    encounters.set(key,encounter);
   }
   if(!encounter)continue;
   const upper=encounter.upper===a.id?a:b,lower=upper===a?b:a;
   const separation=Math.min(limit,Math.max(0,(halfHeight+8-(lower.y-upper.y))/2));
   targets.get(upper.id).up=Math.max(targets.get(upper.id).up,separation);
   targets.get(lower.id).down=Math.max(targets.get(lower.id).down,separation);
  }
  for(const key of encounters.keys())if(!present.has(key))encounters.delete(key);
  const step=Math.max(0,Math.min(dt,.1)),ease=reduced?1:1-Math.exp(-3*step),result=new Map();
  for(const flag of flags){
   const target=targets.get(flag.id),desired=Math.max(-limit,Math.min(limit,target.down-target.up));
   const previous=offsets.get(flag.id)||0;
   // Bound screen speed as well as distance; entering or leaving an encounter cannot jump.
   const change=(desired-previous)*ease,delta=reduced?change:Math.max(-45*step,Math.min(45*step,change));
   const offset=Math.max(-limit,Math.min(limit,previous+delta));
   offsets.set(flag.id,offset);result.set(flag.id,offset);
  }
  for(const id of offsets.keys())if(!targets.has(id))offsets.delete(id);
  return result;
 };
}
