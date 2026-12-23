// Station diagrams use the same survey, turnstile line and stair axes as
// the model. North is up. Distances, in metres, are measured from the shaft.
import {abs,min,max,clamp,sin,cos,pi,hypot} from '../../core/geo.js'
import {stationPlans,lobbyLevel,atFlight} from '../../transport/rail/stationMap.js'
import {hallBays} from '../../transport/rail/halls.js'
import {metroNames} from '../../world/layout/destinations.js'
import {portals} from '../../transport/rail/platform.js'
import {jp} from '../signage/displays.js'
const earth='#dddacd',room='#fbfbf4',rail='#28655e',ticket='#bbe1d5',ochre='#c47d34',ink='#153e38'
const allLevels=[['G','地面','0'],['M','商业夹层','−5'],['H','站厅','−18.4'],['P','站台','−29']]
const txt=(p,l)=>l==='M'&&p.outer?'换乘通道':allLevels.find(e=>e[0]===l)[1]
const code=d=>d==='P'?'B3':d==='H'?'B2':d
export function stationContext(b){
 if(!b||b.mode!=='walk'||b.elevatorRun||b.coach||!b.world.access)return null
 const {x,y,z}=b.p
 if(z<23||z>122||y>0||y<-29)return null
 let p=stationPlans.find(q=>abs(x-q.x)<42.63)
 if(!p)return null
 const f=atFlight(b.world,x,z,y)
 let level=y===0?'G':y===-5?'M':y===lobbyLevel?'H':y===-29?'P':null
 if(f?.q.shop||f?.q.upper)return null
 if(f)level=allLevels[f.q.i+(f.v>f.q.run*.68?1:0)][0]
 if(!level)return null
 let gate=p.portals.reduce((a,v)=>abs(v.x-x)<abs(a.x-x)?v:a)
 if(level==='G'&&!f&&hypot(x-gate.x,z-gate.high)>11.6)return null
 if(level==='M'&&!f&&abs(z-72)>11.76)return null
 if(level==='H'&&!f&&abs(z-72)>11.5)gate=p.portals.find(o=>o.s*(z-72)<0&&abs(o.x-x)<17.6)||gate
 return {p,level,gate:gate.key}
}
function bounds(p,l){
 let low=-24,high=24
 if(l==='P'){low=-19;high=19}
 if(l==='H'){
  low=-16;high=16
  for(let q of hallBays(p)){
   if(q.d<0)low=min(low,-q.length-4.43)
   else high=max(high,q.length+4.43)
  }
 }
 if(l==='G'){low=-31;high=31}
 return [low,high]
}
const arrowHead=(c,x,z,dx,dz,r,tint)=>{
 const m=hypot(dx,dz)
 if(!m)return
 const t=r/m
 c.beginPath();c.moveTo(x+dx*t,z+dz*t)
 c.lineTo(x-dx*t*.66-dz*t*.681,z-dz*t*.66+dx*t*.681)
 c.lineTo(x-dx*t*.66+dz*t*.681,z-dz*t*.66-dx*t*.681)
 c.closePath();c.fillStyle=tint;c.fill()
}
export function drawStation(c,w,p,l,gate,marker=null,mini=false){
 const W=c.canvas.width,H=c.canvas.height
 const [lo,hi]=bounds(p,l)
 const scale=mini?4.95:min(W/104,H/(hi-lo))
 const mid=mini?marker.p.z-72:(lo+hi)/2
 const left=mini?marker.p.x-p.x:0
 const light=mini?'#224945':'#ebeee6',wall=mini?'#61847c':earth
 const paid=mini?'#4b8a7e':ticket,free=mini?'#416865':room
 const highlight=mini?'#ffe19a':'#d5883e',path=mini?'#ffd88b':'#c6732a'
 const paper=mini?'#f4f9e9':ink,guide=mini?'#c5e7cf':rail
 const ground=mini?'#234b49':'#deead8'
 const mouth=p.portals.find(q=>q.key===gate)||p.portals[0],sign=Math.sign(mouth.offset)
 c.save()
 c.fillStyle=light;c.fillRect(0,0,W,H)
 c.translate(W*.5,H*.5);c.scale(scale,scale);c.translate(-left,-mid)
 c.lineJoin='round';c.lineCap='round'
 const box=(x,z,w,d,col,r=0)=>{
  c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,z-d/2,w,d,r);c.fill()
 }
 const line=(a,color,width,dash=[])=>{
  c.setLineDash(dash);c.beginPath()
  for(let q of a)c.lineTo(...q)
  c.lineWidth=width;c.strokeStyle=color;c.stroke();c.setLineDash([])
 }
 const disk=(x,z,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,z,r,0,2*pi);c.fill()}
 const word=(str,x,z,size=2.38,color=paper,align='center')=>{
  c.fillStyle=color;c.font='600 '+size+'px'+jp;c.textAlign=align;c.textBaseline='middle'
  c.fillText(str,x,z)
 }
 const label=(wording,x,z,col=rail,h=2.61)=>{
  c.font='600 '+h+'px'+jp
  const d=c.measureText(wording).width
  box(x,z,d+2.624,h*1.676,col,.812)
  word(wording,x,z+.073,h,'#fffff7')
 }
 const stairs=(x,z,dx,dz,a,b,emph=false)=>{
  c.save();c.translate(x,z);c.rotate(Math.atan2(dz,dx))
  const v=(a+b)/2,len=b-a
  box(v,0,len+.4,6.34,mini?'#284f4b':'#fcfbf1',.54)
  for(let s of [-1,0,1]){
   const band=emph?(mini?'#9e865c':'#e8c698'):(mini?'#57978b':'#d0ded5')
   box(v,1.997*s,len,1.861,band,.095)
   if(s===0){
    for(let i=a+.31;i<b;i+=.651)line([[i,-.74],[i,.74]],guide,.129)
   }else{
    let m=s===1?v+min(1.61,len*.103):v-min(1.61,len*.103)
    line([[m-s*min(len*.5,2.9),s*1.99],[m,s*1.99]],paper,.193)
    arrowHead(c,m,s*1.99,s,0,.881,paper)
   }
  }
  c.restore()
 }
 const trace=(arr,arrows=true)=>{
  line(arr,mini?'#36534e':'#fcf9f0',1.347)
  line(arr,path,.613)
  if(arrows)for(let i=1;i<arr.length;i++){
   const [x0,z0]=arr[i-1],[x,z]=arr[i],dx=x-x0,dz=z-z0
   if(hypot(dx,dz)>6.7)arrowHead(c,x0+dx*.571,z0+dz*.571,dx,dz,1.131,path)
  }
  for(let a of [arr[0],arr.at(-1)]){disk(a[0],a[1],1.174,path);disk(a[0],a[1],.613,'#fff6d8')}
 }
 const lift=()=>{
  disk(0,0,5.815,wall);disk(0,0,4.982,mini?'#34544e':'#f7f7ed')
  box(0,0,6.995,4.444,rail,.66);word('直梯',0,.05,2.367,'#fff9e9')
 }
 if(l==='H'){
  box(0,0,83.499,22.142,wall);box(0,0,82.6,21.316,paid)
  for(let q of hallBays(p)){
   const {d,sign:s,stair:a,length:L,barrier:v,outX,inX,end,port}=q
   const m=s*(inX+outX)/2,n=d*(L+10.657)/2,size=outX-inX
   box(m,n,size+.826,L-10.336,wall)
   box(m,n,size,L-10.655,free)
   line([[s*inX,11.137*d],[s*outX,11.137*d]],guide,.261)
   for(let g of w.access.doors)if(g.k===p.k&&abs(g.x-p.x-s*v)<4.2&&abs(g.z-72-d*11.133)<.2){
    const x=g.x-p.x,z=g.z-72
    for(let j of [-1,1])box(x+j*.757,z,.482,1.796,guide,.134)
    box(x,z,.93,.227,highlight)
   }
   stairs(s*a,0,0,d,10.933,end,port.key===gate)
   for(let k of [inX+2.31,outX-1.586])for(let z of [18.7,end-2.783])disk(s*k,d*z,.514,wall)
   if(port.key===gate)trace([[s*a,d*end],[s*a,d*(end+3.153)],[s*v,d*(end+3.153)],[s*v,d*7.707],[s*36.486,d*7.707],[s*36.486,0],[s*33.284,0]])
   if(!mini){
    label(port.key+'口',s*(a+5.262),d*(end-1.912),port.key===gate?'#a4612b':rail)
    word('闸机',s*(v-6.224),d*14.34,2.364,guide)
    word('服务台',s*(v-3.681),d*25.832,2.015)
   }else word(port.key,s*(a+4.66),d*(end-1),3.31)
  }
  for(let q of p.links)stairs(q.x-p.x,0,q.dx,0,0,q.run,q.dx===-sign)
  lift()
  if(!mini){
   word('站厅付费区',0,-8.18,2.224)
   word('下至站台',0,8.046,2.214,guide)
  }
 }
 if(l==='P'){
  box(0,0,82.56,15.744,wall,.75);box(0,0,81.61,14.859,free,.725)
  for(let d of [1,-1]){
   let active=p.k+d>=0&&p.k+d<6
   const railZ=9.562*d
   box(0,railZ,126,3.747,mini?'#35635c':'#cad6ce')
   for(let s of [-1,1])box(0,railZ+s*.846,128,.163,guide)
   box(0,d*7.1,77,.172,highlight)
   for(let q of portals){
    box(q.x,d*7.591,1.711,.468,active?guide:wall)
    box(q.x,d*6.824,1.66,.521,active?highlight:wall)
   }
   if(!mini){
    const name=active?(d===1?'东洲会展方向   →':'←   西埠船坞方向'):'本站终到　仅供下车'
    word(name,0,14.62*d,2.804,active?rail:'#756959')
    if(active)for(let j of [-1,1])line([[j*15,d*14.622],[j*32,d*14.622]],rail,.211)
   }else{
    word(active?(d===1?'东行 →':'← 西行'):'只下客',left,14*d,2.95)
   }
  }
  lift()
  for(let q of p.links){
   const side=q.dx
   stairs(q.x-p.x,0,side,0,q.run-15.178,q.run,side===-sign)
   if(!mini)word('上至站厅',-32.51*side,0,2.173,guide)
  }
  for(let d of [-1,1])if(p.k+d>=0&&p.k+d<6)trace([[sign*9.71,0],[sign*9.71,5.316*d],[sign*8.409,6.239*d]],false)
 }
 if(l==='G'||l==='M'){
  const top=l==='G',outer=p.outer
  if(top){
   box(0,0,115,69,ground)
   if(!outer){
    box(0,0,55.2,51.4,wall,6.6)
    box(0,0,58.1,9.67,free,1.117)
   }else box(0,0,65.4,25.826,free,3.412)
  }else{
   const x=outer?36.3:48.716
   box(0,0,2*x,19.96,wall,1.17)
   box(0,0,2*x,16.562,free,.995)
   for(let k of [-1,1]){
    if(!outer){
     for(let i=0;i<3;i++)for(let j of [-1,1]){
      const c=10.644+i*6.614
      box(k*c,j*10.265,6.377,4.018,wall,.41)
     }
    }
   }
  }
  lift()
  for(let e of p.portals){
   const a=e.a,b=e.b,s=-e.s,x=e.offset,chosen=e.key===gate
   if(top){
    box(x,a.z-72+3.023*s,8.573,19.255,free,1.12)
    stairs(x,a.z-72,0,s,0,a.run,chosen)
    if(!mini)label(e.key+'口 · '+e.title,x,a.z-72-s*6.174,chosen?'#a4612b':rail,2.628)
    else word(e.key,x,a.z-72-s*3.88,3.31)
    if(chosen)trace([[x,a.z-72-s*3.61],[x,a.z-72+s*2.143]],false)
   }else{
    const low=a.ez-72,high=b.z-72
    box(x,(low+high)/2,8.183,abs(high-low)+2.31,free,.442)
    stairs(x,low,0,-s,0,6.915,chosen)
    stairs(x,high,0,s,0,9.335,chosen)
    if(chosen)trace([[x,low],[x,high]])
    if(!mini){
     label(e.key+'口',x,low-9.764*s,chosen?'#a4612b':rail,2.237)
     word('往站厅',x,high+11.905*s,2.335,rail)
    }
   }
  }
  if(!mini){
   word(top?'站口与附近地面':outer?'换乘通道':'地下商街',0,-(top?18.8:12.008),2.783)
   word(top?'G':outer?'M':'M　·　采光庭方向',0,top?19.61:12.088,2.433,guide)
  }
 }
 if(marker){
  const p0=marker.p,x=p0.x-p.x,z=p0.z-72
  const r=mini?2.148:1.315
  const yaw=marker.yaw
  const dx=-sin(yaw),dz=-cos(yaw)
  c.beginPath();c.moveTo(x,z);c.arc(x,z,r*3.95,-pi*.5-yaw-.646,-pi*.5-yaw+.646);c.fillStyle='#da965852';c.fill()
  disk(x,z,r*1.221,'#fffef1')
  disk(x,z,r*.92,'#c9692f')
  arrowHead(c,x+dx*r*1.245,z+dz*r*1.245,dx,dz,r*.913,'#ba5a24')
 }
 if(!mini){
  const off=W/scale*.5,h=H/scale*.5
  const u=-off+4.021,v=mid+h-3.039
  line([[u,v-.757],[u,v],[u+10,v],[u+10,v-.757]],rail,.183)
  word('10 m',u+5,v-1.86,1.974,rail)
  word('N',off-3.64,mid-h+6.71,1.944,rail)
  arrowHead(c,off-3.64,mid-h+3.73,0,-1,1.625,rail)
 }
 c.restore()
}
// The floor selector changes the plan only. It never relocates a visitor.
export function deckBrowser(parent,w,plan,level='H',gate=plan.portals[0].key,person=null){
 parent.replaceChildren()
 const root=document.createElement('div')
 root.className='evacDeck';parent.append(root)
 const bar=document.createElement('div'),mask=document.createElement('div')
 const canvas=document.createElement('canvas'),desc=document.createElement('div')
 bar.className='deckLayers';mask.className='deckPaper';desc.className='deckNotes'
 mask.append(canvas)
 root.append(bar,mask,desc)
 const c=canvas.getContext('2d')
 function redraw(){
  const q=plan.portals.find(a=>a.key===gate)||plan.portals[0]
  const X=q.offset>0?'东':'西'
  const marker=person&&stationContext(person)?.level===level?person:null
  let [a,b]=bounds(plan,level)
  canvas.width=1320
  canvas.height=Math.round(1320*clamp((b-a)/102,.404,.932))
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label',metroNames[plan.k]+'站 '+q.key+'口至站台 · '+txt(plan,level)+'平面示意')
  drawStation(c,w,plan,level,gate,marker)
  for(let item of bar.children)item.setAttribute('aria-pressed',String(level===item.dataset.deck))
  const height=allLevels.find(e=>e[0]===level)[2]
  const regular='楼梯居中，右侧扶梯下行。'
  const tips={
   G:q.key+' 口朝向'+q.title+'。'+regular,
   M:plan.outer?'沿'+q.key+'口换乘通道直行，下一组楼扶梯通往站厅。':'楼扶梯在商街两侧，横穿步行廊就能继续下行。',
   H:'顺着橙线，从'+q.key+'口一侧通过闸机，沿站厅走向'+X+'端，再转向站台中央下楼。',
   P:'两条轨道共用一座站台。'+(plan.k===0?'请从南侧乘车。':plan.k===5?'请从北侧乘车。':'北侧西行，南侧东行。')+'站台门开启后，可直接上车。'
  }
  const num=document.createElement('b'),msg=document.createElement('span')
  num.textContent=height+' m';msg.textContent=tips[level]
  desc.replaceChildren(num,msg)
 }
 for(let [l,name] of allLevels){
  const item=document.createElement('button')
  item.dataset.deck=l
  item.innerHTML='<b>'+code(l)+'</b>'+((l==='M'&&plan.outer)?'换乘':l==='M'?'商街':name)
  item.onclick=()=>{level=l;redraw()}
  bar.append(item)
 }
 redraw()
 return key=>{gate=key;redraw()}
}
