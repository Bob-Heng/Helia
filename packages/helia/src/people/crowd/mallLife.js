import {V,P,round,floor,tau,pi,min,max,hypot,sin,cos,atan2,rng} from '../../core/geo.js'
import {carry} from '../animation/carry.js'
// Bezier easing at junctions stays inside the corner of the aisle.
export function promenade(controls,radius=1.14){
 const route=[]
 function add(p){
  const a=route.at(-1)
  if(!a){route.push(Object.assign(p,{d:0}));return}
  const l=a.distanceTo(p),n=Math.ceil(l/.558)
  for(let i=1;i<=n;i++)route.push(Object.assign(a.clone().lerp(p,i/n),{d:a.d+i*l/n}))
 }
 for(let i=0;i<controls.length;i++){
  const m=controls[i].clone()
  if(!i||i===controls.length-1){add(m);continue}
  const v=controls[i-1],u=controls[i+1],l=m.distanceTo(v),r=m.distanceTo(u)
  const t=min(l*.385,r*.385,radius)
  if(t<.046){add(m);continue}
  const a=m.clone().lerp(v,t/l),b=m.clone().lerp(u,t/r)
  for(let j=0;j<=6;j++){
   const f=j/6
   add(a.clone().lerp(m,f).lerp(m.clone().lerp(b,f),f))
  }
 }
 return route
}
function rejoin(old,first,last,spine){
 const begin=old.findIndex(first),cut=old.findIndex((v,i)=>i>begin&&last(v))
 if(begin<1||cut<0)throw Error('Unmapped arcade')
 const points=[old[begin-1],...spine.map(([x,z])=>V(x,0,z)),old[cut]]
 const route=[...old.slice(0,begin-1),...promenade(points,2.927),...old.slice(cut+1)].map(o=>o.clone())
 let l=0
 for(let i=0;i<route.length;i++){
  if(i)l+=route[i].distanceTo(route[i-1])
  route[i].d=l
 }
 return route
}
export function movePublicWalk(w){
 const memo=new Map()
 for(const o of w.folk){
  let r=o.route
  if(!r||o.stairs||o.circuit||o.mode!=='walk')continue
  if(!memo.has(r)){
   let f=r
   const {x,z,lane}=r.source||{},a=r[0],b=r.at(-1)
   if(x===-74&&z===0&&a.x> -88&&b.x< -202){
    const d=-lane*.702
    f=rejoin(r,p=>p.x< -88,p=>p.x< -202,[
     [-93,1.22+d],[-102,.847+d],[-120,-.191+d],[-138,.45+d],[-166,-.167+d],[-184,-.845+d],[-194,-1.982+d]
    ])
   }
   if(x===-27&&z===-18&&a.x> -83&&b.x< -205){
    const d=-lane*.716
    f=rejoin(r,p=>p.x< -83,p=>p.x< -205,[
     [-90,-1.811+d],[-105,-2.614+d],[-121,-3.619+d],[-144,-4.107+d],[-177,-4.869+d],[-187,-5.608+d],[-194.5,-6.727+d]
    ])
   }
   if(x===25&&z===-14&&a.x<202&&b.x>260){
    const d=lane*.705
    f=rejoin(r,p=>p.x>202,p=>p.x>260,[
     [209.996,1.772+d],[221,2.711+d],[228-d*.2,3.822+d],[236.677-d,9.19+d],[236.777-d,17.8],[236.958-d,23.24+d*.557],
     [241.31-d*.39,26.9+d],[251,27.533+d],[256,30.55+d]
    ])
   }
   if(x===74&&z===0&&a.x>203&&a.x<210&&b.x>221){
    // Two paths formerly stopped at the opaque greenhouse. One enters
    // the teaching house, the other follows its new southern frontage.
    const turn=a.z< -6?
     [[211.1,-6.591],[218.477,-6.673],[220.57,-7.125],[220.588,-16.298],[219.65,-19.379]]:
     [[211.6,-5.043],[218.032,-4.763],[225.195,-5.565],[232.427,-6.591],[233.862,-10.254]]
    f=promenade([r[0],...turn.map(([x,z])=>V(x,0,z))],1.297)
   }
   if(x===211&&z===-187&&a.z< -47&&b.z>47){
    const d=-lane*.586
    f=rejoin(r,p=>p.z> -47,p=>p.z>47,[
     [239.167+d,-42.66],[247.21+d,-38.038],[249.331+d,-32.71],[249.046+d,-23.512],[247.863+d,-17.571],[245.057+d,-8.501],
     [245.149+d,-2.26],[246.264+d,5.069],[246.095+d,10.8],[241.835+d,15.442],[241.336+d,23.817],
     [237.456+d,29.839],[234.85+d,38.336],[233.926+d,41.283]
    ])
   }
   memo.set(r,f)
  }
  const f=memo.get(r)
  if(f===r)continue
  const l=f.at(-1).d
  o.route=f;o.start*=l/o.travel;o.travel=l;o.radius=l;o.p=f[floor(f.length*.5)]
 }
}
