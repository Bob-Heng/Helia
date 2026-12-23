// Two mezzanine tables let visitors handle recycled aggregate samples and see sections of a solar awning.
// Low parapets leave the tree line, entrance sign and permanent woven sculpture visible.
import {V,P,polar,samples,rng,pi,tau,cos,sin,tint,lerp} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const y=10.2,ash=0xad774c,bronze=0xbb8553,stone=0xefe2ca,glass=0x458785,ink=0x26393a,led=0xffdda5
function bench(w,x,z,a,k){
 const color=k?0x255457:0x9f4228
 const size=k?1.762:2.311,r=rng(3104+k)
 let at=V(x,y,z),swatch
 w.chunk('sky','燕翼长廊 · '+(k?'光伏翼样台':'再生材料触摸台'),g=>{
  let {box,map,sign}=shopFrame(g,at,a)
  for(let side of [-1,1]){
   for(let v of [-.536,.517]){
    let u=(size-.216)*side
    box(u,.079,v,.246,.152,.241,ink,6)
    box(u,.436,v,.091,.816,.091,bronze,6)
    g.rod(map(u,.247,v),map(u-side*.387,.804,v),.026,ink,6,8)
   }
   box(side*(size-.661),.436,0,1.012,.747,.993,ash,4)
   for(let i=0;i<8;i++)box(side*(size-1.098+.121*i),.42,.505,.101,.67,.071,0x936136,4)
  }
  box(0,.806,0,2*size+.052,.124,1.497,ink,6)
  box(0,.884,0,2*size,.069,1.446,stone,23)
  box(0,.773,.757,2*size-.213,.043,.026,led,27)
  box(0,.521,.684,2.086,.461,.126,color,6)
  sign(0,.522,.757,1.991,.422,k?'~3 日照样机|SOLAR LAB':'~3 材料样本|MATERIAL LIBRARY','#fff4da',k?'#214947':'#8e3921')
  for(let u of [-size+.143,size-.143]){
   let p=map(u,.942,-.515)
   g.cyl(p.x,p.y,p.z,.112,.053,ink,6,14)
   let A=map(u,2.187,-.515),B=map(u,2.276,-.381)
   g.rod(p,A,.022,bronze,6,8)
   g.tube(samples(11,t=>map(u,2.187+.089*sin(pi*t/2),-.515+.134*(1-cos(pi*t/2)))),.022,bronze,6,8)
   g.rod(B,map(u,2.276,.309),.024,bronze,6,8)
  }
  box(0,2.291,.163,2*size-.143,.087,.202,ink,6)
  box(0,2.241,.167,2*size-.322,.017,.121,led,27)
  if(k){
   for(let j of [-1,1]){
    let u=j*.748
    box(u,1.004,0,1.212,.151,.957,0x80654e,4)
    for(let h of [-1,1])g.rod(map(u+h*.422,1.044,0),map(u+h*.422,1.632,.02),.028,bronze,6,8)
    let hood=(f,t)=>map(u+1.342*(f-.5),1.446+.243*sin(pi*f)+.169*t,.966*(t-.5))
    for(let n=0;n<7;n++)for(let m=0;m<3;m++)g.grid(4,1,(f,t)=>hood((f*.95+n)/7,(t*.943+m)/3),j<0?0x275163:0x22335d,7)
    for(let d of [0,.5,1])g.tube(samples(15,t=>hood(t,d)),.011,stone,6,6)
    for(let d of [-1,1])g.rod(map(u+d*.197,1.196,0),map(u+d*.436,1.643,.021),.017,ink,6,6)
    box(u,1.261,.146,.533,.261,.136,ink,6)
    for(let n=0;n<12;n++){
     let h=.055+.083*(sin(.6*n+.902*j)*.5+.5)
     box(u+(n-5.5)*.038,1.166+h*.5,.218,.032,h,.006,n>9?0xffce73:0x9cefc8,27)
    }
   }
  }else{
   let cols=[0x6e6560,0x708367,0x92422f,0x3b564f,0xdbc59b,0x768581,0xab824d,0xcc7550]
   for(let m=0;m<2;m++)for(let j=0;j<8;j++){
    let u=(j-3.5)*.516,v=.056+.403*m,h=Math.max(.046,r(.027,.144))
    if(m===1&&j===3)swatch=map(u-.053,.933+h+.017,v+.062)
    box(u,.933+h*.5,v,.413,h,.346,cols[(j+3*m)%8],[13,19,4,20][(j+3*m)%4])
    // Mount each sample flush on its foot. Etch its actual cabinet index
    // into the porcelain tab so the material can be requested downstairs.
    box(u,.924,v,.385,.018,.319,ink,6)
    box(u,.906+h,v+.177,.153,.047,.014,stone,23)
    const id=String(1+j+8*m).padStart(2,'0')
    for(let n=0;n<2;n++){
     const mask=[63,6,91,79,102,109,125,7,127,111][+id[n]]
     const at=u+(n-.5)*.023
     for(let b=0;b<7;b++)if(mask&1<<b){
      const hBar=b===0||b===3||b===6
      const side=hBar?0:b<=2?1:-1
      const level=[2,1,-1,-2,-1,1,0][b]
      box(at+side*.007,.906+h+.007*level,v+.1845,hBar?.014:.002,hBar?.002:.014,.001,ink,6)
     }
    }
    box(u-.049,.906+h,v+.1845,.017,.018,.001,cols[(j+3*m)%8],6)
   }
   for(let j=-1;j<=1;j++){
    let u=j*1.236,v=-.392
    box(u,.966,v,1.033,.087,.32,ash,4)
    // Physical wall cutaway, built in layers with insulation, studs, cladding and a green roof.
    for(let i=-1;i<=1;i++){
     let col=cols[(3*j+i+14)%8]
     box(u-.123*i,1.362+.052*i,v+.071*i,.709,.685+.106*i,.061,col,i===-1?4:i===0?20:19)
    }
    for(let i of [-1,1])box(u+.371*i,1.341,v+.035,.048,.679,.221,bronze,6)
    box(u,1.851,v,1.022,.063,.411,stone,23)
    for(let l=0;l<19;l++){
     let p=map(u+r(-.39,.39),1.891,v+r(-.121,.121))
     g.ball(p.x,p.y,p.z,.076,r(.037,.128),.062,l%2?0x799548:0x366332,9,7,4)
    }
   }
  }
 },{dist:126})
 let {map}=shopFrame(null,at,a)
 for(let i=-3;i<=3;i++){
  let p=map((size-.38)*i/3,0,0)
  w.block(y,p.x,p.z,.732)
 }
 ;(w.visits??=[]).push(({idle})=>{
  const visitors=[[.34,k?-1.125:-1.367,'serve'],[-.719,k?1.239:1.126,'shop'],[.671,1.356,'shop']]
  for(let [u,v,role] of visitors){
   let p=map(u,0,v)
   const opts={h:k?.012:-.008},angle=(v>0?pi:0)-a+(u>0?.168:-.137)
   if(!k){
    const dx=swatch.x-p.x,dz=swatch.z-p.z
    opts.exhibit={place:role==='serve'?2:u<0?0:1,
     local:V(dx*cos(angle)-dz*sin(angle),swatch.y-p.y-opts.h,dx*sin(angle)+dz*cos(angle))}
    if(role==='shop'){
     const [r,s]=visitors[u<0?2:1],q=map(r,0,s).sub(p)
     opts.exhibit.beside=Math.atan2(q.x*cos(angle)-q.z*sin(angle),q.x*sin(angle)+q.z*cos(angle))
    }
   }
   idle(p.x,p.z,y,angle,role,opts,false)
  }
 })
}
export function demonstration(w){
 bench(w,624.293,-66.884,-.298,0)
 bench(w,651.791,-94.19,.224,1)
 // Thin slats for the access covers and expansion joints follow the wooden deck.
 w.template('连桥 · 检修格',g=>{
  g.box(0,0,0,1.154,.014,.621,0x56483b,6)
  for(let j=0;j<12;j++)g.box((j-5.5)*.092,.01,0,.078,.013,.564,j%2?0xa5754c:0xb88357,4)
  for(let x of [-.489,.489])for(let z of [-.24,.24])g.cyl(x,.022,z,.021,.011,bronze,6,8)
 })
 w.chunk('sky','燕翼长廊 · 构造分缝',g=>{
  for(let i=0;i<9;i++){
   let z=-42.891-i*19.378
   g.box(638,y+.003,z,41.21,.009,.051,ink,6)
   for(let s of [-1,1]){
    g.box(638,y+.008,z+s*.028,41.21,.006,.017,0xbf9667,6)
    w.instance('sky','连桥 · 检修格',638+s*10.713,y+.001,z+.402,1,0,{dist:52})
   }
  }
 },{dist:91})
}
