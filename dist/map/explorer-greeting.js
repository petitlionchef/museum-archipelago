const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
// One greeting after the camera starts moving in; elapsed time also governs pause.
export function wavePose(age){
 if(age<.55||age>=2.9)return null;
 const strength=smooth(age,.55,1)*(1-smooth(age,2.25,2.9));
 return {strength,x:-.25,z:strength*(2.15+.18*Math.sin((age-1)*12))};
}
