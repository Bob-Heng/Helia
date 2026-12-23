import {sill} from '../../core/carve.js'
import {balcony} from './balconies.js'
import {shore} from './shore.js'
import {promenade} from '../commerce/promenade.js'
import {designed,upper,portico,coast} from './highrise.js'
import {V,P,polar,lerp,samples,rng,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,path} from '../../core/geo.js'
import {nodes,axis,lifts,service,gate,glazedLinks,gardenLinks,surfaceOnly} from '../layout/plan.js'

const sq=(v,p)=>Math.sign(v)*Math.pow(abs(v),p)
const liftR=5.3
export function lift(g,x,z,y,id,name,en,r=liftR){
 g.cyl(x,y+2.33,z,r,4.65,deep,0,32)
 for(let a=0;a<4;a++){
  let t=a*pi/2,dx=-sin(t),dz=cos(t)
  let panel=(u,v,l,w,h,d,c,k=0)=>g.box(x+dx*l+cos(t)*u,y+v,z+dz*l+sin(t)*u,w,h,d,c,k,t)
  if(g.w.visitor&&(id==='R'&&(y===0&&(a===1||a===2)||y===165&&a===3)||id==='S'&&y===18&&a===(z<0?3:1))){
   // Where a shaft meets a wall or the deck edge, it has no landing.
   panel(0,2.12,r,3.06,4.23,.211,deep)
   for(let u=-5;u<=5;u++)panel(u*.24,2.04,r+.136,.047,3.92,.103,brass,6)
   continue
  }
  if(g.w.visitor)sill(g,x+dx*(r+.234),y,z+dz*(r+.234),t,x,z)
  panel(0,1.77,r,3.4,3.55,.24,cream)
  panel(0,1.6,r+.13,2.84,3.2,.07,steel,S.metal)
  panel(0,1.58,r+.18,.045,3.16,.02,deep)
  for(let u of [-1,1]){
   panel(u*1.49,1.64,r+.16,.055,3.28,.05,gold,S.light)
   panel(u*1.92,1.26,r+.03,.36,.63,.18,deep)
   panel(u*1.92,1.32,r+.132,.14,.14,.02,0x60f9cc,S.light)
  }
  const parking=id==='P',cab=parking?'B1':id
  const tone=y===-29?'exit':y<=-12?'ink':'lift'
  const stop=id==='M1'&&y===-29
  g.way({code:stop?'G':cab,title:stop?'出口电梯':name,sub:stop?'Lift to Street':parking?en.split('•').at(-1).trim()+' Parking':en,icon:'lift',tone},
   x+dx*(r+.245),y+(y===-5?3.482:3.978),z+dz*(r+.245),3.994,.69,t)
 }
 for(let a=0;a<4;a++){
  let t=a*pi/2+pi*.25
  for(let i=-3;i<=3;i++){let p=polar(V(x,y,z),r+.05,t+i*.075);g.cyl(p.x,y+2.22,p.z,.115,4.43,brass,6,6)}
 }
 g.band(x,y+.015,z,r+.3,r+1.82,0xb4c5b2,3)
 g.band(x,y+.023,z,r+1.58,r+1.67,brass,6)
 g.ring(x,y+(y===-5?3.93:4.55),z,r+.1,.1,gold,5)
}
function towerPoint(node,u,v,dr=0,dy=0){
 const {x,z,r,height:H,kind:k,id}=node
 let t=u*tau,offX=0,offZ=0,a=0,b=1,rx=r,rz=r
 if(k==='sail'){
  rx*=1-.29*v-.44*v**6;rz*=.83-.48*v**5;b=.82;offX=(id===5?-1:1)*r*(.36*sin(v*pi)-.52*v*v);offZ=r*.6*v*v;a=v*.55
 }else if(k==='twist'){
  a=v*1.93+.23;b=.63;rx*=1-.31*v+.14*cos(t*3)*sin(v*pi);rz*=.86-.22*v
  offX=sin(v*pi)*r*.29
 }else if(k==='terrace'){
  a=.32+v*.72;b=.57;rx*=.89-.35*v+.057*cos(5*pi*v);rz*=.89-.23*v;offX=r*.25*sin(v*4)
 }else if(k==='fold'){
  a=-.43+v*.43;b=.69;rx*=.96-.19*v+.13*sin(3*t+v*6);rz*=.85-.16*v+.12*sin(t*3+v*6)
 }else if(k==='wave'){
  a=-v*.58;rx*=.92+.1*sin(v*9)+.055*sin(t*4+v*5);rz*=.87-.17*v+.12*sin(t*4+v*5)
 }else if(k==='farm'){
  a=.37;rx*=.9-.17*v;rz*=.82-.22*v;b=.53
 }else{rx*=.93-.21*v;rz*=.75-.1*v;a=.21}
 let dx=(rx+dr)*sq(cos(t),b), dz=(rz+dr)*sq(sin(t),b)
 return V(x+dx*cos(a)-dz*sin(a),23.4+(H-23.4)*v+(k==='fold'?6.66*(1-v):0)+dy,z+dz*cos(a)+dx*sin(a))
}
function tower(world,node){
 const {x,z,kind:k,r,height:H,id,color,name,en,code}=node
 const R=22, N=44, rand=rng(471+id)
 const home=k==='terrace'||k==='wave'||k==='farm'
 let at=(u,v,d,h)=>towerPoint(node,u,v,d,h)
 const count=round((H-(k==='fold'?30.06:23.4))/3.65)
 const form=(g,v,top,bottom,d1,d2,c,s=0)=>g.grid(N,1,(u,w)=>at(u,v,mix(d1,d2,w),mix(bottom,top,w)),c,s,true)
 world.chunk('towers',code+' · '+name,g=>{
  if(designed(node))return upper(world,g,node)
  g.grid(N,count,(u,v)=>at(u,v),color,S.glass,true,round(tau*r/2.16),count)
  for(let j=0;j<=count;j++){
   let v=j/count, ledge=home||j%4===0||k==='sport'||k==='port', d=ledge?(k==='terrace'?3.4:2.16):.45
   if(id===10&&j===count)break
   if(k==='fold')d=1.28+1.07*cos(6*pi*v)
   const w=ledge?.64:.26
   let lip=(u,l)=>at(u,v,l*d*(1+(k==='wave'||k==='fold'?.46*sin(tau*u*3+v*8):0)),.11)
   g.grid(N,1,(u,h)=>P(lip(u,1),0,-w*h,0),white,0,true)
   g.grid(N,1,(u,h)=>P(lip(u,h),0,-w*h,0),ledge?cream:shell,0,true)
   if(ledge){
    g.grid(N,1,(u,h)=>lip(u,h),shell,0,true)
    g.grid(N,1,(u,h)=>P(lip(u,.94),0,h*.79,0),0x5c989b,6,true)
    g.grid(N,1,(u,h)=>P(lip(u,.954),0,h*.09+.78,0),j%3===0?gold:white,j%3===0?5:0,true)
    if(id===10)balcony(world,node,g,at,lip,j,count,N)
    else for(let i=0;i<(home?3:2);i++){
     let start=i/3+j*.076,span=rand(.096,.217)
     g.grid(10,3,(u,h)=>P(lip(start+span*u,.96+.065*sin(h*pi)),0,.25+(.8+rand(0,.54))*h,0),(u,h)=>h>.8?lime:h>.36?leaf:pine,9)
     if(j%2===0){
      let p=lip(start+span*.5,.67)
      world.instance('towers','tree'+(j+i+id)%4,p.x,p.y,p.z,rand(.28,.49),rand(0,tau),{dist:235})
     }
     for(let l=0;l<7;l++){
      let u=start+span*rand(),p=lip(u,1.03),len=rand(.5,2.5)
      g.tri(P(p,-.29,.71,-.22),P(p,.26,.72,.29),P(p,0,-len,0),l%2?leaf:pine,9)
     }
    }
   }
  }
  const fins=k==='twist'?12:k==='farm'?16:k==='sail'?8:5
  for(let i=0;i<fins;i++){
   let f=i/fins
   if(home&&i%2)continue
   const route=v=>at(f+(k==='fold'?.11*sin(v*4):0),v,home?.16:1.32+.3*cos(v*5))
   g.tube(samples(23,route),k==='twist'?.33:k==='sail'?.84:.43,i%3===1?brass:white,i%3===1?S.metal:0,7)
   if(k==='sail')g.grid(1,26,(u,v)=>at(f,v,1.8+u*(1.4+1.5*sin(v*pi)),v**5*u*12),white)
  }
  if(id===10)return
  const roof=at(0,1)
  const centre=samples(N-1,u=>at(u*(N-1)/N,1)).reduce((v,a)=>v.add(a),V()).multiplyScalar(1/N)
  g.grid(N,1,(u,v)=>lerp(at(u,1,1.5),centre,v),pine,9,true)
  g.cyl(centre.x,H+(world.visitor?.963:1),centre.z,r*.41,world.visitor?2.074:2,deep,0,28)
  g.cyl(centre.x,H+2.25,centre.z,r*.52,.56,white,0,28)
  for(let i=0;i<8;i++){
   let a=i*pi/4
   g.grid(5,1,(u,v)=>polar(centre,r*(.21+.4*v),a+.75*u,2.8+v*1.8),0x175274,7)
  }
  if(k==='sail'||k==='twist'){
   for(let i=-1;i<=1;i++){
    let h=i===0?H*.17:10
    g.rod(P(centre,i*2,2,0),P(centre,i*2,h,0),.67,white,0,8,.09)
    g.ball(centre.x+i*2,H+h,centre.z,.2,.45,.2,0xff9c57,5,8,4)
   }
  }
 })
 world.chunk('park',code+' · 塔厅',g=>{
  if(designed(node))portico(world,g,node)
  else{
  g.cyl(x,5.67,z,9.7,2.05,steel,6,32,14)
  g.cyl(x,6.6,z,r*.89,1.25,white,0,44,r*.96)
  g.cyl(x,12,z,r*.79,9.9,color,1,44,r*.69)
  for(let j=0;j<3;j++)g.cyl(x,7.4+j*3.43,z,r*(.91-.055*j),.47,shell,0,40)
  for(let j=0;j<8;j++){
   let a=(j+.5)*pi/4,p=polar(V(x,0,z),r*.78,a)
   world.block(0,p.x,p.z,1)
   for(let sign of [-1,1]){
    let pts=samples(12,t=>polar(V(x,0,z),mix(r*.78,r*.85,t)+sin(t*pi)*1.87,a+sign*.34*t**1.5,t*17))
    g.tube(pts,t=>.68-.4*sin(t*pi),white,0,8)
   }
   g.cyl(p.x,.35,p.z,1.2,.7,brass,6,12)
  }
  }
  lift(g,x,z,0,code,name,en)
  world.block(0,x,z,5.9)
  g.band(x,.024,z,8,r+5,0xe4d8bb,3)
  g.band(x,.039,z,r+4,r+4.14,brass,6)
  for(let a=0;a<8;a++)g.band(x,.053,z,r+1.2,r+1.8,0xb0915f,6,8,a*pi/4+.07,(a+1)*pi/4-.07)
 })
 world.chunk('sky',code+' · 空中庭院',g=>{
  g.cyl(x,world.visitor?17.328:17.36,z,R,world.visitor?1.304:1.24,white,0,48,R+.56)
  g.cyl(x,17.97,z,R+.56,.06,0xf0ddba,3,48)
  g.ring(x,17.65,z,R+.45,.105,gold,5,48)
  if(designed(node)){
   g.box(x,22.91,z,31,.72,31,id===1||id===6?0x6b706b:0xd5b996,13)
   g.box(x,world.visitor?22.511:22.48,z,29,world.visitor?.202:.14,29,0xab7546,4)
  }else{
   g.cyl(x,22.96,z,r*.72,.74,cream,0,44,r)
   g.ring(x,22.77,z,r*.73,.1,gold,5)
  }
  for(let l=0;l<4;l++){
   let a=l*pi/2
   let p=polar(V(x,18,z),R-2.4,a+pi/4)
   g.cyl(p.x,18.26,p.z,1.87,.52,white,0,14)
   world.instance('sky','tree'+(id+l)%4,p.x,18.5,p.z,.65,l*1.4)
   world.block(18,p.x,p.z,1.88)
   let q=polar(V(x,18,z),13,a+pi/4)
   g.rod(q,P(q,0,4.6,0),.43,white,0,8,.78);world.block(18,q.x,q.z,.54)
   let [ix,iz]=[[1,0],[0,1],[-1,0],[0,-1]][l]
   let end=gate(node,l)||(l===1&&id===9)||(l===3&&id===6)
   for(let sign of [-1,1]){
    let begin=end?.169:0
    let pts=samples(10,u=>polar(V(x,19.17,z),R+.33,a+sign*mix(begin,pi/4,u)))
    g.tube(pts,.08,brass,6,5)
    g.band(x,18,z,R+.27,R+.27,0x589999,0,10,a+sign*begin,a+sign*pi/4,.61)
    for(let i=0;i<=10;i+=2)g.rod(pts[i],P(pts[i],0,-1.18,0),.052,white,0,5)
   }
  }
  lift(g,x,z,18,code,name,en)
 })
 world.disk(18,x,z,R-.08);world.block(18,x,z,5.9)
 world.lifts.push({x,z,r:8.8,id:code,name,levels:service(node)})
}
function skyBridge(w,a,b,i){
 let x=(a.x+b.x)/2,z=(a.z+b.z)/2,dx=(b.x-a.x)/144,dz=(b.z-a.z)/144
 const f=(d,t,h=0)=>V(x+dx*d-dz*t,18+h,z+dz*d+dx*t)
 const frame=(g,d,t,h,L,W,H,col,k)=>g.box(x+dx*d-dz*t,18+h,z+dz*d+dx*t,L,H,W,col,k,dx?0:pi/2)
 w.rect(18,x,z,dx?104:6.24,dx?6.24:104)
 w.chunk('sky','云径 '+a.code+'–'+b.code,g=>{
  frame(g,0,0,-.51,101,7.32,.96,white)
  frame(g,0,0,-.04,101,6.83,.077,0xe5cfa9,3)
  frame(g,0,0,-.99,101,4.83,.2,wood,4)
  for(let j of [-1,1]){
   const gate=dz&&((x===-72&&z===144&&j===1)||(x===72&&z===-144&&j===-1))
   const station=w.visitor&&dz&&abs(x)===72&&z===-2*x
   const om=Math.sign(z)
   const wings=om===j?[109.73,126.683]:[115.376,126.683]
   const cut=wings.map(Z=>om*Z-z).sort((a,b)=>a-b)
   for(let [a,b] of (station?[[-50.5,cut[0]],[cut[1],50.5]]:gate?[[-50.5,-23*j-4.8],[-23*j+4.8,50.5]]:[[-50.5,50.5]])){
    let c=(a+b)/2,h=b-a
    frame(g,c,j*3.42,1.18,h,.115,.103,brass,6)
    frame(g,c,j*3.49,.15,h,.22,.33,white)
    frame(g,c,j*3.67,-.46,h,.04,.117,gold,5)
    frame(g,c,j*3.34,.42,h,.056,.073,teal)
    frame(g,c,j*3.34,.69,h,.056,.073,teal)
    for(let l=a;l<=b;l+=2.5)frame(g,l,j*3.41,.59,.09,.1,1.18,white)
   }
   for(let k=-1;k<=1;k++){
    let d=k*31+j*4;if(station&&d>cut[0]-8.5&&d<cut[1]+8.5||gate&&abs(d+23*j)<11)continue
    frame(g,d,j*3.7,.26,11,1,.54,white)
    frame(g,d,j*3.7,.69,10.84,.94,.5,pine,9)
    for(let s=-5;s<6;s+=2){
     let p=f(d+s,j*3.7,.9)
     w.instance('sky','shrub',p.x,p.y,p.z,1.14,i+s,{dist:185})
    }
   }
  }
  if(i%3!==1){
   const stationSpan=dz&&((x===-72&&z===144)||(x===72&&z===-144))
   for(let d of [-26,26]){
    if(stationSpan&&abs(z+d)<144)continue
    let base=f(d,0,-18);w.block(0,base.x,base.z,.91)
    for(let j of [-1,1])g.tube(samples(12,t=>f(d+j*10*t**2,0,-18+17*t)),t=>.98-.48*t,white,0,8)
    g.cyl(base.x,.51,base.z,1.2,1,brass,6,12)
   }
  }else{
   for(let j of [-1,1]){
    const arc=d=>f(d,3.83*j,-1.04+9*(1-(d/49)**2))
    g.tube(samples(40,t=>arc(-49+98*t)),.32,white,0,8)
    for(let d=-45;d<=45;d+=5){
     const Z=abs(z+d)
     if(w.visitor&&dz&&abs(x)===72&&z===-2*x&&Z>109&&Z<127)continue
     g.rod(f(d,3.57*j,-.63),arc(d),.058,brass,6,5)
    }
   }
  }
  for(let t of [-1,1]){
   let p=f(t*38,0,4.271),angle=dx?pi*.5:pi
   let info=n=>({code:n.code,title:n.name,sub:n.en,dir:'up',tone:'chalk'})
   g.way(info(b),p.x,p.y,p.z,3.54,.613,angle,info(a))
   for(let j of [-1,1]){
    g.rod(f(t*38,3.3*j),f(t*38,3.28*j,4.99),.109,white,0,6)
    g.rod(f(t*38,1.36*j,4.571),f(t*38,1.36*j,4.99),.024,steel,6)
   }
   g.rod(f(t*38,3.4,4.98),f(t*38,-3.4,4.98),.064,white,0,6)
  }
 })
}
function sunGate(w){
 const z=-36
 for(let s of [-1,1]){
  const wing=(u,t,d=0,y=0)=>{
   const a=tau*u,b=.56*sin(t*pi)*s+.09
   const r=13.7+4.6*sin(2*pi*t+.36)-6*t**8
   let rx=(r+d)*cos(a),rz=(r*.76+d)*sin(a)
   return V(s*(17+24.3*sin(t*pi)**1.6-11*t**6)+rx*cos(b)-rz*sin(b),214*t+y,z+rx*sin(b)+rz*cos(b)-12*t)
  }
  w.chunk('towers','日轮塔 · '+(s>0?'东翼':'西翼'),g=>{
   g.grid(46,65,(u,t)=>wing(u,t),0x267785,1,true,37,58)
   for(let j=1;j<=58;j++){
    let v=j/58
    g.grid(40,1,(u,t)=>wing(u,v,1.05,t*.41),j%4===0?brass:shell,0,true)
    g.grid(40,1,(u,t)=>wing(u,v,t*1.09,t*.16),white,0,true)
    if(j%6===0&&v<.91){
     g.grid(40,1,(u,t)=>wing(u,v,t*2.14,-.6*t),white,0,true)
     g.grid(40,1,(u,t)=>wing(u,v,2.12,-.6+1.12*t),leaf,9,true)
    }
   }
   for(let j=0;j<10;j++){
    let u=j/10
    let f=t=>wing(u+.113*t*s,t,2.1,t**12*17)
    g.tube(samples(60,f),t=>j%2===0?1.36-.67*t:.495,j%2===0?white:brass,j%2===0?0:6,8)
    if(j%2===0)g.grid(1,50,(a,t)=>wing(u+.113*t*s,t,1.38+a*(2.8+1.5*sin(t*pi)),t**12*(16+3*a)),white)
   }
   let p=wing(0,1)
   g.rod(V(s*6,209,z-12),V(0,249,z-12),5.2,white,0,16,.15)
   g.rod(V(s*1.7,219,z-10),V(0,263,z-10),1.23,brass,6,12,.08)
   g.ball(0,264,z-10,.71,.71,.71,0xffbe46,5)
  })
  w.block(0,17*s,z,18.2)
 }
 w.chunk('towers','日轮塔 · 曜环',g=>{
  const circle=(r,u,d=0)=>V(r*cos(tau*u),111+r*sin(tau*u),z-1.1+d)
  for(let d of [-4,4]){
   g.tube(samples(100,t=>circle(32,t,d)),1.13,white,0,9,true)
   g.tube(samples(100,t=>circle(29.4,t,d)),.56,brass,6,8,true)
  }
  g.grid(108,1,(u,t)=>circle(31.8,u,8*t-4),0x328380,1,true,86)
  g.tube(samples(100,t=>circle(26.55,t,3.82)),.72,gold,5,8,true)
  for(let j=0;j<64;j++){
   g.rod(circle(32,j/64,-4),circle(32,j/64,4),.205,brass,6,6)
   g.rod(circle(j%4?29.3:26.63,j/64,3.8),circle(32,j/64,3.8),.18,white,0,5)
  }
  for(let y of [53,192]){
   let x=y===192?23:34
   g.cyl(0,y,z-y*.051,x,4.3,glass,1,56,x,.32)
   for(let dy of [-2.44,2.44])g.cyl(0,y+dy,z-y*.051,x+1,.56,white,0,56,x+1,.34)
   g.ring(0,y-2,z-y*.051,x+.2,.18,gold,5,56,.34)
  }
  g.cyl(0,8,z,24,1.33,white,0,48,25,.89)
  g.cyl(0,16,z,19,14,0x185467,1,48,16,.96)
  for(let i=0;i<5;i++)g.ring(0,8.8+i*3.2,z,22-i,.48,i===4?brass:white,0,44,.87)
  g.way({title:'澄屿市政厅',sub:'Civic Hall',tone:'ink'},0,6.89,z+22,6.8,1.269)
 })
}
function outbuilding(w,x,z,h,r,i){
 if(coast(w,x,z,h,r,i))return
 let rnd=rng(i*17229+155)
 const height=round(h/3.65)*3.65
 const top=r*rnd(.56,1.05)
 w.chunk('towers','滨海组团 '+(i+1),g=>{
  g.grid(24,1,(u,v)=>polar(V(x,0,z),mix(r,top,v),u*tau,height*v),i%2?0x337f87:0x448a9c,1,true,round(r*2.9))
  for(let j=0;j<=height;j+=7.3){
   let R=mix(r,top,j/height)
   g.cyl(x,j+.51,z,R+1.5,.86,white,0,24,R+1.8)
   if(i%2===0)g.band(x,j+1,z,R+1.44,R+1.44,pine,9,20,j*.12,j*.12+4,.78)
  }
  for(let j=0;j<5;j++){
   let a=j*tau/5,p=polar(V(x,0,z),r+1,a)
   g.rod(p,polar(V(x,height+2,z),top+1,a),.6,j===0?brass:white,0,6,.31)
  }
  g.cyl(x,height+.26,z,top+1.44,.97,white,0,28)
  g.cyl(x,height+1,z,top,.65,leaf,9,28)
  g.cyl(x,height+2.13,z,top*.48,2.41,glass,6,20)
  g.cyl(x,height+3.55,z,top*.6,.48,white,0,20)
  w.block(0,x,z,r+1.4)
 })
}
export function architecture(w){
 nodes.forEach(n=>surfaceOnly.includes(n.id)?shore(w,n):tower(w,n))
 w.footpaths=[]
 glazedLinks.forEach(([a,b],i)=>skyBridge(w,nodes[a],nodes[b],i))
 gardenLinks.forEach((link,i)=>promenade(w,link,i))
 sunGate(w)
 // The western street wall follows the waterfront. The south coast is kept open.
 const shorePlots=[
  [-289,-225,39,14,0],[-270,-163,52,14,1],[-294,-124,66,14,2],
  [-273,169,39,13,3],[-291,207,69,17,5],[-247,218,45,13,6],
  [285,-219,27,14,7],[276,-130,31,13,8],[292,135,48,15,9],
  [-222,-287,48,17,12],[-118,-284,88,15,14],[-69,-266,74,15,15],
  [93,-284,70,15,16],[164,-267,44,13,17],
  [-170,265,33,13,18],[-129,285,31,12,19],[148,264,26,11,20]
 ]
 for(let plot of shorePlots)outbuilding(w,...plot)
}
