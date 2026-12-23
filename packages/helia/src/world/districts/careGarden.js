// A3. The large mark lives on the double-height winter garden.
// Its fins shade the ward windows and carry the light between the floor edges.
import {V,P,polar,samples,rng,pi,tau,sin,cos,abs,max,min,mix,tint,S} from '../../core/geo.js'
import {lift} from '../architecture/architecture.js'

const X=72,Z=-216,Y=24.8,dial=100/tau
const enamel=0xecebdc,iron=0x365251,dark=0x253d3d,ash=0xc28e59,mint=0x539c84,bronze=0xa47846
const moss=0x477952,sand=0xddcbb0,light=0xffe0a6
const garden=(d,a,h=0)=>polar(V(X,Y,Z),d,a,h)
const frame=(p,a)=>(u,h,v)=>P(p,cos(a)*u-sin(a)*v,h,sin(a)*u+cos(a)*v)
const patch=(g,pt,a)=>(u,h,v,w,t,d,c,k=0,ang=0)=>{
 const q=pt(u,h,v);g.box(q.x,q.y,q.z,w,t,d,c,k,a+ang)
}
function ward(w){
 const r=rng(835466)
 w.chunk('towers','新芽 · 住院部冬园与陶片遮阳屏',g=>{
  for(let j=0;j<4;j++){
   let a=j*pi/2,pt=frame(V(X,84.43,Z),a),box=patch(g,pt,a)
   // Concrete between the two main outriggers. Cedar soffit and shallow light cove.
   for(let s of [-1,1]){
    const u=6.12*s
    g.rod(pt(u,-9.84,14),pt(u,-4.62,25.11),.276,iron,6,10,.328)
    g.rod(pt(u,-4.62,25.11),pt(u,-4.62,14.4),.25,iron,6,10)
    box(u,0,25.162,.208,9.422,.295,iron,6)
    for(let v of [18,22.3])box(u,0,v,.342,9.32,.382,enamel,13)
    for(let y of [-4.566,4.566]){
     box(0,y,19.481+s*2.936,15.223,.561,5.875,enamel,13)
     box(u*.63,y-.297,23.844,7.388,.078,3.681,ash,4)
    }
    box(0,s*4.574,25.507,15.28,.627,.409,enamel,13)
    box(0,s*4.47,25.721,15.12,.074,.035,light,5)
    box(0,s*4.237,25.321,14.6,.091,.23,bronze,6)
   }
   for(let k=-7;k<=7;k++)box(k*1.071,5.357,25.324,.049,1.139,.047,bronze,6)
   for(let h of [5.236,5.937])box(0,h,25.324,15.168,.079,.053,iron,6)
   // Set the small cove into the outer lip so the downlight has a housing.
   box(0,4.356,25.937,15.087,.154,.62,iron,6)
   box(0,4.266,26.136,14.884,.031,.115,light,5)
   for(let y of [-2.139,2.052]){
    box(0,y,23.41,14.988,4.14,.117,0x557670,1)
    for(let i=-5;i<=5;i++)box(i*1.45,y,23.511,.078,4.206,.182,iron,6)
   }
   box(0,0,24.035,15,.251,2.07,iron,6)
   // A rain channel below each projecting terrace, live plants at the edge of the slab.
   for(let h of [-4.22,.11]){
    box(0,h+.166,24.532,14.898,.518,1.23,0x526f66,6)
    box(0,h+.443,24.532,14.854,.103,1.209,moss,9)
    for(let i=-10;i<=10;i++){
     let q=pt(i*.68,h+.423,24.46+r(-.13,.13))
     w.instance('towers','shrub',q.x,q.y,q.z,r(.492,.929),r(0,tau),{dist:441})
    }
   }
   for(let i=-14;i<=14;i++){
    let u=.506*i,m=abs(u),ang=.381*sin(.286*u+j*pi/2)
    let c=i%4===0?0xb39b79:i%3===0?0xf4e9cf:0xd2c09e
    const d=25.341+.34*cos(u*.668)
    // Turn the fins at the ends, flatten them at the sign.
    const phi=m<3.052?0:ang
    let p=pt(u,0,d)
    const off=(s,k)=>V(p.x+cos(a+phi)*s-sin(a+phi)*k,p.y,p.z+sin(a+phi)*s+cos(a+phi)*k)
    let B=off(-.081,-.311),C=off(.081,.311)
    g.prism([P(B,0,-4.286,0),P(off(.081,-.311),0,-4.286,0),P(C,0,-4.286,0),P(off(-.081,.311),0,-4.286,0)],V(0,8.562,0),c,13)
    for(let y of [-3.846,3.846])box(u,y,25.142,.117,.164,1.086,iron,6)
   }
   for(let y of [-3.842,-1.592,1.592,3.842])box(0,y,24.92,14.587,.128,.117,bronze,6)
   for(let s of [-1,1]){
    box(0,s*1.539,25.814,5.561,.164,.657,iron,6)
    box(s*2.701,0,26.054,.073,5.418,.131,bronze,6)
   }
   // Separate cassette, gasket and return. The thin edge alone is illuminated.
   for(let [z,k,c,l,b] of [[26.184,6,iron,5.47,1.951],[26.347,5,0x8bffda,5.202,1.765],[26.465,6,0x25776e,5.063,1.636]]){
    box(0,0,z,b,l,.174,c,k)
    for(let s of [-1,1])box(s*(l+b)*.25,0,z,(l-b)*.5,b,.174,c,k)
   }
  }
  // Join the sunspaces with cantilevered planting. The belt curls around
  // the two corners just below the brass panels, following the folded ward.
  for(let j=0;j<4;j++){
   const a=j*pi/2,pt=frame(V(X,84.43,Z),a),next=frame(V(X,84.43,Z),a+pi/2)
   let path=(t,h,z)=>{
    const p=pt(-7.523,h,25.326+z),r=next(7.523,h,25.326+z)
    const q=pt(-23.992-z,h,23.992+z)
    return p.multiplyScalar((1-t)**2).addScaledVector(q,2*(1-t)*t).addScaledVector(r,t*t)
   }
   for(let i of [0,1]){
    let y=i?4.566:-4.566
    const h=t=>y-(i?1.063:1.526)*sin(t*pi)**2
    const bend=(t,k=0)=>path(t,h(t),k)
    for(let z of [-.61,.094,.286]){
     g.grid(32,1,(u,v)=>P(bend(u,z),0,(v-.5)*(z<0?.53:z>.2?.11:.598),0),z<0?iron:z>.2?bronze:enamel,z>.2?6:13)
    }
    for(let s of [-1,1])g.grid(32,1,(u,v)=>P(bend(u,-7.194+7.321*v),0,s*.296,0),s===1?0xb09f7e:enamel,13)
    if(!i){
     g.tube(samples(32,t=>P(bend(t,.171),0,-.138,0)),.046,light,5,6)
     g.grid(32,1,(u,v)=>P(bend(u,-1.068),0,.223+v*.811,0),dark,6)
     g.grid(32,1,(u,v)=>P(bend(u,-1.073-1.47*v),0,.993,0),moss,9)
     for(let k=0;k<27;k++){
      let t=(k+.5)/27,p=path(t,h(t)+.979,r(-1.961,-1.301))
      w.instance('towers','shrub',p.x,p.y,p.z,r(.701,1.316),a+3.92*t,{dist:434})
     }
    }
    for(let k=0;k<=28;k++){
     const t=k/28,p=bend(t)
     g.rod(P(p,0,.24,0),P(p,0,1.357,0),.047,iron,6,6)
    }
    for(let f of [.692,1.362])g.tube(samples(32,t=>P(bend(t),0,f,0)),.044,bronze,6,7)
   }
   // Edge strips return into shadow beyond both sides of the gallery.
   for(let sign of [-1,1]){
    for(let l=1;l<=9;l++){
     const u=l/9,t=sign<0?.184*u:1-.184*u
     const foot=path(t,-4.566-1.526*sin(t*pi)**2,-.557)
     const head=path(t,4.566-1.063*sin(t*pi)**2,-.557)
     const off=2.552*u*u
     g.rod(foot,P(foot,0,9.16-off*1.673,0),.127,0xd5bd9b,13,6)
     if(u>.57)g.rod(head,P(head,0,-.51-u*1.126,0),.111,0xc39465,6,6)
    }
   }
  }
  // Glazed sunspace struts frame the four elevations without crossing the mark.
  for(let i=0;i<8;i++){
   const a=tau*(i+.5)/8
   let d=u=>garden(26.116-u*2.3-3.64*sin(u*pi),a+.109*sin(2*pi*u),4.668+72.997*u)
   g.tube(samples(48,d),u=>.166+.212*sin(u*pi),enamel,0,9)
   for(let j=1;j<=14;j++){
    const t=j/15,p=d(t),q=garden(13.88,a+.109*sin(2*pi*t),4.54+72.997*t)
    g.rod(q,p,.109,bronze,6,7)
   }
  }
 })
}

