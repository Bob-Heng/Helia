import {carve} from './carve.js'
import * as T from 'three'
export const pi=Math.PI, tau=pi*2, {sin,cos,sqrt,hypot,atan2,abs,min,max,floor,round}=Math
export const clamp=(v,a=0,b=1)=>max(a,min(v,b)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t)
export function rng(s){return (a=0,b=1)=>{s=(Math.imul(1664525,s)+1013904223)>>>0; return mix(a,b,s/4294967296)}}
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), P=(v,dx,dy,dz)=>V(v.x+dx,v.y+dy,v.z+dz), polar=(o,r,a,h=0)=>P(o,r*cos(a),h,r*sin(a))
export const lerp=(a,b,t)=>a.clone().lerp(b,t), path=(pts,n,loop=false)=>new T.CatmullRomCurve3(pts,loop).getPoints(n)
export const white=0xfff7e5, shell=0xe0e9df, cream=0xecd7b5, brass=0xe99f42, gold=0xffcb64, teal=0x107b78, deep=0x124855, glass=0x42929c, steel=0x537476, pine=0x1b6452, leaf=0x62a646, lime=0xaacb46, wood=0xb97643
export const atlasColumns=typeof __CITY_ATLAS__==='undefined'?13:__CITY_ATLAS__
// Two small sections of one texture. Multi-row signs get 1.5x the linear
// resolution of a shop sign, with no extra sampler or draw per board.
export const atlasBands=atlasColumns===27?[
 {y:0,rows:52,cols:27,step:9,size:1,base:0},
 {y:52,rows:8,cols:18,step:6,size:1.5,base:27*52}
]:[{y:0,rows:64,cols:atlasColumns,step:atlasColumns%2?atlasColumns:atlasColumns/2,size:1,base:0}]
export function cellAt(id){
 const b=atlasBands[1]&&id>=atlasBands[1].base?atlasBands[1]:atlasBands[0]
 const n=id-b.base
 return {x:n%b.cols*b.size,y:b.y+floor(n/b.cols)*b.size,size:b.size}
}
export const S={solid:0,glass:1,grass:2,tile:3,wood:4,light:5,metal:6,solar:7,asphalt:8,plant:9,shop:10,water:11,sign:12,stone:13,pane:14,ceiling:15,flower:16,brick:19,concrete:20,bark:21,paving:22,marble:23,cobbles:24,glazing:25,foliage:26,backlit:27,velvet:28,blade:29,ridge:32,deckBoard:33,indigo:34,journal:35}
// Boards have authored, grain-aligned coordinates. Preserve them while
// sharing the scanned oak finish with all other timber in file exports.
export const baseFinish=k=>k===S.deckBoard?S.wood:k
export const mirrorLabel=(u,k)=>{const cells=k===S.blade?64:atlasColumns;return (2*floor(u*cells)+1)/cells-u}
export function tint(c,f){return (clamp(round((c>>16)*f),0,255)<<16)|(clamp(round(((c>>8)&255)*f),0,255)<<8)|clamp(round((c&255)*f),0,255)}
export const tiers=['land','park','towers','sky','concourse','roads','garage','metro','offshore','people']
export class World {
 constructor(){
  this.root=new T.Group();this.mats={};this.ticks=[];this.floors=[];this.obstacles=[];this.lifts=[];this.actions=[];this.signs=new Map();this.protos=new Map();this.chunks=[];this.cover=[];this.stats={};this.plants=[];this.trees=[];this.tracks=[];this.waterMeshes=[];this.islands=[];this.steps=[];this.paths=[];this.routes=[];this.districts=[];this.stalls=[];this.activity=[];this.stairs=[];this.entries=[];this.benches=[]
 }
 material(key){return this.mats[key]||(this.mats[key]=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))}
 chunk(layer,name,fn,opts={}){
  const g=new Batch(this);fn(g)
  return this.addBatch(layer,name,g,opts)
 }
 addBatch(layer,name,g,opts={}){
  if(!g.p.length)return
  let m=new T.Mesh(g.geo(),this.material(opts.mat||'main'))
  if(g.cuts)carve(m.geometry,g.cuts)
  if(g.ports)for(const p of g.ports){p.layer=layer;p.opts=opts;p.elevation=p.y}
  return this.add(m,layer,name,opts)
 }
 add(m,layer,name,opts={}){
  m.name=name;m.userData={layer,...opts};this.root.add(m);this.chunks.push(m)
  if(opts.cover)this.cover.push(m)
  if(opts.mat==='water')this.waterMeshes.push(m)
  return m
 }
 template(key,fn){
  let g=new Batch(this);fn(g);let def={key,geo:g.geo(),locs:[]};this.protos.set(key,def);return def
 }
 instance(layer,key,x,y,z,sc=1,angle=0,opt={}){
  let t=this.protos.get(key);if(!t)throw Error(key)
  const v=typeof sc==='number'?V(sc,sc,sc):sc
  t.locs.push({layer,x,z,m:new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),angle),v),opt})
  if(key==='bench'||key.startsWith('候车椅'))this.benches.push(t.locs.at(-1))
 }
 pack(){
  for(let {key,geo,locs} of this.protos.values()){
   const cells=new Map()
   for(let d of locs){let id=[d.layer,round(d.x/180),round(d.z/180),d.opt.dist||0,d.opt.stock?d.opt.retail:''].join(' ');if(!cells.has(id))cells.set(id,[]);cells.get(id).push(d)}
   for(let a of cells.values()){
    let obj=new T.InstancedMesh(geo,this.material(a[0].opt.mat||'main'),a.length)
    a.forEach((e,i)=>obj.setMatrixAt(i,e.m))
    this.add(obj,a[0].layer,key,a[0].opt)
   }
  }
 }
 rect(y,x,z,w,d){this.floors.push({y,x,z,w:w/2,d:d/2})}
 disk(y,x,z,r){this.floors.push({y,x,z,r})}
 block(y,x,z,r,d=0){this.obstacles.push({y,x,z,r,d})}
 // Final pedestrian clearances for installed hardware. Keep them separate
 // while choosing building sites, street setbacks and initial planting.
 fixture(y,x,z,r,d=0){if(this.visitor)(this.walkFixtures??=[]).push({y,x,z,r,d})}
 label(s,c,b,large=false){
  let id=s+'~'+c+'~'+b
  if(!this.signs.has(id)){
   // Both bands share a texture. Use the other band before exhausting
   // the sheet when signs are added or a venue changes its copy.
   const n=this.infoLabels||0,small=this.signs.size-n,[a,big]=atlasBands
   const info=big&&(large&&n<big.cols*big.rows||small>=a.cols*a.rows)
   const band=info?big:a,j=info?n:small
   if(atlasBands[1]&&j>=band.cols*band.rows)throw Error('Atlas bank '+band.base+' full')
   if(info)this.infoLabels=n+1
   this.signs.set(id,{i:band.base+j,s,c,b})
  }
  return this.signs.get(id).i
 }
}
// A batch stores indexed faces in local metres. The surface byte selects a finish in the city shader.
export class Batch{
 constructor(world){this.w=world;this.p=[];this.n=[];this.c=[];this.u=[];this.i=[];this.k=[]}
 geo(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(this.c,3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2))
  g.setAttribute('kind',new T.Uint8BufferAttribute(this.k,1))
  g.setIndex(this.i);g.computeBoundingSphere()
  return g
 }
 point(a,n,c,k=0,u=0,v=0){
  this.p.push(a.x,a.y,a.z);this.n.push(n.x,n.y,n.z);this.c.push(c>>16,c>>8&255,c&255);this.k.push(k);this.u.push(u,v)
 }
 tri(a,b,c,col,k=0){
  let n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),i=this.k.length
  if(n.lengthSq()<.1)return
  this.point(a,n,col,k);this.point(b,n,col,k);this.point(c,n,col,k);this.i.push(i,i+1,i+2)
 }
 quad(a,b,c,d,col,k=0,u=0,v=0,u1=1,v1=1){
  const i=this.k.length,n=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
  if(n.lengthSq()<.1)return
  this.point(a,n,col,k,u,v);this.point(b,n,col,k,u1,v);this.point(c,n,col,k,u1,v1);this.point(d,n,col,k,u,v1)
  this.i.push(i,i+1,i+2,i,i+2,i+3)
 }
 grid(n,m,f,col,k=0,join=false,us=1,vs=1){
  const base=this.k.length
  let pts=[],ns=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)pts.push(f(i/n,j/m,i,j))
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   let id=j*(n+1)+i, a=pts[id]
   let du=pts[i<n?id+1:join?id-n+1:id].clone().sub(pts[i?id-1:join?id+n-1:id])
   let dv=pts[j<m?id+n+1:id].clone().sub(pts[j?id-n-1:id])
   let normal=du.cross(dv).normalize()
   if(normal.lengthSq()<.5)normal.set(0,j===0?-1:1,0)
   this.point(a,normal,typeof col==='function'?col(i/n,j/m,i,j):col,k,i/n*us,j/m*vs)
   if(i<n&&j<m){let p=base+id;this.i.push(p,p+1,p+n+2,p,p+n+2,p+n+1)}
  }
 }
 box(x,y,z,w,h,d,col=white,k=0,ang=0){
  const a=cos(ang)*w/2,b=sin(ang)*w/2,c=-sin(ang)*d/2,e=cos(ang)*d/2
  let p=V(x-a-c,y-h/2,z-b-e),q=V(x+a-c,y-h/2,z+b-e),r=V(x+a+c,y-h/2,z+b+e),s=V(x-a+c,y-h/2,z-b+e)
  this.prism([p,q,r,s],V(0,h,0),col,k)
 }
 prism(poly,delta,col,k=0){
  let top=poly.map(p=>p.clone().add(delta)),l=poly.length
  for(let i=0;i<l;i++){let j=(i+1)%l;this.quad(poly[i],top[i],top[j],poly[j],col,k)}
  for(let j=2;j<l;j++){this.tri(poly[0],poly[j-1],poly[j],col,k);this.tri(top[0],top[j],top[j-1],col,k)}
 }
 cyl(x,y,z,r,h,col=white,k=0,n=24,rt=r,rz=1){
  this.grid(n,1,(u,v)=>V(x+cos(tau*u)*(v?rt:r),y+(v-.5)*h,z+sin(tau*u)*(v?rt:r)*rz),col,k,true)
  for(let j=0;j<2;j++){
   let t=j?rt:r, yy=y+(j-.5)*h, i=this.k.length,N=V(0,j?1:-1,0)
   for(let l=0;l<n;l++)this.point(V(x+t*cos(tau*l/n),yy,z+t*rz*sin(tau*l/n)),N,col,k)
   for(let l=2;l<n;l++)j?this.i.push(i,i+l,i+l-1):this.i.push(i,i+l-1,i+l)
  }
 }
 ball(x,y,z,w,h,d,col,k=0,n=10,m=6){
  this.grid(n,m,(u,v)=>V(x+w*cos(tau*u)*sin(pi*v),y-h*cos(pi*v),z+d*sin(tau*u)*sin(pi*v)),col,k,true)
 }
 rod(a,b,r,col=white,k=0,n=6,end=r){
  if(a.distanceToSquared(b)<.00001)return
  const dz=b.clone().sub(a).normalize(), dx=V(abs(dz.y)>.92?1:0,abs(dz.y)>.92?0:1,0).cross(dz).normalize(),dy=dz.clone().cross(dx)
  this.grid(n,1,(u,v)=>(v?b:a).clone().addScaledVector(dx,cos(u*tau)*(v?end:r)).addScaledVector(dy,sin(u*tau)*(v?end:r)),col,k,true)
 }
 tube(pts,r,col=white,k=0,n=6,closed=false){
  let axes=[],prev=null
  for(let i=0;i<pts.length;i++){
   let t=pts[min(pts.length-1,i+1)].clone().sub(pts[max(0,i-1)]).normalize()
   if(closed&&(i===0||i===pts.length-1))t=pts[1].clone().sub(pts[pts.length-2]).normalize()
   const a=prev?prev.clone().sub(t.clone().multiplyScalar(t.dot(prev))).normalize():V(abs(t.y)>.92?1:0,abs(t.y)>.92?0:1,0).cross(t).normalize()
   prev=a;axes.push([a,t.clone().cross(a)])
  }
  this.grid(n,pts.length-1,(u,v,i,j)=>{let rad=typeof r==='function'?r(v):r;return pts[j].clone().addScaledVector(axes[j][0],rad*cos(u*tau)).addScaledVector(axes[j][1],rad*sin(u*tau))},col,k,true)
 }
 ring(x,y,z,R,r,col=white,k=0,n=36,rz=1,sides=6){
  this.grid(n,sides,(u,v)=>V(x+cos(tau*u)*(R+r*cos(tau*v)),y+r*sin(tau*v),z+sin(tau*u)*(R*rz+r*cos(tau*v))),col,k,true)
 }
 band(x,y,z,r1,r2,col,k=0,n=40,start=0,end=tau,h=0){
  this.grid(n,1,(u,v)=>V(x+mix(r1,r2,v)*cos(mix(start,end,u)),y+h*v,z+mix(r1,r2,v)*sin(mix(start,end,u))),col,k,abs(end-start-tau)<.01)
 }
 // Horizontal ribbon with optional variable width and bank height
 strip(pts,w,col,k=0,offset=0,dy=0){
  this.grid(1,pts.length-1,(u,v,i,j)=>{
   let p=pts[max(0,j-1)],q=pts[min(pts.length-1,j+1)],a=atan2(q.z-p.z,q.x-p.x)
   let d=(u-.5)*(typeof w==='function'?w(v):w)+offset
   return P(pts[j],-sin(a)*d,dy,cos(a)*d)
  },col,k)
 }
 // Standard aluminium cassette with distinct front and reverse information.
 way(v,x,y,z,w,h,a=0,reverse=null,backing=true){
  const d=Math.min(.162,h*.122),sn=sin(a),cs=cos(a)
  const panel=(data,t=1)=>{
   let f=t>0?.004:-d-.004
   const aspect=+(w/h).toFixed(2)
   let label='@W'+JSON.stringify([data,aspect])
   this.sign(label,x-sn*f,y,z+cs*f,w,h,t>0?a:a+pi,'','',!!data.forks||!!data.parkingDirectory||data.lanes?.length>1&&(data.routes||data.lanes[1].code==='M1'))
   ;(this.w.guides??=[]).push({data,x,y,z,w,h,a:t>0?a:a+pi,aspect})
  }
  if(backing){
   this.box(x+sn*d*.5,y,z-cs*d*.5,w+.028,h+.03,d,0x465253,6,a)
  }
  panel(v)
  if(reverse)panel(reverse,-1)
 }
 sign(s,x,y,z,w,h,angle=0,fg='#fff8e7',bg='#104848',large=false){
  const a=cos(angle)*w/2,b=sin(angle)*w/2,id=this.w.label(s,fg,bg,large)
  const cell=cellAt(id),u=cell.x/atlasColumns,v=1-cell.y/64
  const v1=v-cell.size/64+.00031,v2=v-.00031,u1=u+.00062,u2=u+cell.size/atlasColumns-.00062
  const blade=s[0]==='^',ink=s.startsWith('@Q')?0x777777:white
  this.quad(V(x-a,y-h/2,z-b),V(x+a,y-h/2,z+b),V(x+a,y+h/2,z+b),V(x-a,y+h/2,z-b),ink,blade?S.blade:S.sign,u1,v1,u2,v2)
  if(blade)this.u.splice(-8,8,u1,v2,u1,v1,u2,v1,u2,v2)
 }
}
export function samples(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n,i))}
