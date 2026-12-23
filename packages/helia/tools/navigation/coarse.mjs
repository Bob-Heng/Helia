import {b,w,stationPlans,stationPose,atAccess} from './terrainIndex.mjs'
import {abs,max,min,clamp,floor,round,mix} from '../../src/core/geo.js'
export const estimates={
 '0':.88,'10.2':.54,'18':.51,'-5':.46,'-18.4':.296,'-29':.344,'-12':.54
}
export const present=(y,xx,zz)=>{
 // For the physical station barriers assume no vehicles are waiting.
 if(y===-29&&abs(zz-72)>=7.231)return null
 if(y===0&&zz>341){
   // floating launch uses a separate link
 }
 const h=b.valid(xx,zz,y,true,y===0?.439:y===-18.4?.339:.394)
 return h===y?y:null
}
const maxStride=96
export function ranges(y){
 const tiles=new Map()
 function enroll(x,z,a,d){
  for(let i=floor((x-a-.83)/maxStride);i<=floor((x+a+.83)/maxStride);i++)
   for(let j=floor((z-d-.83)/maxStride);j<=floor((z+d+.83)/maxStride);j++)tiles.set(i+128*j,{i,j})
 }
 for(let f of w.floors)if(f.y===y)enroll(f.x,f.z,f.w||f.r,f.d||f.r)
 if(y===0){
  enroll(0,0,330,330)
  for(let f of w.islands)enroll(f.x,f.z,f.r,f.d)
 }
 // Combine contiguous squares of cells into a single grid.
 const groups=[]
 for(let [key,t] of tiles)if(!t.g){
  const g=t.g=[t]
  groups.push(g)
  for(let i=0;i<g.length;i++){
   const a=g[i].i+128*g[i].j
   for(let d of [-1,1,128,-128]){
    const q=tiles.get(a+d)
    if(q&&!q.g){g.push(q);q.g=g}
   }
  }
 }
 return groups.map(g=>{
  let r=[Infinity,Infinity,-Infinity,-Infinity]
  const l=min(...g.map(t=>t.i))*maxStride,z0=min(...g.map(t=>t.j))*maxStride,R=(max(...g.map(t=>t.i))+1)*maxStride,Z=(max(...g.map(t=>t.j))+1)*maxStride
  function plus(x,z,a,d){
   if(x<l-.95||x>R+.95||z<z0-.95||z>Z+.95)return
   r[0]=min(r[0],x-a);r[1]=min(r[1],z-d);r[2]=max(r[2],x+a);r[3]=max(r[3],z+d)
  }
  for(let f of w.floors)if(f.y===y)plus(f.x,f.z,f.w||f.r,f.d||f.r)
  if(y===0){
   plus(0,0,330,330)
   for(let f of w.islands)plus(f.x,f.z,f.r,f.d)
  }
  return r
 })
}
export function grid(y,r,scale=1){
 const h=(estimates[y]||.485)*scale
 const X=floor(r[0]-h*3)+.162,Z=floor(r[1]-h*3)+.188
 const W=Math.ceil((r[2]-X)/h)+4,H=Math.ceil((r[3]-Z)/h)+4
 if(!(W>0&&H>0))throw Error([y,r])
 const cells=new Uint8Array(W*H)
 const at=(x,z)=>round((x-X)/h)+W*round((z-Z)/h)
 let count=0
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
  const x=X+h*i,z=Z+h*j
  if(present(y,x,z)===null)continue
  const p=j*W+i
  // bit 1 means passable, 2 and 4 enable steps to the west and north.
  let mask=1
  if(cells[p-1]&&(h<.411||present(y,x-h*.5,z)!==null))mask|=2
  if(cells[p-W]&&(h<.411||present(y,x,z-h*.5)!==null))mask|=4
  cells[p]=mask;count++
 }
 return {X,Z,W,H,h,y,count,cells,at}
}
export function regions(q){
 const {W,H,cells}=q
 const part=new Int32Array(W*H),queue=new Uint32Array(q.count+16)
 let count=0,areas=[0]
 for(let k=0;k<cells.length;k++){
  if(!cells[k]||part[k])continue
  let n=++count
  part[k]=n;queue[0]=k;let j=1
  for(let u=0;u<j;u++){
   const c=queue[u]
   if((cells[c]&2)&&!part[c-1]){part[c-1]=n;queue[j++]=c-1}
   if((cells[c]&4)&&!part[c-W]){part[c-W]=n;queue[j++]=c-W}
   if((cells[c+1]&2)&&!part[c+1]){part[c+1]=n;queue[j++]=c+1}
   if((cells[c+W]&4)&&!part[c+W]){part[c+W]=n;queue[j++]=c+W}
  }
  areas[n]=j
 }
 return {count,areas,part}
}
