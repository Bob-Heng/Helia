import {V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import {pavilions} from '../layout/plan.js'

function canopy(g,x,z,r,b,h,k=0){
 const tent=(u,v)=>polar(V(x,b,z),.14+v*r,u*tau,v*h+.22*sin(v*pi)+sin(u*tau*6)*v*.28)
 for(let j=0;j<12;j++){
  g.grid(5,4,(u,v)=>tent((j+u)/12,v),k?j%2?0x224960:0x227482:j%2?0xffae43:white,k?7:0)
  g.tube(samples(6,t=>tent(j/12,t)),.046,white,0,5)
 }
 g.cyl(x,b/2,z,.115,b,white,0,10)
 g.cyl(x,.14,z,.38,.28,brass,6,12)
}
function theatre(w){
 const z=222
 w.chunk('park','潮音剧场 · 开放式音乐厅',g=>{
  const seat=V(0,0,z)
  g.cyl(0,.71,z+12,12,1.33,wood,4,40,12,.52)
  w.block(0,0,z+12,11.85,6.2)
  g.band(0,1.4,z+12,11.97,11.97,0x1e605d,6,32,0,pi,7.77)
  for(let m=0;m<4;m++){
   g.tube(samples(48,t=>V(12.4*cos(t*pi),1+12.4*sin(t*pi),z+13+m*1.34)),.28,m===0?gold:white,m===0?5:0,8)
  }
  g.way({title:'潮音剧场',sub:'Tidal Theatre',tone:'ink'},0,6,z+14,6.212,1.314,pi)
  for(let s of [-1,1])for(let i=0;i<7;i++){
   let a=i*.053
   for(let m=0;m<6;m++){
    let b=(m+.5)*.17
    const pt=polar(V(0,0,z+12),13.55+i*1.61,-pi*.5+s*(b+.13))
    g.box(pt.x,.31,pt.z,1.89,.46,.61,wood,4,-s*(b+.13))
    g.box(pt.x,.13,pt.z,1.53,.28,.42,steel,6,-s*(b+.13))
    w.block(0,pt.x,pt.z,.74)
   }
  }
  // The roof surfaces spring from the sides and fan out over the open stage.
  for(let j=-3;j<=3;j++){
   let a=j*.47
   const petal=(u,v)=>{
    let b=a+(u-.5)*.66
    let h=3+29*sin(v*pi*.73)**1.4+7*v+5*sin(pi*u)*v-abs(j)*4.3*v
    return V(sin(b)*(29.4-10*v)+sin(a)*(9*v),h,z+cos(b)*(34-56*v)-14*v*v+8*abs(j)*v)
   }
   g.grid(13,28,petal,j%2===0?white:0xdbecea)
   for(let s of [0,1])g.tube(samples(32,t=>petal(s,t)),.47,cream,0,8)
   g.tube(samples(16,t=>petal(t,1)),.29,brass,6,7)
   for(let k=0;k<5;k++)g.tube(samples(21,t=>P(petal((k+.5)/5,t),0,-.38,0)),.13,k===2?gold:wood,k===2?5:4,5)
   let p=petal(.5,0)
   g.rod(P(p,0,-3,0),p,1.12,white,0,10,.63)
   w.block(0,p.x,p.z,1)
  }
  for(let s of [-1,1])for(let j=0;j<3;j++){
   let a=pi*(.57+.103*j)
   let p=polar(seat,31,s===1?a:pi-a)
   g.rod(p,P(p,0,5,0),.138,white,0,10)
   g.box(p.x,3.56,p.z,1.25,2.76,.104,j%2?0xe9704d:teal)
   g.ring(p.x,5,p.z,.22,.07,gold,5,10)
  }
 })
}
function pavilion(w,[x,z,name,en,kind],i){
 const cafe=kind==='cafe', school=kind==='school',r=school?9:cafe?5.16:4.7
 const height=school?6.33:3.83
 w.chunk('park',name,g=>{
  g.cyl(x,.02,z,cafe?11:r+2,.091,0xebd9b6,3,36)
  const shade=(u,v)=>polar(V(x,height,z),(.26+.78*v)*r*(1.33+.105*sin(u*tau*3)),tau*u,1.5-.88*v+.91*v*v*cos(tau*u*3+.1*i))
  g.grid(42,6,shade,cafe?white:shell)
  g.grid(42,1,(u,t)=>P(shade(u,1),0,-t*.32,0),brass,6,true)
  g.cyl(x,height+1.42,z,r*.48,.23,glass,7,28)
  g.grid(24,1,(u,v)=>polar(V(x,0,z),r,u*tau,height*v-.22),cafe?0x6b8b74:teal,cafe?10:1,true,19)
  g.cyl(x,height-.16,z,r+.16,.28,wood,4,28)
  g.cyl(x,.42,z,r+.08,.81,cafe?teal:white,0,28)
  for(let j=0;j<12;j++){
   let p=polar(V(x,0,z),r+.18,j*pi/6)
   g.cyl(p.x,height/2,p.z,.135,height+.4,white,0,7)
   let q=shade(j/12,1)
   g.rod(P(p,0,height*.67,0),q,.125,white,0,6,.063)
  }
  for(let j=0;j<4;j++){
   let a=j*pi/2
   let p=V(x-sin(a)*(r+.33),height-.89,z+cos(a)*(r+.33))
   if(cafe&&i!==1&&i!==3)g.sign(name+'|'+en,p.x,p.y,p.z,3.315,.785,a,'#fff3cc','#85452e')
   else{
    const icon=i===3?'info':kind==='wc'?'wc':name.includes('急救')?'aid':name.includes('饮水')?'drink':name.includes('游客')?'info':null
    g.way({title:name,sub:en.includes('ACCESSIBLE')?'Restrooms':en,icon,tone:'chalk'},p.x,p.y,p.z,2.741,.582,a)
   }
   g.box(p.x,1.04,p.z,2.38,2,.06,cafe?0x633d2a:0x274955,cafe?4:6,a)
   if(cafe){
    g.box(p.x,1.03,p.z,3.46,.17,1.11,0xffc37a,4,a)
    for(let m=-2;m<=2;m++){
     let q=P(p,m*.48*cos(a),0,m*.48*sin(a))
     g.cyl(q.x,1.25,q.z,.103,.29,white,0,8)
    }
   }else{
    g.box(p.x,1.1,p.z,.06,2.17,.12,brass,6,a)
   }
  }
  w.block(0,x,z,r+.53)
  if(cafe)for(let j=0;j<5;j++){
   let a=tau*j/5+.27,o=polar(V(x,0,z),8.44,a)
   g.cyl(o.x,.46,o.z,.098,.82,white,0,8)
   g.cyl(o.x,.87,o.z,.85,.12,wood,4,20)
   w.block(0,o.x,o.z,.82)
   for(let h=0;h<3;h++){
    let p=polar(o,1.21,a+tau*h/3)
    g.cyl(p.x,.26,p.z,.15,.49,steel,6,7)
    g.cyl(p.x,.51,p.z,.342,.12,white,0,10)
    let q=polar(p,.31,a+tau*h/3)
    w.fixture(0,p.x,p.z,.391)
    g.box(q.x,.76,q.z,.53,.53,.083,teal,0,a+tau*h/3+pi/2)
   }
   canopy(g,o.x,o.z,2.22,3,-.65)
  }
 })
}
function solarPark(w){
 for(let s of [-1,1]){
  let x=s<0?-151:235,z=s<0?-214:-270
  w.chunk('park','光伏雨棚 · 共耕花园',g=>{
   for(let i=0;i<3;i++){
    let a=x+(i-1)*17
    canopy(g,a,z,7.62,4.58,2.09,1)
    w.block(0,a,z,.41)
    for(let j of [-1,1])for(let m=0;m<4;m++){
     let k=z+j*(10+m*3)
     g.box(a,.48,k,14,.93,2,cream,13)
     g.box(a,.97,k,13.8,.12,1.8,0x624931,13)
     w.block(0,a,k,7,1)
     for(let l=-3;l<=3;l++)w.instance('park',m%2?'shrub':'flowers',a+l*1.93,1,k,.79,0,{dist:134})
    }
   }
  })
 }
}
export function civic(w){
 theatre(w);pavilions.forEach((p,i)=>pavilion(w,p,i));solarPark(w)
}
