// Mirror Hotel. Actual keys and the recorded performance use a single
// attack list. Only keys needed in the selected piece have a moving mesh.
import roll from '../../../content/audio/recital.json' with {type:'json'}
import {V,P,samples,smooth,sin,cos,tau,pi,abs,min,max,mix,clamp,tint} from '../../core/geo.js'
const lacquer=0x202728,black=0x171918,gilt=0xd1a462,bronze=0xb07842,steel=0x7c8986,iron=0x51452c,
 sound=0xc38c50,board=0x845433,wool=0x9e352d,ivory=0xf5edd8
const accidentals=new Set([1,3,6,8,10])
const strikes=new Map()
for(let [time,pitch,ring,gain,duration] of roll.notes){
 if(!strikes.has(pitch))strikes.set(pitch,[])
 strikes.get(pitch).push({time,gain,duration})
}
const loop=t=>((t%roll.duration)+roll.duration)%roll.duration
export function stroke(n,t){
 const notes=strikes.get(n)
 if(!notes)return 0
 const sec=loop(t)
 let top=0
 for(let q of notes){
  const u=sec-q.time
  if(u<-.069||u>q.duration+.087)continue
  const down=smooth(clamp((u+.069)/.066)),up=1-smooth(clamp((u-q.duration)/.087))
  top=max(top,down*up*min(1,.842+1.108*q.gain))
 }
 return top
}
export function keyboard(){
 const step=.02354,layout=[]
 let whites=0
 for(let i=21;i<=108;i++){
  let dark=accidentals.has(i%12)
  const offset=({1:-.00165,3:.00165,6:-.00264,10:.00264})[i%12]||0
  const x=step*(whites-26+(dark?0:.5))+(dark?offset:0)
  layout.push({i,x,dark})
  if(!dark)whites++
 }
 return layout
}
function hammer(g,dark){
 if(dark){
  g.box(0,.017,.047,.01215,.027,.092,black,6)
  g.box(0,.031,.046,.01183,.003,.088,0x292a29,6)
 }else{
  g.box(0,-.009,.079,.02218,.017,.157,ivory,0)
  g.box(0,-.0012,.079,.02242,.0026,.159,0xe9e4d7,0)
  g.box(0,-.006,.158,.02236,.018,.0021,0xe2d6bc,0)
 }
}
export function grand(w,c){
 const A=.182,C=cos(A),S=sin(A)
 const at=(x,h,z)=>P(c,x*C-z*S,h,x*S+z*C)
 const press=[],layout=keyboard()
 w.chunk('towers','镜湾 · 自动演奏三角钢琴',g=>{
  // Rim, pale spruce board, curved iron plate, lid on the bass spine.
  const box=(x,h,z,u,y,v,col,k=0)=>{
   let p=at(x,h,z)
   g.box(p.x,p.y,p.z,u,y,v,col,k,A)
  }
  const end=[[-1.477,-.382],[-1.44,-.171],[-1.282,.015],[-1.026,.103],[-.612,.183],[-.298,.289],[-.048,.497],[.182,.686],[.399,.749],[.713,.749]]
  const left=z=>-.749+.365*(1-smooth(clamp((z+1.477)/.381)))
  const right=z=>{
   let j=1
   while(j<end.length-1&&end[j][0]<z)j++
   let a=end[j-1],b=end[j]
   let tt=clamp((z-a[0])/(b[0]-a[0]))
   return mix(a[1],b[1],mix(tt,smooth(tt),.331))
  }
  const pos=(u,v,h,tilt=0)=>{
   const z=mix(-1.477,.713,v),x=mix(left(z),right(z),u)
   return at(-.749+(.749+x)*cos(tilt),h+(.749+x)*sin(tilt),z)
  }
  for(let side of [0,1]){
   g.grid(96,1,(v,l)=>pos(side,v,.641+.329*l),lacquer,6)
   for(let [h,t,color] of [[.641,.016,black],[.654,.004,gilt],[.952,.023,lacquer],[.972,.005,gilt]])g.tube(samples(85,v=>pos(side,v,h)),t,color,6,7)
  }
  g.grid(1,80,(u,v)=>pos(u,v,.648),board,4)
  g.grid(1,80,(u,v)=>pos(u,v,.738),sound,4)
  g.grid(1,80,(u,v)=>pos(u,v,.923),0x523c2a,4)
  const tilt=.432
  for(let f of [0,1]){
   g.grid(1,77,(u,v)=>pos(u,v,.985+.031*f,tilt),f?black:lacquer,6)
   g.grid(1,77,(u,v)=>pos(f,v,.985+u*.031,tilt),black,6)
   g.grid(1,1,(u,v)=>pos(u,f,.985+v*.031,tilt),black,6)
   g.tube(samples(77,v=>pos(f,v,1.003,tilt)),.019,black,6,9)
  }
  // Lid stay, prop cups, bridge, sound holes, cast braces and open strings.
  const brace=at(.597,.945,.279),lid=pos(.872,.902,.987,tilt)
  g.rod(brace,lid,.0141,black,6,10)
  for(let p of [brace,lid])g.ball(p.x,p.y,p.z,.023,.021,.023,gilt,6,9,6)
  for(let l of [.25,.49,.758])g.rod(pos(0,l,.986),pos(0,l+.083,.986),.0127,gilt,6,9)
  for(let side of [0,1])g.tube(samples(64,t=>pos(.07+.86*side,t,.948)),.016,bronze,6,7)
  for(let i=0;i<7;i++){
   let p=pos(.686,.148+i*.081,.931)
   g.cyl(p.x,p.y,p.z,.048,.01,black,6,22)
   g.ring(p.x,p.y+.006,p.z,.046,.005,gilt,6,18)
  }
  for(let j=0;j<88;j++){
   let u=(j+.5)/88,bass=j<26,low=j<8
   let v=.058+.751*u**1.493
   for(let k=0;k<(low?1:bass?2:3);k++){
    const x=(u-.5)*1.298+.003*k
    let p=at(x,.956,.596),q=pos(.261+u*.502+k*.006,v,.954)
    g.rod(p,q,bass?.0015:.00076,bass?bronze:steel,6,4)
   }
  }
  for(let j=0;j<6;j++){
   const p=at(-.623+j*.249,.966,.604),q=pos(.362+.054*j,.094+.711*(j/6)**1.539,.961)
   g.rod(p,q,.0186,gilt,6,9)
  }
  for(let p of [.053,.163]){
   let q=pos(.382,p,.974)
   g.rod(q,at(-.331,.969,.644),.027,bronze,6,7,.018)
  }
  // Action, fallboard and keyboard.
  box(0,.834,.704,1.495,.278,.079,black,6)
  box(0,.794,.746,1.423,.009,.01,gilt,6)
  box(0,.955,.749,1.424,.007,.007,bronze,6)
  box(0,.734,.749,1.249,.012,.015,wool,28)
  box(0,.664,.826,1.511,.089,.286,lacquer,6)
  box(0,.724,.752,1.256,.021,.028,black,6)
  for(let s of [-1,1]){
   box(s*.682,.724,.831,.133,.105,.217,black,6)
   box(s*.686,.771,.83,.125,.006,.201,gilt,6)
   box(s*.361,.846,.753,.251,.0026,.009,gilt,6)
   box(s*.217,.846,.753,.006,.005,.011,bronze,6)
  }
  for(let [x,z] of [[-.636,.721],[.636,.721],[-.48,-1.226]]){
   const q=at(x,.047,z)
   box(x,.581,z,.137,.132,.143,lacquer,6)
   g.rod(at(x,.087,z),at(x,.606,z),.035,lacquer,6,8,.078)
   g.cyl(q.x,q.y+.053,q.z,.047,.091,gilt,6,11)
   g.rod(P(q,-.039,0,0),P(q,.039,0,0),.039,iron,6,13)
   g.rod(P(q,-.041,0,0),P(q,.041,0,0),.016,gilt,6,12)
  }
  for(let x of [-.091,.091]){
   box(x,.372,.547,.036,.552,.056,lacquer,6)
   g.rod(at(x,.133,.561),at(x,.646,.201),.012,black,6,7)
  }
  box(0,.117,.609,.269,.084,.216,black,6)
  for(let x of [-.062,0,.062]){
   g.rod(at(x,.131,.606),at(x,.647,.606),.006,gilt,6,7)
   const p=at(x,.099,.767)
   g.rod(at(x,.108,.638),p,.013,gilt,6,9)
   g.ball(p.x,p.y,p.z,.027,.009,.052,gilt,6,10,6)
  }
  // Each white key has a front face. Adjacent sharps pivot independently.
  for(let key of layout){
   let {i,x,dark}=key
   if(!strikes.has(i)){
    hammer({box:(a,y,z,...rest)=>box(x+a,.734+y,.763+z,...rest)},dark)
    continue
   }
   let p=at(x,.734,.763)
   let obj=w.chunk('towers','镜湾 · '+(dark?'乌木':'象牙色')+'琴键 '+i,b=>hammer(b,dark),{dynamic:true,dist:122})
   obj.position.copy(p);obj.rotation.order='YXZ';obj.rotation.y=-A
   press.push({i,dark,obj})
  }
  for(let i=0;i<9;i++)box((i-4)*.011,.846+.004*sin(i*1.75),.749,.007,.021+.012*sin(i*1.745),.008,gilt,6)
 },{dist:122})
 w.block(c.y,c.x,c.z-.21,.827,1.151)
 const session={c,at,press,layout,start:null,duration:roll.duration,playhead:0,camera:null,
  seek(t){this.start=t;this.playhead=0},
  update(t){
   let sec=loop(this.start===null?t:t-this.start)
   if(this.camera&&Number.isFinite(this.camera.audioTime))sec=this.camera.audioTime
   this.playhead=sec
   for(let k of press)k.obj.rotation.x=(k.dark?.088:.0617)*stroke(k.i,sec)
  }}
 w.ticks.push(t=>session.update(t))
 session.update(0)
 w.recital=session
 return session
}
