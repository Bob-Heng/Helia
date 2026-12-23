// Permanent framework of the east fair. The canopies and planting in the forecourt
// are removable. Main aisles, service strips and the staircase landings remain clear.
import {V,P,polar,lerp,samples,path,rng,white,cream,brass,teal,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
const enamel=0xf1ebd6,copper=0xb26b39,graphite=0x283d45,satin=0x9b9c92,cedar=0xad693b,light=0xffdb9d,moss=0x527435
const fern=0x1d715c,rose=0xc55129,ochre=0xe1ac4d
const X=638,Y=10.2
export function fabric(w,edge,n,s,name){
 // Aligned tension cable, gasket, folded metal joints, purlin cleats and photovoltaic strings.
 w.chunk('park',name+' · 索网与组件',g=>{
  for(let j=0;j<n;j++){
   const arch=(u,v,h=0)=>{
    let P=edge(u,(j+.026+.935*v)/n,.285+.74*sin(v*pi))
    P.y+=h
    return P
   }
   for(let r of [0,1]){
    let edgePt=(t,d=0)=>arch(t,r,d+.052)
    g.tube(samples(36,t=>edgePt(t)),.096,graphite,6,6)
    g.tube(samples(36,t=>edgePt(t,.074)),.049,enamel,6,5)
   }
   for(let i=0;i<5;i++){
    const pv=i%2===0&&j%3===0,window=(i+2*j)%5===0
    const F=(u,v,h=0)=>arch((i+u)*.2,v,h)
    let col=window?graphite:pv?0xb9c6ca:0xb2b9b4
    for(let m=0;m<(window?5:pv?8:4);m++){
     const seam=t=>F(m/(window?5:pv?8:4),t,window?.086:.061)
     g.tube(samples(9,seam),m===0?.074:window?.048:pv?.031:.027,col,6,5)
    }
    if(window||pv){
     for(let v of window?[.325,.675]:[.186,.389,.596,.792]){
      g.tube(samples(10,u=>F(u,v,.081)),.038,window?graphite:0xcdd0bc,6,5)
     }
    }
    if((i+2*j)%3===0){
     let q=F(.02,.064,.037)
     g.cyl(q.x,q.y,q.z,.22,.187,satin,6,7,.164)
     g.cyl(q.x,q.y+.116,q.z,.077,.099,graphite,6,6)
    }
    if((i+j)%2===0){
     const P=F(.013,.01,-2.497),Q=F(.955,.969,-2.541)
     g.rod(P,Q,.042,satin,6,5)
    }
   }
  }
  for(let v of [0,1]){
   const curve=(t,d=0)=>edge(t,v,d)
   for(let [h,c,r] of [[.142,enamel,.364],[-.682,s===1?fern:copper,.174],[-1.551,graphite,.195],[-1.877,light,.061]]){
    g.tube(samples(49,u=>curve(u,h)),r,c,h<-1.8?5:6,8)
   }
   for(let i=0;i<=74;i++){
    let u=i/74
    g.rod(curve(u,-.199),curve(u,-1.751),i%4===0?.109:.055,i%4===0?enamel:satin,6,6)
    if(i%4===2){
     const point=curve(u,-1.429)
     g.rod(P(point,0,0,-.33),P(point,0,0,.33),.193,copper,6,9,.103)
    }
   }
  }
  // Lateral purlins bind the two rows of Y-columns.
  for(let u of [.07,.855])g.tube(samples(56,t=>edge(u,t,-1.792)),.183,s===1?fern:rose,6,7)
 },{dist:328})
}
function arrival(w){
 w.chunk('sky','燕翼连桥 · 日照廊',g=>{
  // A pair of folded solar collectors. Their tips are set below the line of sight to the sign.
  for(let s of [-1,1]){
   let x=X+s*7.297
   for(let j=0;j<6;j++){
    let z=-3.664-j*6.422
    if(j===5)z=-36.991
    let q=V(x,Y,z)
    g.cyl(x,Y+.28,z,.347,.561,graphite,6,12,.279)
    g.rod(q,P(q,.297*s,3.712,0),.169,cedar,4,12,.219)
    for(let b of [-1,1]){
     let base=P(q,.212*s,2.81,0)
     g.rod(base,P(q,.394*s,4.767,b*2.212),.114,satin,6,8,.048)
    }
    w.block(Y,x,z,.363)
    let angle=.218*cos(.748*j+s*.361)
    let proj=(u,v)=>V(x-s*u*3.57+.381*sin(pi*v),Y+4.295+.791*cos(u*pi)+angle*(v-.5)+.684*sin(pi*v)*(1-u),z+(v-.5)*6.127+.721*u)
    g.grid(10,10,proj,j%3===2?0xc9d7c8:0x274e68,j%3===2?28:7)
    for(let t of [0,.5,1]){
     g.tube(samples(16,u=>proj(u,t)),.076,s===1?fern:rose,6,7)
     g.tube(samples(12,u=>proj(t,u)),.076,t===1?light:enamel,t===1?5:6,7)
    }
    g.rod(P(q,.294*s,3.22,0),proj(.54,.5),.102,enamel,6,8,.056)
    g.tube(samples(14,u=>proj(.035,u)),.101,graphite,6,8)
    let p=P(q,-s*.254,.117,.189)
    g.box(p.x,p.y,p.z,.991,.161,5.693,graphite,6)
    g.box(p.x,p.y+.34,p.z,1.051,.571,5.8,cedar,4)
    for(let a of [.46,.63])g.box(p.x,p.y+a,p.z,1.087,.044,5.841,a>.48?enamel:copper,6)
    g.box(p.x,p.y+.664,p.z,.972,.078,5.711,moss,2)
    for(let i=-3;i<=3;i++)w.instance('sky','shrub',p.x,p.y+.713,p.z+.69*i,.836+.28*cos(i*9+j),i,{dist:127,show:true})
    for(let i of [-1,1])w.instance('sky','flowers',p.x-s*.25,p.y+.719,p.z+i*1.443,V(.931,.78,.626),pi/2,{dist:115,show:true})
    w.block(Y,p.x,p.z,.534,2.91)
    if(j<5){
     const A=V(x-s*1.544,Y+.041,z+3.444)
     g.box(A.x,A.y,A.z-3.194,.193,.044,6.411,copper,6)
     g.box(A.x-s*.22,A.y,A.z-3.214,.071,.042,6.411,graphite,6)
    }
   }
   // Actual hangers at the entrance to the central deck and a narrow stone sill.
   let z=-45.993, px=X+s*9
   let h=23.7+5.61*cos(pi*9/43)+2.04
   g.rod(V(px,22.046,-43.89),V(px,h,z),.164,graphite,6,9)
   g.ball(px,h,z,.351,.326,.293,satin,6,12,6)
   g.box(px,22.179,-43.89,.85,.259,.691,graphite,6)
   for(let j=-3;j<=3;j++)g.box(X+s*(13.5+.69*j),Y+.032,-40.253,.098,.057,.59,copper,6)
  }
  for(let j of [18.243,22.109])g.box(X,j,-43.889,22.467,.134,.631,copper,6)
  g.box(X,18.158,-43.719,22.313,.06,.162,light,5)
  // A lattice of pavers marks the passing bays.
  for(let j=0;j<18;j++){
   let z=-3.86-2.054*j
   g.box(X,Y+.019,z,11.774,.024,.047,0x8b958b,6)
   if(j%4===1)for(let s of [-1,1])g.box(X+4.897*s,Y+.038,z,.765,.024,.127,copper,6)
  }
 },{dist:352})
}
function raingarden(w){
 // The fair's south gate drains through two test cells. Rain chains feed the central basins.
 for(let [x,z,r,N,rot] of [[559,-18,12.36,7,.18],[711,-26,9.2,6,-.8]]){
  w.block(0,x,z,r*.77)
  w.chunk('park','东洲 · 雨链花园',g=>{
   const f=(u,d,h=0)=>polar(V(x,h,z),d,rot+u*tau)
   g.cyl(x,.196,z,r*.77,.32,graphite,20,68)
   g.cyl(x,.318,z,r*.25,.488,0xaa784c,23,38)
   g.band(x,.378,z,r*.714,r*.794,0xaf7f47,6,72)
   g.band(x,.131,z,r*.77,r*1.16,0xcbbc99,23,68)
   for(let d of [.871,1.104])g.band(x,.136,z,d*r,d*r+.084,cedar,6,80)
   for(let j=0;j<N;j++){
    let a=rot+tau*j/N
    // Curved islands leave clear gaps at the rim to see water and the nesting of the petals.
    const lo=(j+.022)*tau/N+rot,hi=(j+.81)*tau/N+rot
    let fill=(u,v,h=.713)=>polar(V(x,h,z),r*(.578+.169*v),mix(lo,hi,u))
    g.grid(12,2,(u,v)=>fill(u,v),moss,2)
    for(let d of [0,1]){
     g.grid(12,1,(u,v)=>fill(u,d,.323+.445*v),0xcfb892,23)
     g.grid(3,1,(u,v)=>fill(d,u,.323+.456*v),0xae9676,23)
     g.tube(samples(14,t=>fill(t,d,.761)),.043,copper,6,7)
    }
    if(j%3!==2){
     for(let b=0;b<5;b++)g.grid(18,1,(u,v)=>fill(.066+.878*u,.861+.087*b+.073*v,.776),b%2?0xab7138:0xba7e48,4)
    }
    for(let m=0;m<9;m++){
     let q=fill((m+.5)/9,.36)
     w.instance('park','shrub',q.x,.749,q.z,.713+.31*sin(m+j),j,{dist:123,show:true})
     if(m%3===1)w.instance('park','flowers',q.x,.83,q.z,.738,pi/2-a-.32,{dist:139,show:true})
    }
    const stem=f(j/N,.956,.498)
    const hue=[0xe3b169,0xd4dfb0,0xf2e0c0,0x427b67][j%4]
    // Twin cones are lofted as complete petals, with curved metal spars on the perimeter.
    const membrane=(u,v)=>{
     let rise=r*(.446+.111*cos(3*a))*sin(u*pi*.615)
     let spread=r*.19*sin(pi*u)**.67
     return P(stem,r*.549*cos(a)*u+spread*(2*v-1)*sin(a),
       rise+spread*.344*(2*v-1)**2+1.36*u*u,
       r*.549*sin(a)*u-spread*(2*v-1)*cos(a))
    }
    g.grid(23,9,membrane,hue,28)
    for(let v of [0,.5,1])g.tube(samples(25,t=>membrane(t,v)),v===.5?.138:.071,v===.5?copper:enamel,6,7)
    for(let i=1;i<9;i++)g.tube(samples(8,t=>membrane(i/9,t)),.032,hue,6,5)
    let pt=membrane(.985,.5)
    let q=V(pt.x,.42,pt.z)
    g.rod(q,pt,.041,copper,6,7)
    for(let i=0;i<17;i++){
     let h=mix(.462,pt.y,i/17)
     g.cyl(q.x,h,q.z,.061,.114,copper,6,9,.128)
    }
    let Y=V(x,.44,z)
    g.rod(Y,membrane(.47,.5),.163,graphite,6,8,.114)
    g.ring(q.x,.372,q.z,.457,.018,0x8cd3bf,11,23)
   }
   for(let j=0;j<18;j++){
    let p=f(j/18,r*.374,.363)
    const B=(t)=>lerp(p,V(x,1.02,z),t).add(V(0,2.14*sin(pi*t),0))
    g.tube(samples(17,B),.038,0x70b7c4,11,6)
    g.cyl(p.x,.359,p.z,.105,.086,copper,6,9)
   }
   g.cyl(x,.89,z,.911,1.03,graphite,6,26,.82)
  },{dist:382})
  w.chunk('park','东洲 · 过滤池',g=>{
   g.band(x,.363,z,.85,r*.717,0x3a8583,11,72)
  },{mat:'water',dist:368})
 }
}
function pavilions(w){
 // Temporary timber information and small vendor desks. Fabric is stretched between four uneven poles.
 for(let i=0;i<4;i++){
  let hill=i%2,code='博览会 · 临展 '+i
  w.template(code,g=>{
   let col=[fern,rose,ochre,0x2f6279][i]
   const f=(u,v)=>V((u-.5)*8.74,4.8+1.27*(2*u-1)*(2*v-1)-.59*sin(pi*u)*sin(pi*v),(v-.5)*6.37)
   for(let j=0;j<7;j++){
    g.grid(5,16,(u,v)=>f((u+j)/7,v),j%3===1?enamel:col,28)
    g.tube(samples(15,t=>f(j/7,t)),.037,enamel,6,6)
   }
   for(let u of [0,1]){
    g.tube(samples(13,t=>f(t,u)),.081,graphite,6,8)
    for(let v of [0,1]){
     let a=f(u,v),b=V(3.713*(u*2-1),0,2.81*(v*2-1))
     g.rod(b,P(a,0,.197,0),.087,cedar,4,9,.076)
     g.cyl(b.x,.137,b.z,.224,.271,graphite,6,12)
     g.ball(a.x,a.y+.133,a.z,.132,.134,.13,copper,6,10,7)
    }
   }
   g.box(0,.061,0,8.04,.122,5.935,0x87542b,4)
   g.box(0,.627,.61,4.121,1.019,1.23,col,6)
   g.box(0,1.173,.61,4.323,.118,1.31,cedar,4)
   g.box(0,1.091,1.254,4.124,.074,.051,light,5)
   for(let k=-13;k<=13;k++)g.box(k*.147,.613,1.248,.076,.79,.046,0xcaa272,4)
   g.box(0,1.52,-1.72,5.4,2.79,.284,col,6)
   for(let k=0;k<3;k++){
    let x=1.6*(k-1)
    g.box(x,1.197,-1.46,1.486,1.423,.376,graphite,6)
    for(let d=0;d<4;d++){
     let y=.583+.364*d
     g.box(x,y,-1.224,1.466,.056,.46,cedar,4)
     for(let t=-2;t<=2;t++){
      g.cyl(x+.261*t,y+.131,-1.226,.077,.227,t%2?ivoryOrSand:col,6,10,.083)
      g.cyl(x+.261*t,y+.267,-1.226,.098,.036,copper,6,9)
     }
    }
   }
   g.sign(['~3 实验工坊|MAKERS','~2 港湾园艺|GREEN   SHOP','~4 北岸咖啡|Harbour Roast','~6 票务中心|EXPO   TICKETS'][i],0,2.497,-1.565,4.751,.836,0,'#fff3de',['#214337','#a13b25','#7e482a','#1d445e'][i])
   g.box(0,3.283,0,5.68,.111,.253,light,5)
   for(let x of [-2.37,2.37])g.rod(V(x,3.283,0),f(.5+x/8.74,.5),.027,satin,6,6)
  })
 }
 const desks=[[535,-23,.86,0],[536.2,-7,1.21,1],[592,-6,-.437,2],[600,-18,-1.11,3],[684,-9,.8,1],[728,-30,-1.36,0],[729,-17,-1.94,2]]
 for(let [x,z,a,k] of desks){
  let point=(u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)]
  w.instance('park','博览会 · 临展 '+k,x,.08,z,1,a,{dist:216})
  // Keep access through both sides of the awning. Only furniture and poles obstruct movement.
  for(let i of [-1,1])for(let j of [-1,1])w.block(0,...point(i*3.75,j*2.83),.158)
  for(let j=-4;j<=4;j++){
   w.block(0,...point(j*.5,.61),.667)
   w.block(0,...point(j*.612,-1.61),.47)
  }
  w.visits.push(({idle})=>{
   idle(...point(0,-.327),0,a,'serve',{h:.204},false)
   for(let j=0;j<2;j++)idle(...point(j-.25,1.86),0,a+pi,'shop',{h:.197},false)
  })
 }
}
const ivoryOrSand=0xf1cc88
export function gathering(w){
 w.visits??=[]
 arrival(w)
 raingarden(w)
 pavilions(w)
 w.visits.push(({walk,idle,run})=>{
  for(let [x,z,r,n] of [[559,-18,12.36,14],[711,-26,9.2,13]]){
   run(samples(62,t=>polar(V(x,0,z),r*.991,t*tau)),0,n,2.31,{loop:true})
  }
  walk([[568,-46],[593,-41],[614,-28],[624,-11],[642,4]],24,4.81)
  walk([[542,2],[573,1],[612,-3],[662,4],[694,15],[719,17]],28,4.71)
  walk([[675,-11],[705,-4],[720,-8],[726,-35],[708,-45],[677,-46]],21,3.28)
  walk([[633.94,-5],[634.23,-25],[634.16,-44],[635.23,-61]],13,1.89,Y)
  walk([[641.31,-2],[641.89,-23],[641.87,-53],[642.54,-86]],14,1.77,Y)
  for(let [x,z,y] of [[627,-47,Y],[647,-47,Y],[646,-76,Y],[634,-14,Y],[643,-31,Y],[579,-28,0],[609,-16,0],[702,-38,0],[535,-37,0]]){
   for(let j=0;j<3;j++){
    let a=j*tau/3+x
    idle(x+cos(a)*.903,z+sin(a)*.903,y,-pi/2-a,'talk')
   }
  }
 })
}
