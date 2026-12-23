import {abs,hypot,clamp,mix,min,max} from './geo.js'

export function perimeter(path,r=0,N=5){
 let pts=[],edges=[]
 for(let i=0;i<path.length;i++){
  const [x,z]=path[i],prev=path[(i+path.length-1)%path.length],next=path[(i+1)%path.length]
  function at([a,b]){let t=min(.42,r/hypot(x-a,z-b));return [mix(x,a,t),mix(z,b,t)]}
  let [a,b]=at(prev),[c,d]=at(next)
  for(let j=0;j<=(r?N:0);j++){
   let t=j/N,co=(h,u,k)=>mix(mix(h,u,t),mix(u,k,t),t)
   pts.push([co(a,x,c),co(b,z,d)])
  }
  edges.push([pts.length-1,pts.length])
 }
 edges.at(-1)[1]=0
 return {pts,edges}
}
export function area(pts){return abs(pts.reduce((s,[x,z],i)=>{let p=pts[(i+1)%pts.length];return s+x*p[1]-z*p[0]},0))*.5}
export function bounds(poly){
 const X=poly.map(p=>p[0]),Z=poly.map(p=>p[1]),x=(min(...X)+max(...X))*.5,z=(min(...Z)+max(...Z))*.5
 return {x,z,r:max(...X)-x,d:max(...Z)-z,poly}
}
export function within(site,x,z,pad=0){
 if(abs(site.x-x)>site.r+pad||abs(site.z-z)>site.d+pad)return false
 let poly=site.poly,hit=false
 if(!poly)return true
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j],dx=c-a,dz=d-b
  if((b>z)!==(d>z)&&x<(z-b)*dx/dz+a)hit=!hit
  if(pad>0){
   let t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))
   if((x-a-dx*t)**2+(z-b-dz*t)**2<pad*pad)return true
  }
 }
 return hit
}
export function lineHit(x,z,a,b,pad){
 const dx=b[0]-a[0],dz=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))
 return (x-a[0]-dx*u)**2+(z-a[1]-dz*u)**2<=pad**2
}
export function polyBlock(w,y,poly){w.obstacles.push({y,...bounds(poly)})}
