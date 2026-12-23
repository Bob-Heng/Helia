import {berths,jettyOpening,link} from '../../transport/ferries/berths.js'
import {suspend} from '../../transport/rail/departures.js'
import {queueMark} from '../../transport/rail/queueMark.js'
import {portals} from '../../transport/rail/platform.js'
// Fine-scale public interiors, exhibition commissions and waterfront equipment.
// Everything here is built in world space so the film, walk-through and authoring model agree.
import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,gold,teal,pine,steel,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
import {axisM} from '../layout/delta.js'
import {guard} from './deck.js'
const bronze=0xbd8342,iron=0x293535,fern=0x16574e,ink=0x123947,amber=0xffc975,ivory=0xe8ddc9,clay=0xc0542d
const Y=10.2
function furniture(w){
 w.furnish??=[]
 w.placeAsset=(id,x,y,z,s=1,a=0,variant=0,reach=38)=>{
  w.furnish.push([id,variant,x,y,z,...(typeof s==='number'?[s,s,s]:s),a,reach,0])
 }
}
function terminal(w){
 const cas=0x966539
 const chalk=(g,x,z,rev=false)=>{
  let s=rev?-1:1
  g.box(x,Y+.015,z,2.71,.019,6.31,rev?0x31635c:0x345567,23)
  for(let i=-1;i<=1;i++){
   let m=z+i*1.51
   for(let j of [-1,1])g.box(x+j*.48,Y+.031,m,.146,.013,1.21,0xf8dd96,0,s*j*.923)
  }
 }
 w.chunk('sky','光穹 · 行李与候车',g=>{
  for(let [x,c] of [[-5.3,fern],[14,bronze],[29,0x408692]]){
   g.box(x,Y+.009,-736,.57,.012,117,c,6)
   for(let i of [-1,1])g.box(x+i*.417,Y+.009,-736,.036,.013,117,bronze,6)
   for(let z=-782;z<=-685;z+=18){
    g.box(x,Y+.017,z,.153,.012,2.19,white)
    for(let s of [-1,1])g.box(x+s*.188,Y+.017,z-1.01,.117,.011,.593,white,0,-s*.677)
   }
  }
  chalk(g,-5.3,-702.7,true);chalk(g,14,-702.7)
  for(let i=0;i<=10;i++){
   let z=-697-i*8.71
   g.box(10.1,Y+.003,z,92,.007,.05,0x9c8366,6)
  }
  // The back of the retail island faces the entry. Alternating lockers and light boxes.
  const z=-706.55
  for(let j=0;j<5;j++){
   let x=21+j*6.51
   g.box(x,Y+2.33,z,6.43,4.59,.182,0x3e362e,6)
   for(let s of [-1,1]){
    g.box(x+s*3.14,Y+2.33,z+.166,.16,4.52,.195,bronze,6)
    g.box(x+s*3.14,Y+2.36,z+.279,.046,3.84,.056,0xffda93,5)
   }
   if(j===0||j===3){
    for(let a=-5;a<=5;a++)for(let b=0;b<5;b++){
     const X=x+a*.526,h=Y+.526+b*.692
     g.box(X,h,z+.166,.5,.662,.146,(a+b)%4?0x467873:0x759184,6)
     g.box(X+.149,h+.153,z+.247,.118,.061,.024,ivory,0)
     g.box(X+.197,h-.047,z+.251,.032,.142,.039,iron,6)
    }
    g.way({icon:'lockers',title:'行李寄存',sub:'Lockers',tone:'ink'},x,Y+4.038,z+.123,3.82,.646)
   }else{
    for(let a=-15;a<=15;a++)g.box(x+a*.192,Y+2.18,z+.142,.13,4.19,.271,0x89552e,4)
    let info=j===1?{title:'北岸城际线',sub:'Regional Trains',code:'R',tone:'rail'}:j===2?{title:'榆林街公园',sub:'Elm Park',dir:'right',tone:'stone'}:{title:'星弦快线',sub:'Island Shuttle',dir:'left',code:'N2',tone:'rail'}
    g.way(info,x,Y+2.34,z+.405,4.08,.847,0)
    g.box(x,Y+3.346,z+.429,3.63,.041,.061,amber,5)
   }
   w.placeAsset('potted_plant_02',x-3,Y,z+.643,1.968,j)
   w.block(Y,x-3,z+.643,.53)
  }
  g.box(34,Y+.09,z,32.6,.182,.421,cas,6)
  for(let j=0;j<5;j++){
   let x=2.013,z=-718-j*12
   // Shared charging and recycling islands between the seats.
   g.box(x,Y+.482,z,.861,.971,.518,0x384f4e,6)
   g.box(x,Y+.96,z,.916,.049,.556,bronze,6)
   for(let i of [-1,1]){
    g.box(x+.175*i,Y+.84,z+.261,.282,.124,.018,iron,6)
    g.box(x+.175*i,Y+.692,z+.265,.176,.079,.018,i===1?0x61bd82:0x5d99bc)
   }
   w.block(Y,x,z,.452,.29)
   let t=j%2?6:8.935
   w.placeAsset('vintage_suitcase',t,Y+.016,z-.614,1.08,.79+j,0,31)
   w.placeAsset('potted_plant_04',12.058,Y,z,1.51,j)
  }
  for(let [x,z,s] of [[-12.3,-714,1],[16.1,-708,-1],[29,-762,1],[44,-722,1],[-7.86,-783,-1]]){
   g.box(x,Y+.161,z,3.079,.322,1.24,0x757166,6)
   g.box(x,Y+.309,z,3.119,.081,1.25,bronze,6)
   for(let i of [-1,1]){
    g.cyl(x+1.42*i,Y+1.036,z,.071,2.072,cas,6,8)
    g.rod(V(x+1.416*i,Y+1.92,z-.631),V(x+1.416*i,Y+1.92,z+.631),.052,cas,6,8)
   }
   g.box(x,Y+2.084,z,3.16,.392,.124,ink,6)
   for(let s of [-1,1])g.way({title:'行李车',sub:'Trolleys',icon:'cart',tone:'ink'},x,Y+2.091,z+.066*s,2.291,.38,s===1?0:pi,null,false)
   for(let k=0;k<4;k++)w.placeAsset('hand_truck',x-.98+.655*k,Y+.339,z,.99,s>0?0:pi,0,32)
   w.block(Y,x,z,1.58,.64)
  }
  // Large enamel clocks flank the timetable. The time echoes the clockhouse by the canal.
  for(let x of [-4.27,27.26]){
   let z=-763
   for(let j=0;j<60;j++){
    let a=j*tau/60,b=(j+1)*tau/60
    const pt=(ang,r,k=.1)=>V(x+r*sin(ang),19.75+r*cos(ang),z+k)
    g.quad(pt(a,2.63),pt(a,2.8),pt(b,2.8),pt(b,2.63),bronze,6)
    g.tri(pt(a,2.66,.01),pt(b,2.66,.01),V(x,19.75,z+.01),0xffdc99,5)
    g.quad(pt(a,2.84,-.322),pt(b,2.84,-.322),pt(b,2.84),pt(a,2.84),fern,6)
    const major=j%5===0
    g.rod(pt(a,major?2.047:2.346,.147),pt(a,2.505,.147),major?.071:.027,ink,6,8)
   }
   // The two dials share the department store's strike and the film clock.
   for(let [i,period] of [43200,3600,60].entries()){
    const r=[1.56,2.13,2.363][i],d=[.136,.09,.029][i],metal=i===2?0xaf3b24:ink
    const hand=w.chunk('sky','光穹 · '+(x<0?'西':'东')+['时针','分针','秒针'][i],g=>{
     g.rod(V(0,-.258,0),V(0,r,0),d,metal,6,8,d*(i===2?.791:.443))
     if(i===2)g.ball(0,-.346,0,.124,.124,.029,metal,6,14,9)
     else g.rod(V(0,.312,d*.941),V(0,r*.85,d*.587),.021,bronze,6,6)
     const h=.199-.05*i
     g.ball(0,0,0,h,h,.093,i===2?bronze:ink,6,20,9)
    },{dynamic:true,dist:282})
    hand.position.set(x,19.75,z+.247+i*.182)
    const advance=t=>{hand.rotation.z=-tau*((w.dial??36000)+t-17.28)/period}
    advance(0);w.ticks.push(advance)
   }
   g.rod(V(x,19.75,z+.117),V(x,19.75,z+.699),.064,bronze,6,11)
   suspend(g,V(x,22.48,z),.099,cas)
  }
 },{dist:236})
 w.chunk('sky','远行 · 飞鸟吊饰',g=>{
  // Folded brass leaves at varying heights. The cables are structural, not floating decals.
  for(let i=0;i<53;i++){
   let t=i/52,z=-713.71-41*t,x=3.32+13.64*cos(t*5.81+.153)+2.53*sin(i*12.11)
   // The lowest wings must clear the sight line to the timetable, even from its far end.
   let h=20.56+sin(t*4.19+.8)*3.41+sin(i*.91)*1.54+5.965*t*t*(3-2*t)
   let a=.921*sin(t*5)+.48*sin(i*213.11),d=.539+.316*sin(i*5.357)
   let p=V(x,h,z),q=(l,j,y)=>P(p,d*(l*cos(a)+j*sin(a)),d*y,d*(j*cos(a)-l*sin(a)))
   suspend(g,p,.0112,0x776147)
   for(let s of [-1,1]){
    let m=q(s*1.82,.28,.316),tip=q(s*3.07,-1.203,.481+.38*sin(i*.769))
    g.tri(q(0,.846,.023),p,m,i%2?gold:white,6)
    g.tri(m,p,q(s*1.49,-.451,.311),i%2?bronze:0xb38c56,6)
    g.tri(m,q(s*1.49,-.451,.311),tip,i%2?0xffc869:0xf2e4bd,6)
    g.tri(p,q(0,1.02,.012),q(s*.59,-1.21,-.148),i%4?0xeda961:teal,6)
    g.rod(m,tip,.0179,0xffdc92,5,6)
   }
  }
 },{dist:172})
}

