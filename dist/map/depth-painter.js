// A depth buffer keeps overlapping surfaces legible when WebGL is unavailable.
export function createDepthPainter() {
 const buffer=document.createElement('canvas');
 const context=buffer.getContext('2d');
 let image,depth;

 function rasterize(face,writeDepth){
  const width=buffer.width,height=buffer.height;
  const [a,b,c]=face.p;
  const ax=(a.x+1)*width/2,ay=(1-a.y)*height/2;
  const bx=(b.x+1)*width/2,by=(1-b.y)*height/2;
  const cx=(c.x+1)*width/2,cy=(1-c.y)*height/2;
  const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
  if(Math.abs(area)<.001)return;
  const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5));
  const right=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)-.5));
  const top=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5));
  const bottom=Math.min(height-1,Math.floor(Math.max(ay,by,cy)-.5));
  const stepU=(cy-ay)/area,stepV=(ay-by)/area;
  const dzU=b.z-a.z,dzV=c.z-a.z;
  const color=parseInt(face.color.slice(1),16);
  const r=color>>16,g=(color>>8)&255,blue=color&255;
  const data=image.data;
  for(let y=top;y<=bottom;y++){
   const dy=y+.5-ay,dx=left+.5-ax;
   let u=(dx*(cy-ay)-dy*(cx-ax))/area;
   let v=((bx-ax)*dy-(by-ay)*dx)/area;
   for(let x=left,index=y*width+left;x<=right;x++,index++,u+=stepU,v+=stepV){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const z=a.z+u*dzU+v*dzV;
    if(z>=depth[index])continue;
    const pixel=index*4;
    if(writeDepth){
     depth[index]=z;
     data[pixel]=r;
     data[pixel+1]=g;
     data[pixel+2]=blue;
     data[pixel+3]=255;
    }else{
     const oldAlpha=data[pixel+3]/255;
     const oldWeight=oldAlpha*(1-face.alpha);
     const alpha=face.alpha+oldWeight;
     data[pixel]=(r*face.alpha+data[pixel]*oldWeight)/alpha;
     data[pixel+1]=(g*face.alpha+data[pixel+1]*oldWeight)/alpha;
     data[pixel+2]=(blue*face.alpha+data[pixel+2]*oldWeight)/alpha;
     data[pixel+3]=alpha*255;
    }
   }
  }
 }

 return (target,faces,width,height)=>{
  const scale=Math.min(1,1050/width,800/height);
  const bw=Math.max(1,Math.round(width*scale)),bh=Math.max(1,Math.round(height*scale));
  if(!image||bw!==buffer.width||bh!==buffer.height){
   buffer.width=bw;
   buffer.height=bh;
   image=context.createImageData(bw,bh);
   depth=new Float32Array(bw*bh);
  }
  image.data.fill(0);
  depth.fill(Infinity);
  const translucent=[];
  for(const face of faces){
   if(face.alpha>=1)rasterize(face,true);
   else if(face.alpha>0)translucent.push(face);
  }
  translucent.sort((a,b)=>b.z-a.z);
  for(const face of translucent)rasterize(face,false);
  context.putImageData(image,0,0);
  target.drawImage(buffer,0,0,width,height);
 };
}
