import {V,P,pi,sin,cos,abs,min,max,mix,clamp,round,samples} from '../../core/geo.js'
import {slot,carve} from '../../core/carve.js'
import {frame,palette,stairFlight,stepAndRail,travelBeds} from '../../transport/walking/access.js'
import {atAccess,stairDatum,indexFlights} from '../../transport/rail/stationMap.js'
import {shopFlights,buildingSteps,garageSteps,lobbies,exchangeSteps,shareSteps} from '../layout/mallPlan.js'
import {neighbours} from './precincts.js'
import {boutique} from './shops.js'
const glow=0xffedc2,bronze=0xb8925e,silver=0xb7b8ac,ink=0x233b3b,ivory=0xeaddc3
function slab(w,g,y,x,X,z,Z,c=ivory,h=.242,k=23){
 const u=(x+X)*.5,v=(z+Z)*.5,l=abs(x-X),r=abs(z-Z)
 w.rect(y,u,v,l,r)
 // Flush threshold plate proud of the adjacent mall floor by 9 mm.
 g.box(u,y-h*.5+.009,v,l,h,r,c,k)
}
function fence(w,g,y,x,X,z,Z,c=ink,h=3.826,k=6){
 const u=(x+X)*.5,v=(z+Z)*.5,l=abs(x-X)+.122,r=abs(z-Z)+.122
 w.block(y,u,v,l*.5,r*.5)
 g.box(u,y+h*.5,v,l,h,r,c,k)
}
const toParking={code:'P1',title:'地下车库',sub:'Parking',icon:'stairs',tone:'ink'}
const toArcade={code:'M',title:'地下商街',sub:'Shopping arcade',icon:'stairs',tone:'exit'}
const toDeep={code:'P1',title:'潮汐车库',sub:'Tide parking',icon:'stairs',tone:'ink'}
function gateFrame(w,g,x,y,z,s,data,reverse,clr,wide=1.55){
 const a=s*pi/2
 for(let d of [-1,1]){
  const v=z+d*wide
  g.box(x,y+1.523,v,1.046,3.082,.27,clr,6)
  g.box(x-s*.536,y+1.488,v,.048,2.932,.073,glow,27)
  g.box(x-s*.52,y+.214,v,.177,.433,.328,bronze,6)
  w.block(y,x,v,.542,.169)
 }
 g.box(x,y+3.164,z,1.076,.73,2*wide+.317,clr,6)
 g.box(x,y+2.803,z,.973,.047,2*wide-.208,glow,27)
 g.way(data,x-s*.55,y+3.16,z,2.907,.549,a)
 if(reverse)g.way(reverse,x+s*.55,y+3.16,z,2.907,.549,-a)
}
// The descending stair has a continuous mineral soffit, including the
// half-landings. Its headroom remains inside the space below the metro exit.
function inclinedRoom(w,g,q){
 const {box,p}=frame(q),[clr,tint,metal,pale,wood]=palette[q.k]
 const L=q.run,N=58,pt=(u,v,h)=>atAccess(q,u,v,stairDatum(q,v)+h)
 stairFlight(g,q)
 for(let s of [-1,1]){
  const d=s*1.269
  g.grid(N,1,(t,r)=>pt(d,t*L,r*3.294-.128),pale,23)
  g.grid(N,1,(t,r)=>pt(d-.011*s,t*L,r*.271-.041),metal,6)
  g.grid(N,1,(t,r)=>pt(d-.013*s,t*L,r*.436+2.206),clr,6)
  for(let j=0;j<21;j++){
   const v=(.5+j)*L/21
   g.rod(pt(d-.018*s,v,.149),pt(d-.018*s,v,3.11),.015,bronze,6,4)
   const a=pt(d-.02*s,v,2.511),b=pt(d-.02*s,v,2.349)
   g.rod(a,P(b,0,0,.164),.031,silver,6,5)
   g.rod(P(b,0,0,.164),P(a,0,0,.322),.031,silver,6,5)
  }
  for(let h of [2.115,2.881])g.tube(samples(N,t=>pt(h>2.8?s*.977:s*1.213,t*L,h)),.034,h>2.8?glow:wood,h>2.8?27:4,5)
 }
 g.grid(N,1,(t,r)=>pt((r-.5)*2.587,t*L,3.062),metal,15)
 g.grid(N,1,(t,r)=>pt((r-.5)*2.587,t*L,-.235),ink,13)
 for(let i=0;i<22;i++){
  const v=(i+.5)*L/22,h=stairDatum(q,v)-q.y
  box(g,0,v,h+3.018,2.522,.13,.13,wood,4)
 }
 for(let end of [false,true]){
  const d=end?1:-1,v=end?L:0,h=end?-q.depth:0
  for(let s of [-1,1]){
   box(g,s*1.293,v,h+1.641,.173,.29,3.322,metal)
   box(g,s*1.23,v+d*.151,h+1.623,.041,.046,3.21,glow,27)
  }
  for(let j=0;j<4;j++)box(g,0,v+d*(.203+j*.065),h+.017,2.312,.036,.027,bronze)
 }
}
// At the two ends of the curved arcade each jamb meets a different
// point on the gallery wall. Measure in the local axes of the lobby.
function lipAt(w,o,u){
 const {curve,W}=w.passages.find(p=>p.a===1&&p.b===2)
 const x=o.x(u)
 let last
 for(let i=0;i<curve.length;i++){
  const t=curve[min(curve.length-1,i+1)].clone().sub(curve[max(0,i-1)]).normalize()
  const p=P(curve[i],-t.z*o.t*W,0,t.x*o.t*W)
  if(last&&x>=last.x&&x<=p.x){
   const z=mix(last.z,p.z,(x-last.x)/(p.x-last.x))
   return (z-o.n.z)*o.t
  }
  last=p
 }
}
function crossings(w){
 const lips=[],garage=[],arcade=[],boxes=[]
 const cut=(x,z,W,D)=>{
  arcade.push(slot(x,-3.181,z,W,3.63,D))
  boxes.push({x,z,rx:W*.5,rz:D*.5})
 }
 for(let o of lobbies){
  const {n,s,t,x,z,q,id}=o
  o.curve=id===1||id===2
  o.v=15.43
  o.split=id===4||id===6||id===8||id===11
  o.door=o.split?43.137:41.162
  o.from=id===1?-1.95:id===2?7.38:id===13?5:5.252
  const v=o.from,a=o.curve?o.door-2.094:o.split?38.376:36.911,b=o.curve?o.door+2.094:o.split?47.909:45.38
  o.sides=[a,b]
  if(id!==13)cut(x((a+b)*.5),z((v+10.73)*.5),b-a,10.73-v)
  else cut(x(19.069),z(0),5.78,11.587)
  garage.push(slot(x(27.632),-10.337,q.z,1.64,3.381,3.065))
  lips.push(slot(x(37.281),-6.031,q.z,15.049,1.772,2.54))
 }
 for(let [i,y] of [-12,-16.5,-21].entries())garage.push(slot(i?96.825:99.65,y+1.611,-73.41,1.577,3.239,3.045))
 for(let m of w.chunks){
  if(m.userData.dynamic||m.isInstancedMesh||m.userData.citizen||m.userData.cabin)continue
  if(m.userData.layer==='concourse')carve(m.geometry,arcade)
  if(m.userData.layer==='garage')carve(m.geometry,garage)
  if(m.name==='设备层背景')carve(m.geometry,lips)
 }
 w.access.inlets.push(...lips.map(p=>slot(p.x,-5,p.z,p.w,1,p.d)))
 const inside=(p,d=0)=>boxes.some(b=>abs(p.x-b.x)<b.rx+d&&abs(p.z-b.z)<b.rz+d)
 for(let proto of w.protos.values())proto.locs=proto.locs.filter(p=>p.layer!=='concourse'||p.m.elements[13]<-5.24||p.m.elements[13]>-.936||!inside(p,.236))
 w.obstacles=w.obstacles.filter(p=>p.y!==-5||!inside(p,.033)||p.r>1.53)
}
function lobby(w,g,o){
 const {n,id,q,s,t,k,x,z,door,from,curve,split,sides:[lo,hi]}=o
 const [tone,tint,shade,pale,wood]=palette[k]
 const y=-5,v=15.43,u=44.668,light=0xffdfac
 const floor=(a,b,c,d,col=pale)=>slab(w,g,y,x(a),x(b),z(c),z(d),col)
 const wall=(a,b,c,d,col=shade,mat=6)=>fence(w,g,y,x(a),x(b),z(c),z(d),col,3.961,mat)
 const box=(a,b,c,d,h,H,col,mat=6)=>g.box(x((a+b)*.5),y+h,z((c+d)*.5),abs(b-a),H,abs(d-c),col,mat)
 const way=(a,h,b,W,H,data,reverse=null)=>g.way(data,x(a),y+h,z(b),W,H,t>0?pi:0,reverse)
 const mid=split?43.15:41.164,L=curve?lo:mid-2.134,R=curve?hi:mid+2.134
 const start=id===13?5.224:curve?min(lipAt(w,o,L),lipAt(w,o,R))-.026:7.8
 const end=10.88,A=38.78,B=48.268
 if(id!==13){
  for(let [a,b] of [[lo,L],[R,hi]]){
   if(b-a<.05)continue
   box(a,b,start-.24,start+.126,1.974,4.04,tone)
   box(a+.073,b-.073,start-.331,start-.228,1.693,2.874,wood,4)
   for(let j=a+.18;j<b-.071;j+=.181)box(j,j+.048,start-.39,start-.247,1.901,3.622,tint,6)
   w.block(-5,x((a+b)*.5),z(start),abs(b-a)*.5,.208)
  }
  for(let a of [L,R]){
   const edge=curve?lipAt(w,o,a)-.026:start
   wall(a,a,edge-.156,end,pale,23)
   box(a-.118,a+.118,edge-.422,edge-.105,1.975,4.04,shade)
   box(a-.061,a+.061,edge-.443,edge-.408,1.95,3.723,glow,27)
  }
  floor(L,R,from-.12,end,pale)
  box(L-.151,R+.151,min(from,start),end,3.943,.254,ink,15)
  const f=curve?start-.296:6.891
  box(L,R,f-.042,f+.197,3.143,.821,tone)
  box(L,R,f-.061,f+.213,2.709,.038,light,27)
  way(mid,3.148,f-.063,3.613,.643,id===6?toDeep:toParking,toArcade)
 }
 floor(A,B,end,v-1.287)
 floor(u,B,v-1.287,v+1.811)
 if(L>A)wall(A,L,end,end)
 wall(R,B,end,end)
 wall(A,A,end,v-1.287)
 wall(A,u,v-1.287,v-1.287)
 wall(u,B,v+1.811,v+1.811,wood,4)
 wall(B,B,end,v+1.811,pale,23)
 box(A,B,end,v-1.266,3.918,.294,shade,15)
 box(u,B,v-1.287,v+1.894,3.918,.294,shade,15)
 for(let j=0;j<18;j++){
  const a=end+.236+j*.342,b=a<v-1.25?A:u
  box(b,B,a,a+.082,3.707,.158,j%6===0?light:wood,j%6===0?27:4)
 }
 const mark=door+2.2
 for(let a of [12.11,12.42])box(mid-.32,46.802,a,a+.043,.008,.021,bronze)
 for(let a of [mid-.297,mid+.002])box(a,a+.043,start-.246,12.123,.008,.022,bronze)
 for(let j=1;j<16;j++){
  const a=A+.193+j*.306
  box(a,a+.074,v-1.469,v-1.26,1.947,3.84,j%5?wood:tone,4)
 }
 const dir=s*t>0?'left':'right'
 g.way({...toParking,dir},x(A+3.126),y+2.161,z(v-1.494),3.593,.638,t>0?pi:0)
 for(let j=0;j<4;j++){
  const a=v+1.53-j*.096
  box(u,B-.13,a,a+.042,.027,.019,j===0?bronze:tint)
 }
 const sill=29.892
 slab(w,g,-12,x(27.103),x(sill),z(v-1.508),z(v+1.508),pale,.218)
 for(let a of [v-1.485,v+1.485]){
  fence(w,g,-12,x(27.98),x(sill+.101),z(a),z(a),pale,3.341,23)
  g.box(x(28.974),-10.64,z(a+(v-a)*.06),2.116,.58,.072,tone,6)
 }
 g.box(x(28.913),-8.78,q.z,2.018,.213,3.158,shade,15)
 gateFrame(w,g,x(27.613),-12,q.z,s,toArcade,null,tone)
 for(let j of [-1,1]){
  const a=x(26.674),b=z(v+j*1.214)
  g.cyl(a,-11.591,b,.091,.812,ink,6,10)
  for(let h of [.27,.671,.736])g.cyl(a,-12+h,b,.098,.046,h>.72?glow:bronze,h>.72?27:6,10)
  w.block(-12,a,b,.131)
  g.box(x(25.604),-11.963,z(v+j*.987),2.761,.014,.086,glow,6)
 }
 inclinedRoom(w,g,q)
}
function hotelWing(w,g,o){
 const {x,z}=o
 slab(w,g,-5,x(18.75),x(47.28),z(-5.815),z(10.886),0xd8c1a9)
 g.box(x(33.468),-1.013,z(2.49),28.828,.388,17.375,0x5d4640,15)
 const wall=(a,b,c,d)=>fence(w,g,-5,x(a),x(b),z(c),z(d),0x654e44)
 wall(47.394,47.394,-5.816,10.756)
 wall(19,47.394,-5.79,-5.79)
 wall(19,38.89,10.82,10.82)
 wall(43.26,47.393,10.82,10.82)
 wall(19,19,5.731,10.82)
 for(let i=0;i<3;i++){
  boutique(w,g,V(x(23.57+i*9.463),-5,z(-5.56)),pi,9.467,[22,26,16][i],{layer:'concourse',style:'luxe',height:3.771,indoor:true})
  w.block(-5,x(23.557+i*9.461),z(-4.625),4.609,1.037)
  boutique(w,g,V(x(22.28+i*6.514),-5,z(10.642)),0,6.511,[7,12,14][i],{layer:'concourse',style:'fig',height:3.771,indoor:true})
  w.block(-5,x(22.273+i*6.514),z(9.646),3.227,1.082)
 }
 for(let j of [-1,1]){
  g.box(x(33.162),-1.263,z(1.64+j*3.84),28.17,.133,.251,glow,27)
  g.box(x(33.162),-4.981,z(1.64+j*3.24),28.17,.029,.062,bronze,6)
 }
 g.way(toParking,x(20),-1.995,z(1.64),3.613,.643,-pi/2,{code:'D2',title:'镜湾旅居',sub:'Mirror Hotel',tone:'bronze'})
 g.way(toParking,x(41.153),-1.995,z(8.94),3.613,.643,0,toArcade)
 for(let j=0;j<16;j++)g.box(x(24.076+j*1.43),-1.256,z(1.64),.116,.153,7.442,bronze,4)
}
function tideAnnex(w,g){
 // One return aisle per deck. P1 and P2 continue beyond the parking wall
 // up half a storey to the neighbouring food market and art gallery.
 for(let i=0;i<=2;i++){
  const deep=i>0,y=-12-4.5*i,x=deep?96.43:99.13
  const clr=[0x30695d,0x984d34,0x335b7a][i],pale=i%2?0xead5ae:0xe0d9c5
  const code='P'+(i+1)
  const floor=(a,b,c,d)=>slab(w,g,y,a,b,c,d,pale)
  const wall=(a,b,c,d,h=4.281)=>fence(w,g,y,a,b,c,d,clr,h,13)
  floor(x,115.867,-78.19,-70.68)
  floor(max(x,99.823),102.703,-70.68,-67.824)
  if(i)floor(112.662,115.867,-70.68,-67.824)
  if(i===2)floor(102.703,112.662,-70.68,-67.824)
  if(i===0){
   g.box(107.911,-7.984,-73.003,16.229,.231,10.699,ink,15)
   g.box(107.532,-9.86,-67.796,15.519,4.37,.144,clr,6)
  }
  wall(115.874,115.874,-78.19,-67.811)
  wall(x+.837,i===2?115.936:101.925,-78.202,-78.202)
  if(i<2)wall(104.475,115.914,-78.197,-78.197)
  wall(99.994,115.903,-67.822,-67.822)
  if(i>0)wall(x+.562,100,-70.657,-70.657)
  if(i<2){
   const q=shareSteps[i]
   stairFlight(g,q)
   const {p,box,way}=frame(q)
   for(let s of [-1,1]){
    const u=1.241*s
    g.grid(20,1,(a,b)=>atAccess(q,u,a*q.run,stairDatum(q,a*q.run)-.259+b*3.299),pale,23)
    g.grid(20,1,(a,b)=>atAccess(q,u*.987,a*q.run,stairDatum(q,a*q.run)+1.561+b*.733),clr,6)
    for(let e of [true,false]){
     const v=e?q.run:0,h=e?-2.5:0
     box(g,u,v,h+1.452,.133,.221,2.989,ink,6)
     box(g,u*.92,v,h+1.45,.06,.162,2.896,glow,27)
    }
   }
   for(let h of [2.951,-.236])g.grid(20,1,(a,b)=>atAccess(q,2.569*(b-.5),a*q.run,stairDatum(q,a*q.run)+h),ink,15)
   for(let n=1;n<=5;n++)box(g,0,q.run*n/6,2.866-2.5*n/6,2.409,.096,.083,glow,27)
   for(let e of [true,false]){
    const v=e?q.run:0,h=e?-2.5:0
    box(g,0,v,h+2.796,2.541,.204,.686,ink,6)
    way(g,e?{title:i?'珀光展厅':'地下食集',code:i?'M3':'M2',tone:'bronze',sub:i?'Amber salon':'Market kitchen'}:
     {title:'潮汐车库',code,tone:'ink',sub:'Tide parking',icon:'stairs'},0,v+(e?.109:-.109),h+2.799,2.506,.518,e)
   }
   for(let s of [-1,1])w.block(y,103.2+s*1.269,-78.176,.079,.16)
  }
  for(let s of [-1,1]){
   const z=-73.41+s*1.023
   g.box(108.038,y+.023,z,15.421,.027,.068,bronze,6)
   g.box(107.803,y+3.622,z+s*.457,15.418,.088,.138,glow,27)
   for(let j=0;j<16;j++)g.box(100.76+j*.986,y+3.786,z+s*.457,.038,.3,.051,ink)
  }
  for(let j=0;j<23;j++){
   const a=105.191+j*.451
   g.box(a,y+1.89,-78.064,.329,3.36,.169,j%5===4?glow:0x997658,j%5===4?27:4)
   const h=1.047+.631*sin(j*.38+i)
   g.box(a,y+1.993,-77.941,.342,h,.144,j%5===4?0x998d78:clr,6)
  }
  const to={code:'AM',title:'琥珀环庭',sub:'Ambre',icon:'stairs',tone:'bronze'}
  gateFrame(w,g,deep?96.837:99.626,y,-73.41,1,to,{code,title:'潮汐车库',sub:'Tide parking',tone:'ink'},clr)
  if(i<2){
   const q=exchangeSteps[i]
   stairFlight(g,q)
   for(let j=0;j<=12;j++)for(let z of [-70.672,-68.105]){
    const u=q.x+j*q.run/12
    g.box(u,y-1.127,z,.064,5.631,.076,bronze,6)
   }
   for(let z of [-70.678,-68.102]){
    g.box(107.681,y-1.696,z,9.954,5.533,.055,0x8eb3ad,25)
    for(let d of [-3.4,-2.85,.146,1.061])g.box(107.681,y+d,z,10.019,.091,.082,d>1?glow:clr,d>1?27:6)
    for(let f of [y,y-4.5])w.block(f,107.681,z,4.963,.08)
   }
   const {way,box}=frame(q)
   g.grid(38,1,(a,b)=>atAccess(q,2.48*(b-.5),a*q.run,stairDatum(q,a*q.run)-.25),ink,15)
   for(let d of [0,1]){
    const v=d?q.run+.41:-.41,h=-4.5*d
    const data={title:d?'上层停车':'下层停车',sub:d?'Upper deck':'Lower deck',code:'P'+(i+(d?1:2)),tone:'ink',icon:'stairs'}
    box(g,0,v,h+3.171,2.563,.18,.742,ink)
    for(let s of [-1,1])box(g,s*.91,v,h+3.743,.042,.042,.631,bronze)
    way(g,data,0,v+(d?.094:-.094),h+3.17,2.502,.51,!!d)
   }
  }
 }
}
export function mallConnections(w){
 crossings(w)
 for(const o of lobbies)w.chunk('concourse',o.n.code+' · 商街与停车场门厅',g=>{
  lobby(w,g,o);if(o.id===13)hotelWing(w,g,o)
 },{mall:true,garageLink:true,dist:101})
 w.chunk('garage','潮汐馆 · 环庭换层厅',g=>tideAnnex(w,g),{garageLink:true,mall:true,dist:112})
 streetDoorways(w)
 neighbours(w,inclinedRoom,gateFrame)
 animateBanks(w,shopFlights)
 indexFlights(w.access,shopFlights)
}