function expo(w){
 const anchor=(x,z)=>{
  let j=clamp(round((-46-z)/10.45),0,16),u=(x-638)/43+.5
  return V(x,23.7+5.61*sin(pi*u)+2.04*cos(j*.88),-46-10.45*j)
 }
 w.chunk('sky','东洲 · 织潮装置',g=>{
  // Warp of the curved roof carried through into a smaller printed fabric installation.
  for(let n=0;n<3;n++)for(let i=0;i<16;i++){
   let a=i*.239,z=-74-n*45-1.74*i
   let u=638+9.23*cos(a-.387),c=i%6<2?0xd55527:i%6<4?0x257471:0xf5c96c
   let base=(t,h=0)=>V(u-12.28*t,17.64+1.66*cos(2.78*t+a+n*1.28)+3.69*(t-.5)**2+h,z-.86*sin(t*pi))
   const loop=(t,r)=>P(base(t),.18*r,.321*r*sin(pi*t),-1.28*r)
   g.grid(22,3,loop,c,28)
   g.tube(samples(24,t=>base(t)),.061,ivory,6,7)
   for(let r of [0,1]){
    let p=base(r)
    g.rod(p,anchor(p.x,p.z),.013,iron,6,5)
    g.ball(p.x,p.y,p.z,.113,.112,.112,0xffdb83,5,7,5)
   }
  }
  for(let s of [-1,1]){
   let x=638+s*11.73
   for(let h of [0,1]){
    let X=x+(.46+h*.157)*s
    g.box(X,Y+.006,-128,.087,.014,169.5,h===0?0xa07b4e:bronze,6)
   }
   for(let z of [-89,-171]){
    let X=x+s*.163
    g.box(X,17.18,z,1.163,4.58,.033,0xd8dcce,28)
    for(let Y of [14.89,19.47]){
     g.rod(V(X-.633,Y,z),V(X+.633,Y,z),.038,bronze,6,9)
     if(Y>18)for(let t of [-1,1])g.rod(V(X+t*.49,Y,z),anchor(X+t*.49,z),.012,iron,6,5)
    }
    for(let t of [-1,1])g.sign(s<0?'^HA':'^HB',X,17.18,z+t*.02,1.153,4.55,t===1?0:pi)
   }
   for(let z of [-48.92,-70.72,-94.66,-141.65,-169.25,-202.12]){
    for(let i=0;i<3;i++)w.placeAsset('potted_plant_02',x+s*(1.627+.641*i),Y,z,1.777-i*.345,i*.31+z)
   }
   for(let j=0;j<2;j++){
    let x=638+s*(7.04+j*1.568)
    for(let i=0;i<8;i++)g.box(x-.42,Y+.009,-59-14.75*i,.124,.018,13.497,0xbba582,6)
   }
  }
  // Relief maps, A/B hall marks and the permanent installation between the aisles.
  for(let i of [-1,1]){
   let x=638+i*7.38,z=-102.19
   g.box(x,Y+1.146,z,2.42,2.29,.23,bronze,6)
   g.box(x,Y+1.288,z+.138,2.337,1.928,.147,0xdddcd2,13)
   g.way({code:i<0?'A':'B',title:i<0?'循环材料馆':'能源创新馆',sub:i<0?'Materials':'Energy',dir:i<0?'left':'right',tone:'chalk'},x,Y+1.972,z+.215,2.322,.512,0,null,false)
   for(let j=-2;j<=2;j++)for(let q=0;q<2;q++){
    let X=x+j*.382,H=Y+.834+.576*q
    g.box(X,H,z+.233,.326,.449,.065,j+q===0?0xab7546:0xb8c6ba,0)
    for(let r=-1;r<=1;r++)g.box(X+.057*r,H-.012,z+.27,.032,.138,.012,ivory)
   }
   w.block(Y,x,z,1.21,.42)
   w.placeAsset('potted_plant_02',x-1.524*i,Y,z+.23,1.43,i)
  }
  for(let [x,z,r,k] of [[632.984,-81.73,2.31,0],[643.09,-152.4,2.735,1],[633.24,-189.1,1.83,2]]){
   g.cyl(x,Y+.214,z,r,.428,ink,6,48)
   g.ring(x,Y+.395,z,r-.01,.053,0xffb247,5,56)
   g.cyl(x,Y+.521,z,r-.105,.183,cream,23,48)
   for(let j=0;j<13;j++){
    let a=j*tau/13
    let point=(t,v=0)=>polar(V(x,Y+.62,z),r*(.1+.431*t+.428*sin(pi*t)),a+1.18*pi*t+.17*v,r*(t*2.48+.236*sin(a)+.17*v)*(.81+.23*sin(.6*t+a)))
    g.grid(25,4,point,j%4===0?ivory:[0xd37628,0x1b8785,0x4a6d99][k],6)
    g.tube(samples(26,t=>point(t)),.031,j%2?0xffd89e:0x81efe6,5,5)
   }
   g.ball(x,Y+r*1.587,z,r*.364,r*.364,r*.364,0xffd595,5,32,19)
   g.rod(V(x,Y+.621,z),V(x,Y+r*1.44,z),.053,bronze,6,7)
   w.block(Y,x,z,r+.12)
  }
 },{dist:154})
}

