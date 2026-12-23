import {V,P,pi,tau,sin,cos,hypot,atan2,min,max,round,mix,rng,tint} from '../../../core/geo.js'
import {shopFrame,roundRect,slab,bead,brass,inkBlue,plum,melon,peach,oak,black,pale,cream,chalk,soda,glow} from '../retailKit.js'
export const editions=[
 ['~2 叶响|GLASSHOUSE',0x367b70,0x9fe3c6,'#244943','#fff7da'],
 ['~3 晚班车|LAST CAR',0xc35143,0xffbb88,'#652737','#fff0b9'],
 ['~7 观星手札|ORRERY',0x54569f,0xadd2ff,'#252a55','#d4ecff']
]
export const artKind=39
export function artwork(g,F,u,y,z,W,H,id=0,tilt=0,frame=0xfdfafe){
 // The work is printed both as a single foldout and as three plates.
 let crop=id<0?0:.3333333333*id
 let ratio=id<0?1.5:.5,span=id<0?1:1/3
 const w=W/H,dx=min(1,w/ratio),dy=min(1,ratio/w)
 const x0=crop+span*((1-dx)*.5+.0043),x1=crop+span*((1+dx)*.5-.0043)
 const top=.993-(1-dy)*.146,bottom=top-dy*.987
 const p=(x,h)=>F.p(u+x*W,y+h*H*cos(tilt),z-h*H*sin(tilt))
 g.quad(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),frame,artKind,x0,bottom,x1,top)
}
// Plates for a fair of independent publishers. Keep the live image inset
// from all four trim marks to avoid colour bleed at oblique viewing angles.
export function cover(g,F,u,h,v,W,H,id,r=0){
 const k=(12+id)%12,x=(k%4+.5)*.25,y=(2.5-Math.floor(k/4))/3
 const A=.121*min(W/H/.75,1),B=.162*min(H/W*.75,1)
 const p=(x,y)=>F.p(u+x*W,h+y*H*cos(r),v-y*H*sin(r))
 g.quad(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),0xfffdfa,41,x-A,y-B,x+A,y+B)
}
export function display(w,g,x,y,z,a=0){
 const F=shopFrame(w,g,x,y,z,a)
 const layer=y<0?'concourse':'park',code=x<0?'PB':'IT'
 F.item=(key,u,h,v,r=0,scale=1,dist=36)=>{
  const p=F.p(u,h,v)
  w.instance(layer,key,p.x,p.y,p.z,scale,-a-r,{retail:code,stock:true,dist,noShadow:true})
 }
 F.scan=(key,u,h,v,scale=1,r=0,n=0,reach=27)=>{
  const p=F.p(u,h,v),s=typeof scale==='number'?[scale,scale,scale]:scale
  ;(w.furnish??=[]).push([key,n,p.x,p.y,p.z,...s,-a-r,reach,0])
 }
 F.art=(...k)=>artwork(g,F,...k)
 F.cover=(...k)=>cover(g,F,...k)
 F.glass=(u,h,v,W,H)=>{
  g.quad(F.p(u-W/2,h-H/2,v),F.p(u+W/2,h-H/2,v),F.p(u+W/2,h+H/2,v),F.p(u-W/2,h+H/2,v),0x90c4c3,25)
 }
 return F
}
function badge(g,F,x,y,z,r,i){
 const {p}=F
 const skin=editions[i]
 const n=18,s=g.k.length
 // Round image coordinates, including the raised clear resin coat.
 g.grid(n,2,(u,v)=>p(x+cos(u*tau)*r*v,y+sin(u*tau)*r*v,z+.008*(1-v*v)),0xffffff,artKind,true)
 for(let j=0;j<=2;j++)for(let k=0;k<=n;k++){
  const t=k*tau/n,d=s+j*(n+1)+k
  g.u[2*d]=(i+.505+.471*cos(t)*j/2)/3
  g.u[2*d+1]=.714+.235*sin(t)*j/2
 }
 g.grid(n,1,(u,v)=>p(x+cos(u*tau)*r,y+sin(u*tau)*r,z-.014*v),pale,6,true)
 g.tube(samples2(n,u=>p(x+cos(tau*u)*r,y+sin(tau*u)*r,z)),.0027,skin[2],6,4,true)
}
const samples2=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))
const f0=(w,g)=>shopFrame(w,g,0,0,0)
function pins(w,g,variant){
 const F=f0(w,g),{box,p}=F,[title,coat,bright,bg,fg]=editions[variant]
 box(0,1.113,0,1.248,2.182,.117,coat)
 box(0,.269,.115,1.259,.52,.431,inkBlue)
 for(let i=0;i<5;i++){
  const y=.686+i*.286
  for(let j=0;j<5;j++){
   const x=(j-2)*.229,id=(j+i*2+variant)%3
   const c=editions[id][2],b=editions[id][1]
   g.rod(p(x,y+.118,.036),p(x,y+.118,.216),.005,brass,6,4)
   box(x,y,.189,.202,.253,.024,i%2?b:0xf3eadc,13)
   box(x,y+.058,.206,.197,.034,.017,c)
   box(x,y+.114,.209,.039,.012,.017,black)
   badge(g,F,x,y-.023,.223,i%3===1?.066:.082,id)
   box(x,y-.11,.211,.068,.011,.019,0xa29b91)
  }
  box(0,y-.147,.192,1.166,.024,.147,bright)
 }
 box(0,2.062,.122,1.219,.239,.169,inkBlue)
 F.sign(title,0,2.083,.213,1.036,.199,fg,bg)
 box(0,1.933,.186,1.211,.026,.152,glow,27)
}
function prints(w,g,i){
 const F=f0(w,g),{box}=F,[title,coat,bright,bg,fg]=editions[i]
 box(0,1.043,.016,1.268,2.038,.111,inkBlue)
 box(0,.244,.108,1.279,.445,.539,coat)
 for(let j=0;j<4;j++){
  const h=.529+j*.361
  box(0,h,.241,1.291,.024,.344,bright)
  box(0,h+.042,.376,1.252,.086,.023,0x9bbdcd,25)
  box(0,h+.08,.391,1.253,.018,.02,inkBlue)
  for(let k=0;k<5;k++){
   const u=(k-2)*.236,m=(i+j+k)%3
   box(u,h+.178,.141,.193,.324,.137,0xeadac3,13)
   artwork(g,F,u,h+.177,.218,.193,.319,m)
   box(u+.044,h+.059,.236,.087,.031,.022,editions[m][1])
   for(let a of [-1,1])box(u+a*.087,h+.163,.231,.007,.307,.017,editions[m][2])
  }
 }
 box(0,2.022,.15,1.267,.189,.285,coat)
 F.sign(title,0,2.021,.303,1.061,.17,fg,bg)
}
function figurine(g,x,y,z,id){
 const [,shirt,hair]=editions[id],face=0xeebf9b
 g.cyl(x,y+.014,z,.109,.025,brass,6,12,.107,.786)
 for(let s of [-1,1]){
  g.rod(V(x+s*.039,y+.037,z),V(x+s*.026,y+.134,z),.016,inkBlue,6,6,.022)
  g.ball(x+s*.041,y+.043,z+.01,.02,.019,.033,0x372738,0,6,4)
  g.rod(V(x+s*.048,y+.204,z),V(x+s*.067,y+.131,z+.026),.023,shirt,6,7,.018)
 }
 g.cyl(x,y+.164,z,.063,.127,shirt,28,9,.049,.791)
 g.cyl(x,y+.174,z,.058,.018,pale,6,9,.057,.837)
 g.ball(x,y+.293,z,.087,.096,.082,face,0,11,7)
 g.ball(x,y+.333,z-.022,.098,.087,.092,hair,28,11,6)
 for(let s of [-1,1]){
  g.ball(x+s*.083,y+.301,z-.011,.019,.066,.041,hair,28,7,4)
  g.ball(x+s*.036,y+.285,z+.074,.012,.017,.009,inkBlue,6,6,4)
  g.ball(x+s*.036,y+.291,z+.081,.006,.006,.005,glow,27,6,3)
 }
 for(let j=-2;j<=2;j++)g.rod(V(x+j*.028,y+.376,z+.052),V(x+j*.027-.02,y+.335-j*.004,z+.076),.022,hair,28,6,.001)
 g.ball(x,y+.247,z+.069,.012,.003,.003,melon,0,6,3)
 g.rod(V(x-.048,y+.197,z+.046),V(x+.038,y+.131,z+.042),.006,pale,6,4)
}
function cabinet(w,g,v){
 const F=f0(w,g),{p,box}=F
 box(0,1.121,0,1.364,2.246,.108,0x292739,6)
 box(0,.214,.163,1.396,.433,.562,editions[v][1])
 for(let j=0;j<3;j++){
  const y=.439+.541*j
  box(0,y,.22,1.382,.046,.458,0x96c4cd,25)
  for(let k=-1;k<=1;k++){
   const v0=(v+j+k+1)%3
   artwork(g,F,.414*k,y+.283,.081,.363,.497,v0)
   figurine(g,k*.413,y+.026,.307,v0)
   box(k*.41,y+.055,.41,.179,.052,.034,0xf5e5c9,23)
  }
  box(0,y+.484,.319,1.336,.026,.081,glow,27)
 }
 box(0,2.132,.204,1.441,.183,.503,inkBlue)
 for(let s of [-1,1])box(s*.688,1.277,.39,.043,1.761,.052,brass)
 g.quad(p(-.655,.276,.478),p(.655,.276,.478),p(.655,2.112,.478),p(-.655,2.112,.478),0x729aa4,14)
}

