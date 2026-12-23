import {leaders,turnSigns,zoneSigns,loopSigns,garageDeparture,garageMerge} from './tunnelGuide.js'
import {zoneOf} from './roadKey.js'
import {electric} from '../driving/ev.js'
import {V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,smooth,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import * as T from 'three'
import {laneWidth,ringOffset,roadway,cuts,offset,outer,returnAt,exchange,apron,alignment,bend,levels,ends,collectorTurn,
 serviceLine,locate,gateU,gateRun,garageEntry,roadPath,carNetwork,vehiclePath,roadNames,sides} from './interchange.js'
export {roadPath} from './interchange.js'
import {nodes,carNodes} from '../../world/layout/plan.js'
import {lift} from '../../world/architecture/architecture.js'
const asphalt=0x404d56,concrete=0x7d9194,line=0xf1e8c8
function garage(w,n){
 const {x,z,code,id}=n,zone=w.visitor?zoneOf(n):code
 w.rect(-12,x,z,54.5,54.5);w.block(-12,x,z,6.1)
 const side=-Math.sign(z),depth=abs(z)>144?61.2:67.6
 const access=garageEntry(n),front=side===1?pi:0
 const outbound=(access.inside?-1:1)*(access.k===0?1:-1)
 const rnd=rng(43121+id)
 w.chunk('garage',code+' · 停车与充电',g=>{
  const f=(a,h,b,w,y,d,c,k=0)=>g.box(x+a,-12+h,z+b,w,y,d,c,k)
  f(0,-.26,0,56,.52,56,concrete,13)
  f(0,.016,0,5.2,.025,54,0x45867e,13)
  f(0,.02,0,54,.027,4.62,0x377a75,13)
  lift(g,x,z,-12,'P',n.name,'PARKING   •   '+(w.visitor?'Zone '+code[0]:code))
  for(let s of [-1,1]){
   f(s*27.6,2.56,0,.8,5.24,56,0xc6cbc7,13)
   f(s*27.15,1.6,0,.14,.82,56,teal)
   const walls=side===s?[[-28,-gateU-3.04],[-gateU+3.04,gateU-3.04],[gateU+3.04,28]]:[[-28,28]]
   for(let [lo,hi] of walls){
    const u=(hi+lo)*.5
    f(u,2.55,s*27.62,hi-lo,5.16,.77,0xb2bfba,13)
    f(u,1.59,s*27.17,hi-lo,.87,.16,teal)
   }
   for(let k of [8.5,22.5]){
    for(let j of [-1,1])for(let i=0;i<6;i++){
     const a=j*(7+i*3.2)
     if(side===s&&k===22.5&&i<=2)continue
     if(id===6&&k===22.5&&s===1&&j<0&&i>=3)continue
     f(a-1.58*j,.018,s*k,.115,.027,5.7,line)
     f(a,.02,s*k+2.88*s,3.18,.031,.109,line)
     if(rnd()<.73&&i!==3){
      w.instance('garage','car'+floor(rnd(0,5)),x+a,-12,z+s*k,1,pi*s/2,{dist:101})
      w.block(-12,x+a,z+s*k,1,2.2)
     }
     if(i===3){
      f(a,2.56,s*k,.74,5.14,.96,white,0)
      f(a,1.06,s*k,.8,1.34,1.02,brass,6)
      g.way({code:zone,title:w.visitor?n.name:'停车区',sub:'Parking',tone:'ink'},x+a,-9.43,z+s*k-s*.546,1.713,.429,s>0?pi:0)
      w.block(-12,x+a,z+s*k,.51,.53)
     }
     if(i%2===0){
      f(a,.73,s*(k+2.76),.52,1.43,.37,white,0)
      f(a,1.18,s*(k+2.76),.58,.27,.41,0x27ffc5,5)
      w.fixture(-12,x+a,z+s*(k+2.76),.301,.222)
     }
    }
   }
   f(s*3.12,.021,0,.22,.03,53,0xffcc70)
   for(let d=-23;d<25;d+=8)f(d,.02,s*15.44,3.1,.022,.133,line)
  }
  if(id===6&&!w.visitor)for(let j=0;j<2;j++){
   let u=-20.68+4.71*j
   f(u,2.5,20.93,4.55,5.1,6.39,0x59636a,6)
   f(u,1.61,17.66,3.71,3.17,.18,0x97a3a2,6)
   f(u,1.61,17.53,.054,3.11,.07,0x262e31)
   g.way({icon:'carLift',title:'车辆升降机',sub:'Car Lift',tone:'ink'},x+u,-8.5,z+17.51,2.362,.462,pi)
   w.block(-12,x+u,z+20.93,2.28,3.28)
  }
  // Each garage has two independent tubes. Keep both storage lengths
  // behind the garage gore so queuing cannot obstruct a through lane.
  const near=depth-14,far=depth-2.65
  const wall=(a,b,lo,hi)=>{
   const l=b-a,L=hi-lo,u=(a+b)*.5,v=side*(hi+lo)*.5
   f(u,2.51,v,l,5.13,L,0x97a4a3,13)
   if(l<L){
    f(u,1.42,v,l+.04,.45,L,teal)
    f(u,.76,v,l+.06,.055,L,0xffe7b2,5)
    f(u,.165,v,l+.29,.33,L,concrete,13)
   }
  }
  for(let s of [-1,1]){
   const a=s*gateU,t=(near+27.71)*.5,drive=s===outbound
   f(a,-.226,t*side,6.25,.452,near-27.63,asphalt,8)
   for(let sign of [-1,1]){
    const p=a+sign*3.14
    wall(p-.12,p+.12,27.91,near+.064)
    f(a+sign*2.66,.019,t*side,.127,.018,near-27.78,line)
   }
   f(s*14.14,-.219,side*(near+far)*.5,15.68,.437,far-near+.068,asphalt,8)
   wall(s*6.24-.115,s*6.24+.115,near,far)
   wall(s*21.98-.115,s*21.98+.115,near,far)
   wall(s*17.15-4.95,s*17.15+4.95,near-.127,near+.116)
   const v=side*27.02,u=drive?front:front+pi
   const data=drive?{title:'出口',sub:'Exit',tone:'exit',dir:'up'}:{title:n.name,sub:'Parking',code:zone,icon:'P',tone:'ink'}
   g.way(drive&&w.visitor?garageDeparture(n):data,x+a,-8.243,z+v,w.visitor?4.08:3.702,w.visitor?.882:.752,u,drive?null:{title:'入口专用',sub:'Entrance only',tone:'road'})
   if(drive)g.way(w.visitor?garageMerge(n):{title:access.inside?'右转汇入':'左转汇入',sub:'Merge',tone:'road',dir:access.inside?'right':'left'},
    x+a,-8.19,z+side*(near-3.85),w.visitor?4.07:3.417,w.visitor?.86:.744,u)
   for(let l of [-1,1]){
    f(a+l*1.44,4.54,v,.058,1.02,.058,steel,6)
    if(drive)f(a+l*1.24,4.56,side*(near-3.85),.046,1.02,.046,steel,6)
   }
   const arrow=drive?side:-side,b=side*(t-.64)
   f(a,.025,b,.16,.025,2.2,line)
   g.tri(V(x+a-.55,-11.96,z+b+arrow*.94),V(x+a+.55,-11.96,z+b+arrow*.94),V(x+a,-11.96,z+b+arrow*2.25),line)
   f(a,.027,side*(drive?near-2.45:31.3),4.45,.035,.28,line)
  }
 },{dist:164,roadbed:'parking'})
 w.chunk('garage',code+' · 车库结构顶板',g=>{
  g.box(x,-6.74,z,56.088,.44,56.086,0x536568,15)
  for(let l of [-1,1]){
   const a=x+gateU*l
   g.box(a,-6.83,z+side*(28+depth-14)*.5,6.52,.44,depth-41.91,0x536568,15)
   g.box(x+14.14*l,-6.83,z+side*(depth-8.28),15.83,.44,11.83,0x536568,15)
   for(let i of [-1,1])g.box(a+i*1.74,-7.29,z+side*(28+depth-3)*.5,.196,.12,depth-31,0xebfff1,5)
  }
  for(let j=-3;j<=3;j++){
   g.box(x,-7.16,z+8*j,55,.74,.41,concrete,13)
   g.box(x,-7.57,z+8*j,48,.095,.27,0xffeeb6,5)
  }
 },{cover:true,dist:156})
}


// All road meshes use the same stationing as carNetwork(), including the
// collector turnbacks. Roof and services can be hidden in the sectional view.
const amber=0xefaa5f,marine=0x46b5ae,ivory=0xfff5d5
function sidePoint(path,i,d,h=0){
 const p=path[Math.max(i-1,0)],q=path[Math.min(path.length-1,i+1)]
 let x=q.x-p.x,z=q.z-p.z
 // Half-turns end exactly parallel to the straight. The chord between
 // adjacent arc stations alone would leave a 30 mm wedge in the pavement.
 if(i===0||i===path.length-1){
  if(abs(x)<.012*abs(z))x=0
  if(abs(z)<.012*abs(x))z=0
 }
 const len=hypot(x,z)||1
 return P(path[i],-d*z/len,h,d*x/len)
}
export function arrow(g,p,q,r=1,c=line){
 const forward=q.clone().sub(p).normalize(),across=V(-forward.z,0,forward.x)
 const v=(a,b)=>P(p,0,.028,0).addScaledVector(forward,b*r).addScaledVector(across,a*r)
 g.quad(v(.074,-1.79),v(-.074,-1.79),v(-.074,.51),v(.074,.51),c)
 g.tri(v(.488,.259),v(-.488,.259),v(0,1.854),c)
}
export function gantry(g,p,heading,board,width=3.66,ht=.78,top=5.125,height=4.1){
 const a=Math.atan2(heading.x,-heading.z)
 g.way(board,p.x,p.y+height,p.z,width,ht,a)
 for(let s of [-1,1]){
  const x=p.x+cos(a)*s*width*.336,z=p.z+sin(a)*s*width*.336
  g.rod(V(x,p.y+height+ht*.5,z),V(x,p.y+top,z),.028,steel,6,5)
 }
}
export function bore(w,label,pts,options={}){
 const {accent=marine,expand=()=>0,gap=()=>false,local=false,signs=[],dist=210}=options
 const N=pts.length-1
 // Ramp and through lane have back-to-back retaining walls at a gore.
 // Recess the left skin into the branch and close both exposed ends.
 const divider=w.visitor&&options.arrows===true
 const span=(j,s)=>s*(2.7+expand(j,s)-(divider&&s<0?.047:0))
 const at=(j,s,extra,h=0)=>sidePoint(pts,j,span(j,s)-s*extra,h)
 const sheet=(g,h,c,k=0)=>g.grid(1,N,(u,v,i,j)=>at(j,i===0?-1:1,0,h),c,k)
 w.chunk('roads',label,g=>{
  if(divider)for(let j of [0,N]){
   const lip=at(j,-1,0),tail=at(j,-1,-.066)
   g.quad(lip,P(lip,0,5.29,0),P(tail,0,5.29,0),tail,accent,6)
   g.rod(lip,P(lip,0,5.29,0),.062,steel,6,8)
   for(let b of [.956,1.551,2.146])g.rod(P(lip,0,b,0),P(lip,0,b+.316,0),.068,ivory,27,8)
  }
  const first=g.u.length
  sheet(g,0,local?0x42515a:asphalt,8)
  if(w.visitor){
   // Asphalt uses world coordinates. Store lateral metres and the road
   // type in the otherwise unused UV pair for the detailed cutaway.
   const type=options.plan?(options.plan.shared?2:3):options.arrows?4:5
   for(let j=0;j<=N;j++)for(let i=0;i<=1;i++){
    const u=first+4*j+2*i
    g.u[u]=span(j,i===0?-1:1)
    g.u[u+1]=type
   }
  }
  sheet(g,-.30,0x5d7076,13)
  for(let s of [-1,1]){
   let band=(a,b,y,h,c,k=0)=>{
    for(let j=0;j<N;j++){
     if(gap(j,s))continue
     g.quad(at(j,s,a,y),at(j,s,b,h),at(j+1,s,b,h),at(j+1,s,a,y),c,k)
    }
   }
   band(0,0,-.31,5.295,0x969fa0,13)
   band(.016,.016,1.274,1.691,accent)
   band(.02,.02,1.205,1.26,ivory,5)
   band(.038,.038,3.812,3.933,0x576972,6)
   band(.353,.353,.001,.41,concrete,13)
   band(.353,0,.41,.41,0xb7bcb5,13)
   band(.55,.68,.013,.013,line)
   for(let j=1;j<N;j+=8){
    if(gap(j,s))continue
    const a=at(j,s,.357,.296),b=at(min(j+1,N),s,.357,.296)
    g.rod(a,b,.033,ivory,5,5)
    if(j%32===1){
     const c=at(j,s,.06,1.02),d=at(j,s,.06,3.52)
     g.rod(c,d,.052,0x566770,6,5)
     g.rod(at(j,s,.105,1.96),at(j,s,.105,2.54),.038,0xe4edeb,5,5)
    }
   }
   if(options.arrows){
    for(let j=3;j<N-1;j+=4){
     const k=j+1
     g.rod(at(j,s,.056,1.22),at(k,s,.056,1.47),.045,ivory,5,4)
     g.rod(at(j,s,.056,1.76),at(k,s,.056,1.47),.045,ivory,5,4)
    }
   }
  }
  if(!options.arrows&&!options.dual){
   for(let j=13;j<N-2;j+=46)arrow(g,pts[j],pts[j+1],.91)
  }
  if(options.mark)options.mark(g)
 },{dist,portal:options.portal,roadbed:options.portal?'portal':local?'collector':options.arrows?'ring':'arterial',plan:options.plan})
 w.chunk('roads',label+' · 顶板',g=>{
  sheet(g,5.276,0x394b55,15)
  for(let s of [-1,1]){
   let lum=(d,c,width,y,k)=>g.grid(1,N,(u,v,i,j)=>at(j,s,d+(u-.5)*width,y),c,k)
   lum(1.24,steel,.393,5.075,6)
   lum(1.24,local?0xffeac0:0xedfff9,local?.116:.151,5.046,5)
   lum(.28,0x262f38,.38,5.12,6)
  }
  for(let j=3;j<N-1;j+=11){
   g.rod(at(j,-1,0,5.194),at(j,1,0,5.194),.081,concrete,6,5)
   if(expand(j,1)>2.4||expand(j,-1)>2.4)g.rod(sidePoint(pts,j,0,5.014),sidePoint(pts,j+1,0,5.014),.067,0xfbe8c4,5,6)
  }
  for(let [i,board,x=0,stage] of signs){
   const p=sidePoint(pts,i,x),heading=pts[i+1].clone().sub(pts[Math.max(0,i-1)])
   if(stage){
    const wide=options.dual&&(options.portal||x===laneWidth*.5)
    const h=board.parkingDirectory?1.453:board.lanes?.length===2?wide?1.47:1.372:1.076
    const width=wide?7.54:4.56
    gantry(g,p,heading,board,width,h,5.125,4.105)
    ;(w.roadSigns??=[]).push({label,stage,board,p,heading:heading.normalize(),i,x,width,h})
   }else gantry(g,p,heading,board)
  }
 },{cover:true,dist,portal:options.portal})
}
const destinations=[
 ['会展北路','Expo North','E1'],['南汊','South Inlet','E3'],
 ['坞区西路','Dock West','W2'],['学园路','Campus','N1']
]
const ringSigns=[
 {title:'转往南行',sub:'Southbound',code:'B2',dir:'right',tone:'road'},
 {title:'转往西行',sub:'Westbound',code:'B1',dir:'right',tone:'road'},
 {title:'转往北行',sub:'Northbound',code:'B2',dir:'right',tone:'road'},
 {title:'转往东行',sub:'Eastbound',code:'B1',dir:'right',tone:'road'}
]
// The through lanes keep their centre lines across all four exchanges.
// Paint the ring and garage taps on the outer edge of the adjacent lane.
function boulevard(w,k,signs,accent){
 const end=ends(k),title=roadNames[k]
 const stripe=(g,a,b,v,width=.124)=>{
  if(b-a<.01)return
  g.strip([locate(k,a,v),locate(k,b,v)],width,line,0,0,.012)
 }
 const dashed=(g,a,b,v)=>{
  for(let u=a;u<b-.1;u+=6)stripe(g,u,min(b,u+2.87),v)
 }
 for(const section of roadway(k).sections){
  const {a,b,branchSide:s,enter,leave,branch,shared,expand}=section
  const mark=g=>{
   const paint=(u,v,t=0,size=.92)=>arrow(g,locate(k,u,v),locate(k,u+1,v+t),size)
   // One unbroken lane stripe through each short garage split / merge.
   if(s&&!shared)stripe(g,a,b,laneWidth*.5)
   else dashed(g,a,b,laneWidth*.5)
   for(let u=-end+21;u<end-4;u+=49){
    if(u<a||u>=b)continue
    if(shared&&(abs(u+56)<8||abs(u-16)<8))continue
    if(s&&!shared&&abs((a+b)/2-u)<17)continue
    for(let v of [0,laneWidth])paint(u,v)
   }
   if(shared){
    const centre=laneWidth+offset*.5
    // Only the driver beside the broken stripe can change lanes here.
    for(let t of [-1,1]){
     const v=centre+t*.126,x=t>0?-62:10
     stripe(g,-exchange,x,v)
     dashed(g,x,x+52,v)
     stripe(g,x+52,exchange,v)
     paint(x+6,t>0?ringOffset:laneWidth,-t*.47,.943)
    }
    for(let u of [-30,4,52])paint(u,ringOffset)
    for(let u of [-56,16])paint(u,0)
   }else if(s){
    const near=s<0?0:laneWidth,v=near+s*offset*.5
    // Start paint when there is enough pavement for the whole stripe.
    dashed(g,leave?a:b-30,leave?a+30:b,v)
    if(enter)paint(b-6,branch,0,.84)
    else paint(a+6,branch,-s*.493,.84)
    paint((a+b)*.5,s<0?laneWidth:0)
   }
  }
  bore(w,title,alignment(k,a,b),{accent,expand,dual:true,mark,
   plan:{k,a,shared,branchSide:s},
   signs:signs.filter(([i])=>i-end>=a&&i-end<b).map(([i,...rest])=>[i-end-a,...rest]),
   gap:(i,s)=>k===1&&s===-1&&i+a>=53&&i+a<95})
 }
}
function arterial(w,k){
 const widen=w.visitor?laneWidth:0
 const y=levels(k),end=ends(k),accent=k%2?marine:amber
 const centre=u=>locate(k,u),title=roadNames[k]
 const [text,sub,code]=destinations[k]
 const signs=w.visitor?leaders(k):[
  [end-132,{...ringSigns[k],note:'200 m'}],
  [end+8,ringSigns[k],offset],
  [end+8,{title:text,sub,code,dir:'up',tone:'road'}],
  [end+end-49,{title:text,sub,code,dir:'up',tone:'road'}]
 ]
 if(!w.visitor&&!(k%2)){
  signs.push([end-292,{title:(k?'D':'A')+' 区车库',sub:'Local parking',dir:'left',tone:'road'}])
  signs.push([end+221,{title:(k?'C':'B')+' 区车库',sub:'Local parking',dir:'right',tone:'road'}])
 }
 if(w.visitor)boulevard(w,k,signs,accent)
 else{
  const mark=g=>{
   const stripe=(a,b,v,w=.114)=>g.strip([locate(k,a,v),locate(k,b,v)],w,line,0,0,.012)
   // Exit first (left), then enter (right). Two one-sided broken lines
   // and a solid buffer encode the same ordering as the route graph.
   for(let s of [-1,1]){
    const v=offset*.5+s*.126
    stripe(-exchange,s===1?-62:10,v)
    stripe(s===1?-10:62,exchange,v)
    for(let m=10;m<=58;m+=6)stripe(-s*(m+2.92),-s*m,v)
    const a=s===1?-56:16
    const v0=s===1?offset:0
    arrow(g,locate(k,a,v0),locate(k,a+1,v0-s*.48),.968)
   }
   for(let u of [-37,1,55])arrow(g,locate(k,u,offset),locate(k,u+1,offset),.956)
   if(k%2)return
   for(let s of [-1,1])for(let a of [-1,1]){
    const z=s>0?returnAt:outer
    for(let d=0;d<apron-10;d+=6){
     const u=a*(z-s*d),v=s*offset*.5
     g.strip([locate(k,u,v),locate(k,u-a*s*2.81,v)],.147,line,0,0,.015)
    }
    const start=a*z
    arrow(g,locate(k,start,s*offset),locate(k,start+1,s*offset),.75)
   }
  }
  const stops=k%2?[-end,-exchange,exchange,end]:[-end,...cuts,end]
  for(let j=1;j<stops.length;j++){
   const a=stops[j-1],b=stops[j],common=a===-exchange
   function expand(i,s){
    if(common)return s===1?offset:0
    if(a!==-returnAt&&a!==outer)return 0
    const from=(a===-returnAt?1:-1)===s
    return offset*smooth(clamp(1-(from?i:b-a-i)/apron))
   }
   bore(w,title+' · '+sides[k],alignment(k,a,b),{accent,expand,
    signs:signs.filter(([i])=>i-end>=a&&i-end<b).map(([i,...rest])=>[i-end-a,...rest]),
    mark:common?mark:null,gap:(i,s)=>k===1&&s===-1&&i+a>=53&&i+a<95})
  }
 }
 const ramp=samples(128,t=>bend(k,t,widen))
 bore(w,title+' · 换层匝道',ramp,{arrows:true,accent,signs:w.visitor?turnSigns(k,ramp.length-1):[[26,{title:'内环',sub:'Ring',tone:'road',dir:'up',note:'35 km/h'}]]})
 if(k%2)return
 for(let inside of [false,true]){
  const a=inside?returnAt:outer,row=inside?(k?'C':'B'):(k?'D':'A')
  const name=row+' 区 · 单向集散道'
  const gates=carNodes.map(id=>nodes[id]).filter(n=>n.code[0]===row).map(n=>[n,garageEntry(n).u])
  const line=samples(2*a,(_,j)=>serviceLine(k,inside,j-a))
  let gap=(j,s)=>s===(inside?1:-1)&&gates.some(([,u])=>{
   const d=abs(j+.5-a-u)
   return d>6.28&&d<22
  })
  const signs=w.visitor?zoneSigns(k,inside):gates.map(([n,u])=>[a+u-54,{title:n.name,code:n.code,sub:'Parking',tone:'road',dir:inside?'right':'left'}])
  if(!w.visitor)signs.push([2*a-34,{title:'接入主路',sub:'Merge',tone:'road',dir:'up'}])
  bore(w,name,line,{local:true,accent:inside?0x3c8889:0xb87146,gap,signs})
  if(inside)for(let s of [-1,1]){
   bore(w,name+(s>0?' · 驶入':' · 汇出'),samples(134,t=>collectorTurn(k,s,t,widen)),{local:true,accent:0x3c8889,
    signs:w.visitor?loopSigns(k,s>0,134):[[76,s>0?{title:row+' 区车库',sub:'Local parking',dir:'up',tone:'road'}:
     {title:'前方汇入',sub:'Merge ahead',dir:'up',tone:'road'}]]})
  }
 }
}
function gallery(w){
 w.rect(-20,150.81,74,8.82,41.1)
 w.chunk('roads','会展东路 · 隧道观览廊',g=>{
  g.box(151,-20.157,74,8.74,.31,42,0x6a716f,22)
  g.box(155.37,-17.38,74,.24,5.24,42,0x82999e,13)
  for(let z of [53,95])g.box(150.95,-17.38,z,8.97,5.24,.27,0x89989e,13)
  for(let z=53;z<95;z+=6){
   g.box(146.88,-17.44,z,.126,5.19,.143,steel,6)
   g.box(146.914,-17.58,z+3,.059,4.86,5.87,0x5b8185,1)
   g.box(154.94,-16.67,z+3,.12,.29,5.94,0xffeccc,5)
  }
  g.box(147.05,-19.03,74,.084,.068,42,0xa8b4ad,6)
  g.box(147.5,-19.991,74,.29,.018,42,0xcb9947,13)
  g.way({title:'会展东路',sub:'Southbound',code:'B2',tone:'ink'},155.22,-17.85,74,4.14,.9,pi/2)
 })
 w.chunk('roads','观览廊顶板',g=>g.box(150.98,-14.62,74,8.99,.22,42,deep,15),{cover:true})
}

export function infrastructure(w){
 const colors=[0xd9dddb,0x236f66,0x39536a,0xcf9146,0x9e4136]
 colors.forEach((c,i)=>w.template('car'+i,g=>electric(g,i,c)))
 for(let id of carNodes)garage(w,nodes[id])
 for(let k=0;k<4;k++)arterial(w,k)
 gallery(w)
 w.chunk('roads','设备层背景',g=>{
  g.box(0,-23.946,0,744,.6,744,0x13242a)
  // A structural opening through the services plenum spans the entire deep atrium.
  const slab=(x0,x1,z0,z1)=>g.box((x0+x1)/2,-6.18,(z0+z1)/2,x1-x0,.64,z1-z0,0x344146,15)
  slab(-350,350,-350,-109);slab(-350,350,-83,350)
  slab(-350,100.77,-109,-83);slab(122.43,350,-109,-83)
 },{cover:true})
 const route=roadPath(w.visitor?laneWidth:0);w.road=route
 w.network=carNetwork(!!w.visitor);w.marketDrive=w.network.route(9,9);w.traffic=[]
 function mobile(name,i){
  let obj=w.add(new T.Mesh(w.protos.get('car'+i%5).geo,w.material('main')),'roads',name+' '+i,{dynamic:true,vehicle:true})
  obj.rotation.order='YXZ';w.traffic.push(obj)
  return obj
 }
 for(let i=0;i<16;i++){
  let carObj=mobile('环行电动汽车',i)
  carObj.userData.track=t=>route.at(t*13.5+i*route.L/16)
  w.ticks.push(t=>{
   w.trafficTime=t
   let p=carObj.userData.track(t),dir=carObj.userData.track(t+.074).sub(p)
   carObj.position.copy(p);carObj.rotation.order='YXZ'
   carObj.rotation.y=-Math.atan2(dir.z,dir.x);carObj.rotation.z=Math.asin(dir.normalize().y)
  })
 }
}
