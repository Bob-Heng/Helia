import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {Walker} from '../../transport/walking/walk.js'
import {shopNames,shopFrame} from '../commerce/shops.js'
import {lineHit,within} from '../../core/polygon.js'
import {placementExclusions} from '../layout/plan.js'
const steel2=0x4a4d4a,cream2=0xf1dfbf,rim=0x98794c,wood2=0x804934,oak=0xbe834c,black=0x292524,marigold=0xe39b28
function chair(g,x,z,s,c){
 g.cyl(x,.463,z,.247,.073,c,4,10,.252)
 for(let a of [-1,1])for(let t of [-1,1])g.rod(V(x+.198*a,0,z+.19*t),V(x+a*.123,.471,z+.138*t),.032,steel2,6,5)
 for(let t of [-1,1])g.rod(V(x+.136*s,.432,z+t*.154),V(x+.269*s,.859,z+t*.175),.025,steel2,6,5)
 g.box(x+.242*s,.819,z,.077,.214,.419,c,4)
}
function terrace(g,j){
 let c=[0x1c7664,0xc6502d,0xd89d38,0xe8d7b4][j]
 let top=j===3?0xf0e1be:0xaf7043
 g.cyl(0,.049,0,.33,.088,black,6,12)
 g.cyl(0,.42,0,.068,.747,steel2,6,7)
 g.cyl(0,.792,0,.557,.074,top,j===3?23:4,20)
 for(let s of [-1,1]){
  g.cyl(s*.31,.844,0,.168,.025,0xe9cfa1,13,13)
  g.ball(s*.32,.911,.041,.083,.053,.107,s>0?0xc88037:0xc6532a,16,8,4)
  g.cyl(.18*s,.944,-.22*s,.052,.21,cream2,0,9,.078)
  g.cyl(.18*s,1.05,-.22*s,.071,.013,0x5c3527,0,9)
 }
 if(j===3){
  g.cyl(0,.937,0,.078,.234,0x526461,13,10)
  for(let i=0;i<6;i++){
   let a=tau*i/6,q=V(.094*cos(a),1.239+.07*sin(3.4*i),.099*sin(a))
   g.rod(V(0,.944,0),q,.009,0x528036,9,4)
   g.ball(q.x,q.y,q.z,.048,.049,.046,0xe56c39,16,6,4)
  }
 }else{
  g.cyl(0,1.92,0,.041,2.17,wood2,4,7)
  for(let i=0;i<10;i++){
   const p=(u,v)=>polar(V(0,3.01,0),.06+1.578*v,tau*(i+u)/10,-.66*v**.8+.114*v*v)
   let col=(j!==0&&i%2===0)?cream2:c
   g.grid(4,3,p,col,28)
   g.tri(V(0,3.01,0),p(0,1),p(.03,1),wood2,4)
   g.quad(p(0,1),p(1,1),P(p(1,1),0,-.151,0),P(p(0,1),0,-.151,0),col,28)
   g.rod(V(0,2.33,0),p(0,.63),.025,rim,6,5)
  }
  g.cyl(0,3.04,0,.074,.16,rim,4,7)
 }
}
export function bicycle(g,color=0x228980,moving=false){
 // +Z forward, fork rake, rims, chain, luggage rack, frame, saddle and swept handle bar.
 for(let s of [-1,1]){
  let Z=s*.548,p=t=>V(0,.347+.328*sin(t*tau),Z+.328*cos(t*tau))
  g.tube(samples(20,p),.032,black,6,5,true)
  g.tube(samples(16,t=>V(0,.347+.298*sin(t*tau),Z+.298*cos(t*tau))),.016,0xaeb1a9,6,4,true)
  for(let i=0;i<5;i++)g.rod(p(i/10),p(.5+i/10),.007,steel2,6,3)
  g.rod(V(.07,.35,Z),V(-.07,.35,Z),.031,rim,6,6)
 }
 let o=V(0,.307,0),a=V(0,.84,-.14),b=V(0,.817,.394),c=V(0,.37,-.548),d=V(0,.348,.548)
 for(let [p,q] of [[a,o],[b,o],[o,c],[a,c],[b,d],[a,b]])g.rod(p,q,.032,color,6,6)
 g.rod(a,P(a,0,.089,0),.031,steel2,6,5)
 g.ball(0,.945,-.141,.111,.045,.15,black,6,7,4)
 g.rod(b,P(b,0,.243,-.054),.031,steel2,6,5)
 g.rod(V(-.262,1.074,.36),V(.262,1.074,.36),.022,steel2,6,5)
 for(let s of [-1,1]){
  g.box(s*.207,1.074,.36,.119,.06,.066,black,6)
  if(!moving)g.rod(P(o,0,.15*s,0),P(o,.18*s,.15*s,0),.024,black,6,5)
 }
 g.box(0,.765,-.532,.242,.032,.438,oak,4)
}

