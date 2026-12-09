// Keep every new coastal layer landward of the original community shoreline.
const front=[[-23,2],[-10,3],[1,3.6],[10,2.7],[19,3.3],[26,1.5]];
export function coastProfile(x){
 let i=0;while(i<front.length-2&&x>front[i+1][0])i++;
 const [a,za]=front[i],[b,zb]=front[i+1],t=Math.max(0,Math.min(1,(x-a)/(b-a)));
 const original=za+(zb-za)*t;
 const bay=x<-10?.35*Math.sin(Math.PI*(x+23)/13)**2:x>10?.3*Math.sin(Math.PI*(x-10)/16)**2:0;
 const waterline=original-bay;
 const minimum=x>0&&x<10?2.65:2.1;
 const inland=Math.min(waterline-.27,Math.max(minimum,waterline-1.5));
 return {original,waterline,inland};
}
export function compassAngle(time,reduced=false){
 if(reduced)return 0;
 const age=((time%48)+48)%48-18;
 if(age<0||age>=3)return 0;
 if(age<1){const t=age;return 360*t*t*(3-2*t);}
 return 360+20*Math.sin((age-1)*8)*Math.exp(-(age-1)*2.5)*(1-(age-1)/2);
}
