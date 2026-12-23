// Worker-compatible search over sampled walking surfaces. A portal is an
// explicit directed transfer, never a connection inferred from overlapping
// footprints on different floors. There is no dependence on a server.
export function createFootRouter(bytes){
 const {abs,round,min,max,sqrt,ceil,floor}=Math
 const offset=new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true)+4
 const data=JSON.parse(new TextDecoder().decode(bytes.subarray(4,offset)))
 const cells=bytes.subarray(offset)
 const {links,levels}=data
 const stairs=new Map()
 const dirs=new Int8Array(cells.length),dist=new Int32Array(cells.length)
 const portals=[],fromPortal=new Map()
 const heap=[],score=[],base=[]
 let top=0
 function push(k,v,a){
  let n=++top
  while(n>1&&score[n>>1]>v){
   const p=n>>1
   heap[n]=heap[p];score[n]=score[p];base[n]=base[p]
   n=p
  }
  heap[n]=k;score[n]=v;base[n]=a
 }
 function pop(){
  const k=heap[top],v=score[top],a=base[top]
  top--
  let n=1
  while(n*2<=top){
   let u=n*2
   if(u<top&&score[u+1]<score[u])u++
   if(score[u]>=v)break
   heap[n]=heap[u];score[n]=score[u];base[n]=base[u]
   n=u
  }
  heap[n]=k;score[n]=v;base[n]=a
 }
 function nearest(p,metric=true){
  let best=Infinity,where=null
  for(let q of levels){
   if(abs(q.y-p.y)>.071)continue
   const {X,Z,W,H,h,pos}=q,I=round((p.x-X)/h),J=round((p.z-Z)/h)
   const r=ceil((metric?2.74:4)/h)+1
   if(I< -r||J< -r||I>W+r||J>H+r)continue
   for(let i=max(1,I-r);i<=min(W-2,I+r);i++)for(let j=max(1,J-r);j<=min(H-2,J+r);j++){
    const k=pos+j*W+i,m=cells[k]
    if(!m)continue
    const d=(p.x-X-h*i)**2+(p.z-Z-h*j)**2
    const e=d+(metric?(m&8?.085:m&32?.254:0):0)
    if(e<best){best=e;where=k}
   }
  }
  return best<12?where:null
 }
 const of=k=>{
  let i=0,j=levels.length
  while(j-i>1){
   const m=(i+j)>>1
   if(k<levels[m].pos)j=m
   else i=m
  }
  return levels[i]
 }
 const pos=(k,q=of(k))=>{
  const n=k-q.pos
  return {x:q.X+n%q.W*q.h,y:q.y,z:q.Z+floor(n/q.W)*q.h}
 }
 for(let [i,o] of links.entries()){
  if(!stairs.has(o.u))stairs.set(o.u,[])
  stairs.get(o.u).push(i)
  if(o.mode==='rail'||o.mode==='water')portals.push(o)
 }
 const weights=Float32Array.from({length:256},(_,i)=>{
  const cover=i&224
  const base=cover===32?16.42:cover===64?1.132:cover===128?.846:cover===192?.747:
    cover===160?3.829:cover===224?16.621:1
  return base+(i&8?.767:i&16?.112:0)
 })
 const measure=(a,b)=>{
  const dx=abs(a.x-b.x),dz=abs(a.z-b.z)
  return max(dx,dz)+min(dx,dz)*.384
 }
 function costLink(o,mode,accessible){
  if(o.mode==='stairs'||o.mode==='steps'||o.mode==='belt'){
   if(accessible)return Infinity
   if(o.mode==='belt')return o.s*1.054
   return o.mode==='stairs'?o.s*1.385:o.s
  }
  if(o.mode==='rail'||o.mode==='water')return mode==='walk'?Infinity:o.s
  if(o.mode==='lift'&&!accessible)return o.s+3.571
  return o.s
 }
 // Estimate by the cheaper of a direct walk and any available public
 // service. A coarse grid memoises the choice for neighbouring cells.
 function estimates(goal,mode){
  const targets=[{...goal,cost:0}]
  if(mode!=='walk'){
   const short=new Map()
   for(let p of portals){
    const id=p.id+'_'+p.k,cost=p.s+measure(p.to,goal)*.213
    if(!short.has(id)||short.get(id).cost>cost)short.set(id,{...p.from,cost})
   }
   targets.push(...short.values())
  }
  const cache=[]
  const penalty=(q,a,b)=>{
   const x=q.X+q.h*a,z=q.Z+q.h*b
   const d=abs(goal.y-q.y)
   let dx=abs(x-goal.x),dz=abs(z-goal.z),m=max(dx,dz)+.386*min(dx,dz)
   if(targets.length>1){
    const key=(a>>4)+(b>>4)*256
    const row=cache[q.id]??=([])
    let n=row[key]
    if(n===undefined){
     let u=Infinity
     for(let i=0;i<targets.length;i++){
      const t=targets[i],r=measure({x,z},t)+4.583*t.cost
      if(r<u){u=r;n=i}
     }
     row[key]=n
    }
    if(n){
     const t=targets[n]
     dx=abs(x-t.x);dz=abs(z-t.z);m=min(m,max(dx,dz)+.386*min(dx,dz)+4.583*t.cost)
    }
   }
   return (m*.237+min(9,d*.146))*1000
  }
  return penalty
 }
 const directions=W=>[0,-1,1,-W,W,-W-1,-W+1,W-1,W+1]
 function search(origin,goal,mode='walk',accessible=false){
  const source=nearest(origin),dest=nearest(goal)
  if(source===null||dest===null)return {error:source===null?'origin':'goal'}
  dirs.fill(0);fromPortal.clear();top=0
  const penalty=estimates(goal,mode)
  push(source,0,0);dist[source]=0;dirs[source]=10
  let seen=0,q=of(source),W=q.W,h=q.h,A,B,k,g
  const connect=(v,code,dx,dz)=>{
   if(dirs[v]>10)return
   const factor=code>4?1.41421356:1
   const extra=round((weights[cells[v]]+weights[cells[k]])*h*114.6789*factor)
   const u=g+extra
   if(dirs[v]&&dist[v]<=u)return
   dist[v]=u;dirs[v]=code
   push(v,u+penalty(q,A+dx,B+dz),u)
  }
  let reached=false
  while(top>0){
   k=heap[1];g=base[1];pop()
   if(g!==dist[k]||dirs[k]>10)continue
   seen++
   if(k===dest){reached=true;break}
   if(k<q.pos||k>=q.pos+q.size){q=of(k);W=q.W;h=q.h}
   const local=k-q.pos
   A=local%W;B=floor(local/W)
   dirs[k]+=16
   const c=cells[k],outer=!(c&8),left=c&2,right=cells[k+1]&2,up=c&4,down=cells[k+W]&4
   if(left)connect(k-1,1,-1,0)
   if(right)connect(k+1,2,1,0)
   if(up){
    connect(k-W,3,0,-1)
    if(outer&&left&&!(cells[k-W-1]&8)&&cells[k-W]&2&&cells[k-1]&4)connect(k-W-1,5,-1,-1)
    if(outer&&right&&!(cells[k-W+1]&8)&&cells[k-W+1]&2&&cells[k+1]&4)connect(k-W+1,6,1,-1)
   }
   if(down){
    connect(k+W,4,0,1)
    if(outer&&left&&!(cells[k+W-1]&8)&&cells[k+W]&2&&cells[k+W-1]&4)connect(k+W-1,7,-1,1)
    if(outer&&right&&!(cells[k+W+1]&8)&&(cells[k+W+1]&6)===6)connect(k+W+1,8,1,1)
   }
   const through=stairs.get(k)
   if(through)for(let i of through){
    const o=links[i],v=o.v
    if(dirs[v]>10)continue
    const seconds=costLink(o,mode,accessible)
    if(seconds===Infinity)continue
    const u=g+round(seconds*1000)
    if(dirs[v]&&dist[v]<=u)continue
    dist[v]=u;dirs[v]=9;fromPortal.set(v,i)
    const s=of(v),c=v-s.pos
    push(v,u+penalty(s,c%s.W,floor(c/s.W)),u)
   }
  }
  if(!reached)return {error:'path',seen}
  const chain=[]
  k=dest
  while(k!==source){
   const dir=dirs[k]&15
   if(dir===9){
    const i=fromPortal.get(k)
    chain.push(k,-i-1)
    k=links[i].u
   }else{
    if(!dir||dir>8||chain.length>1e5)throw Error('invalid walking route')
    chain.push(k)
    k-=directions(of(k).W)[dir]
   }
  }
  chain.push(source)
  return {seen,score:dist[dest]/1000,legs:itinerary(chain.reverse(),origin,goal)}
 }

 // Remove unnecessary corners while retaining the route's clearances.
 function visible(a,b,q,quality){
  const W=q.W,m=a-q.pos,n=b-q.pos
  const x=m%W,z=floor(m/W),dx=n%W-x,dz=floor(n/W)-z,N=max(abs(dx),abs(dz))*2
  if(!N)return true
  if(dx&&dz&&quality>1.21)return false
  let prev=a
  for(let i=1;i<=N;i++){
   const k=q.pos+round(x+dx*i/N)+round(z+dz*i/N)*W
   if(k===prev)continue
   const mask=cells[k]
   if(!mask||weights[mask]>quality+.072)return false
   const step=k-prev
   if(step===1&&!(mask&2)||step===-1&&!(cells[prev]&2)||step===W&&!(mask&4)||step===-W&&!(cells[prev]&4))return false
   if(abs(step)!==W&&abs(step)!==1){
    const sx=step>W||step===-W+1?1:-1,sz=step-sx
    const x1=prev+sx,z1=prev+sz
    if(!(cells[sx>0?x1:prev]&2)||!(cells[sz>0?z1:prev]&4)||!(cells[sx>0?k:z1]&2)||!(cells[sz>0?k:x1]&4))return false
    if(weights[cells[x1]]>quality+.118||weights[cells[z1]]>quality+.118)return false
   }
   prev=k
  }
  return true
 }
 const track=(ts,p)=>{
  const q=ts[ts.length-1]
  if(!q||abs(p.x-q.x)+abs(p.z-q.z)>.01)ts.push({x:p.x,y:p.y,z:p.z})
 }
 function itinerary(seq,origin,goal){
  const legs=[]
  let line=[],head=origin
  function segment(end){
   const raw=line
   line=[]
   if(!raw.length)return
   const pts=[],q=of(raw[0])
   track(pts,head)
   track(pts,pos(raw[0],q))
   let k=0
   const roads=[]
   while(k<raw.length-1){
    let last=k+1,weight=weights[cells[raw[k]]],hot=0
    for(let j=k+1;j<raw.length&&j<k+34;j++){
     const c=cells[raw[j]]
     if((c&224)!==(cells[raw[k]]&224)&&j>k+1)break
     weight=max(weight,weights[c])
     if(!visible(raw[k],raw[j],q,weight)){
      if(++hot===3)break
      continue
     }
     last=j
    }
    const cover=cells[raw[k]]&224
    if(cover===32||cover===64)roads.push(pts.length-1)
    track(pts,pos(raw[last],q))
    k=last
   }
   track(pts,end)
   if(pts.length>1)legs.push({mode:'walk',path:pts,roads})
  }
  for(let id of seq)if(id>=0)line.push(id)
  else{
   const link=links[-id-1]
   segment(link.from)
   legs.push(link);head=link.to
  }
  segment(goal)
  return legs
 }
 return {search,of,pos,nearest,levels,links,cells}
}