function folio(w,g,i){
 const F=f0(w,g),{p,box}=F
 // Open sheet, closed stacks, and one upright copy in a bent acrylic rest.
 for(let j=0;j<3;j++){
  const id=(i+j)%3,m=(j-1)*.259
  const h=.035+j*.018
  box(m,h/2,.026,.199,h,.284,0xe7d6bb,13)
  for(let k=0;k<4;k++)box(m,h*k/4+.002,.026,.206,.004,.287,editions[id][1],6)
  for(let k of [-1,1])box(m+k*.094,h+.003,.026,.011,.007,.284,editions[id][2])
  g.quad(p(m-.098,h+.008,.165),p(m+.098,h+.008,.165),p(m+.098,h+.008,-.115),p(m-.098,h+.008,-.115),0xffffff,39,(id+.012)/3,.17,(id+.988)/3,.992)
 }
 box(0,.154,-.208,.208,.299,.039,0xadc1c8,25)
 artwork(g,F,0,.166,-.184,.198,.297,i)
 for(let j of [-1,1]){
  box(.303*j,.106,-.199,.183,.19,.027,editions[i][1])
  badge(g,F,.303*j,.106,-.169,.073,(i+j+3)%3)
 }
}
function coaster(w,g,i){
 const F=f0(w,g),{box}=F
 box(0,.052,0,.873,.104,.425,editions[i][1])
 for(let j=-2;j<=2;j++){
  const x=j*.153,k=(i+j+3)%3
  g.cyl(x,.129,0,.057,.046,editions[k][2],6,12,.061,.627)
  box(x,.242,0,.126,.189,.009,0xacc4e1,25)
  artwork(g,F,x,.248,.006,.108,.171,k)
 }
 box(0,.111,.163,.823,.091,.042,inkBlue)
 F.sign(editions[i][0],0,.109,.189,.572,.085,editions[i][4],editions[i][3])
}
function capsuleBank(w,g,v){
 const c=editions[v],{p,box}=f0(w,g),r=rng(84498+v)
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){
  const x=.514*(j-1),y=.051+i*.926
  const colour=editions[(i+j+v)%3]
  box(x,y+.462,.203,.5,.906,.526,colour[1])
  box(x,y+.266,.493,.483,.503,.128,0xeee7d2,13)
  box(x,y+.122,.564,.356,.151,.022,inkBlue)
  box(x,y+.126,.577,.306,.116,.016,0x754f4f,25)
  box(x+.141,y+.427,.572,.051,.028,.029,black)
  g.rod(p(x,y+.336,.55),p(x,y+.336,.62),.092,0xa8b4aa,6,10)
  box(x,y+.338,.628,.046,.137,.036,colour[1])
  for(let t=0;t<12;t++){
   const a=p(x+r(-.144,.144),y+.577+r(0,.132),.512+r(-.031,.013))
   g.ball(a.x,a.y,a.z,.041,.041,.041,[melon,peach,soda,0xa5eeaa][t%4],6,6,4)
  }
  artwork(g,f0(w,g),x,y+.803,.479,.222,.191,i===1?(v+j)%3:(v+j+1)%3)
  box(x,y+.714,.544,.479,.377,.088,0xa5c2d4,25)
  box(x,y+.882,.527,.486,.034,.079,glow,27)
 }
}
export function printTemplates(w){
 for(let i=0;i<3;i++){
  for(let [label,fn] of [['徽章墙',pins],['新刊架',prints],['模型柜',cabinet],['摊位刊物',folio],['立牌组',coaster],['扭蛋机',capsuleBank]]){
   w.template('漫潮社 · '+label+i,g=>fn(w,g,i))
  }
 }
}
export function blockPoster(w,g,x,y,z,a,index,W=1.454,H=2.837,title=true){
 const F=shopFrame(w,g,x,y,z,a),{box,sign}=F
 const id=index<0?0:index
 const [label,coat,light,bg,fg]=editions[id]
 box(0,0,0,W+.118,H+.144,.129,inkBlue)
 box(0,0,.049,W+.072,H+.059,.054,light,27)
 artwork(g,F,0,0,.083,W,H,index)
 if(title){
  box(0,-H*.368,.098,W*.866,H*.132,.022,coat)
  sign(label,0,-H*.368,.114,W*.837,H*.106,fg,bg)
 }
 return F
}
