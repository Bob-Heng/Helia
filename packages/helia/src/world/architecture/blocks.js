import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,leaf,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {bounds,polyBlock,within} from '../../core/polygon.js'
import {islandAt} from '../layout/delta.js'
import {shopFrame,boutique,retail} from '../commerce/shops.js'
import {offPath} from '../streets/boulevards.js'
const zinc=0x455458,black=0x293236,rust=0xa15537,cedar=0x976341,bronze=0xb48a5b,cream2=0xeadac0,olive=0x517454,clay=0xb24f32
const facades={
 quay:[19,[0x934633,0x844633,0xb35839,0x9b6345],0x465968,0x47392d,3.33,.61],
 atelier:[19,[0xc6744a,0x805943,0x9c4b35,0xb88667],0x46636c,0x364042,4.51,.85],
 brick:[19,[0x894531,0x99523c,0xbc7959,0x94623c],0x4e555e,0x6b4635,3.42,.67],
 garden:[13,[0xddd8ca,0xcac6b9,0xc7bf9e,0xd7a471],0x4c686e,0x82563b,4.65,.41],
 timber:[4,[0x965832,0xc18c5e,0xb4794b,0x935d3b],0x545c50,0x584031,3.17,.37],
 terrace:[23,[0xe1dac4,0xbbb2a4,0xc8c3b0,0xe3c6a8],0x628182,0x506662,4.18,.43],
 glass:[6,[0x789396,0x525959,0x8a8580,0xaa936e],0x456473,0x3d535a,2.78,.22],
 tower:[6,[0xa28f7b,0x415264,0x6d8a8b,0x646d75],0x37506a,0x506878,3.46,.36],
 amber:[23,[0xcba976,0xc3a689,0xb78c61,0xb7a690],0x444a4d,0x9a815b,2.53,.36],
 lane:[13,[0xe0d2b8,0xb6ae9c,0xe4dbc3,0xd3ae85],0x425355,0x5d4640,2.52,.74],
 temple:[20,[0x9c8e7d,0xbfa485,0xc8a17a,0xaf7350],0x424c43,0x774730,3.32,.54],
 village:[13,[0xf0dfc8,0xddd2bf,0xebe6d6,0xd6d6c9],0x5a655c,0x392e25,2.77,.69],
 fair:[6,[0xcfdbd8,0x81929a,0x96a49e,0xb3b8ad],0x375e69,0x85887c,5.83,.49],
 salt:[20,[0x8b8477,0xad9f81,0xc9a981,0xb9a786],0x476157,0x836644,4.49,.56]
}
export function boxFoot(x,z,W,D,a=0){
 const {map}=shopFrame(null,V(x,0,z),a)
 return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([s,t])=>{let p=map(s*W/2,0,t*D/2);return [p.x,p.z]})
}
function pitched(g,W,D,H,h,c,up=false){
 let a=W/2+.74,d=D/2+.88
 for(let s of [-1,1]){
  if(!up)g.quad(V(-a,H,s*d),V(a,H,s*d),V(a,H+h,0),V(-a,H+h,0),c,6,0,0,4,1)
  else g.quad(V(a*s,H,-d),V(a*s,H,d),V(0,H+h,d),V(0,H+h,-d),c,6,0,0,2,2)
  if(!up){
   g.tri(V(s*W/2,H,-d),V(s*W/2,H,d),V(s*W/2,H+h,0),0xc4b096,13)
   g.box(0,H-.08,s*d,W+1.66,.26,.29,0x312e2d,6)
  }else g.tri(V(-a,H,s*D/2),V(a,H,s*D/2),V(0,H+h,s*D/2),0xa5654c,19)
 }
 g.box(0,H+h,0,up?.32:W+1.86,.265,up?D+2:.315,black,6)
}
// Shopfronts fill the principal facade of a mixed-use lot. The other bays
// use a recessed pair of doors. Share the latches, joinery and transom by type.
function entries(w,T,layer,x,z,W,D,angle,scale,biz,i){
 const style=['quay','brick','atelier'].includes(T)?0:['village','temple','lane'].includes(T)?1:['garden','timber','terrace'].includes(T)?2:3
 const key='街坊 · 门扇 '+style+' '+(i%2)
 if(!w.protos.has(key))w.template(key,g=>{
  const old=style<=1,traditional=style===1
  const paint=[[0x355847,0x3b444d],[0x62402a,0x603926],[0x8a532e,0x685035],[0x365156,0x616973]][style][i%2]
  const frame=style===3?6:4,highlight=i%2?0xbf945d:0xa87543
  const bar=(u,y,v,b,h,d,c=paint,f=frame)=>g.box(u,y,v,b,h,d,c,f)
  const sides=old?1.052:1.174
  // Flush sill, drain grille, double rebates and a shallow light over the jambs
  bar(0,.022,.904,3.386,.042,.813,0x998875,13)
  bar(0,.045,1.245,2.618,.009,.077,zinc,6)
  for(let s of [-1,1]){
   bar(s*1.541,1.577,.539,.166,3.139,.275)
   bar(s*1.451,1.533,.682,.027,3.062,.039,highlight,6)
   bar(s*1.536,.275,.578,.231,.541,.309,0x736c61,23)
   bar(s*sides,1.278,.608,.112,2.523,.18)
   bar(s*.063,1.25,.627,.113,2.444,.141)
   const c=s*sides*.5
   for(let [h,d] of [[.153,.184],[2.422,.126]])bar(c,h,.621,sides,d,.118)
   bar(c,old?.75:.235,.64,sides-.067,old?.082:.042,.132)
   if(old){
    bar(c,.439,.613,sides-.114,.413,.11)
    bar(c,.441,.671,sides-.286,.306,.046,tint(paint,1.119),4)
    for(let j of [-1,1])bar(c+j*.152,1.556,.637,.033,1.566,.083)
    for(let h of [1.844,2.141])bar(c,h,.644,sides-.116,.036,.079)
    for(let h of [.548,1.741,2.274])bar(s*sides*.5+s*.731,h,.621,1.455-sides,.059,.117)
    if(traditional)bar(s*1.268,1.258,.654,.044,2.417,.043)
   }else for(let h of [.873,1.296])bar(c,h,.599,sides-.129,.022,.01,0xb6c9c4,0)
   // Two pull brackets meet each grip and the moving stile.
   const X=.079*s,r=old?.023:.021,lo=old?.92:.69,hi=old?1.312:1.48
   g.rod(V(X,lo,.792),V(X,hi,.792),r,highlight,6,9)
   for(let h of [lo+.033,hi-.033]){
    g.rod(V(X,h,.694),V(X,h,.792),.019,highlight,6,7)
    g.rod(V(X,h,.688),V(X,h,.713),.041,highlight,6,10)
   }
  }
  for(let y of [2.519,2.938])bar(0,y,.621,3.149,.123,.153)
  for(let j=-4;j<=4;j++)if(old||j%2===0)bar(j*.304,2.722,.607,.048,.339,.117)
  bar(0,3.115,.644,3.248,.178,.238)
  bar(0,3.206,1.127,2.816,.055,.117,0xffdf9d,5)
  if(old)for(let s of [-1,1]){
   bar(1.533*s,3.134,1.143,.122,.145,1.055)
   g.rod(V(s*1.533,2.541,.626),V(s*1.533,3.166,1.358),.061,paint,4,6)
  }
 })
 for(let j=biz?1:0;j<4;j++){
  const a=angle+j*pi/2,depth=j%2?W/2:D/2
  const right=j%2?scale.z:scale.x,normal=j%2?scale.x:scale.z
  w.instance(layer,key,x-depth*sin(a),.011,z+depth*cos(a),V(right,scale.y,normal),-a,{dist:114})
  w.stats.entryPairs=(w.stats.entryPairs||0)+1
 }
}
function mass(g,T,W,D,H,i,biz){
 const [k,C,glass,trim,pitch,bar]=facades[T],tone=C[i%4]
 const home=['garden','terrace','timber'].includes(T)
 const tall=['tower','glass','amber'].includes(T)
 const old=['quay','brick','lane','village','temple','atelier'].includes(T)
 const attic=['village','lane','quay','temple'].includes(T),port=T==='quay'
 let y0=biz?4.58:0
 for(let j=0;j<4;j++){
  let A=j*pi/2,L=j%2?D:W,b=j%2?W*.5:D*.5
  const {map,box}=shopFrame(g,V(),A),u=L/2,n=max(2,round(L/pitch)),band=old?1.34:home?.72:.31
  let start=biz&&j===0?4.58:0
  g.quad(map(-u,start,b),map(u,start,b),map(u,H,b),map(-u,H,b),tint(glass,.84+.065*i),1,0,0,n*(old?1:2),H/3.65)
  if(start>0){
   g.quad(map(-u,0,b-2.32),map(u,0,b-2.32),map(u,4.67,b-2.32),map(-u,4.67,b-2.32),trim,4)
  }
  let N=max(1,round((H-y0)/3.65)),delta=(H-y0)/N
  for(let t=0;t<=n;t++){
   let m=t/n
   box(m*L-u,(H+start)*.5,b+.08,bar*(t===0||t===n?1.21:1),H-start,.42,tone,k)
  }
  if(!tall||i%2)for(let t=0;t<N;t+=tall?3:1){
   let row=t===0?y0+.17:y0+t*delta
   box(0,row,b+.056,L+.23,band,.44,old?tone:t===0?trim:tone,k)
   if(old&&t%2===0){
    if(t===0&&!biz){
     const outer=(L+.58)*.5
     for(let s of [-1,1])box(s*(outer+1.578)*.5,row+.52,b+.36,outer-1.578,.158,.48,i%2?0xc6a482:cream2,23)
    }else box(0,row+.52,b+.36,L+.58,.158,.48,i%2?0xc6a482:cream2,23)
   }
  }
  if(home){
   for(let n=biz?0:1;n<round(H/3.65);n++){
    let y=y0+n*3.65
    if(y>H-2.5)break
    let span=L*(i%2?.79:.62),q=(L-span)*.41*cos(n*3+i)
    box(q,y+.14,b+.76,span,.34,1.98,i%2===0?cream2:tone,13)
    box(q,y+.76,b+1.73,span,.92,.149,trim,6)
    box(q-.251*span,y+.97,b+1.787,span*.44,.669,.43,0x578049,9)
   }
  }else if(tall&&i%3!==0){
   for(let n=1;n<=3;n++){
    let y=H*n/4
    box(0,y,b+.15,L+.49,.46,.97,trim,6)
   }
  }
 }
 g.box(0,H-.275,0,W+1.18,.552,D+1.29,tone,k)
 if(attic){
  pitched(g,W,D,H,min(T==='temple'?9.12:5.6,min(D,W)*.31),T==='village'?0x484846:port?0x594a48:0x413e3c,port)
 }else if(T==='atelier'){
  let n=max(2,round(W/7)),d=W/n
  for(let j=0;j<n;j++){
   let x=j*d-W/2,dep=D*.5
   g.quad(V(x,H,-dep),V(x+d,H+3,-dep),V(x+d,H+3,dep),V(x,H,dep),0x374d59,7)
   g.box(x+d,H+1.47,0,.14,3,D,0x53818b,1)
   for(let s of [-1,1])g.tri(V(x,H,s*dep),V(x+d,H,s*dep),V(x+d,H+3,s*dep),tone,k)
  }
 }else{
  g.box(0,H+.14,0,W-.54,.29,D-.54,home||i%2===0?0x5c783e:0x7b7973,home||i%2===0?2:20)
  g.box(0,H+1.33,0,W*.41,2.39,D*.37,trim,20)
  g.box(0,H+2.61,0,W*.51,.27,D*.46,0x254967,7)
  for(let j of [-1,1])g.box(j*W*.36,H+.6,0,W*.185,.18,D*.61,0x2e4c63,7)
 }
}
function fittings(g,T,W,D,H,id,biz){
 const [k,C,glass,trim,pitch,bar]=facades[T],tone=C[id%4]
 const old=['quay','brick','lane','village','temple','atelier'].includes(T),home=['garden','terrace','timber'].includes(T)
 const tall=['tower','glass','amber'].includes(T)
 for(let j=0;j<4;j++){
  let L=j%2?D:W,v=j%2?W/2:D/2
  let {map,box}=shopFrame(g,V(),j*pi/2),n=max(2,round(L/pitch)),dx=L/n
  const low=biz?4.58:0
  let N=max(1,round((H-low)/3.65)),dim=(H-low)/N
  for(let u=0;u<n;u++){
   let x=(u+.5)*dx-L/2
   if(old){
    for(let m=0;m<N;m++){
     if(m>0&&j%2===1&&m%2)continue
     let y=low+(m+.5)*dim
     box(x,y,v+.114,dx-bar, .082,.19,trim,6)
     box(x,y,v+.106,.088,dim-.73,.25,trim,6)
     if(m%2===0&&(m||biz||abs(x)>(3.21+dx-bar+.32)*.5))box(x,y-dim*.5+.62,v+.28,dx-bar+.32,.14,.63,cream2,13)
    }
    if((T==='quay'||T==='brick')&&H>8){
     let span=(dx-bar-.24)*.5
     const p=t=>map(x+cos(t*pi)*span,H-1.67+sin(pi*t)*1.06,v+.38)
     g.tube(samples(9,p),.148,cream2,23,5)
    }
   }else if(tall||T==='fair'){
    const base=abs(x)<2.212?3.36:0
    if(H<=base)continue
    box(x+.32,(H+base)*.5,v+.37,.12,H-base,.812,tone,k)
    if(u%2===0)box(x-.03,(H+base)*.5,v+.31,.076,H-base,.61,trim,k)
   }else if(home){
    for(let m=0;m<N;m++){
     let y=low+(m+.5)*dim
     if(!m&&!biz&&abs(x)<2.537)continue
      box(x,y,v+.28,.11,dim,.36,trim,k)
     if((m+u)%3===1)box(x-.47,y,v+.31,.78,dim-.46,.37,cedar,4)
    }
   }
  }
  if(!biz||j!==0){
   box(0,1.56,v+.28,3.435,3.14,.411,trim,k)
   box(0,1.511,v+.537,3.006,2.952,.107,old?0x354344:0x53737c,1)
   box(0,3.36,v+.82,min(4.68,L*.81),.23,1.96,T==='village'?black:cream2,13)
  }
  if(old){
   let x=-L*.5+.21
   g.rod(map(x,.062,v+.42),map(x,H+.5,v+.42),.108,zinc,6,7)
   for(let y=1.13;y<H;y+=2.8)box(x,y,v+.47,.293,.126,.45,black,6)
  }
 }
}
export function block(w,T,x,z,W,D,H,angle=0,code=0,shops=null,name=''){
 const i=(code%4+4)%4,biz=!!shops
 // Template reuse favours regular structural bays, while each survey lot keeps its measured dimensions.
 const WW=round(W/4)*4,DD=round(D/4)*4,HH=biz?4.58+max(1,round((H-4.58)/3.65))*3.65:max(1,round(H/3.65))*3.65
 const key=(biz?'商住 ':'街坊 ')+T+' '+i+' '+WW+'×'+DD+' '+HH.toFixed(1)
 const scale=V(W/WW,H/HH,D/DD)
 if(!w.protos.has(key)){
  w.template(key,g=>mass(g,T,WW,DD,HH,i,biz))
  w.template(key+' 细部',g=>fittings(g,T,WW,DD,HH,i,biz))
 }
 const layer=H>=34?'towers':'park'
 w.instance(layer,key,x,.01,z,scale,-angle,{dist:H>47?1320:H>=24?825:593})
 w.instance(layer,key+' 细部',x,.011,z,scale,-angle,{dist:H>40?224:146,noShadow:true})
 entries(w,T,layer,x,z,W,D,angle,scale,biz,i)
 const poly=boxFoot(x,z,W+.41,D+.41,angle)
 polyBlock(w,0,poly)
 w.districts.push({T,x,z,W,D,H,angle,name,poly,fabric:{WW,DD,HH,biz,i,pitch:facades[T][4],bar:facades[T][5]}})
 let f=shopFrame(null,V(x,0,z),angle)
 const unscaled=4.57*scale.y
 if(shops||name){
  const market=retail[shops]||retail.works
  w.chunk('park',(name||T)+' · 沿街',g=>{
   if(shops){
    let n=max(1,round(W/7.76)),width=W/n
    for(let j=0;j<n;j++){
     let p=f.map((j+.5)*width-W*.5,0,D/2+.31),index=market[(j+code*3)%market.length]
     index=boutique(w,g,p,angle,width,index,{style:shops,height:unscaled,cover:j%2===1&&unscaled>4.22,blade:j===1&&shops!=='luxe'&&unscaled>4.3})
     w.stalls.push({kind:index,site:'quarter',walk:false,x:p.x,z:p.z,a:angle,w:width})
    }
   }
   if(name){
    let {box,sign}=shopFrame(g,V(x,0,z),angle),height=biz?min(H-1.14,7.71):4.19
    let c=shops==='luxe'?'#393735':T==='village'?'#563a23':T==='quay'?'#813f26':'#1e484b'
    const d=T==='terrace'||T==='garden'||T==='timber'?2.06:1.07
    box(0,height,D*.5+d,min(W*.83,10.4),1.92,.31,0x65533f,6)
    sign(0,height,D*.5+d+.17,min(W*.812,10.28),1.83,name,'#fff0cc',c)
   }
  },{dist:176})
 }
 if(['terrace','timber','garden','amber'].includes(T)||i===0){
  if(!['village','temple','quay','lane','atelier'].includes(T))for(let j=0;j<4;j++){
   const p=f.map((j%2-.5)*W*.64,H,(floor(j/2)-.5)*D*.59)
   w.instance(layer,'tree'+j%3,p.x,p.y+.22,p.z,.54+sin(code+j)*.24,j,{dist:268})
  }
 }
}
export function cityTree(w,x,z,m=1,a=0,t=0,y=.01,bed=true){
 if(bed){
  w.instance('park','街树池',x,y,z,m*.87,a,{dist:119})
  w.block(0,x,z,.879*m)
 }else w.block(0,x,z,.236*m)
 w.instance('park',t===5?'palm':'tree'+t,x,y+(bed?.24:0),z,m,a,{dist:m>1.05?412:332})
 w.trees.push({x,z,r:m,variant:t})
}
export function objects(w){
 w.template('街树池',g=>{
  g.cyl(0,.186,0,1.14,.369,0xaf947c,23,14)
  g.cyl(0,.372,0,1.033,.044,0x5b733c,2,14)
  g.ring(0,.375,0,1.066,.042,0x896046,4,14)
 })
 w.template('路边垃圾桶',g=>{
  g.cyl(0,.48,0,.284,.85,0x4a544f,6,12,.326)
  g.cyl(0,.82,0,.318,.21,0x1c2522,6,12)
  g.cyl(0,.992,0,.348,.15,bronze,6,12,.31)
  for(let j=0;j<12;j++)g.box(cos(j*pi/6)*.32,.484,sin(j*pi/6)*.32,.056,.76,.067,cedar,4)
 })
}
export function lineOfTrees(w,x,z,x1,z1,space=9,m=1,variant=0,bed=true){
 const N=max(1,round(hypot(x1-x,z1-z)/space))
 for(let j=0;j<=N;j++){
  let X=mix(x,x1,j/N),Z=mix(z,z1,j/N)
  cityTree(w,X,Z,m*(.95+.125*sin(j*31.68)),j*1.732,Array.isArray(variant)?variant[j%variant.length]:variant,.085,bed)
 }
}
export function forest(w,n=560){
 let r=rng(2941),exclusions=w.obstacles.filter(o=>o.y===0)
 let count=0
 for(let i=0;i<4400&&count<n;i++){
  let x=r(-1027,1080),z=r(-917,519),s=islandAt(x,z)
  if(!s||!offPath(w,x,z,3.36))continue
  if(s.id===0&&r()<.6)continue
  if(exclusions.some(o=>o.d?within(o,x,z,4.46):abs(x-o.x)<o.r+5&&abs(z-o.z)<o.r+5))continue
  let t=s.id===3?3:s.id===2&&r()<.38?5:floor(r(0,4.15)),m=r(.79,1.64)
  // Reserve the timber works and put this planting on the south side of the apron.
  if(x> -737&&x< -682&&z>124&&z<159)z=161.364
  cityTree(w,x,z,m,r(0,tau),min(t,5),.04,false)
  if(count%2===0)for(let i=0;i<4;i++)w.instance('park','shrub',x+r(-2.2,2.2),.02,z+r(-2.74,2.74),r(1.16,2.66),i,{dist:129})
  count++
 }
}
