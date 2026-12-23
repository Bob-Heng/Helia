import {V,P,polar,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
import {nodes} from '../layout/plan.js'

export function promenade(w,[i,j,...survey],k){
 const a=nodes[i],b=nodes[j],dz=abs(a.z-b.z)>abs(a.x-b.x)
 const dx=dz?0:Math.sign(b.x-a.x),dy=dz?Math.sign(b.z-a.z):0
 const q=[V(a.x+dx*21,18,a.z+dy*21),...survey.map(([x,z])=>V(x,18,z)),V(b.x-dx*21,18,b.z-dy*21)]
 const arc=path(q,140)
 w.footpaths.push(arc)
 let breadth=k===0?5.3:k===3?4.84:k===6?4.95:6.24
 let at=(i,d,h)=>{
  let p=arc[i],t=arc[min(140,i+1)].clone().sub(arc[max(0,i-1)]).normalize()
  return P(p,-t.z*d,h,t.x*d)
 }
 for(let p of arc)w.disk(18,p.x,p.z,breadth*.5-.26)
 const c=[0xaf5d46,0xabbfb3,0x687b86,0x916647,0xffe8c4,0x585b5d,0x438079,0xeeead6][k],m=k%3===0?4:k===4?23:22
 w.chunk('sky','花园步桥 '+a.code+' – '+b.code,g=>{
  g.strip(arc,breadth,k%3===0?0xc1966b:0xe0d7c7,m,0,-.008)
  g.strip(arc,breadth,c,6,0,-.78)
  for(let s of [-1,1]){
   let tip=breadth*.5*s
   g.grid(140,1,(u,v,r)=>at(r,tip,-.04-.76*v),c,6)
   g.grid(140,1,(u,v,r)=>at(r,tip-s*.075,-.025+.51*v),0x537973,6)
   g.tube(arc.map((_,r)=>at(r,tip-.085*s,1.18)),.081,0xb58953,6,5)
   g.tube(arc.map((_,r)=>at(r,tip-.085*s,.73)),.049,cream,0,4)
   g.strip(arc,.111,0xffc876,5,tip-.21*s,.007)
   for(let t=0;t<=140;t+=3)g.rod(at(t,tip-s*.1,.45),at(t,tip-s*.1,1.18),.056,white,0,5)
   for(let t of [29,64,100]){
    if(k===6&&s===1)continue
    let r=t+(s>0?6:0)
    g.grid(12,1,(u,v,h)=>at(r+h,tip+s*v*1.17,.26),pine,2)
    g.grid(12,1,(u,v,h)=>at(r+h,tip+s*1.17,-.61+.86*v),c,6)
    g.grid(12,1,(u,v,h)=>at(r+h,tip+s*v*1.17,-.61),c,6)
    for(let h=0;h<=12;h+=12)g.grid(1,1,(u,v)=>at(r+h,tip+s*u*1.17,-.61+.86*v),c,6)
    for(let h=1;h<=12;h+=2){let p=at(r+h,tip+s*.66,.39);w.instance('sky','shrub',p.x,p.y,p.z,1.01,h,{dist:172})}
   }
  }
  if(k===2||k===6||k===5){
   for(let s of [-1,1]){
    let upper=r=>at(r,s*(breadth*.51+.47),-.44+(k===6?15:12)*sin(pi*r/140))
    g.tube(arc.map((_,r)=>upper(r)),.36,k===6?0xb74e30:c,6,6)
    for(let r=5;r<=135;r+=5)g.rod(at(r,s*breadth*.5,-.38),upper(r),.079,0xefe5d6,6,5)
   }
  }else{
   for(let l of [40,99]){
    let p=at(l,0,-18)
    if(abs(p.x)<105&&p.z>94&&p.z<194||abs(p.x)<110&&p.z< -96)continue
    w.block(0,p.x,p.z,.92)
    for(let s of [-1,1]){
     g.rod(p,at(l+s*10,0,-.63),.91,c,6,7,.44)
    }
   }
  }
  for(let s of [-1,1]){
   let d=s===1?b:a,r=s===1?116:24,A=arc[r+1].clone().sub(arc[r-1])
   let p=at(r,0,3.97)
   let info=n=>({code:n.code,title:n.name,sub:n.en,tone:'stone',dir:'up'})
   g.way(info(d),p.x,p.y,p.z,3.286,.598,Math.atan2(A.z,A.x)+s*pi/2,info(s===1?a:b))
   for(let h of [-1,1])g.rod(at(r,h*1.133,4.238),at(r,h*1.133,4.566),.023,steel,6)
   for(let j of [-1,1])g.rod(at(r,j*(breadth*.5-.11),.4),at(r,j*(breadth*.5-.11),4.57),.105,c,6,5)
   g.rod(at(r,-breadth*.5,4.55),at(r,breadth*.5,4.55),.105,c,6,5)
  }
 })
}