function cart(g,kind){
 let [name,c,b]=[['~6 果鲜|CITRUS',0x207456,'#27664e'],['~4 手冲咖啡|brewed',0xb65b36,'#4d3527'],['~2 花市|flora',0xd68669,'#783d41'],['~7 翻页|READ',0x3f6c79,'#2c4959']][kind]
 g.box(0,.596,0,2.77,.821,1.21,c,4)
 g.box(0,1.012,0,2.94,.116,1.36,oak,4)
 g.box(0,.271,.613,2.81,.159,.09,wood2,4)
 g.sign(name,0,.657,.618,1.73,.47,0,'#fcf8d5',b)
 g.sign(name,0,.657,-.618,1.73,.47,pi,'#fcf8d5',b)
 for(let s of [-1,1]){
  for(let t of [-1,1]){
   g.cyl(s*1.217,1.67,t*.47,.049,2.322,oak,4,7)
   let p=u=>V(1.17*s+.215*cos(tau*u),.229+.215*sin(tau*u),t*.59)
   g.tube(samples(15,p),.032,black,6,5,true)
   for(let j=0;j<4;j++)g.rod(p(j/8),p(.5+j/8),.014,rim,6,4)
  }
  for(let i=0;i<11;i++){
   let x=(i-5)*.315
   const p=(u,v)=>V(x+.315*(u-.5),2.991-.52*v,s*1.013*v)
   let k=i%2===0?c:cream2
   g.quad(p(0,0),p(1,0),p(1,1),p(0,1),k,28)
   g.box(x,2.362,s*1.013,.315,.232,.04,k,28)
  }
  g.box(0,2.481,.73*s,3.43,.088,.086,0xffd69c,5)
 }
 if(kind===1){
  g.box(-.53,1.35,0,.696,.57,.55,0x404e4c,6)
  g.box(-.53,1.439,.303,.64,.151,.066,0xce8b45,6)
  for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)g.cyl(.191+i*.191,1.161+.067*j,.12,.074,.155,white,0,8,.092)
 }else{
  let palette=[0xe9ad21,0x8fbb43,0xcf4933,0xf47c2a,0x783551]
  for(let j=0;j<5;j++){
   let x=(j-2)*.532
   g.box(x,1.143,.07,.496,.179,.844,kind===3?wood2:0xc68e56,4)
   for(let i=0;i<8;i++){
    let z=(floor(i/2)-1.56)*.191,t=x+(i%2-.5)*.208
    if(kind===3)g.box(x,1.28+.031*(i%3),i*.089-.24,.336,.261,.076,[0x78463a,0x4e6e5f,0xe4cd91,0x866747][(i+3*j)%4],0)
    else if(kind===2){
     let q=V(t+.071*sin(i),1.476+.208*cos(i*6.92+j),z)
     g.rod(V(x,1.21,z),q,.016,0x407644,9,4)
     g.ball(q.x,q.y,q.z,.106,.119,.081,palette[j],16,6,4)
    }else g.ball(t,1.294,z,.111,.104,.108,palette[j],16,6,4)
   }
  }
 }
}

