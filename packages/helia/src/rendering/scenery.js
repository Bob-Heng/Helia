import * as T from 'three'

// Reuse the same terrain vertices, normals and colours on all three settings.
// Coarser index strips still meet at the first and final meridians, and retain
// the first three narrow radial bands next to the water.
function ridge(geometry,n,m){
 const full=geometry.index
 if(full.count!==n*m*6)return null
 const lines=step=>{
  const rows=3+Math.ceil((m-3)/step)
  const out=new Uint32Array(rows*Math.ceil(n/step)*6)
  let t=0
  for(let j=0,next;j<m;j=next){
   next=Math.min(m,j+(j<3?1:step))
   for(let i=0;i<n;i+=step){
    const x=Math.min(n,i+step),a=j*(n+1),b=next*(n+1)
    out[t++]=a+i;out[t++]=a+x;out[t++]=b+x
    out[t++]=a+i;out[t++]=b+x;out[t++]=b+i
   }
  }
  return out
 }
 const middle=lines(2),low=lines(3)
 const index=new Uint32Array(full.count+middle.length+low.length)
 index.set(full.array);index.set(middle,full.count);index.set(low,full.count+middle.length)
 geometry.setIndex(new T.BufferAttribute(index,1))
 return quality=>{
  if(quality>1)geometry.setDrawRange(0,full.count)
  else if(quality<.9)geometry.setDrawRange(full.count+middle.length,low.length)
  else geometry.setDrawRange(full.count,middle.length)
 }
}
export function scenery(world){
 const patches=[],variants=[]
 for(const o of world.chunks){
  if(o.userData.reliefGrid){
   const select=ridge(o.geometry,...o.userData.reliefGrid)
   if(select)patches.push(select)
  }
  if(!o.isInstancedMesh)continue
  const far=world.protos.get(o.name)?.farGeo
  if(!far)continue
  if(!o.boundingSphere)o.computeBoundingSphere()
  variants.push({o,full:o.geometry,far})
 }
 let q=0
 function select(pos,quality,force){
  const level=force?1.36:quality
  if(level!==q){
   q=level
   for(const choose of patches)choose(q)
  }
  const limit=level>1?126:level<.9?42:73
  for(const {o,full,far} of variants){
   const a=o.instanceMatrix.array
   const range=(o.geometry===full?limit+9:limit)**2
   let close=force
   for(let i=0;i<a.length&&!close;i+=16){
    if((a[i+12]-pos.x)**2+(a[i+13]+5-pos.y)**2+(a[i+14]-pos.z)**2<range)close=true
   }
   o.geometry=close?full:far
  }
 }
 return select
}

// The same root is used by the eye, shadow and reflection cameras. Inspect
// transforms once after the motion update. Recompose only what actually moved.
export function transforms(scene,world){
 scene.updateMatrixWorld(true)
 scene.matrixWorldAutoUpdate=false
 const entries=world.chunks
 const state=new Float64Array(entries.length*10)
 let first=true
 return ()=>{
  for(let i=0,k=0;i<entries.length;i++,k+=10){
   const m=entries[i],p=m.position,q=m.quaternion,s=m.scale
   if(!first&&!m.matrixWorldNeedsUpdate&&
    state[k]===p.x&&state[k+1]===p.y&&state[k+2]===p.z&&
    state[k+3]===q.x&&state[k+4]===q.y&&state[k+5]===q.z&&state[k+6]===q.w&&
    state[k+7]===s.x&&state[k+8]===s.y&&state[k+9]===s.z)continue
   state[k]=p.x;state[k+1]=p.y;state[k+2]=p.z
   state[k+3]=q.x;state[k+4]=q.y;state[k+5]=q.z;state[k+6]=q.w
   state[k+7]=s.x;state[k+8]=s.y;state[k+9]=s.z
   m.updateMatrixWorld(true)
  }
  first=false
 }
}

// Manage only the GPU copies of static, individually drawn buildings and
// street details. Small shared templates, animated vehicles, instanced people
// and the CPU collision data are outside this cache.
export function trackBuffers(world,canvas){
 const entries=new Map(),shared=new Set()
 const stats={bytes:0,peak:0,released:0,trim}
 let frame=0
 for(const mesh of world.chunks){
  const g=mesh.geometry,u=mesh.userData
  if(mesh.isInstancedMesh||u.dynamic||u.deform||u.liftCar||u.vehicle||u.selfDrive||u.cabin||u.citizen||u.waiting){
   shared.add(g)
   continue
  }
  if(!g?.index||!g.attributes.kind)continue
  let row=entries.get(g)
  if(!row){
   const bytes=Object.values(g.attributes).reduce((v,a)=>v+(a.array?.byteLength||0),g.index.array.byteLength)
   if(bytes<32768)continue
   row={g,bytes,last:-1}
   entries.set(g,row)
  }
  const before=mesh.onBeforeRender
  mesh.onBeforeRender=function(){
   if(row.last<0){
    stats.bytes+=row.bytes
    stats.peak=Math.max(stats.bytes,stats.peak)
   }
   row.last=frame
   if(before!==T.Object3D.prototype.onBeforeRender)before.apply(this,arguments)
  }
 }
 canvas.addEventListener('webglcontextlost',()=>{
  for(const row of entries.values())row.last=-1
  stats.bytes=0
 })
 function trim(mib){
  frame++
  const budget=mib*1048576
  if(frame%16||stats.bytes<=budget)return
  const cold=[]
  for(const row of entries.values())if(row.last>=0&&frame-row.last>90&&!shared.has(row.g))cold.push(row)
  cold.sort((a,b)=>a.last-b.last)
  let bytes=0
  for(const row of cold){
   if(bytes>16*1048576||stats.bytes<=budget*.94)break
   row.g.dispose()
   stats.bytes-=row.bytes;bytes+=row.bytes
   row.last=-1;stats.released++
  }
 }
 return stats
}
