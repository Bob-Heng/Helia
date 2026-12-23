// Walkers retain the local height of the actual visible pavers. Search only horizontal faces.
export function paving(assemblies,decks=null){
 const surface=new Set([0,2,3,4,6,8,13,20,22,23,24])
 const bins=new Map()
 // Vertical bins separate paving on the bridges, surface, passages
 // and platform, even where all four project to the same plan point.
 const bin=(x,y,z)=>x*4096+z+y*16777216
 for(let o of assemblies){
  if(o.userData.dynamic||o.userData.citizen||o.userData.cabin||o.userData.mat==='shade'||o.isInstancedMesh||o.userData.mat==='pane'||o.userData.mat==='water'||o.userData.layer==='offshore')continue
  let g=o.geometry,a=g.attributes.position.array,idx=g.index.array,k=g.attributes.kind.array
  const dx=o.position.x,dy=o.position.y,dz=o.position.z
  for(let i=0;i<idx.length;i+=3){
   let A=idx[i]*3,B=idx[i+1]*3,C=idx[i+2]*3
   if(!surface.has(k[idx[i]])||a[A+1]>41)continue
   let y=a[A+1]+dy,dy1=a[B+1]-a[A+1],dy2=a[C+1]-a[A+1]
   let x=a[A]+dx,z=a[A+2]+dz,u=a[B]-a[A],v=a[B+2]-a[A+2],p=a[C]-a[A],q=a[C+2]-a[A+2]
   let area=u*q-v*p
   if(Math.abs(area)<.087||Math.abs(dy1)>.4+.25*Math.hypot(u,v)||Math.abs(dy2)>.4+.25*Math.hypot(p,q))continue
   let hit=[x,y,z,u,v,p,q,1/area,dy1,dy2]
   const pad=.186+.0021*(Math.abs(dy1)+Math.abs(dy2))
   const lo=Math.round(y+Math.min(0,dy1,dy2)-pad)
   const hi=Math.round(y+Math.max(0,dy1,dy2)+pad)
   if(lo===hi&&decks&&!decks.has(lo))continue
   let x0=Math.floor((x+Math.min(0,u,p))/13),z0=Math.floor((z+Math.min(0,v,q))/13)
   let x1=Math.floor((x+Math.max(0,u,p))/13),z1=Math.floor((z+Math.max(0,v,q))/13)
   for(let h=lo;h<=hi;h++){
    if(decks&&!decks.has(h))continue
    for(let j=x0;j<=x1;j++)for(let t=z0;t<=z1;t++){
     const b=bin(j,h,t)
     let group=bins.get(b)
     if(!group){group=[];bins.set(b,group)}
     group.push(hit)
    }
   }
  }
 }
 return function floorAt(p,alt,level=p.y){
  const X=p.x,Y=level,Z=p.z
  const arr=bins.get(bin(Math.floor(X/13),Math.round(Y),Math.floor(Z/13)))
  let ground=-1e4
  if(!arr)return alt
  for(let i=0;i<arr.length;i++){
   const a=arr[i],dx=X-a[0],dz=Z-a[2]
   const k=(dx*a[6]-dz*a[5])*a[7]
   if(k<-.001||k>1.0020001)continue
   const d=(dz*a[3]-dx*a[4])*a[7]
   if(d<-.001||k+d>1.001)continue
   const h=a[1]+a[8]*k+a[9]*d
   if(Math.abs(h-Y)<.186&&h>ground)ground=h
  }
  return ground< -100?alt:ground-.008
 }
}

// Occupants of a vehicle or a bench have a measured seat / sill datum.
// Other pedestrians sample the walkable deck below the root and the
// planted foot. Bilinear interpolation spans narrow paving joints.
export function contactFloor(world){
 const levels=new Set()
 for(const o of world.folk){
  let lo=o.p.y,hi=o.p.y
  if(o.route)for(const pt of o.route){lo=Math.min(lo,pt.y);hi=Math.max(hi,pt.y)}
  for(let y=Math.round(lo);y<=Math.round(hi);y++)levels.add(y)
 }
 const hit=paving(world.chunks,levels)
 const q={x:0,y:0,z:0}
 function mat(p,alt,deck=p.y){
  const x=p.x*8,z=p.z*8
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
  q.y=deck;q.x=i*.125;q.z=j*.125
  const l=hit(q,alt)
  q.x+=.125
  const r=hit(q,alt)
  q.z+=.125
  const s=hit(q,alt)
  q.x-=.125
  const t=hit(q,alt)
  const a=l+u*(r-l),b=t+u*(s-t)
  return a+v*(b-a)
 }
 function sample(o,p){
  const y=p.y
  if(o.curb)return mat(p,.222,.152)
  if(p.stair)return y
  if(o.commute)return y+p.sillY
  if(o.h!==undefined)return y+o.h
  const alt=y+(y===0?.089:y===-29?.022:y<=-5?.019:.026)
  if(o.stairs||o.rider||o.sailor||o.link||o.commute||o.saloon||o.mode==='cafe'||o.mode==='sit')return alt
  if(!o.route)return hit(p,alt)
  return mat(p,alt)
 }
 sample.at=hit
 return sample
}