// A sheltered 100 m circuit with timber handrails, a place to rest in each
// quarter and spaces for companions beside the chairs. Keep all four radii
// clear from the lift doors to the outside walk.
export function careGarden(w){
 ward(w)
 const r=rng(46103),seats=[]
 w.block(Y,X,Z,5.88);w.disk(Y,X,Z,28.133)
 const circle=(g,d,h,c,t,k=6,n=112)=>g.ring(X,Y+h,Z,d,t,c,k,n)
 const arc=(g,a,b,d,h,c,t,k=6)=>g.tube(samples(20,u=>garden(d,mix(a,b,u),h)),t,c,k,8)
 const barrier=(a,b,d,R)=>{
  let n=Math.ceil((b-a)*d/(R*.97))
  for(let j=0;j<=n;j++){
   const p=garden(d,mix(a,b,j/n));w.block(Y,p.x,p.z,R)
  }
 }
 w.chunk('towers','新芽 · 百米步廊与中庭',g=>{
  g.cyl(X,Y-.88,Z,26.8,1.12,enamel,13,96,29)
  g.cyl(X,Y-.173,Z,28.82,.346,0xe1daca,3,128)
  circle(g,28.81,-.256,bronze,.073)
  circle(g,28.791,-.162,light,.029,5)
  g.cyl(X,Y+4.921,Z,28.668,.656,enamel,0,112,28.209)
  g.cyl(X,Y+4.531,Z,27.07,.156,0x966747,4,96)
  g.cyl(X,Y+4.93,Z,26,.46,0x344a42,6,96)
  g.band(X,Y+5.27,Z,18,28.24,0x437863,9,112)
  g.band(X,Y+5.226,Z,28.215,28.215,enamel,13,112,0,tau,.371)
  // Tangential battens under the soffit and strips of indirect light.
  for(let d of [8.873,12.82,16.373,22.213,26.414]){
   circle(g,d,4.459,d<20?0x674736:dark,.106,6)
   circle(g,d,4.371,light,.043,5)
  }
  for(let j=0;j<144;j++){
   let a=tau*j/144
   g.rod(garden(7.441,a,4.457),garden(26.898,a,4.457),.049,ash,4,5)
   let p=garden(28.501,a)
   g.rod(p,P(p,0,1.369,0),.041,iron,6,6)
  }
  for(let h of [.218,.644,1.16,1.38])circle(g,28.501,h,h===1.38?ash:iron,h===1.38?.068:.025,h===1.38?4:6,144)
  for(let s of [-1,1]){
   g.band(X,Y+.015,Z,dial+s*1.578-.042,dial+s*1.578+.042,0xddc190,13,176)
   g.band(X,Y+.007,Z,dial+(s<0?-1.567:.018),dial+(s<0?-.018:1.567),s===1?0xa5b8a5:0x8da99d,20,176)
  }
  for(let j=0;j<100;j++){
   let a=tau*j/100,k=j%5===0,b=j%25===0
   const p=garden(dial+1.291,a,.018)
   g.box(p.x,p.y,p.z,b?.542:k?.294:.102,.009,b?.107:.049,k?0xf5efdf:0xe5d9c7,0,a)
  }
  // Four clearings with short timber grab rails and rounded ends.
  for(let q=0;q<4;q++){
   let a=q*pi/2,u=a+.17,v=a+pi/2-.17
   for(let d of [dial-1.792,dial+1.792]){
    for(let h of [.688,.89]){
     arc(g,u,v,d,h,h>.7?ash:bronze,.039,h>.7?4:6)
     for(let A of [u,v]){
      const dir=A===u?-1:1
      g.tube(samples(9,t=>garden(d,A+.14*sin(t*pi)*dir/d,h+.143*(cos(t*pi)-1))),.039,ash,4,6)
     }
    }
    for(let j=0;j<=12;j++){
     const A=mix(u,v,j/12),p=garden(d,A)
     g.rod(p,P(p,0,.89,0),.025,iron,6,6)
     g.cyl(p.x,Y+.034,p.z,.117,.061,bronze,6,10)
    }
    barrier(u,v,d,.191)
   }
   // Two wide planters on each inner corner. A taller set of Y columns bears the garden above.
   for(let j=0;j<2;j++){
    let d=j===0?11.42:21.31,u=a+(j?.401:.296),v=a+pi/2-(j?.401:.296),b=j?1.17:1.527
    g.band(X,Y+.624,Z,d-b,d+b,moss,9,38,u,v)
    for(let D of [d+b,d-b]){
     g.band(X,Y,Z,D,D,enamel,13,38,u,v,.643)
     arc(g,u,v,D,.626,ash,.078,4)
    }
    for(let A of [u,v])g.quad(garden(d-b,A),garden(d+b,A),garden(d+b,A,.641),garden(d-b,A,.641),enamel,13)
    barrier(u,v,d,b)
    for(let k=0;k<=15;k++){
     let A=mix(u+.05,v-.05,k/15),p=garden(d+r(-.579,.625),A,.638)
     w.instance('towers','shrub',p.x,p.y,p.z,r(.406,.991),A*4,{dist:185})
     if(k%4===1){
      g.rod(p,P(p,0,.466,0),.013,moss,9,5)
      for(let s=0;s<5;s++){
       const h=polar(p,.131,s*tau/5,.461+.106*cos(4*s))
       g.rod(p,h,.009,moss,9,5)
       g.ball(h.x,h.y,h.z,.072,.084,.072,j?0xeaa264:0xbab6e3,16,6,4)
      }
     }
    }
    let A=a+pi/4,p=garden(d,A)
    g.cyl(p.x,Y+1.069,p.z,.426,2.138,0xaaada1,20,16,.343)
    for(let s of [-1,1]){
     g.rod(P(p,0,1.796,0),garden(d,A+s*2.1/d,4.622),.37,enamel,20,10,.251)
     g.rod(garden(d,A+s*2.1/d,4.494),garden(d+1.644,A,4.494),.156,enamel,20,9)
    }
   }
   // Three plank seats & an open pause bay. Seat front faces the view.
   for(let k=0;k<2;k++){
    let A=a+(k?1.321:.249),d=21.06,p=garden(d,A),T=A-pi/2
    let pt=frame(p,T),box=patch(g,pt,T)
    for(let x of [-1.161,0,1.161]){
     box(x,.224,-.06,.086,.461,.431,iron,6)
     box(x,.689,-.253,.062,.613,.066,iron,6)
     for(let z of [-.17,.18])box(x,.552,z,.041,.21,.045,iron,6)
     box(x,.672,0,.062,.052,.49,ash,4)
     const col=pt(x,0,0);w.block(Y,col.x,col.z,.377)
    }
    for(let i=0;i<5;i++)box(0,.45,(i-2)*.096,2.84,.051,.085,tint(ash,.94+.06*cos(i*7)),4)
    for(let i=0;i<3;i++)box(0,.671+i*.117,-.212,2.84,.104,.05,ash,4)
    for(let s of [-1,1]){
     const t=pt(s*.593,0,.041);w.block(Y,t.x,t.z,.376)
     if(s<0&&q===0||s===1&&q===2||q===3&&k===0)seats.push([t.x,t.z,-T])
    }
   }
   // Stamped distance marker on the inside of every radial entrance.
   let A=a+.222,q1=garden(13.507,A,1.1),B=A-pi/2,pt=frame(q1,B)
   for(let x of [-.183,.183])g.rod(pt(x,-1.095,0),pt(x,.126,0),.028,iron,6,6)
   let p=pt(0,0,.04)
   g.way({code:'L7',title:q===0?'百米步廊':q*25+' m',sub:q===0?'Garden Walk':'100 m Circuit',tone:'lift'},p.x,p.y,p.z,1.077,.291,B)
   w.block(Y,p.x,p.z,.356)
  }
  lift(g,X,Z,Y,'A3','新芽医学中心','VERDANT HEALTH')
  w.loopTrail={x:X,z:Z,y:Y,r:dial}
 })
 w.chunk('towers','新芽 · 环廊风屏',g=>{
  g.band(X,Y+.093,Z,28.525,28.525,0x90ac9f,25,144,0,tau,1.249)
 },{mat:'pane'})
 w.chunk('towers','新芽 · 雨水种植床',g=>{
  for(let j=0;j<16;j++){
   let A=tau*(j+.5)/16,d=26.08,p=garden(d,A)
   g.cyl(p.x,Y+.257,p.z,1.294,.513,enamel,13,24,1.327)
   g.cyl(p.x,Y+.534,p.z,1.238,.061,moss,9,24)
   g.cyl(p.x,Y+2.362,p.z,.209,4.737,iron,6,12,.371)
   g.ring(p.x,Y+.527,p.z,1.297,.054,ash,4,24)
   w.block(Y,p.x,p.z,1.337)
   for(let k=0;k<5;k++){
    let b=polar(p,.791,k*tau/5,.567)
    w.instance('towers','shrub',b.x,b.y,b.z,r(.5,.879),A+k,{dist:246})
   }
   if(j%2===0){
    const p=garden(22.96,A,5.285)
    w.instance('towers','tree'+(j%3),p.x,p.y,p.z,.63,A)
   }
  }
 })
 ;(w.visits??=[]).push(({idle,run})=>{
  run(samples(160,t=>garden(dial+.64,t*tau)),Y,5,.66,{loop:true,name:'百米步廊',h:.007})
  run(samples(160,t=>garden(dial-.64,-t*tau)),Y,4,.66,{loop:true,name:'百米步廊',h:.007})
  for(let [i,[x,z,t]] of seats.entries())idle(x,z,Y,t,'sit',{s:(i*5+7)%14,scale:.946,h:.004},false)
 })
}
