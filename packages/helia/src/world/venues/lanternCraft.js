// Lantern mending and tea service share the approach to the old pilot tower.
// Every attachment is dimensioned in metres relative to the eave and table.
import {V,P,polar,samples,tint,rng,mix,pi,tau,cos,sin,round,abs} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const oak=0x805232,tea=0x604224,reed=0xbe8e56,cane=0xdab178,cream=0xe0cb9e,brick=0x974533,glaze=0x32695c,
 iron=0x373930,ink=0x43372a,bronze=0xb38858,brass=0xe3ae67,paper=0xffecca,ginger=0xdb8137
function stock(w){
 for(let j=0;j<5;j++)w.template('灯会 · 纸灯 '+j,g=>{
  const height=[.633,.594,.526,.693,.537][j],R=[.318,.271,.301,.222,.292][j]
  const color=[cane,0xbc4a2d,0xe6a43a,0xf6c37f,0x5c8671][j]
  const profile=(t,h,dr=0)=>{
   const m=R*(.521+.479*sin(h*pi)**(j===3?.41:.831))+dr
   return V(m*cos(t*tau),.059+height*h,m*sin(t*tau))
  }
  if(j!==0)g.grid(24,14,(t,h)=>profile(t,h),color,27,true)
  for(let k=0;k<12;k++)g.tube(samples(16,t=>profile(k/12,t,.005)),j===0?.011:.0056,j===0?reed:tint(color,.739),4,5)
  for(let k=1;k<9;k++){
   const p=profile(0,k/9,.004)
   g.ring(0,p.y,0,p.x,.0047,j===0?reed:tint(color,.818),4,19,1,4)
  }
  for(let h of [.042,height+.069]){
   g.cyl(0,h,0,R*.571,.062,oak,4,17)
   g.ring(0,h,0,R*.575,.008,brass,6,17,1,4)
  }
  g.tube(samples(12,t=>V(R*.452*cos(pi*t),height+.083+R*.452*sin(pi*t),0)),.009,iron,6,6)
 })
 w.template('灯会 · 盖碗',g=>{
  for(let i of [0,1]){
   let c=i===0?0xcad9c3:0xe3dccc,x=(i-.5)*.219
   g.cyl(x,.016,0,.086,.029,c,0,21,.098)
   g.cyl(x,.062,0,.048,.081,c,0,24,.079)
   g.cyl(x,.118,0,.073,.041,c,0,22,.035)
   g.cyl(x,.146,0,.014,.022,glaze,0,14,.021)
   for(let h of [.037,.079,.103])g.ring(x,h,0,h<.05?.055:h>.1?.077:.069,.003,glaze,0,21,1,5)
  }
 })
 w.template('灯会 · 紫砂',g=>{
  g.ball(0,.091,0,.157,.091,.131,brick,13,17,11)
  g.cyl(0,.176,0,.084,.02,tea,13,16,.072)
  g.ball(0,.203,0,.033,.021,.023,brick,13,13,7)
  g.tube(samples(14,t=>V(.129+.117*sin(t*pi),.09+.077*cos(pi*t),0)),.016,tea,13,9)
  g.tube(samples(12,t=>V(-.105-.167*t,.078+.113*t*t,0)),t=>.043-.024*t,brick,13,9)
 })
}
function kiosk(w,g,x,z,slope,j){
 const a=pi+slope,{map,box,sign}=shopFrame(g,V(x,0,z),a),R=j?3.949:3.701
 const pale=j?0x486a53:0xad4d32
 const roof=(u,v,dy=0)=>{
  const t=u*2-1,k=v*2-1
  return map((R+.565)*t,3.67+1.202*(1-abs(k))**1.763+.543*t**4*k**2+dy,k*2.641)
 }
 for(let side of [-1,1]){
  for(let u of [-1,1]){
   const p=map(side*(R-.193),.058,1.82*u)
   g.cyl(p.x,1.98,p.z,.139,3.883,tea,4,10)
   g.cyl(p.x,.247,p.z,.238,.414,0x9b856e,13,10)
   g.cyl(p.x,.513,p.z,.168,.124,bronze,6,10)
   w.block(0,p.x,p.z,.242)
   g.rod(P(p,0,2.463,0),map(side*(R-1.139),3.351,1.82*u),.084,oak,4,7)
   g.rod(P(p,0,2.728,0),map(side*(R-.193),3.384,.942*u),.072,reed,4,7)
  }
  box(0,3.413,side*1.82,R*2,.184,.184,oak,4)
  box(0,3.541,side*1.82,R*2+.294,.113,.215,reed,4)
  g.grid(28,7,(u,v)=>roof(u,.5+side*.5*v),pale,28)
  g.tube(samples(26,t=>roof(t,.5+side*.5,-.021)),.074,iron,6,7)
  for(let k=0;k<23;k++){
   let f=k/23
   g.tube(samples(11,t=>roof(f,.5+side*.5*t,-.043)),.056,oak,4,6)
   g.tube(samples(11,t=>roof(f,.5+side*.5*t,.02)),.018,k%3===0?cream:bronze,6,5)
  }
  for(let i=-1;i<=1;i++){
   const p=map(i*2.552,3.423,1.736*side)
   g.rod(p,P(p,0,-.494,0),.012,ink,6,5)
   g.cyl(p.x,p.y-.568,p.z,.196,.203,iron,6,15,.068)
   g.cyl(p.x,p.y-.673,p.z,.172,.019,0xffc271,5,14)
  }
 }
 for(let t of [0,1]){
  g.tube(samples(20,v=>roof(t,v,-.029)),.079,bronze,6,7)
  const u=(R-.193)*(t===0?-1:1)
  box(u,3.486,0,.153,.122,4.418,oak,4)
  g.rod(map(u,3.409,0),map(u,4.826,0),.086,t?tea:oak,4,7)
 }
 g.tube(samples(12,t=>roof(t,.5,.072)),.081,bronze,6,8)
 const stand=(name,u,y,v,scale=1,rot=0)=>{
  let p=map(u,y,v)
  w.instance('park','灯会 · '+name,p.x,p.y,p.z,scale,-a+rot,{dist:115})
 }
 // Storefront and a second open-sided workbench. One end is kept clear for staff.
 const counter=(u,v,W)=>{
  box(u,.551,v,W,1.008,.837,tea,4)
  box(u,1.047,v,W+.181,.089,.976,reed,4)
  for(let k=0;k<round(W/.139);k++)box(u-W/2+(k+.5)*.139,.566,v+.433,.058,.923,.049,oak,4)
  box(u,.213,v+.477,W,.042,.033,brass,6)
  for(let t=-W/2;t<W/2;t+=.579){
   let p=map(u+t+.241,0,v)
   w.block(0,p.x,p.z,.361,.49)
  }
 }
 counter(.313,1.309,5.633)
 counter(-.311,-1.306,5.618)
 box(0,3.061,1.882,2.234,.632,.091,tea,4)
 sign(0,3.061,1.933,2.187,.582,j?'~1 清 茶|MIST   TEA':'~1 灯 彩|PAPER    LIGHT',j?'#ffe6bc':'#ffdead',j?'#2e503a':'#813b29')
 for(let u of [-.853,.853])box(u,3.368,1.84,.06,.364,.077,bronze,6)
 if(!j){
  for(let [k,u] of [-2.099,-1.421,-.747,.018].entries())stand('纸灯 '+k,u,1.086,1.433,.812,.092*k)
  for(let k=0;k<8;k++){
   const p=map(1.349,1.112+.029*k,1.387+.049*sin(k))
   g.rod(P(p,-.753,-.016,-.067),P(p,.791,.016,.076),.019,k%3?reed:cane,4,6)
  }
  box(0,3.344,-1.516,6.914,.07,.123,oak,4)
  for(let i=-4;i<=4;i++){
   let h=i%2?1.79:2.104,u=i*.734-.194,H=3.359
   let anchor=map(u,H,-1.519)
   g.rod(anchor,map(u,h+.473,-1.519),.014,iron,6,6)
   stand('纸灯 '+(1+(i+4)%4),u,h,-1.519,.783,.561*i)
  }
  for(let k=0;k<6;k++)box(-1.719,1.117+.031*k,-1.294,.613,.029,.492,[0xad3726,glaze,paper,cane][k%4],28)
  for(let k=0;k<6;k++){
   let p=map(.647+.316*k,1.169,-1.317)
   g.cyl(p.x,p.y,p.z,.124,.161,k%2?ink:brick,13,12)
   g.ring(p.x,p.y+.089,p.z,.121,.014,reed,4,13)
  }
 }else{
  for(let i=-2;i<=2;i++){
   const X=i*1.068+.318
   box(X,1.132,1.316,.893,.063,.661,oak,4)
   stand('盖碗',X,1.171,1.527,1,.017+i*.198)
   stand('紫砂',X-.071,1.163,1.124,.927,i*.246)
  }
  for(let i=-8;i<=8;i++){
   const p=map(i*.278-.317,1.274,-1.289)
   g.cyl(p.x,p.y,p.z,.116,.356,i%3?glaze:brick,6,12)
   g.cyl(p.x,p.y+.179,p.z,.119,.058,bronze,6,12)
   g.cyl(p.x,p.y,p.z,.118,.138,cream,28,12)
  }
 }
 for(let [u,v,d,m] of [[.681,.661,0,'serve'],[-1.721,-.655,pi,'shop'],[-1.213,2.397,pi,'shop'],[1.266,2.543,pi+.154,'talk']]){
  const p=map(u,0,v)
  w.visits.push(({idle})=>idle(p.x,p.z,0,d-a,m))
 }
}
function terrace(w,g,x,z,j){
 g.cyl(x,.469,z,.074,.779,iron,6,12)
 g.cyl(x,.129,z,.337,.09,iron,6,24,.273)
 g.cyl(x,.871,z,.632,.088,reed,4,28)
 g.ring(x,.85,z,.612,.032,bronze,6,24)
 w.block(0,x,z,.637)
 w.instance('park','灯会 · 紫砂',x,.914,z,1,.267*j,{dist:132})
 for(let k=0;k<3;k++){
  let a=k*tau/3+j*.713,p=polar(V(x,.121,z),1.043,a),o=polar(V(x,.923,z),.409,a),rot=-a-pi*.5
  w.instance('park','灯会 · 盖碗',o.x,o.y,o.z,.721,rot,{dist:121})
  g.cyl(p.x,.544,p.z,.271,.061,oak,4,16)
  g.ring(p.x,.294,p.z,.196,.02,bronze,6,15)
  for(let t=0;t<4;t++){
   let r=t*pi*.5+a
   g.rod(polar(p,.233,r),polar(p,.167,r,.423),.028,tea,4,7)
  }
  w.block(0,p.x,p.z,.252)
  if((j+k)%4===1||j===0&&k===0)continue
  w.visits.push(({idle})=>idle(p.x,p.z,0,rot,'cafe',{h:.061},false))
 }
}
export function lanternFestival(w){
 stock(w)
 w.chunk('park','泊月津 · 灯彩与清茶',g=>{
  kiosk(w,g,913.041,-111.79,.104,0)
  kiosk(w,g,931.563,-108.783,.119,1)
  for(let [i,[x,z]] of [[925.114,-107.611],[929.238,-104.082],[933.58,-104.082],[937.358,-104.477],[941.939,-103.57],[946.551,-102.062]].entries())terrace(w,g,x,z,i)
  for(let [x,z] of [[909.086,-107.635],[921.738,-111.713],[920.593,-106.894],[938.814,-100.139],[953.689,-102.22]]){
   g.cyl(x,.304,z,1.436,.519,0xa58a68,13,24,1.306)
   g.cyl(x,.574,z,1.192,.039,0x695e37,2,23)
   g.ring(x,.563,z,1.281,.041,brass,6,24)
   w.instance('park','tree1',x,.518,z,.771,.312*x,{show:true,dist:353})
   for(let j=0;j<5;j++)w.instance('park','shrub',x+.779*cos(j*tau/5),.51,z+.779*sin(j*tau/5),.72,j,{show:true,dist:125})
   w.block(0,x,z,1.357)
  }
  w.visits.push(({run})=>{
   run([[895,-121.126],[910,-120.071],[931,-117.751],[951,-116.116],[973,-112.381]],0,17,3.161)
   run([[927.623,-117.582],[925.352,-111.739],[922.858,-107.234],[919.517,-98.791]],0,6,1.614)
  })
 },{dist:333})
}
