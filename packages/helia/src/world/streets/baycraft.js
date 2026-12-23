import {V,P,polar,samples,rng,cream,tint,pi,tau,cos,sin,mix,abs,min,max,round,clamp} from '../../core/geo.js'
import {shopNames,shopFrame,hex} from '../commerce/shops.js'

const bronze=0xb88b58,ink=0x262e2a,ivory=0xf4e2c0,lacquer=0x7f2c21,walnut=0x65412d,oak=0xb58051,celadon=0x66836a,copper=0xbe7547,tea=0x41553d
function motifs(w){
 // Graded paint, scalloped canvas hem and a narrow sewn cord on the fore edge.
 for(let [j,col] of [ivory,ink,lacquer,tea,copper,0x936349].entries())w.template('波边 '+j,g=>{
  let hem=(u,v)=>V(u-.5,-(.022+.091*sin(pi*u))*v,.009*sin(pi*u))
  g.grid(12,1,hem,col,28)
  g.tube(samples(12,u=>hem(u,1)),.0077,j===0?bronze:ivory,28,5)
 })
 // A sprung brass fitting threads through a ceramic collar below the timber casing.
 for(let [i,k] of [0xc24425,0xffc069,0xf5d59a].entries())w.template('篾灯 '+i,g=>{
  g.rod(V(0,0,0),V(0,-.226,0),.009,ink,6,6)
  for(let y of [-.203,-.792]){
   g.cyl(0,y,0,.13,.056,ink,4,18)
   g.ring(0,y-.019,0,.129,.008,bronze,6,20)
  }
  let paper=(u,v,d=0)=>{
   let a=tau*u,r=.112+.113*sin(pi*v)**.636+d
   return V(r*cos(a),-.782+.57*v,r*sin(a))
  }
  g.grid(24,15,(u,v)=>paper(u,v),k,27,true)
  for(let n=0;n<12;n++)g.tube(samples(10,v=>paper(n/12,v,.002)),.0038,i===0?0x883824:0xbc7e47,4,4)
  for(let j=1;j<14;j++){
   let p=paper(0,j/14)
   g.ring(0,p.y,0,p.x+.001,.004,tint(k,.736),28,18,1,4)
  }
  if(i<2)for(let n=0;n<8;n++){
   let t=n*tau/8
   g.rod(V(.011*cos(t),-.793,.011*sin(t)),V(.027*cos(t),-.954+.021*sin(3*t),.026*sin(t)),.0055,lacquer,28,5,.009)
  }
 })
 w.template('回廊 · 扇面',g=>{
  for(let s of [-1,1]){
   g.tube(samples(20,t=>V(s*.466*cos(pi*t*.5),.025+.526*sin(pi*t*.5),0)),.018,bronze,6,6)
   for(let j=0;j<7;j++){
    let a=.144+.212*j
    g.rod(V(0,.018,0),V(s*.466*cos(a),.025+.526*sin(a),0),.0066,j%2?bronze:walnut,6,5)
   }
  }
  g.tube(samples(20,t=>V(.119*cos(pi*t),.025+.131*sin(pi*t),0)),.022,bronze,6,6)
  g.box(0,.009,0,.977,.031,.031,bronze,6)
 })
 w.template('嵌灯石座',g=>{
  g.box(0,.236,.145,.281,.472,.288,0x534937,23)
  for(let j of [0,.041,.389,.46])g.box(0,j+.034,.144,j<.3?.337:.306,.065,.335,bronze,6)
  for(let x of [-.121,-.091,.091,.121])g.rod(V(x,.48,.119),V(x,2.34,.119),.014,bronze,6,6)
  for(let y of [.628,.675,2.087,2.138])g.box(0,y,.109,.239,.017,.053,walnut,6)
 })
 w.template('橱窗 · 织纹砖',g=>{
  for(let j=0;j<10;j++)for(let i=0;i<3;i++){
   let u=(j+.5)*.1-.5,v=i*.113
   let col=[0xdebf8a,0x577063,0x305e51,0xd6c399,0x345a54][(j+2*i)%5]
   g.box(u,v,0,.098,.109,.017,col,0)
   if(i===1||j%3===2){
    g.quad(V(u-.033,v,.011),V(u,v-.041,.011),V(u+.033,v,.011),V(u,v+.041,.011),i===1?ivory:bronze,0)
   }
  }
 })
 w.template('老店 · 开扇五金',g=>{
  // Paired pull plates, cylinder and a kick strip on the unbroken door leaf.
  for(let s of [-1,1]){
   g.box(s*.087,1.143,.013,.104,.39,.037,walnut,4)
   for(let h of [.979,1.289]){
    g.rod(V(s*.087,h,0),V(s*.087,h,.111),.014,bronze,6,7)
    g.rod(V(s*.087,h,.026),V(s*.087,h,.043),.025,ink,6,10)
   }
   g.rod(V(s*.087,.939,.112),V(s*.087,1.333,.112),.017,bronze,6,10)
   g.box(s*.448,.182,.021,.829,.187,.024,bronze,6)
   for(let k of [-1,1])for(let h of [.106,.255])g.rod(V(s*.448+k*.359,h,.029),V(s*.448+k*.359,h,.04),.008,ink,6,6)
   for(let u of [.025,.869])g.box(u*s,1.491,.01,.04,2.814,.042,walnut,4)
   for(let u of [1.39,1.446]){
    for(let k of [0,1,2,3])g.box((.173+k*.187)*s,u,.038,.073,.012,.003,ivory,0)
   }
  }
  g.box(0,2.91,.009,1.84,.097,.054,walnut,4)
  g.rod(V(.132,.826,.024),V(.132,.826,.062),.029,bronze,6,10)
  g.box(.132,.826,.064,.007,.023,.003,ink,6)
 })
 w.template('百货 · 骑楼拼花',g=>{
  g.box(0,0,0,1.99,.016,.822,0xd5b98d,23)
  for(let a of [-1,1])for(let h of [.355,.399])g.box(0,.012,a*h,1.988,.007,.027,0x384238,0)
  for(let j=-2;j<=2;j++){
   let x=j*.388
   for(let k=0;k<8;k++){
    let a=pi*k*.25
    const pt=(d,o)=>V(x+d*cos(a)+o*sin(a),.016,d*sin(a)-o*cos(a))
    g.quad(pt(.023,0),pt(.098,.036),pt(.184,0),pt(.098,-.036),k%2?0x2d594f:0x88452d,0)
   }
   g.cyl(x,.014,0,.036,.006,bronze,6,8)
  }
 })
 w.template('剧场 · 球泡',g=>{
  g.rod(V(0,0,-.019),V(0,0,.017),.033,bronze,6,10)
  g.ball(0,0,.041,.042,.042,.045,0xffd392,5,9,6)
 })
}
function cinema({g,map,box,spawn,sw,H}){
 let half=sw-.229,h=H-1.911
 // Low stepped canopy, all lights set into the same three facets.
 box(0,h-.081,.89,2*half,.199,1.78,0x793533,6)
 box(0,h-.184,.973,half*2-.27,.046,1.65,0x75553e,6)
 for(let s of [-1,1]){
  if(s===1)for(let y of [-.24,-.18])box(0,h+y,.854,2*half+.089,.031,1.759,bronze,6)
  box(s*half,h-.081,1.018,.108,.385,1.726,lacquer,6)
  for(let n=0;n<9;n++)spawn('剧场 · 球泡',s*half,h-.06,.381+n*.171,1,s*pi/2,75)
  for(let u of [.45,.7])g.rod(map(s*half*u,h+1.034,.19),map(s*half*u,h+.032,1.656),.021,bronze,6,7)
 }
 for(let i=0;i<3;i++){
  let d=half*(1-i*.09)
  box(0,h+.104*i-.112,1.786+i*.069,2*d+.03,.287,.134,i===2?0x7b3023:walnut,6)
  box(0,h+.104*i+.028,1.859+i*.069,2*d+.12,.029,.066,bronze,6)
  box(0,h+.104*i+.027,.914,2*d,.047,1.794+i*.139,bronze,6)
 }
 let count=round(half*2/.229)
 for(let j=0;j<=count;j++){
  let t=j/count,u=(t*2-1)*half
  spawn('剧场 · 球泡',u,h+.043,2.032,1.13,0,77)
  box(u,h-.207,1.311,.049,.019,.251,0xffcb8c,27)
 }
 box(0,h+.046,1.907,2*half+.08,.259,.192,lacquer,6)
 box(0,h+.046,2.013,2*half+.09,.203,.022,lacquer,6)
 for(let k=0;k<3;k++){
  let Y=h+.136+k*.098
  box(0,Y,2.047-k*.052,1.063-k*.194,.086,.081,bronze,6)
 }
}
function retailKit(w,b){
 const {p,a,span,kind,index,style,walk,indoor,height:H,layer,cover,display}=b
 if(indoor||p.y!==0||span<4.912||H<4.6)return
 const heritage=style==='deco'||style==='heritage',garden=style==='fig',metal=style==='works'||style==='port'
 const sw=span*.5,L=clamp(sw-.97,.75,8)
 const {map}=shopFrame(null,p,a),spawn=(key,u,y,v,scale=1,angle=0,dist=52)=>{
  let q=map(u,y,v)
  w.instance(layer,key,q.x,q.y,q.z,scale,-a+angle,{dist,show:true})
 }
 if(!walk)spawn('老店 · 开扇五金',0,0,-.08,1,0,39)
 if(heritage)spawn('百货 · 骑楼拼花',0,.088,.794,1,0,46)
 const flared=heritage||display==='煎茶'||display==='糕团'||display==='手冲'
 for(let s of [-1,1]){
  if(flared)spawn('嵌灯石座',(sw-.122)*s,0,.239)
  if(heritage&&index%3!==1)spawn('回廊 · 扇面',s*(sw+.86)*.5,2.831,.102,V(L-.164,1.17,1),0,58)
  if((garden||style==='port')&&index%3!==0)spawn('橱窗 · 织纹砖',s*(sw+.86)*.5,.187,.183,V(L-.248,.66,1),0,31)
 }
 if(cover&&(garden||heritage||metal)){
  let n=max(6,round(span/.88)*2),width=(span-.42)/n,h=H-1.43-(H>5?.67:.38)
  let shade=[10,33,48].includes(index)?2:kind===0?3:kind===1?4:metal||index%3?1:5
  for(let j=0;j<n;j++)spawn('波边 '+(j%2?shade:0),(j+.5-n*.5)*width,h-.224,1.649,V(width,.934,1),0,61)
 }
 const lanterns=[0,10,16,22,48,68,72,73,74,86].includes(index),long=lanterns&&!cover
 if(!lanterns&&!heritage&&display!=='手冲'&&!(garden&&walk))return
 w.chunk(layer,shopNames[index][0].slice(3)+' · 门廊',g=>{
  const {box}=shopFrame(g,p,a)
  if(display==='影社')cinema({g,map,box,spawn,sw,H})
  if(heritage){
   for(let s of [-1,1]){
    let x=(sw-.383)*s
    for(let u of [x,x-s*.065,x-s*.13]){
     box(u,.977,.117,.047,1.262,.115,walnut,4)
     box(u,1.605,.128,.045,.055,.111,bronze,6)
    }
    let m=s*(sw+.86)*.5
    box(m,1.021,.055,L-.275,.072,.138,walnut,4)
    box(m,1.069,.108,L-.297,.016,.043,bronze,6)
    if(index%2===0&&kind!==1&&display!=='影社'){
     for(let d of [-1,1])box(m+d*L*.313,1.885,.083,.037,1.689,.069,walnut,4)
    }
   }
   box(0,H-.108,.302,span-.031,.077,.161,bronze,6)
   box(0,H-.207,.284,span-.092,.055,.094,walnut,4)
  }
  if(lanterns){
   let h=H-1.475-(cover?.343:0)
   for(let s of [-1,1]){
    let u=s*(sw-.953)
    box(u,h,.631,.066,.069,1.178,walnut,4)
    g.rod(map(u,h-.337,.19),map(u,h-.039,.783),.022,bronze,6,6)
    spawn('篾灯 '+(index===10||index===72?0:kind===1?1:2),u,h-.018,1.056,long?1.08:.898,0,84)
   }
   if(cover){
    for(let s of [-1,1]){
     let u=(sw-.42)*s
     g.rod(map(u,H-1.523,.141),map(u,H-2.086,1.637),.022,bronze,6,6)
    }
   }
  }
  // Cut slats above the door throw shadows on the approach. Keep the opening clear.
  if(walk&&(garden||heritage)){
   for(let u=-5;u<=5;u++)box(u*.164,H-1.943,.227,.074,.921,.373,u%2?walnut:oak,4)
   box(0,H-2.432,.19,1.74,.061,.378,bronze,6)
  }
  if(display==='手冲'){
   const w1=sw-.437
   for(let j=0;j<16;j++){
    let t=j/15
    box((t-.5)*w1*2,2.961,.206,.042,.214,.28,oak,4)
   }
   box(0,3.077,.33,2*w1+.031,.061,.142,walnut,4)
   for(let s of [-1,1]){
    const m=s*(sw+.86)*.5
    box(m,.931,.168,L-.411,.072,.391,oak,4)
    for(let k=0;k<12;k++)box(m+(.5-k/11)*(L-.57),.734,.097,.119,.348,.15,walnut,4)
   }
  }
 },{dist:94})
}
export function streetCraft(w){
 motifs(w)
 for(let b of w.retailers)retailKit(w,b)
}