function service(w){
 for(let j=0;j<4;j++){
  w.template('露台座椅 '+j,g=>{for(let s of [-1,1])chair(g,.786*s,0,s,j%2?wood2:[0x1c7664,0xc6502d,0xd89d38,0xe8d7b4][j])})
  w.template('露台 '+j,g=>terrace(g,j))
  w.template('推车 '+j,g=>cart(g,j))
 }
 w.template('单车点',g=>{
  g.box(0,.113,0,3.68,.201,.62,zinc,6)
  for(let j=0;j<4;j++){
   let x=(j-1.5)*.923,color=[0x379586,0xd59734,0x8c4837,0x379586][j]
   g.cyl(x,.59,.62,.067,1.181,steel2,6,7)
   g.box(x,.548,.645,.163,.717,.226,rim,6)
   g.box(x,1.181,.62,.113,.119,.192,0xbaf761,5)
   if(j!==2){
    let start=g.p.length
    bicycle(g,color)
    for(let k=start;k<g.p.length;k+=3){
     g.p[k]+=x+.111;g.p[k+2]-=.361
    }
   }
  }
 })
 for(let j=0;j<10;j++)w.template('小黑板 '+j,g=>{
  for(let t of [-1,1])for(let s of [-1,1])g.rod(V(.371*s,0,.293*t),V(.371*s,1.14,.027*t),.037,oak,4,4)
  g.box(0,.68,0,.733,.85,.156,wood2,4)
  for(let s of [-1,1]){
   let z=s*.084
   g.box(0,.67,z,.663,.773,.033,0x22372f,6)
   g.sign('^Q'+j,0,.67,z+.021*s,.614,.731,s<0?pi:0,'','')
   for(let t of [-1,1])g.rod(V(.318*t,1.038,z),V(.318*t,1.038,z+.024*s),.013,0xd4af80,6,8)
  }
 })
 w.template('橡木种植箱',g=>{
  g.box(0,.349,0,2.42,.674,.792,0xb87d4a,4)
  g.box(0,.71,0,2.52,.122,.86,steel2,6)
  for(let i=0;i<18;i++)g.box((i-8.5)*.133,.331,.413,.114,.614,.041,i%4?oak:wood,4)
  g.box(0,.772,0,2.31,.06,.75,0x4c6737,2)
 })
}
const zinc=0x364743
function streetbox(w){
 const r=rng(69701),guide=new Walker(w)
 const reserved=[...placementExclusions.filter(a=>a.y===0),...w.lifts,...w.steps.map(({x,z})=>({x,z})),...w.crossingCurves.flatMap(a=>[a[0],a.at(-1)])]
 const busy=[]
 const avoid=(x,z,radius)=>{
  if(guide.valid(x,z,0)!==0||reserved.some(p=>hypot(p.x-x,p.z-z)<radius+2.67))return true
  if(busy.some(p=>hypot(p.x-x,p.z-z)<radius+p.r+.18))return true
  if(w.steps.some(p=>p.y===0&&lineHit(x,z,[p.x,p.z],[p.x+p.dx*p.len,p.z+p.dz*p.len],p.half+radius+.24)))return true
  if(w.slopes.some(p=>abs(x-p.box.x)<p.box.d+2&&abs(z-p.box.z)<p.box.d+2&&p.route.some(q=>(q.x-x)**2+(q.z-z)**2<(p.half+radius+1)**2)))return true
  for(let k=0;k<8;k++)if(guide.valid(x+cos(pi*k/4)*radius,z+sin(pi*k/4)*radius,0)!==0)return true
  if(radius>.55&&w.entries.some(t=>lineHit(x,z,[t.p.x+t.depth*sin(t.a),t.p.z-t.depth*cos(t.a)],[t.p.x-3.42*sin(t.a),t.p.z+3.42*cos(t.a)],radius+1.14)))return true
  return false
 }
 function site(key,x,z,a,R,dist=124,body=R*.83,Y=.081){
  if(avoid(x,z,R))return false
  w.instance('park',key,x,Y,z,1,-a,{dist})
  busy.push({x,z,r:R})
  if(body>0)w.block(0,x,z,body)
  return true
 }
 const table=(p,a,j)=>{
  if(!site('露台 '+j,p.x,p.z,a,j===3?1.06:1.564,116,1.02))return
  w.instance('park','露台座椅 '+j,p.x,.081,p.z,1,-a,{dist:116})
  for(let s of [-1,1])if(r()<.815){
   let q=polar(p,s*.786,a)
   w.activity.push({x:q.x,z:q.z,y:0,h:.081,angle:-a-s*pi/2,mode:'cafe'})
  }
 }
 const pushcart=(x,z,a,j)=>{
  if(!site('推车 '+j,x,z,a,1.69,155,1.13))return
  let f=shopFrame(null,V(x,0,z),a)
  let p=f.map(.254,0,-1.03)
  w.activity.push({x:p.x,z:p.z,y:0,h:.084,angle:-a,mode:'serve'})
  for(let i=0;i<2;i++){
   let q=f.map(i?.753:-.47,0,1.29+r(-.082,.24))
   w.activity.push({x:q.x,z:q.z,y:0,h:.093,angle:pi-a+.22*i,mode:'shop'})
  }
 }
 const bed=(x,z,a)=>{
  // Leave a full landing in front of the garden stairs.
  if(abs(abs(x)-144)<5.173&&abs(abs(z)-72)<25.576)x+=Math.sign(x-144*Math.sign(x))*(7.295-abs(abs(x)-144))
  if(!site('橡木种植箱',x,z,a,1.25,142,.841))return
  w.instance('park','flowers',x,.88,z,.826,-a,{dist:117})
  for(let d of [-1,0,1]){
   let q=polar(V(x,0,z),.701*d,a)
   w.instance('park','shrub',q.x,.881,q.z,.642,d,{dist:123})
  }
 }
 for(let [cx,cz,a,n,step] of [
  [-163,139,.04,3,6.91],[-63,139,.06,3,6.8],[137,140,.242,4,7.65],[214,147,.104,4,7.54],[-192,-119,-.27,4,7.41],
  [-609,-65,.03,7,8.37],[-506,-64,.034,6,8.35],[-941,-67,-.34,4,8.71],[-537,98,.112,6,9.52],[-690,-154,.03,3,8.43],
  [868,-73,pi*.49,3,6.11],[891,-91,pi*.5,4,6.02],[864,-39,pi*.45,3,6.54],[938,-110,.163,4,6.19],
  [455,253,.021,6,6.87],[519,52,.215,6,8.314],[619,-18,pi*.5,4,7.61],[659,-19,pi*.5,4,7.46],
  [-92,-752,-pi*.5,4,7.09],[89,-760,pi*.5,4,8.67],[16,-469,pi*.5,5,8.67],[402,-519,-.24,4,6.3],
  [53,52,1.48,4,5.64],[-246,129,.176,4,6.6],[-102,234,.53,3,6.63],[-51,186,.54,3,6.54]
 ]){
  for(let i=0;i<n;i++){
   let x=cx+cos(a)*i*step,z=cz+sin(a)*i*step
   if(i%3===0)pushcart(x,z,a,(n+i)%4)
   else table(V(x,0,z),a+.13*sin(i),(i+n)%4)
  }
 }

 for(let s of w.stalls){
  let {x,z,kind,a,walk,w:width}=s
  const {map}=shopFrame(null,V(x,0,z),a)
  let id=shopNames[kind][3],permit=s.pavement??id,cafe=permit===0||permit===1,food=permit===6
  if(!walk){
   let p=map(.08,0,r(2.34,3.27))
   if(cafe&&r()<.76)table(p,a+.089,floor(r(0,4)))
   else if(food&&r()<.44)pushcart(p.x,p.z,a,floor(r(0,4)))
   else if(r()<.25)bed(p.x,p.z,a)
  }
  let q=map(width*.337,0,1.42)
  if(cafe||food||r()<.31){
   r() // preserve the established spacing of street furniture
   let chalk=kind===33?6:kind===7?9:[17,38].includes(kind)?2:[0,29,73].includes(kind)?0:
    [19,40,75,14,71,50,39].includes(kind)?8:id===6?4:id===0?1:id===1?3:[11,34,43].includes(kind)?5:7
   site('小黑板 '+chalk,q.x,q.z,a+.32,.49,64,.33)
  }
  if(r()<.63){
   let q=map(-width*.28,0,1.34)
   site('外摆 · 香草',q.x,q.z,a,.371,78,.27)
  }
 }
 for(let [x,z,a] of [[-174,202,.04],[-179,87,0],[-183,89,0],[-200,154,1.42],[208,199,.08],[212,199,.08],[143,82,0],[-40,64,.07],[-51,109,.13],[55,-187,.29],[39,-95,-.04],[-166,-176,0],[175,-82,-.06],[224,-221,.31],[93,224,.73],[-93,228,0],[19,-288,1.46],[-22,-250,pi*.5],[201,272,.02],[-209,-80,1.59],[245,-125,-.31],[-246,203,0],[-269,130,0],[-241,-104,.07],[-632,97,0],[-636,97,0],[-610,97,0],[-484,86,0],[-457,82,0],[-750,-134,1.1],[-805,-149,.23],[-737,-49,-.01],[-654,-165,.21],[-646,-165,.21],[-646,-277,0],[-809,134,.17],[452,254,0],[608,93,0],[668,96,0],[763,35,.22],[885,6,1.09],[927,-118,-.12],[812,-128,.28],[868,72,.19],[856,-21,.03],[-435,-485,.25],[-182,-676,1.4],[-257,-548,.3],[42,-461,1.37],[47,-687,0],[-47,-674,0],[224,-541,0],[298,-653,.04],[371,-569,1.4],[409,-520,.36],[484,-558,1.12]])site('单车点',x,z,a,2.19,121,1.713)
 w.activitySites=busy
}
export function outdoors(w){service(w);streetbox(w)}
