// Along the seam between the pavilions and the dyers' lanes, the co-op
// shares a small propagation house, edible balconies and a shaded work table.
import {V,P,polar,rng,samples,tint,sin,cos,pi,tau,mix,min,max,round} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const zinc=0x50605a,wood=0xb6733a,ivory=0xeee3c6,terracotta=0xb15f37,light=0xffdd99,
    dark=0x373e3b,brass=0xbf8343,green=0x57783f,blue=0x285c61
function orchard(w,b){
 const {x,z,W,D,H,angle:a,fabric}=b,r=rng(39476+x*144)
 const O=V(x,H+.015,z),big=W>32
 const pl=(name,p,m,t=0,dist=388)=>w.instance('park',name,p.x,p.y,p.z,m,t-a,{dist,show:true})
 const q=shopFrame(null,O,a).map
 const front=D*.5
 function surface(u,v,offset=0){
  const roof=.38*W*(u-.5),cap=2.518+(.56+.49*u)*sin(pi*v)+.127*cos(3*u*pi)
  return q(roof,cap+offset,front-.681-4.663*v)
 }
 w.chunk('park','泊月津 · 育苗社',g=>{
  const {box}=shopFrame(g,O,a)
  // The tank, platform and ladder stand on the service end opposite the pergola.
  for(let s of [-1,1]){
   for(let i=0;i<2;i++){
    let L=i?D:W,d=(i?W:D)/2-.164
    const p=(u,y)=>i?q(s*d,y,u):q(u,y,d*s)
    for(let h of [.52,1.001,1.427])g.rod(p(-L/2,h),p(L/2,h),h>1.1?.048:.027,h>1.1?ivory:zinc,6,6)
    const n=round(L/1.638)
    for(let k=0;k<=n;k++){
     let m=(k/n-.5)*(L-.311)
     g.rod(p(m,-.026),p(m,1.438),.044,ivory,6,5)
     if(k%3===1){
      const t=p(m,.391)
      g.cyl(t.x,t.y,t.z,.113,.27,brass,6,8,.093)
     }
    }
   }
   for(let j=0;j<6;j++)for(let sign of [-1,1]){
    const d=(j-2.5)*D*.099
    let x=W*.36*s
    box(x,.732,d,W*.18,.086,.04,ivory,6)
    box(x+W*.088*sign,.496,d,.053,.449,.054,zinc,6)
   }
   for(let j of [-1,0,1])box(W*(.36*s+j*.089),.724,0,.044,.069,D*.618,ivory,6)
  }
  // Gutter and collectors are underneath the lifted southern glass.
  for(let i=0;i<=10;i++){
   let d=surface(i/10,0)
   g.tube(samples(18,t=>surface(i/10,t)),.057,ivory,6,7)
   if(i%2===0){
    for(let v of [0,1]){
     const p=surface(i/10,v)
     g.rod(p,V(p.x,H+.211,p.z),.068,zinc,6,7)
    }
    g.rod(P(d,0,-.771,0),surface(i/10,.197),.048,wood,4,6)
   }
  }
  for(let j=0;j<=8;j++)g.tube(samples(32,u=>surface(u,j/8)),j===0?.124:.043,j===0?0xac7439:zinc,6,6)
  box(0,.331,front-2.884,W*.446,.111,5.067,0xae7a53,4)
  for(let m of [-1,1]){
   let v=front-2.931+m*1.276
   box(0,.956,v,W*.323,.111,.871,wood,4)
   for(let i=-2;i<=2;i++)box(W*.071*i,.672,v,.095,.627,.704,dark,6)
   for(let i=-9;i<=9;i++){
    const loc=q(i*.493,1.116,v)
    g.cyl(loc.x,loc.y,loc.z,.149,.231,terracotta,13,9,.206)
    pl(i%2?'flowers':'shrub',P(loc,0,.107,0),r(.381,.684),i,223)
   }
  }
  for(let i=-3;i<=3;i++)box(i*W*.071,2.786,0,.031,.063,D*.458,ivory,6)
  for(let s of [-1,1]){
   box(0,2.784,D*.225*s,W*.522,.067,.054,ivory,6)
  }
  for(let s of [-1,1]){
   const point=q(2.841*s,1.399,-D*.3)
   for(let [d,y,h,c] of [[.924,.353,.486,zinc],[.863,1.438,1.939,blue],[.892,2.461,.138,zinc]]){
    g.cyl(point.x,O.y+y,point.z,d,h,c,6,22)
   }
   for(let j=0;j<3;j++)g.ring(point.x,O.y+.593+j*.839,point.z,.872,.038,ivory,6,23)
   box(1.423*s,1.494,-D*.254,.1,1.13,.095,wood,4)
   g.rod(q(1.423*s,2.051,-D*.254),q(2.88*s,2.051,-D*.291),.048,ivory,6,7)
  }
  // Tall planted balconies have independent bamboo shades. Adjacent bays
  // keep their view toward the estuary. Potted trees stay at the corners.
  for(let k=0;k<4;k++){
   let l=k%2?D:W,v=(k%2?W:D)*.5,sx=l/(k%2?fabric.DD:fabric.WW),sz=2*v/(k%2?fabric.WW:fabric.DD)
   const {box,map}=shopFrame(g,V(x,0,z),a+pi*.5*k)
   for(let j=1;j<=round((H-2.64)/3.65);j++){
    const h=j*3.65,c=(l-l*.62)*.41*cos(3*j)
    let left=c-l*.31,right=c+l*.31,d=v+1.718*sz
    box(c,h+1.286,d,l*.621,.056,.094,ivory,6)
    for(let i=0;i<11;i++)box(mix(left,right,i/10),h+.905,d,.048,.733,.056,zinc,6)
    for(let sign of [-1,1]){
     box(c+sign*l*.306,h+.986,v+.976*sz,.071,.733,1.527*sz,zinc,6)
    }
    let U=c+.164*l
    const dyed=(j+k)%3!==1
    for(let i=-5;i<=5;i++){
     const delta=U+i*.206
     box(delta,h+2.056,v+1.12*sz,.118,2.549,.114,dyed?(i%2?wood:0x805433):(i%2?blue:0x43827b),dyed?4:6)
    }
    box(U,h+3.27,v+1.12*sz,2.391,.136,.187,zinc,6)
    for(let i=-3;i<=3;i++){
     let u=c-.155*l+i*l*.039
     pl('shrub',map(u,h+1.201,d+.111*sz),r(.627,1.059),r(0,tau),338)
     if(i%2===0)pl('flowers',map(u,h+1.347,d+.224*sz),.588,i,243)
     if(i%3===1)pl('垂藤',map(u,h+1.272,d+.485*sz),.742,i,352)
    }
   }
  }
 },{dist:591})
 w.chunk('park','泊月津 · 育苗棚天窗',g=>{
  for(let m=0;m<10;m++){
   const color=[0xc1dbc4,0x87b5af,0x82bfb9,0xcce2cd][m%4]
   g.grid(4,18,(u,v)=>surface((m+u)/10,v,.011),color,25)
  }
 },{mat:'pane',noShadow:true,dist:554})
}
export function silkRoof(w){
 for(let site of w.districts)if(site.x===787&&site.z===91)orchard(w,site)
}
