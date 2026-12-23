import * as T from 'three'
import {Batch,V,pi,abs,cos,sin,clamp,min,max} from '../../core/geo.js'
import {doorCentre} from './platform.js'
import {thresholds} from './islandService.js'
import {display,jp} from '../../ui/signage/displays.js'
import {highLines,arrivalAt} from './elevatedLine.js'
const frame=0x314848,steel=0x9aa7a5,white=0xece7d6,brass=0xc08a48,rubber=0x192925
function loopDoors(w,t,k){
 const color=[0xdb8034,0x18776d,0x307282,0x9f5e41][k]
 const leaves=[]
 for(let s of [-1,1]){
  const g=new Batch(w)
  {
   for(let d of [-doorCentre,doorCentre]){
    const x=d+s*.367,z=-1.687
    g.box(x,1.085,z,.727,.748,.066,color,6)
    g.box(x,2.553,z,.727,.281,.067,frame,6)
    g.box(x,1.936,z,.641,.997,.027,0x346871,25)
    for(let j of [-1,1]){
     g.box(x+.323*j,1.934,z,.08,1.045,.073,frame,6)
     g.box(x,1.932+j*.514,z,.673,.059,.074,rubber,6)
     g.box(x+.321*j,1.947,z+.038,.039,1.036,.015,steel,6)
    }
    g.box(d+s*.018,1.659,z,.036,1.952,.092,rubber,6)
    g.box(x,1.408,z-.043,.716,.016,.018,white,6)
    g.box(x,1.14,z-.041,.731,.063,.018,brass,6)
    g.box(x,1.095,z+.048,.686,.551,.028,white,6)
    for(let h=0;h<3;h++)g.box(x,.887+.018*h,z+.072,.284,.009,.017,frame,6)
    g.box(x+s*.258,1.225,z-.047,.027,.17,.019,steel,6)
   }
  }
  // Each leaf follows a single body, not the train's centre. In a bend
  // all four bodies have different orientations.
  const bank=[]
  const model=new T.Mesh(g.geo(),w.material('main'))
  for(let obj of t.objects){
   const leaf=model.clone();obj.add(leaf);bank.push(leaf)
  }
  leaves.push([bank,s])
 }
 return a=>{for(let [bank,s] of leaves)for(let child of bank)child.position.x=s*.769*a}
}
function movingGates(w,st){
 const {f}=st
 const bank=[]
 const foot=32
 const color=st.k?0x18776d:0xc06b37
 const put=(obj)=>{obj.position.set(f.x,foot,f.z);obj.rotation.y=-f.a;return obj}
 const fixed=(title,build)=>put(w.chunk('sky',st.name+' · '+title,build,{dynamic:true,dist:192}))
 fixed('候车区',g=>{
  g.box(0,-.12,-2.053,51.927,.244,.543,steel,6)
  g.box(0,.009,-1.828,51.891,.016,.065,white,5)
  g.box(0,.024,-2.927,51.897,.042,.487,0xeccc8c,22)
  for(let j=0;j<9;j++){
   const a=j?thresholds[j-1]+.781:-25.879
   const b=j===8?25.879:thresholds[j]-.781
   const n=Math.ceil((b-a)/1.66),span=(b-a)/n
   for(let k=0;k<n;k++){
    const x=a+span*(k+.5)
    g.box(x,.624,-2.207,span-.047,1.042,.037,0x56837d,25)
    g.box(x,.637,-2.236,span,.073,.044,color,6)
    g.box(x,.153,-2.207,span,.146,.084,steel,6)
    g.box(x,1.182,-2.207,span,.074,.104,brass,6)
    for(let s of [-1,1])if(s<0||k===n-1)g.box(x+s*(span-.053)*.5,.597,-2.207,.063,1.217,.095,frame,6)
   }
  }
  for(let [i,x] of thresholds.entries()){
   for(let s of [-1,1]){
    g.box(x+s*.861,.697,-2.312,.177,1.348,.227,steel,6)
    g.box(x+s*.861,1.38,-2.312,.143,.034,.19,0xffcb7c,27)
    g.box(x+s*.865,.941,-2.44,.168,.208,.034,frame,6)
    g.box(x+s*.865,.963,-2.463,.052,.092,.029,0x89f7c7,5)
    g.rod(V(x,.047,-3.323),V(x+s*.163,.048,-3.578),.019,white,0,6)
    for(let j=0;j<4;j++)g.box(x+s*.759,.067,-3.002-.29*j,.044,.012,.171,white)
   }
   const out=i%2?1:-1
   g.box(x+out*1.241,.826,-2.292,.624,.262,.096,frame,6)
   g.sign('~8 A  '+String(i+1).padStart(2,'0'),x+out*1.241,.831,-2.353,.551,.188,pi,'#f5f5e8','#263e41')
  }
 })
 for(let sign of [-1,1]){
  const part=fixed('站台门',g=>{
   for(let a of thresholds){
    const x=a+sign*.364
    g.box(x,.635,-2.064,.678,1.067,.041,0x689592,25)
    g.box(x,.646,-2.096,.733,.067,.032,color,6)
    for(let k of [-1,1]){
     g.box(x+.342*k,.641,-2.075,.042,1.119,.081,frame,6)
     g.box(x,.634+k*.524,-2.075,.732,.067,.092,steel,6)
    }
    g.box(x,1.209,-2.069,.736,.032,.072,brass,6)
   }
  })
  bank.push([part,sign])
 }
 return a=>{for(let [gate,s] of bank)gate.position.x=f.x+s*.772*f.c*a}
}
// One texture per train, shared by its eight inside route panels.
function indicators(line,train){
 const board=train.objects[0],east=line.id==='N2',sign=east?1:-1
 const update=display(board,2.205,.23,doorCentre,2.694,sign*1.389,east?pi:0,768)
 if(typeof document!=='undefined'){
  const lead=board.children.at(-1)
  for(let obj of train.objects)for(let i of [-1,1]){
   if(obj===board&&i===1)continue
   const other=lead.clone()
   other.position.x=i*doorCentre
   obj.add(other)
  }
 }
 return q=>{
  const here=q.time<line.window-.64
  const station=here?q.end:1-q.end
  const tag=here?'停靠':'下一站'
  update(station+tag,(g,W,H)=>{
   g.fillStyle='#132f2d';g.fillRect(0,0,W,H)
   g.textBaseline='middle'
   g.fillStyle='#a7debf';g.font='600 39px Arial';g.fillText(line.id,20,.508*H)
   g.fillStyle='#edd0a1';g.font='500 28px'+jp;g.fillText(tag,113,.504*H)
   g.fillStyle='#fff9e6';g.font='600 42px'+jp;g.fillText(line.names[station],224,H*.505)
   g.fillStyle='#abccac';g.font='500 23px'+jp;g.textAlign='right'
   g.fillText(here?'此侧开门':'请留意到站',W-25,H*.516)
  })
 }
}
function countdown(w,line,st){
 const at=st.f
 const a=line.id==='N2'?-pi/2:st.k?0:pi
 const panels=[]
 const width=3.388,ht=.724
 for(let sign of [-1,1]){
  const along=sign*(line.id==='S'?11.79:9.813)
  const v=line.id==='N2'?3.407:3.022
  const x=at.x+at.c*along-at.s*at.side*v
  const z=at.z+at.s*along+at.c*at.side*v
  const y=line.home+(line.id==='N2'?3.284:3.092)
  const h=line.id==='S'?5.28:st.k?6.73:6.83
  const g=w.chunk('sky',st.name+' · 到站时刻',g=>{
   g.box(x,y,z,width+.089,ht+.092,.139,frame,6,a)
   g.box(x,y-ht*.5-.03,z,width+.071,.025,.169,brass,6,a)
   for(let j of [-1,1]){
    const v=V(x+1.271*j*cos(a),y+.412,z+1.271*j*sin(a))
    g.rod(v,V(v.x,line.home+h,v.z),.023,steel,6)
   }
   g.way({title:st.name,sub:line.id==='N2'?(st.k?'Aurora Central':'North Campus'):(st.k?'North Station':'South Station'),code:line.id,tone:'rail'},x+.101*sin(a),y,z-.101*cos(a),width,ht,a+pi,null,false)
  },{dist:141})
  panels.push(display(g,width,ht,x-.081*sin(a),y,z+.081*cos(a),a,768))
 }
 return (q,n)=>{
  const sec=Math.ceil(n)
  const status=sec?sec+' 秒':q.opening>.516?(q.time>line.lastOpen-.817?'即将关门':'可上车'):q.time>3?'请候车':'开门中'
  for(let set of panels)set(status,(g,W,H)=>{
   g.fillStyle='#163331';g.fillRect(0,0,W,H)
   g.fillStyle='#96cea9';g.font='600 49px Arial';g.fillText(line.id,34,63)
   g.fillStyle='#fffbe9';g.font='500 46px'+jp;g.fillText(line.names[1-st.k]+'方向',141,62,375)
   g.fillStyle='#adcbb6';g.font='500 27px'+jp;g.fillText('请先下后上  ·  Mind the gap',35,125)
   g.textAlign='right';g.font='600 41px'+jp;g.fillStyle='#f1cc8a';g.fillText(status,W-25,64,194)
   g.font='500 24px Arial';g.fillStyle='#bcd6bd';g.fillText(sec?'NEXT':'DOORS',W-27,121)
  })
 }
}
export function elevatedStations(w){
 const lanes=highLines(w)
 for(let line of Object.values(lanes)){
  const loop=line.id==='S'
  const controls=line.assets.map((train,id)=>{
   const slide=loop?loopDoors(w,train,id):null
   const show=indicators(line,train)
   return t=>{
    const q=line.state(t,id)
    if(loop){train.update(q.position);slide(q.opening)}
    show(q)
   }
  })
  const screens=line.stations.map(st=>{
   const gate=loop?movingGates(w,st):null,info=countdown(w,line,st)
   return ()=>{
    const {eta,q}=arrivalAt(line,st.k)
    gate?.(eta===0?q.opening:0)
    info(q,eta)
   }
  })
  const frame=t=>{
   line.time=t-line.delay
   for(let fn of controls)fn(line.time)
   for(let fn of screens)fn()
  }
  frame(0)
  w.ticks.push(frame)
  line.draw=frame
 }
}
