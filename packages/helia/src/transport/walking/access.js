import * as T from 'three'
import {V,P,lerp,path,samples,rng,white,cream,brass,gold,teal,deep,steel,wood,pi,tau,cos,sin,mix,abs,min,max,clamp,hypot,floor,round,Batch} from '../../core/geo.js'
import {accessBanks,metroMouths,stationPlans,stairDatum,escalatorDatum,atAccess,centre,halfSpan,siteAt,bayAt,lobbyLevel} from '../rail/stationMap.js'
import {slot,carve} from '../../core/carve.js'
const black=0x273836,silver=0xb6b5a7,paint=0xbbab8c,whiteStone=0xd7cbb8,rubber=0x23302f,light=0xffe5b8,green=0x4de4b2
export const palette=[
 [0x9e4b33,0xb96b47,0x3e4b4b,0xdfc897,0x77644d],
 [0x386149,0xa47248,0x355c54,0xe3d5b6,0x915833],
 [0x156559,0x77a269,0x327363,0xe4d4ad,0xac753c],
 [0x1a5366,0x998269,0x544738,0xe3dacb,0x8c6045],
 [0x1e507a,0x548ba0,0x4f6668,0xd9ded8,0x916b40],
 [0xb95c24,0xd89956,0x34454a,0xd5ded8,0x647578]
]
export function frame(b){
 const p=(u,v,h=0)=>atAccess(b,u,v,b.y+h)
 const box=(g,u,v,h,W,L,H,c,k=6)=>{
  const q=p(u,v,h)
  g.box(q.x,q.y,q.z,L,H,W,c,k,b.angle)
 }
 const facing=b.angle+pi*.5
 const way=(g,data,u,v,h,W,H,rev=false,opposite=null)=>{
  const q=p(u,v,h)
  g.way(data,q.x,q.y,q.z,W,H,facing+(rev?pi:0),opposite)
 }
 return {p,box,way,facing}
}
function steps(g,b){
 const {p,box}=frame(b)
 const d=b.stride,m=b.m
 for(let i=0;i<b.n;i++){
  const from=(m*d+b.rest)*i
  for(let j=0;j<m;j++){
   const v=from+j*d,h=-(i*m+j+1)*b.rise
   box(g,0,v+d*.5,h-.068,2.329,d+.003,.139,whiteStone,b.k%2?23:13)
   box(g,0,v+.016,h+.004,2.326,.032,.009,j===0||j===m-1?0xe8b751:0x5b635b,6)
   box(g,0,v+.056,h+.005,2.324,.011,.008,0x726c5a,6)
   box(g,0,v,h+.5*b.rise,2.329,.023,b.rise,0x8f897b,13)
   if(j===0||j===m-1||j%4===1)for(let s of [-1,1])box(g,1.073*s,v-.017,h+.085,.094,.014,.021,light,27)
  }
  if(i<b.n-1){
   const v=from+m*d+b.rest*.5,h=-(i+1)*m*b.rise
   box(g,0,v,h-.09,2.386,b.rest+.06,.181,0xbfb8a8,23)
   for(let t of [-1,1])for(let j=0;j<3;j++)box(g,0,v+t*(b.rest*.5-.103-j*.041),h+.004,2.119,.021,.011,0xcb943d,6)
  }
 }
 // The balustrade follows the landings while the escalator beside it
 // continues through them. Vertical returns close the varying gap.
 let N=b.n*(b.m+5)*2
 for(let s of [-1,1]){
  const edge=s*1.166
  const rail=samples(N,t=>atAccess(b,s*1.036,b.run*t,stairDatum(b,b.run*t)+.87))
  g.tube(rail,.033,0xa7895d,6,8)
  g.tube(rail.map(v=>P(v,0,.159,0)),.024,0xeac998,27,6)
  for(let i=0;i<=N;i+=7){
   const a=rail[i]
   g.rod(P(a,0,-.78,0),P(a,0,.164,0),.016,silver,6,6)
  }
  g.grid(N,1,(u,v)=>{
   const fl=stairDatum(b,u*b.run),belt=escalatorDatum(b,u*b.run)
   return atAccess(b,edge,u*b.run,v?max(fl,belt)+.272:min(fl,belt)-.3)
  },0x838679,6)
  g.grid(N,1,(u,v)=>atAccess(b,edge,u*b.run,stairDatum(b,u*b.run)+v*1.004),0x96cbc2,25)
 }
}
function well(g,b){
 const {p,box}=frame(b)
 const [accent,,,pale]=palette[b.k],N=Math.ceil(b.run/.318)
 const skin=(u,t,h,v)=>atAccess(b,u,b.run*t,(v===0?stairDatum:escalatorDatum)(b,t*b.run)+h)
 g.grid(N,1,(t,v)=>skin((v-.5)*2.46,t,-.328,0),0x506262,6)
 for(let s of [-1,1]){
  g.grid(N,1,(t,v)=>skin(s*(1.143+v*1.765),t,-.419,1),0x4e5c58,6)
  g.grid(N,1,(t,v)=>skin(s*(1.21+v*1.554),t,-.17,1),0x172f32,6)
  for(let u of [1.264,2.692,2.818]){
   const a=s*u
   g.grid(N,1,(t,v)=>skin(a,t,mix(-.444,.144,v),1),0x858b87,6)
   g.grid(N,1,(t,v)=>skin(a+s*(v-.5)*.116,t,.153,1),silver,6)
   if(u>2.77)continue
   // The steel shoe is opaque. The upper 83 cm are laminated glass.
   g.grid(N,1,(t,v)=>skin(a,t,mix(.149,.982,v),1),0x9fc7be,25)
   const glass=samples(N,t=>skin(a,t,.988,1))
   g.tube(glass,.056,rubber,6,10)
   g.tube(glass.map(v=>P(v,0,-.083,0)),.018,silver,6,5)
   g.tube(glass.map(v=>P(v,0,-.786,0)),.021,0xffedbc,27,5)
   for(let e of [0,1]){
    const v=e===1?b.run:0,h=e===1?-b.depth:0
    const cap=samples(12,t=>p(a,v+(e?1:-1)*.376*sin(t*pi),h+.595+.391*cos(t*pi)))
    g.tube(cap,.056,rubber,6,9)
    box(g,a,v,h+.175,.149,.541,.347,black)
    const allow=(e===0)===(s===1),color=allow?green:0xff7658
    box(g,a,v+(e?1:-1)*.278,h+.221,.091,.02,.064,color,5)
   }
  }
  for(let j=0;j<=b.run;j+=1.212)for(let u of [1.262,2.693]){
   const a=skin(s*u,j/b.run,.169,1),z=P(a,0,.742,0)
   g.rod(a,z,.012,0x647b77,6,5)
  }
  for(let end of [false,true]){
   const v=end?b.run:0,h=end?-b.depth:0,f=end?1:-1
   box(g,centre*s,v+f*.172,h+.011,1.382,.772,.037,0x68736d,6)
   for(let j=0;j<11;j++)box(g,centre*s,v+f*(.061+j*.044),h+.031,1.355,.012,.009,0x394747,6)
   box(g,centre*s,v-f*.189,h+.036,1.364,.048,.009,0xe8bc58,6)
   const arrow=(!end&&s===1||end&&s===-1)
   if(arrow){
    for(let j of [-1,1])g.rod(p(centre*s,v+.171*f,.047+h),p(centre*s+j*.126,v+.322*f,.047+h),.016,green,5,5)
   }else box(g,centre*s,v+f*.221,h+.047,.262,.048,.01,0xe2764f,5)
  }
 }
}
export {steps as stairFlight,well as stepAndRail}
export function travelBeds(w,banks=accessBanks){
 const travel=new Batch(w)
 travel.box(0,-.127,0,.384,.248,1.191,0x65716d,6)
 travel.box(0,-.015,0,.386,.034,1.204,0x92978b,6)
 for(let i=-12;i<=12;i++)travel.box(0,.004,i*.045,.379,.008,.009,0x434d47,6)
 travel.box(.18,.007,0,.024,.013,1.191,0xdeb350,6)
 for(let k of [-1,1]){
  travel.box(0,.006,k*.576,.379,.011,.03,0xebbd4b,6)
  travel.box(.189,-.074,k*.56,.017,.143,.027,0xbb9248,6)
 }
 const geo=travel.geo(),mat=new T.Matrix4(),access=w.access
 for(let b of banks){
  const n=Math.ceil((b.run-.142)/.378)+1,step=.378
  const base=new T.InstancedMesh(geo,w.material('main'),2*n)
  if(b.shop)w.add(base,b.y<=0?'concourse':'park',b.name+' · 营业层扶梯',{mall:true,noShadow:true,dist:110})
  else if(b.upper)w.add(base,'sky',b.name+' · 上下行踏步',{noShadow:true,dist:135})
  else w.add(base,b.i===0?'park':b.i===1?'concourse':'metro','站内自动扶梯 · '+b.k+' '+b.key,{passage:b.i,station:b.k,noShadow:true,dist:115})
  base.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const update=t=>{
   mat.makeRotationY(-b.angle)
   for(let s of [-1,1]){
    const d=t*s*access.belt,shift=d-Math.floor(d/step)*step
    for(let j=0;j<n;j++){
     const v=clamp(shift+step*j,.058,b.run-.064)
     const a=atAccess(b,centre*s,v,escalatorDatum(b,v))
     mat.setPosition(a);base.setMatrixAt((s===1?0:n)+j,mat)
    }
   }
   base.instanceMatrix.needsUpdate=true
  }
  update(0)
  base.computeBoundingSphere();base.boundingSphere.radius+=.612
  if(b.shop)(access.retail??=[]).push({b,update})
  else if(b.upper)(access.above??=[]).push({b,update})
  else access.motion.push({b,update})
 }
}
function structures(w,b){
 const layer=b.i===0?'park':b.i===1?'concourse':'metro'
 w.chunk(layer,'进站路径 · '+b.k+' '+b.key+' / '+b.i,g=>{
  steps(g,b);well(g,b)
  const {p,box}=frame(b),[accent,tint,frameCol,pale]=palette[b.k]
  const L=b.run
  if(b.i===2){
   // The spaces between the hall slab and the tunnel crown are sealed.
   // Neither platforms nor the roof of the neighbouring tunnel can show
   // through these walls before the moving stair reaches the actual opening.
   for(let s of [-1,1]){
    box(g,3.024*s,L*.5,-2.939,.159,L+.118,5.374,pale,13)
    for(let j=0;j<23;j++){
     let v=.524+j*.988
     box(g,2.943*s,v,-2.891,.028,.019,4.91,0x999787)
     const u=2.285+.493*sin(.433*j+b.k*.811)+.262*sin(.738*j)
     box(g,2.912*s,v,-u,.051,.989,.217,j%3===0?tint:accent)
     box(g,2.897*s,v,-u-.149,.061,.996,.026,light,27)
    }
    for(let h of [-.527,-4.914,-5.338])box(g,2.921*s,L*.5,h,.117,L,.107,h===-.527?light:frameCol,h===-.527?27:6)
   }
   for(let v of [L,-.016]){
    box(g,0,v,-2.932,6.092,.126,5.368,frameCol)
    for(let j=-14;j<=14;j++)box(g,j*.196,v,-2.677,.153,.146,4.329,j%4===0?accent:tint,4)
    box(g,0,v,-5.156,6.091,.206,.141,light,27)
   }
   // A small plant enclosure closes the low run. Beyond it the two
   // island crossovers and seating stay accessible below the stair slab.
   for(let s of [-1,1]){
    g.grid(25,1,(u,v)=>{
     let d=L-7.622*u
     return atAccess(b,s*2.873,d,v?max(stairDatum(b,d),escalatorDatum(b,d))-.065:b.end)
    },frameCol,6)
    for(let j=0;j<17;j++){
     let d=L-.347-j*.434,h=max(stairDatum(b,d),escalatorDatum(b,d))-b.end-.074
     box(g,s*2.88,d,h*.5-b.depth,.067,.069,h,tint,6)
    }
    box(g,s*2.954,L*.5,.516,.082,L,1.04,0x8db7b7,25)
    box(g,s*2.954,L*.5,.117,.144,L,.255,frameCol,6)
    box(g,s*2.954,L*.5,1.086,.095,L+.071,.075,silver,6)
    for(let i=0;i<=14;i++)box(g,s*2.95,L/14*i,.597,.059,.069,.991,silver,6)
    box(g,s*2.956,L*.5,1.02,.081,L,.024,light,5)
   }
   box(g,0,L-7.551,-b.depth+1.291,5.733,.148,2.582,frameCol,6)
   for(let j=-15;j<=15;j++)box(g,j*.176,L-7.643,-b.depth+1.16,.068,.124,2.241,tint,4)
   box(g,0,L,.587,5.97,.051,1.11,0x99b9b8,25)
   box(g,0,L,1.086,5.988,.127,.079,silver,6)
   box(g,0,L,.091,6.02,.137,.178,frameCol,6)
   w.block(b.y,b.ex,b.ez,.086,3.034)
   for(let s of [-1,1])w.block(b.y,(b.x+b.ex)*.5,b.z+2.945*s,L*.5,.093)
  }else{
   // Keep the whole width of the paid concourse clear below each
   // upper inclined shaft, even at the shorter terminal forecourts.
   const recess=b.i===1?max(0,10.64-abs(b.z-72)):0
   if(b.k===5&&b.key==='B'&&b.i===1){
    box(g,0,.231,-b.depth*.5-.187,6.231,.38,b.depth-.361,frameCol,13)
    w.block(b.end,b.x,b.z+.232,3.124,.2)
   }
   if(recess){
    ;(g.cuts??=[]).push(slot(b.x,lobbyLevel+2.393,72,6.956,5.57,21.36))
    box(g,0,recess+1.441,-b.depth+1.946,5.979,.136,3.926,frameCol,6)
    w.block(b.end,b.x,b.z+b.dz*(recess+1.439),3.189,.12)
   }
   for(let s of [-1,1]){
    box(g,s*3.124,L/2,-b.depth/2,.302,L,b.depth+.244,whiteStone,23)
    box(g,s*2.946,L/2,-b.depth/2,.056,L,b.depth+.011,pale,13)
    const H=b.i===1?5.01:1.03
    box(g,3.152*s,L/2,H*.5,.34,L,H,frameCol,6)
    if(b.i===1)box(g,3.073*s,L/2,H*.5,.229,L,H,pale,23)
    for(let j=.313;j<L;j+=1.1){
     const len=escalatorDatum(b,j)-b.end
     box(g,s*2.911,j,-b.depth/2,.021,.017,b.depth,0x807766,6)
     const y=len-b.depth+2.065
     if(b.i===1||y<0)box(g,2.883*s,j,y,.061,.803,.058,j%5<1?light:tint,j%5<1?5:6)
    }
    g.tube(samples(59,t=>atAccess(b,2.916*s,L*t,escalatorDatum(b,L*t)+.73)),.033,accent,6,6)
    if(b.i===1){
     const ceiling=samples(67,t=>atAccess(b,2.71*s,L*t,min(-.792,escalatorDatum(b,L*t)+4.902)))
     g.tube(ceiling,.059,light,27,6)
     g.tube(ceiling.map(a=>P(a,0,-.127,0)),.051,accent,6,5)
    }
    w.block(b.y,b.x+3.128*s,(b.z+b.ez)*.5,.143,L*.5)
    w.block(b.end,b.x+3.111*s,(b.z+b.ez+recess*b.dz)*.5,.161,(L-recess)*.5)
   }
   if(b.i===1){
    g.grid(58,1,(t,v)=>atAccess(b,(v-.5)*6.188,L*t,min(-.719,escalatorDatum(b,L*t)+5.019)),0x4d5a54,15)
    for(let j=.331;j<L;j+=.67){
     const top=min(-.827,escalatorDatum(b,j)+4.925)
     box(g,0,j,top-b.y,5.941,.195,.176,j%4<1?frameCol:tint,b.k===2?4:6)
     if(floor(j*1.47)%5===1)box(g,0,j+.106,top-b.y-.051,5.951,.065,.051,light,27)
    }
    box(g,0,L,-.248,6.29,.199,1.012,frameCol,6)
    box(g,0,L,.592,6.288,.104,1.193,frameCol,6)
   }
  }
 },{passage:b.i,station:b.k,dist:153})
}
function pavilion(w,port){
 const {k,key,a,b,outer,s}=port,{p,box,way,facing}=frame(a),[accent,tint,metal,pale,board]=palette[k]
 const name=w.metro.stops[k].name,en=w.metro.stops[k].en
 const entrance={code:'M1',station:'0'+(k+1),title:name+'站',sub:en,tone:'rail',note:key}
 w.chunk('park',name+'站 · '+key+' 口',g=>{
  // Slender solar verandas stop short of the main street elevation. At
  // the waterfront the existing concourse roof shelters both mouths.
  const L=a.run
  const ribs=outer?3:7,L0=outer?3.66:L
  const curve=(u,v)=>3.854+(outer?0:k===3?.556*cos(u*.53+v*.19):k===2?.664*(1-u*u/16):.371*cos(v*.252))-.024*v
  for(let d of [-1,1]){
   box(g,d*3.154,L*.5,.16,.362,L+.21,.42,metal,13)
   box(g,d*3.15,L*.5,.619,.063,L,1.02,0x90bbb2,25)
   box(g,d*3.148,L*.5,1.155,.19,L+.04,.083,silver,6)
   box(g,d*3.14,L*.5,.996,.112,L,.037,accent,6)
   for(let i=0;i<=ribs;i++){
    const h=curve(3.197*d,L0*i/ribs),v=i/ribs*L0
    const start=p(3.18*d,v),mid=p(3.217*d,v,.83),end=p(3.52*d,v,h)
    g.rod(start,mid,.122,metal,6,9,.098)
    g.rod(mid,end,.084,k===2?board:metal,k===2?4:6,10,.137)
    g.rod(P(end,0,-.812,0),p(2.591*d,v,h),.046,tint,6,8)
   }
   for(let j=0;j<5;j++){
    box(g,d*3.17,L+.069,.24+j*.152,.192,.168,.1,tint,4)
   }
   if(!outer){
    const pts=samples(18,t=>p(d*3.82,L*t,curve(3.78*d,L*t)))
    g.tube(pts,.121,metal,6,8)
    g.tube(pts.map(q=>P(q,0,-.127,0)),.035,0xffdaa1,27,6)
   }
  }
  box(g,0,L,.6,6.423,.123,1.091,0x9dc9c6,25)
  box(g,0,L,1.154,6.438,.182,.103,silver,6)
  box(g,0,L,.112,6.436,.208,.21,metal,6)
  box(g,0,L,-.492,6.378,.131,1.053,metal,13)
  for(let i=-9;i<=9;i++)box(g,i*.326,L,-.48,.136,.192,.904,i%2?tint:board,4)
  w.block(0,a.x,a.ez,.5*6.432,.112)
  if(!outer){
   const at=(u,v)=>p(u,v,curve(u,v))
   for(let i=0;i<ribs;i++){
    const v=i/ribs*L
    for(let j=-2;j<2;j++){
     const u=j*1.9
     g.grid(4,4,(x,z)=>at(u+.024+1.856*x,v+.037+z*(L/ribs-.075)),j===-1||j===0?0xa2c7ba:0x26475e,j===-1||j===0?25:7)
    }
    for(let j=-1;j<=1;j++){
     const side=samples(6,t=>at(j*1.9,v+L*t/ribs))
     g.tube(side,.047,silver,6,7)
    }
   }
   for(let j=0;j<=ribs;j++){
    let points=samples(24,t=>at((t-.5)*7.56,L*j/ribs))
    g.tube(points,.074,metal,6,8)
    g.tube(points.map(q=>P(q,0,-.104,0)),.025,light,27,6)
   }
  }else box(g,0,.072,3.841,7.487,.266,.163,metal,6)
  box(g,0,-.19,2.988,6.43,.352,.944,accent,6)
  box(g,0,-.22,2.513,6.34,.372,.048,light,27)
  for(let d of [-1,1])box(g,d*2.68,-.086,3.536,.063,.086,.671,metal,6)
  way(g,entrance,0,-.379,2.989,5.09,.82,false,{title:port.title,sub:'Street',code:key,tone:'exit',dir:'up'})
  for(let i=0;i<3;i++)box(g,0,-.813-i*.087,.057,5.628,.048,.016,0xc5a147,6)
 },{passage:0,station:k,dist:238})
 w.chunk('concourse',name+'站 · 商街接口 '+key,g=>{
  const B=frame(b)
  // Recessed portals on opposite sides leave the entire mall aisle free.
  const y=-5
  const v=a.run-.081
  way(g,{code:key,icon:'stairs',tone:'exit',title:port.title,sub:'Street exit'},0,v,y+2.875,4.546,.724,true,
   {title:outer?'换乘通道':'地下商街',sub:outer?'Transit passage':'Shopping arcade',tone:'ink',code:'M'})
  B.way(g,{title:'站厅',sub:'Concourse',icon:'stairs',code:'M1',tone:'rail',dir:'up'},0,-.183,2.867,4.196,.706,false,
   {title:port.title,sub:'Street exit',code:key,tone:'exit',dir:'up'})
  for(let f of [frame(a),B])for(let t of [-1,1]){
   const high=f===B,dir=high?1:-1
   const foot=high?0:a.run,h=high?0:-5
   f.box(g,3.152*t,foot,h+1.962,.428,.414,3.93,metal,6)
   f.box(g,3.012*t,foot-.214*dir,h+1.93,.087,.046,3.816,light,27)
   f.box(g,t*1.411,foot-.011,h+3.531,.047,.047,.614,metal,6)
   if(high)f.box(g,0,-.046,3.859,6.391,.512,.242,metal,6)
  }
  let Z=.5*(a.ez+b.z),d=abs(a.ez-b.z)
  if(outer){
   g.box(port.x,y-.235,Z,9.916,.463,d+.153,pale,23)
   g.box(port.x,y+4.122,Z,10.2,.342,d+.418,black,15)
   for(let t of [-1,1]){
    let X=port.x+t*4.817
    g.box(X,y+2,Z,.269,4.1,d,metal,6)
    for(let i=0;i<15;i++)g.box(X-t*.186,y+2,Z+d*((i+.5)/15-.5),.118,3.851,d/15-.023,i%5===2?light:tint,i%5===2?27:4)
    g.box(port.x+t*3.991,y+3.858,Z,.178,.113,d,light,27)
    for(let z of [a.ez,b.z])g.box(port.x+t*3.983,y+2,z,1.645,4.01,.211,pale,23)
    w.block(y,X,Z,.214,d*.5)
    for(let z of [a.ez,b.z])w.block(y,port.x+t*3.983,z,.872,.136)
   }
   w.rect(y,port.x,Z,9.76,d+.484)
  }else{
   for(let z of [a.ez,b.z]){
    g.box(port.x,y-.19,z,8.427,.383,.655,pale,23)
    for(let t of [-1,1]){
     g.box(port.x+t*3.926,y+1.978,z,1.402,4.02,.262,metal,6)
     g.box(port.x+t*3.956,y+1.868,z,1.127,3.597,.284,tint,4)
     for(let i=-3;i<=3;i++)g.box(port.x+t*3.956+i*.146,y+1.869,z,.047,3.589,.299,board,6)
     w.block(y,port.x+t*3.963,z,.743,.183)
    }
    w.rect(y,port.x,z,6.64,1.06)
   }
   for(let t of [-1,1])g.box(port.x+t*2.963,-4.969,72,.072,.014,15.81,accent,6)
   for(let j=0;j<4;j++)g.box(port.x-1.701+.071*j,-4.96,72,.028,.014,14.914,0xd7b24c,6)
  }
 },{station:k,passage:1,dist:93})
}
function surfaceCuts(w){
 const inlets=[],decks=[],mid=[]
 for(let p of metroMouths){
  const {a,b}=p
  mid.push(slot(b.x,-6.18,(b.z+b.ez)/2,6.24,1.83,b.run+.128))
  inlets.push(slot(a.x,-.349,(a.z+a.ez)/2,6.196,2.587,a.run+.174))
  inlets.push(slot(a.x,-1.29,(a.z+a.ez)/2,6.17,1.727,a.run+.043))
 }
 for(let {links} of stationPlans)for(let q of links){
  decks.push(slot(q.x+q.dx*9.876,-25.646,q.z,20.045,6.41,6.196))
 }
 w.access.inlets=inlets
 for(let m of w.chunks){
  const d=m.userData
  if(d.dynamic||m.isInstancedMesh||d.citizen||d.cabin)continue
  const L=d.layer
  if(L==='metro'&&d.cover)carve(m.geometry,decks)
  else if(m.name==='设备层背景')carve(m.geometry,[...decks,...mid])
  else if(L==='land'||L==='park'||L==='concourse'||L==='offshore')carve(m.geometry,inlets)
 }
}
export function buildPassages(w){
 w.access={motion:[],doors:[],screens:[],belt:.627,plans:stationPlans}
 const cut=q=>siteAt(q.x,q.z,.353)
 w.obstacles=w.obstacles.filter(q=>!(q.y===0&&q.r<2&&cut(q)))
 for(let a of w.protos.values())a.locs=a.locs.filter(q=>!(q.layer==='park'&&q.m.elements[13]>-.23&&q.m.elements[13]<3.1&&cut(q)))
 w.trees=w.trees.filter(q=>!cut(q))
 surfaceCuts(w)
 for(let b of accessBanks)structures(w,b)
 for(let p of metroMouths)pavilion(w,p)
 travelBeds(w)
}
