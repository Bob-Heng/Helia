import {V,P,pi,tau,sin,cos,hypot,min,max,abs,floor,round,rng,clamp,smooth,mix,samples} from '../../core/geo.js'
import {shopFrame,brass,oak,black,cream,chalk,glow} from '../commerce/retailKit.js'
const green=0x365944,ink=0x183f37,iron=0x576967,gilt=0xd7ab68,sill=0xa56939
export const index=[
 ['白花豌豆','PEA',0x709853],['樱桃番茄','CHERRY TOMATO',0xcd5538],['红甜菜','BEET',0x8a3945],['长茄','EGGPLANT',0x755489],
 ['紫苏','SHISO',0x986261],['水稻','RICE',0xca9c3e],['西葫芦','COURGETTE',0xb58642],['草莓','STRAWBERRY',0xd34c3c]
]
export const plantName=k=>'~6 '+index[k][0]+'|'+index[k][1]
export function drawing(g,F,u,h,v,W,id,angle=0){
 const H=W*4/3,x=(id%4+.5)/4,y=(1.5-floor(id/4))*.5
 const p=(a,b)=>F.p(u+a*W,h+b*H*cos(angle),v-b*H*sin(angle))
 g.quad(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),0xfffefd,42,x-.123,y-.244,x+.123,y+.244)
}
function drawer(w,k,s){
 // Drawers slide toward the aisle on concealed runners.
 const m=w.chunk('concourse','种子借阅屉 · '+index[k][0],g=>{
  const F=shopFrame(w,g,0,0,0,-pi/2),{box}=F
  box(0,-.067,-.388,.954,.041,.702,0xa76636,4)
  for(let sign of [-1,1])box(sign*.463,-.016,-.38,.031,.151,.709,sill,4)
  box(0,.003,-.03,.998,.213,.065,k%2?0x89532f:0x975d35,4)
  for(let j=0;j<5;j++){
   const x=(j-2)*.174
   box(x+.085,.014,-.365,.012,.135,.625,0x815130,4)
   for(let l=0;l<7;l++){
    const z=-.112-l*.083,h=.052+.003*sin(k*6+j*1.44+l)
    box(x,h,z,.156,.19,.018,chalk,13)
    drawing(g,F,x,h,z+.011,.12,k)
    box(x,.145,z+.003,.148,.017,.022,index[k][2])
   }
  }
  box(-.203,0,.009,.435,.146,.018,gilt)
  F.sign(plantName(k),-.203,.001,.023,.404,.119,'#294731','#f4ebcc')
  for(let j of [-1,1]){
   box(.229+j*.107,.015,.038,.025,.034,.089,brass)
   g.cyl(.025,.049,-.429*j,.012,.011,gilt,6,9)
  }
  box(.229,.015,.088,.239,.034,.02,gilt)
 },{retail:'SG',dynamic:true,noShadow:true,dist:84})
 m.position.set(232.046,-4.367+.299*(k%4),-27.46-s*1.528)
 m.rotation.order='YXZ'
 return m
}
export function seedRegister(w,g){
 const x=231.16,z=-27.46
 const F=shopFrame(w,g,230.478,-5,z,-pi/2),{box,sign,block,p}=F
 block(0,.989,4.546,1.958)
 box(0,.157,.923,4.307,.288,1.736,ink)
 for(let [h,wid,t,col] of [[.302,4.412,.052,gilt],[.342,4.419,.068,sill],[2.473,4.494,.172,green],[2.581,4.598,.059,gilt],[2.652,4.649,.092,ink]]){
  box(0,h,.86,wid,t,1.832,col)
 }
 box(0,2.963,.951,4.444,.641,1.723,green)
 box(0,3.302,1.604,4.518,.061,.551,gilt)
 for(let s of [-1,1]){
  box(1.989*s,2.998,1.829,.046,.431,.051,gilt)
  box(1.862*s,2.998,1.829,.019,.431,.043,gilt)
 }
 sign('~1 种子图书馆|SEED   LIBRARY',0,2.983,1.836,2.919,.577,'#f8e9c5','#345443')
 const drawers=[]
 for(let signSide of [-1,1]){
  let u=1.528*signSide
  box(u,1.317,.191,1.149,2.161,.222,0x734c2d,4)
  box(u,2.008,.824,1.122,.652,1.237,sill,4)
  box(u,2.009,1.446,.987,.654,.028,ink)
  for(let i of [-1,1])box(u+.537*i,1.375,.941,.061,2.088,1.491,gilt)
  for(let i=0;i<5;i++){
   box(u,.474+.299*i,.925,1.072,.053,1.434,sill,4)
   if(i===4)break
   let k=i+(signSide===-1?4:0)
   drawers[k]=drawer(w,k,signSide)
   const y=.633+.299*i
   box(u,y,.761,1.021,.229,1.053,black)
  }
  for(let i=0;i<4;i++){
   drawing(g,F,u+(i%2-.5)*.402,1.853+floor(i/2)*.308,1.466,.196,i+(signSide===-1?4:0))
  }
  sign(signSide>0?'~6 借种|BORROW':'~6 还种|RETURN',u,2.459,1.798,.688,.16,'#fff4d9','#315348')
  const a=p(signSide*2.198,.328,1.482)
  g.cyl(a.x,-3.627,a.z,.056,2.139,iron,6,14)
  g.cyl(a.x,-3.627,a.z,.033,1.973,glow,27,14)
 }
 box(0,.684,.71,1.96,.592,1.537,green,4)
 box(0,.967,.776,1.946,.11,1.684,sill,4)
 sign('~2 留一粒，等下一季|SAVE    A    SEED',0,.679,1.49,1.544,.322,'#ffe6b8','#244a36')
 for(let y of [-3.959,-2.756]){
  g.cyl(x,y,z,.851,.083,ink,6,48)
  g.ring(x,y+.008,z,.846,.023,gilt,6,48)
 }
 const drum=w.chunk('concourse','八面种子图谱',g=>{
  for(let i=0;i<8;i++){
   const a=i*tau/8,r=.761
   const f=shopFrame(w,g,0,0,0,a)
   f.box(0,.0,r-.041,r*.8286,1.142,.083,ink)
   for(let sign of [-1,1])f.box(sign*.302,0,r+.009,.033,1.169,.033,gilt)
   drawing(g,f,0,.127,r+.009,.545,i)
   f.box(0,-.258,r+.017,.519,.033,.024,index[i][2])
   f.sign(plantName(i),0,-.405,r+.013,.548,.196,'#f9e2b6','#203b36')
  }
 },{retail:'SG',dist:99,dynamic:true,noShadow:true})
 drum.position.set(x,-3.357,z)
 let target=0,start=-7,origin=0,to=0
 const states=new Float32Array(8),from=new Float32Array(8)
 const phase=t=>mix(origin,to,smooth(clamp((t-start)/.616)))
 const hit=()=>((target%8)+8)%8
 const desk=w.seedBox={x,z,open:false,title:()=>index[hit()][0],
  move(n,time){
   origin=phase(time);start=time
   from.set(states)
   if(n){target+=n;to=target*pi/4}
   else desk.open=!desk.open
  }
 }
 const update=t=>{
  drum.rotation.y=pi/2+phase(t)
  for(let i=0;i<8;i++){
   let out=i===hit()&&desk.open
   const u=out?clamp((t-start-(abs(origin-to)>.128?.284:0))/.399):clamp((t-start)/.276)
   const amount=states[i]=mix(from[i],out?1:0,smooth(u))
   drawers[i].position.x=232.052+.336*amount
  }
 }
 update(0)
 w.ticks.push(update)
}