function subway(w){
 // Six destinations share the wayfinding system but not their colours or art friezes.
 const colours=[0xbc5423,0x995635,0x469172,0x568a95,0x5373a3,0xb06547]
 for(let [j,x] of axisM.entries()){
  const c=colours[j]
  w.chunk('metro','潮汐线 · 导向与壁画 '+(j+1),g=>{
   for(let s of [-1,1]){
    const X=x+s*37.696,Z=72+s*7.643
    g.box(X,-26.726,72,.199,4.462,15.54,ink,6)
    // A three-dimensional section of the tide. The brass wave picks up the platform light.
    for(let i=0;i<61;i++){
     let a=i/60,z=64.5+15*a,h=1.124+.326*sin(4*pi*a+j)+.285*sin(9.2*a)
     let x=X-s*.139
     g.box(x,-28.99+h*.5,z,.147,h,.204,i%4===1?c:tint(c,.72),6)
     g.box(x,-28.99+h,z,.172,.039,.208,0xffb25b,5)
     if(i%4===0)g.box(x,-26.764+h*.5,z,.031,4.336-h,.025,0x516160,6)
    }
    g.box(X-s*.15,-25.543,72,.174,.071,15.7,0xffddaa,5)
    for(let t of [-1,1]){
     const term=t===1?j===5:j===0
     const info=term?{code:'M1',title:'终点站',sub:'Terminus',tone:'rail'}:{code:'M1',title:t>0?'东洲会展方向':'西埠船坞方向',sub:t>0?'To Expo Quay':'To Dry Dock',dir:s*t>0?'right':'left',tone:'rail'}
     g.way(info,X-s*.309,-25.95,72+3.34*t,3.65,.579,s*pi/2)
    }
    for(let slot of portals){
     let D=x+s*slot.x
     if(slot.n%2===0){
      // The leading car is 01 in the direction of travel. Match the vehicle numbers.
      g.box(D,-26.336,Z-s*.135,1.336,.336,.051,0x103e42,6)
      const st=String(slot.car+1)
      g.way({title:'车厢',sub:'Car',code:st,tone:'rail'},D,-26.333,Z-s*.165,1.312,.322,s>0?pi:0,null,false)
     }else g.box(D,-26.382,Z-s*.105,.677,.062,.027,0xffe1a9,27)
     queueMark(g,D,s,c)
    }
    for(let t of [-1,1]){
     // Train boarding strip and pale terrazzo inset along the middle of the island.
     g.box(x+t*21.756,-29.0016,72+s*3.456,31.16,.0039,.087,c,0)
     g.box(x+t*21.756,-29.0016,72+s*3.632,31.16,.0039,.044,bronze,6)
     let z=72+s*11.736
     for(let n=0;n<4;n++){
      let f=x+t*(6.51+7.674*n)
      g.box(f,-27.514,z+s*.743,1.32,.875,.151,ink,6)
      g.box(f,-27.511,z+s*.646,.97,.053,.101,0xf8ca8b,5)
     }
    }
   }
  },{dist:105})
 }
}
function docks(w){
 let bands=[[-686,-662,-132,-1],[-650,-405,-132,-1],[-694,-659,-79,1],[-646,-410,-79,1],[-646,-527,126,-1],[-507,-473,126,-1],[-633,-517,194.97,1],[-503,-456,193.82,1]]
 for(let b of berths){
  const i=bands.findIndex(([l,r,z])=>b.head.x>l&&b.head.x<r&&abs(b.margin-z)<2)
  if(i>=0){
   const [l,r,z,s]=bands[i]
   bands.splice(i,1,[l,b.head.x-1.904,z,s],[b.head.x+1.904,r,z,s])
  }
 }
 for(let [l,r,z,s] of bands){
  w.chunk('park','船坞 · 缆桩与护舷',g=>{
   // Mooring details follow the two finger basins, with openings at the bridge landings.
   let n=round((r-l)/11.2),y=.105
   for(let i=0;i<n;i++){
    let x=mix(l,r,i/n),m=mix(l,r,(i+1)/n),q=z+.73*s
    let A=V(x,y+1.062,q),B=V(m,y+1.062,q)
    const centre=(m+x)*.5
    w.block(0,centre,z>180?195-(centre+638)*2/188+s*.73:q,(m-x)/2,.077)
    for(let j=0;j<5;j++){
     let p=lerp(A,B,j/5)
     g.rod(P(p,0,-1.08,0),p,.061,iron,6,7)
     g.cyl(p.x,y+.078,p.z,.132,.133,0x685342,6,8)
     if(j===0){
      g.cyl(p.x,y+1.16,p.z,.132,.27,0xffd08d,5,10)
      g.cyl(p.x,y+1.316,p.z,.164,.059,iron,6,10)
     }
    }
    for(let h of [0,-.427,-.807])g.rod(P(A,0,h,0),P(B,0,h,0),h===0?.074:.025,h===0?0x8e5939:iron,h===0?4:6,7)
    let c=(x+m)/2
    for(let j of [-1,1]){
     g.cyl(c+.34*j,y+.29,z+1.18*s,.16,.58,iron,6,14)
     g.cyl(c+.34*j,y+.59,z+1.18*s,.234,.14,brass,6,14)
     g.box(c+.34*j,y+.07,z+1.18*s,.74,.18,.61,iron,6)
    }
    for(let j=0;j<3;j++){
     let X=mix(x,m,(j+.357)/3)
     g.box(X,-.698,z-.147*s,.538,1.773,.426,iron,6)
     g.box(X,.08,z-.147*s,.586,.081,.438,0xcf8039,6)
    }
    if(i%4===1&&!jettyOpening(c+2,z,1)){
     let p=V(c+2,y+.11,q+3.47*s)
     g.cyl(p.x,p.y+.257,p.z,.527,.713,iron,6,12,.434)
     g.cyl(p.x,p.y+3.72,p.z,.107,7.47,iron,6,9,.075)
     if(i%12===1){
      for(let h of [3.25,6.37])g.rod(P(p,0,h,0),P(p,1.07,h,0),.031,iron,6)
      g.box(p.x+.571,p.y+4.81,p.z,.832,3.09,.037,0xd7c9af,28)
      for(let k of [-1,1])g.sign('^1 西埠港',p.x+.571,p.y+4.81,p.z+.021*k,.825,3.081,k>0?0:pi,'#4f4737','#d7c9af')
     }
     g.ball(p.x,p.y+7.49,p.z,.233,.246,.233,0xffd691,5,12,8)
     w.block(0,p.x,p.z,.541)
    }
   }
   // Close the exposed end of every newly cut rail with a cast cap.
   for(const x of [l,r]){
    let q=z+.73*s
    if(x===r){
     g.cyl(x,.667,q,.078,1.163,iron,6,9)
     g.cyl(x,.124,q,.148,.239,bronze,6,10)
    }
    g.ball(x,1.163,q,.094,.097,.094,bronze,6,9,5)
   }
   let x1=(l+r)*.5
   g.box(x1,.062,z+1.893*s,r-l,.034,.269,0xf5d18e,0)
   // Side ladders tied to the rails, for the small craft.
   for(let j of [-1,1]){
    g.cyl(x1+j*.326,-.85,z-.428*s,.048,3.74,0x937e61,6,8)
    for(let h of [-1.66,.89])g.rod(V(x1+j*.326,h,z-.428*s),V(x1+j*.326,h,z+.796*s),.06,iron,6,8)
   }
   for(let i=0;i<9;i++)g.box(x1,-2.327+.342*i,z-.428*s,.731,.052,.09,cream,6)
   if(z>180)for(let i=0;i<g.p.length;i+=3){
    g.p[i+2]+=195-(g.p[i]+638)*2/188-z
   }
  },{dist:341})
 }
 // Floating docks share the local sea level. The outer barges are tied down at an angle.
 for(let berth of berths){
  const {x,z,s,head}=berth
  w.chunk('park','泊船 · 登岸与圆舷',g=>{
   let Z=z+s*7.61,H=-.99
   g.box(x,H,Z,34,.54,2.754,0xb08962,4)
   for(let k=-7;k<=7;k++){
    let X=x+k*2.237
    g.box(X,H+.283,Z,.039,.052,2.731,0x605240,6)
    if(k%3||k===3)continue
    g.cyl(X,H+.52,Z+s*1.221,.149,1.74,iron,6,12)
    g.cyl(X,H+1.439,Z+s*1.221,.164,.18,white,6,10)
   }
   link(g,berth)
   for(let t of [-1,1]){
    g.tube(samples(39,u=>V(x+20.2*cos(pi*u),2.356,z+t*5.37*sin(pi*u))),.064,ivory,6,7)
    for(let j=0;j<19;j++){
     let a=j*pi/18,p=V(x+20.2*cos(a),1.63,z+t*5.37*sin(a))
     g.rod(p,P(p,0,.753,0),.043,ivory,6,6)
    }
    for(let k=-2;k<=2;k++){
     let p=V(x+k*5,.857,z+t*5.61*sqrt1(k*.235))
     if(k!==0)g.ball(p.x,p.y,p.z,.418,.583,.397,0x934127,6,12,8)
     g.rod(P(p,0,.4,0),P(p,0,1.47,-t*.42),.028,cream,6,5)
    }
   }
   let m=x+(berth.i%2?-1:1)*4.09
   g.box(m,2.66,z,1.23,.477,6.956,iron,6)
   g.box(m,2.92,z,.94,.057,6.87,0x345773,7)
   for(let s of [-1,1]){
    g.cyl(x+s*13,3.87,z,.081,4.62,ivory,6,6)
    g.box(x+s*13,6.024,z,1.37,.132,.18,ivory,6)
    g.ball(x+s*13,6.155,z,.197,.178,.2,0xffbd7e,5)
   }
   w.placeAsset('industrial_storage_cart',x+2,.117,head.z+s*1.46,.947,0)
  },{dist:368})
 }
}
const sqrt1=x=>Math.sqrt(1-x*x)
export function finishing(w){
 furniture(w)
 terminal(w)
 expo(w)
 subway(w)
 docks(w)
}
