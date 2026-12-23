import {V,P,atan2,pi,steel} from '../../core/geo.js'
import {islands} from '../../world/layout/delta.js'
// The map, travel times and boarding codes are shared by the physical stop,
// the modal journey picker and the camera export. Times exclude waiting.
export function ridePosters(w){
 const net=w.network
 const accents={W:'#ab5638',N:'#1d685f',E:'#216585'}
 const points=net.stops.map(q=>[Math.round(q.x),Math.round(q.z)])
 const index=code=>net.destinations.find(v=>v.code===code)
 w.ridePosters=[]
 for(let bay of net.stops){
  const {p,tangent:t,normal:n,code,name,zone}=bay
  const local=net.stops.filter(s=>s.zone===zone&&s!==bay)
   .sort((a,b)=>a.p.distanceToSquared(p)-b.p.distanceToSquared(p))[0]
  const targets=[local,index('C2'),index(code[0]==='N'?'W02':code[0]==='W'?'N04':'N01')]
  const routes=targets.filter(Boolean).map(q=>{
   const ride=net.route(bay.id,q.id)
   return [q.code,q.name,Math.ceil(ride.L),q.street?'':'P']
  })
  const info={zone,name,code,index:net.stops.indexOf(bay),color:accents[code[0]],points,routes}
  w.ridePosters.push(info)
  const m=(x,y,z)=>P(p,x*t.x+z*n.x,y,x*t.z+z*n.z)
  const a=atan2(t.z,t.x)
  w.chunk('park',code+' · 接驳车站点图',g=>{
   const f=(x,y,z,u,v,d,c,k=0)=>{let q=m(x,y,z);g.box(q.x,q.y,q.z,u,v,d,c,k,a)}
   f(.916,1.365,1.166,1.797,.934,.169,0x365658,6)
   f(.916,1.359,1.164,1.727,.871,.185,0xf2ece0)
   f(.916,1.821,1.072,1.792,.037,.096,steel,6)
   f(.916,1.794,1.048,1.653,.019,.019,0xfff5ca,5)
   for(let s of [1,-1])for(let j=0;j<2;j++){
    const q=m(.916,1.357+(.5-j)*.416,1.164+s*.097)
    g.sign('@Q'+JSON.stringify([j,info]),q.x,q.y,q.z,1.658,.417,s>0?a:a+pi,'','')
   }
   // Rows of ceramic dots mark the clear screens. Two uninterrupted
   // handrails leave the boarding face open for a pushchair.
   for(let s of [-1,1]){
    f(s*1.79,1.362,1.185,.046,2.44,.091,steel,6)
    f(s*3.187,.32,1.081,.158,.46,.186,0x58656a,6)
    f(s*1.607,2.16,1.182,.045,1.359,.054,steel,6)
    for(let j=0;j<3;j++)f(s*1.797,1.922+j*.103,1.058,.042,.027,.03,0xc3c8c4,6)
   }
   for(let j=-24;j<=24;j++){
    let x=j*.126
    if(x>=-.043&&x<1.84)continue
    let z=Math.abs(x)>1.805?1.117:1.145
    f(x,1.413,z,.066,.045,.022,0xdce2cc)
    if(j%2===0)f(x,1.359,z,.04,.032,.022,0xdfd9bb)
   }
   for(let j=0;j<3;j++)f(-1.429,.686+.107*j,1.012,2.405,.084,.062,0xb98056,4)
   for(let j of [-2.42,-1.42,-.47]){
    g.rod(m(j,.41,.896),m(j,.976,1.069),.028,steel,6,6)
    g.rod(m(j,.543,.563),m(j,.73,.573),.023,steel,6,7)
    g.rod(m(j,.73,.573),m(j,.756,.994),.024,steel,6,7)
   }
   for(let j=-4;j<=4;j++)f(j*.825,3.162,.164,.028,.026,2.734,0xa1a99e,6)
   f(0,3.168,.164,7.641,.019,.039,steel,6)
   for(let s of [-1,1]){
    f(s*3.653,2.914,.155,.106,.073,2.738,0xe9efe8,6)
    f(s*3.653,2.862,.125,.068,.023,2.397,0xffedbd,5)
   }
  },{dist:91})
 }
}

export function posterFace(c,j,info){
 const {name,code,index,points,zone,routes,color}=info
 const ink='#253e3f',white='#fffefa',smoke='#d2d7ce'
 const draw=(s,x,y,h,col=ink,align='left',weight=550,cap=500)=>{
  c.textAlign=align;c.fillStyle=col;c.font=weight+' '+h+'px Arial,"Microsoft Yahei",sans-serif'
  c.fillText(s,x,y,cap)
 }
 const rect=(x,y,w,h,col,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
 const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=col;c.fill()}
 // The two backing tiles have a small gutter in the printed margin.
 c.translate(0,-j*128)
 rect(0,0,512,256,'#f6f4ea')
 rect(12,13,62,32,color,7)
 draw(code,43,37,21,white,'center',700)
 draw(name,86,38,25,ink,'left',700,177)
 draw(zone+'   /   电动接驳',492,35,16,color,'right',600)
 rect(13,55,484,2,color)
 rect(13,67,194,177,'#dbeae9',8)
 let xy=([x,z])=>[110+x*.086,171+z*.087]
 const outline=poly=>{
  c.beginPath()
  for(let v of poly)c.lineTo(...xy(v))
  c.closePath();c.fillStyle=white;c.fill();c.lineWidth=1;c.strokeStyle='#bed4ce';c.stroke()
 }
 for(let s of islands)outline(s.pts)
 outline([[-242,-328],[242,-328],[328,-242],[328,242],[242,328],[-242,328],[-328,242],[-328,-242]])
 for(let p of points)dot(...xy(p),2.65,'#7d9b98')
 for(let [r,col] of [[9,white],[7,color],[2.55,white]])dot(...xy(points[index]),r,col)
 draw('●  本站    You are here',23,235,12,color,'left',600)
 draw('目的地',223,86,15)
 draw('预计用时',495,86,14,ink,'right')
 for(let [i,[id,label,time,garage]] of routes.entries()){
  let y=[116,165,208][i]
  rect(220,y-22,40,26,garage?ink:color,5)
  draw(id,240,y-3,15,white,'center',650)
  draw(label+(garage?' · P':''),271,y-2,17,ink,'left',600,151)
  draw(Math.floor(time/60)+'′'+String(time%60).padStart(2,'0')+'″',494,y-2,18,ink,'right',600)
  if(i<2)rect(221,y+4,273,1.5,smoke)
 }
 draw('按需接驳   /   On demand',222,237,14,color,'left',550)
}