function streetDoorways(w){
 const cuts=buildingSteps.map(q=>slot((q.x+q.ex)/2,-.61,(q.z+q.ez)/2,6.024,2.012,q.run+.136,q.angle-pi*.5))
 w.access.inlets.push(...cuts)
 for(let m of w.chunks){
  const d=m.userData
  if(d.citizen||d.cabin||d.dynamic||m.isInstancedMesh||d.garageLink)continue
  if(['park','land','concourse'].includes(d.layer))carve(m.geometry,cuts)
 }
 for(let q of buildingSteps)w.chunk('park',q.name+' · 首层商廊',g=>{
  const {p,box,way}=frame(q),L=q.run
  const [tone,tint,shade,pale,wood]=palette[q.k]
  stairFlight(g,q);stepAndRail(g,q)
  for(let s of [-1,1]){
   const u=s*3.013
   box(g,u,L*.5,.517,.056,L,1.034,0xa7c8b8,25)
   box(g,u,L*.5,-.686,.192,L+.051,1.603,shade)
   for(let h of [1.113,1.014,.189,.063,-1.457])box(g,u,L*.5,h,.156,L+.063,.069,h===1.014?glow:tint,h===1.014?27:6)
   for(let j=0;j<=10;j++){
    const v=L*j/10
    box(g,u,v,.56,.054,.065,1.111,shade)
    if(j%2===0)box(g,u,v,-.732,.214,.083,1.387,wood,4)
   }
   const f=(y,a,b)=>{
    const d=p(u,(a+b)*.5)
    w.block(y,d.x,d.z,q.dx?(b-a)/2:.083,q.dx?.083:(b-a)/2)
   }
   f(0,0,L)
   const start=3.712
   g.grid(24,1,(t,v)=>atAccess(q,u,start+(L-start)*t,mix(-5,stairDatum(q,start+(L-start)*t)+.052,v)),tone,13)
   for(let j=0;j<28;j++){
    const v=start+(L-start)*j/28,h=5+stairDatum(q,v)
    box(g,u+s*.021,v,-5+h*.5,.083,.079,h,tint,4)
   }
   f(-5,start,L)
   box(g,u,0,1.833,.083,.127,3.524,shade)
   for(let n=0;n<3;n++)box(g,s*(1.84+n*.196),L+.827,-4.981,.086,.358,.027,bronze)
  }
  box(g,0,L,.576,6.054,.089,1.102,0x96bdbd,25)
  box(g,0,L,-.679,6.194,.193,1.631,shade)
  box(g,0,L,1.116,6.197,.177,.077,tint)
  box(g,0,3.742,-3.432,6.04,.14,3.136,tone,13)
  for(let j=-15;j<=15;j++){
   box(g,j*.184,3.648,-3.602,.061,.098,2.668,wood,4)
  }
  let c=p(0,3.731)
  w.block(-5,c.x,c.z,q.dx?.127:3.042,q.dx?3.042:.127)
  c=p(0,L)
  w.block(0,c.x,c.z,q.dx?.106:3.025,q.dx?3.025:.106)
  box(g,0,0,3.127,6.113,.238,.799,tone)
  box(g,0,0,2.72,6.133,.246,.039,glow,27)
  way(g,toArcade,0,-.128,3.119,3.713,.671,false)
  box(g,0,L, -1.832,5.391,.291,.652,shade)
  for(let s of [-1,1])box(g,s*1.912,L,-1.428,.033,.033,.274,bronze)
  way(g,{title:q.name,sub:'Street',code:'1F',icon:'stairs',tone:'exit'},0,L+.151,-1.831,4.354,.586,true)
 },{mall:true,dist:155})
}
function animateBanks(w,stairs){
 const a=w.access
 travelBeds(w,stairs.filter(q=>!q.stepsOnly))
 const old=a.view
 a.view=(pos,t,section)=>{
  old(pos,t,section)
  const {x,y,z}=pos
  a.porch=!section&&y> -4.872&&y<9.511&&buildingSteps.some(q=>x>q.x0-16.49&&x<q.x1+16.49&&z>q.z0-16.489&&z<q.z1+16.489)
  if(section)return
  for(let {b,update} of a.retail){
   if(y>b.end-9&&y<b.y+13&&x>b.x0-92&&x<b.x1+92&&z>b.z0-92&&z<b.z1+92)update(t)
  }
 }
}
