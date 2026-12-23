import {V,P,polar,lerp,samples,rng,S,white,cream,shell,brass,teal,glass,pine,leaf,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
const basalt=0x354347, ink=0x212e33, copper=0xb96842, clay=0xad5a42, chalk=0xeee4cf, brass2=0xc39455
const facade={0:[clay,19,0x664f3e],1:[basalt,6,0x314657],3:[0x77453b,19,0xb87843],4:[0x987658,4,0xd8bd90],6:[0x36595b,6,brass2],7:[0x3e6654,6,0x91b55f],8:[0xcf926b,19,0x734831],11:[0xb8ccd0,13,0xab4b38],12:[0xd0af77,4,basalt],13:[chalk,23,0x86614c],14:[0xb7664d,19,basalt],15:[0x527187,6,0xdd974d]}
export const designed=n=>!!facade[n.id]

// Draw a detached glass curtain, with deep pilasters and recesses outside the glazing.
// Four sides have independent window bays. No floats are baked into a façade decal.
export function volume(g,x,z,y,w,d,h,options={}){
 const {col=0x687978,trim=chalk,k=13,space=4,bar=.38,lip=.33,band=3.65,depth=.38,roof=true,frame=trim,base=0}=options
 for(let i=0;i<4;i++){
  let a=i*pi/2,t=V(cos(a),0,sin(a)),n=V(-sin(a),0,cos(a))
  let width=i%2?d:w,len=i%2?w:d
  let pt=(u,v,b=0)=>V(x,y+v,z).addScaledVector(t,u).addScaledVector(n,len*.5+b)
  let count=max(2,round(width/space))
  g.quad(pt(-width/2,0),pt(width/2,0),pt(width/2,h),pt(-width/2,h),col,1,base,0,base+count*max(1,round(space/1.91)),h/3.65)
  if(bar)for(let j=0;j<=count;j++){
   let o=pt((j/count-.5)*width,h*.5,depth*.36)
   g.box(o.x,o.y,o.z,(j===0||j===count)?bar*1.25:bar,h+.011,depth*1.54,frame,k,a)
  }
 }
 if(band)for(let l=0;l<h-.4;l+=band)g.box(x,y+l+lip*.5,z,w+depth*1.93,lip,d+depth*1.93,trim,k)
 if(roof)g.box(x,y+h-.18,z,w+depth*2.11,.38,d+depth*2.11,trim,k)
}
function ridge(g,x,z,y,w,d,rise,c=basalt,k=6,across=false){
 const p=(u,v,h)=>across?V(x+v,y+h,z+u):V(x+u,y+h,z+v)
 for(let s of [-1,1]){
  g.quad(p(0,-d*.5,rise),p(0,d*.5,rise),p(s*w*.5,d*.5,0),p(s*w*.5,-d*.5,0),c,k)
  g.tri(p(-w*.5,s*d*.5,0),p(0,s*d*.5,rise),p(w*.5,s*d*.5,0),0x517176,1)
  for(let l of [-1,1])g.rod(p(0,s*d*.5,rise),p(l*w*.5,s*d*.5,0),.145,chalk,0,5)
 }
 g.rod(p(0,-d*.5,rise),p(0,d*.5,rise),.13,c,6,6)
}
function planted(w,g,x,z,y,len,d,i,side=false){
 g.box(x,y+.28,z,side?d:len,.61,side?len:d,0x726757,20)
 g.box(x,y+.63,z,side?d*.92:len-.17,.26,side?len-.17:d*.92,0x527b3c,2)
 let r=rng(i*12371+45)
 for(let j=-len/2+1.32;j<len/2-.52;j+=2.44){
  let X=x+(side?0:j),Z=z+(side?j:0)
  if(i%3!==0&&r()<.32)w.instance('towers','tree'+(i%4),X,y+.65,Z,r(.34,.56),j,{dist:252})
  else w.instance('towers','shrub',X,y+.72,Z,r(1.05,1.68),j,{dist:174})
 }
}
function campus(g,w,x,z,H){
 // Brick cloisters, façade fins, a breezeway between the library and studios.
 for(let s of [-1,1]){
  let X=x+12*s,Y=23.28,h=H-(s>0?17:0)-Y
  volume(g,X,z,Y,16,28,h,{col:0x556362,trim:clay,k:19,space:3.42,bar:.86,lip:.66,depth:.98})
  for(let l of [-1,1])g.box(X+8.58*s,Y+h*.5,z+10*l,1.55,h+2.2,5.86,0xad5846,19)
  for(let i=-1;i<=1;i++)ridge(g,X+i*5.92,z,H-(s>0?17:0),5.99,31,3.51,0x344446,7)
  for(let i=0;i<4;i++)g.box(X,25.7+i*10.95,z,18.73,.75,30.65,0xe0bf90,23)
 }
 for(let y of [29,48,61]){
  volume(g,x,z,y,10,13,5.7,{bar:.15,trim:brass2,k:6,band:0})
  planted(w,g,x,z+6,y+5.8,9,1.39,y)
 }
}
function crystal(g,x,z,H,r=22){
 // Kinked octagonal envelope with diagonal outriggers and a sloped crown.
 const p=(i,v,b=0)=>{
  let a=i*pi*.25+.18+v*.59
  let rr=r*(.803+.245*sin(v*pi)-.33*v**3)+b
  return V(x+rr*cos(a)+r*v**4*.36,mix(23.24,H,v)+v**6*r*(.84*cos(a)-.16),z+rr*sin(a)*.9-r*v*.23)
 }
 for(let i=0;i<8;i++){
  const at=(u,v,d=0)=>lerp(p(i,v,d),p(i+1,v,d),u)
  g.grid(2,36,(u,v)=>at(u,v),[0x365265,0x285977,0x1e394f,0x55758a][i%4],1,false,9,31)
  g.tube(samples(20,v=>at(0,v,.22)),.44,i%3?0x768d98:chalk,6,6)
  for(let k=0;k<9;k++){
   let u=k%2,v=k/9
   g.tube(samples(4,t=>at(u?1-t:t,v+t/9,.43)),.218,0xc2cdcc,6,5)
   let a=at(0,v,.245),b=at(1,v,.245)
   g.rod(a,b,.14,0x91afbe,6,5)
  }
  for(let j=1;j<5;j++)g.rod(at(j/5,.934,.28),at(j/5,1,.2),.14,0xffc482,5,6)
  g.tri(p(i,1),p(i+1,1),V(x+r*.36,H-r*.16,z-.23*r),0x233845,7)
  g.rod(p(i,1),p(i+1,1),.38,0xc9d6d4,6,6)
 }
 let top=p(7,1)
 g.rod(top,P(top,0,13,0),.27,0x7d8584,6,7,.055)
 g.ball(top.x,top.y+13,top.z,.22,.21,.22,0xff8c65,5,6,4)
}
function lofts(g,w,x,z,H){
 volume(g,x+2,z,23.22,34,29,21.95,{col:0x617a7d,trim:0x865344,k:19,space:5,bar:1.2,lip:1.45,depth:1})
 volume(g,x-3,z-3,45,27,21,H-49,{col:0x354d55,trim:0x3b484c,k:6,space:3.1,bar:.25,lip:.48,depth:.39})
 for(let i=-2;i<=2;i++)ridge(g,x-3+5.56*i,z-3,H-4.15,5.67,22,4.1,0x355261,7)
 for(let i=0;i<3;i++){
  let X=x+12.3+i*3.32,Y=H-9+i*7
  g.cyl(X,mix(23,Y,.5),z-11,1.19,Y-23,0xb8653d,19,10,.86)
  for(let j=0;j<3;j++)g.cyl(X,Y-j*2,z-11,1.01,.88,0xffdfb8,13,10)
 }
 for(let j=0;j<2;j++)planted(w,g,x-1,z+12,45.25+j*.15,28,2,1+j)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   let p=V(x-15+8*i,23.5,z+16*s)
   g.rod(p,P(p,8,19.7,0),.255,0x423e37,6,6)
   g.rod(P(p,0,19.7,0),P(p,8,0,0),.26,0x423e37,6,6)
  }
 }
}
function houses(g,w,n){
 let {x,z,height:H,id}=n,villa=id===14,vine=id===4
 let floors=vine?8:villa?4:5,h=(H-23.3)/floors
 const palette=vine?[0xab7845,0x70452a,0xd9bd8f,0xc99566]:villa?[0xab5343,0xbc8062,0xe7d3bf,0x724333]:[0xd8b790,0xe2ded4,0xcb704b,0xc4745a]
 volume(g,x,z,23.23,13,15,H-20.23,{col:basalt,trim:ink,bar:.7,band:0})
 for(let i=0;i<floors;i++){
  let y=23.3+i*h,X=x+4.7*sin(i*2+id),Z=z+3.25*cos(i*3+id)
  let W=(vine?34:32)-(i/floors)**3*7,D=(vine?25:28)-i*.49,main=palette[i%4]
  if(!vine&&i%2===1)[W,D]=[D,W]
  volume(g,X,Z,y,W,D,h-.45,{col:vine?0x55634c:0x527877,trim:main,k:vine?4:19,space:4.36,bar:.48,lip:.41,depth:.41})
  for(let s of [-1,1]){
   let b=i%2===0?1:-1
   g.box(X+s*W*.35,y+h*.5,Z+b*(D/2+.42),W*.231,h-.17,1.43,main,vine?4:19)
   g.box(X-s*(W/2+.47),y+h*.5,Z+s*D*.21,1.75,h-.1,D*.379,main,vine?4:19)
   g.box(X,y+h-.63,Z+s*(D/2+.88),W+4,.42,4.45,0xebdfc3,13)
   planted(w,g,X+s*.99,Z+s*(D/2+1.95),y+h-.48,W*.8,1.54,i+id)
   for(let k=-1;k<=1;k++){
    let yy=y+(k+2)*h/3-.24
    g.box(X,yy,Z+s*(D/2+1.05),W+1.74,.23,2.91,chalk,13)
    g.box(X,yy+.5,Z+s*(D/2+2.49),W+1.72,.9,.11,0x667b73,6)
    g.box(X,yy+.98,Z+s*(D/2+2.52),W+1.8,.085,.159,brass2,6)
   }
   if(vine)for(let j=0;j<9;j++)g.box(X+s*(W/2+1),y+h*.5,Z-D*.32+j*.57,.75,h-.3,.29,0xa56f45,4)
   if(!vine&&i===floors-1)ridge(g,X+s*W*.25,Z,y+h,W*.5+1,D+2,5+s*1.36,s===1?ink:clay,6)
  }
 }
}
function deco(g,w,x,z,H){
 // Fluted limestone piers and green bronze receding into a faceted beacon.
 let y=23.26
 for(let [i,W,D,h] of [[0,34,29,32.85],[1,27,24,47.45],[2,21,19,21.9],[3,13,12,H-125.46]]){
  let color=i%2?0xb69a72:0xa88357
  volume(g,x,z,y,W,D,h,{col:0x1c4745,trim:0x416967,frame:color,k:6,space:2.88,bar:.35,lip:.23,depth:.68})
  for(let s of [-1,1]){
   for(let t of [-1,1]){
    let X=x+(W/2-.4)*s,Z=z+(D/2-.41)*t
    g.box(X,y+h*.5,Z,3.2,h+2,3.2,0x235254,6)
    for(let j=0;j<3;j++)g.box(X+1.05*s,y+h*.5,Z+t*(j*.53),1.17-j*.18,h+3-j*.48,1.16,color,6)
   }
   g.box(x,y+h*.5,z+s*(D/2+.49),6.5,h+3.22,2.7,0x1d4145,6)
   for(let j=-3;j<=3;j++)g.box(x+j*.84,y+h*.5,z+s*(D/2+1.96),.4,h+5-abs(j),.56,j%3?color:0xe6bd72,j%3?6:5)
   if(i<3)planted(w,g,x+s*(W/2-1.36),z,y+h+.07,D*.68,1.75,i*2+1,true)
  }
  y+=h
 }
 for(let j=0;j<6;j++)g.cyl(x,H+j*2.45,z,9-j*1.27,2.76,j%2?0x487769:brass2,6,8,8.44-j*1.27)
 g.rod(V(x,H,z),V(x,H+31,z),1.14,brass2,6,8,.074)
}
function farm(g,w,x,z,H){
 for(let i=-1;i<=1;i++){
  let X=x+i*14,h=H-23.3-abs(i)*17.6,z0=z+4*i
  volume(g,X,z0,23.3,13.65,30,h,{col:0x6bb765,trim:0xbbc6ad,space:3.18,bar:.16,depth:.4,lip:.44})
  for(let j=0;j<h-2;j+=3.65)for(let s of [-1,1]){
   g.box(X,24.45+j,z0+15.27*s,13,1.64,.94,j%3.65<.01?0x668e35:0x3c753f,9)
   if(i)g.box(X+6.98*i,24.45+j,z0+s*7.45,.58,1.8,14.64,j%2<1?0x4d8331:0x738551,9)
  }
  let f=(u,v)=>V(X+6.91*cos(u*pi),23.33+h+7.9*sin(u*pi),z0+31*(v-.5))
  g.grid(20,1,f,0x508a82,1,false,12)
  for(let j=0;j<=12;j++)g.tube(samples(12,u=>f(u,j/12)),.181,0xd6ddca,0,5)
  for(let j of [0,1])g.grid(20,1,(u,v)=>{let p=f(u,j);p.y=mix(h+23.2,p.y,v);return p},0x8bbb83,1,false,10)
 }
 for(let s of [-1,1])for(let j=-2;j<=2;j++)g.box(x+j*10,53,z+s*(15.9+j*2),.56,60,.56,white)
}
function cliffs(g,x,z,H){
 for(let s of [-1,1]){
  let h=H-23.3+(s<0?-26:0)
  const section=(u,v,dr=0)=>{
   let a=tau*u+.26*s+.38*v,dx=cos(a)*(10.3+dr),dz=sin(a)*(17.2+dr)
   return V(x+s*(11.6+4.74*sin(v*3.4))+.39*dz+dx,23.29+v*h+v**7*dz*.73*s,z+dz+5.57*v*s)
  }
  g.grid(32,31,(u,v)=>section(u,v),s===1?0x56899a:0x495362,1,true,38,18)
  for(let j=0;j<11;j++){
   let v=j/10
   g.grid(32,1,(u,t)=>P(section(u,v,1.56),0,-t*.74,0),s===1?white:0x8f9fa0,0,true)
   g.grid(32,1,(u,t)=>section(u,v,t*1.56),cream,13,true)
  }
  for(let j=0;j<12;j++){
   let f=j/12
   g.grid(1,32,(t,v)=>section(f,v,1.43+2.88*t*sin(v*pi)),j%3?0x944630:chalk,j%3?6:13)
   g.tube(samples(24,v=>section(f,v,1.65+2.88*sin(v*pi))),.29,j%3?0xb7653b:white,6,6)
  }
  const mid=lerp(section(0,1),section(.5,1),.5)
  g.grid(32,1,(u,t)=>lerp(section(u,1,1),mid,t),0x2f4c65,7,true)
 }
}
function stadium(g,x,z){
 const rim=(u,v)=>polar(V(x,0,z),18.5+15*v,tau*u,39+7*cos(2*tau*u)+5*v+7.2*sin(pi*v*.93))
 g.grid(84,1,(u,t)=>lerp(polar(V(x,23.26,z),21.3,tau*u),rim(u,.95),t),0x475d6e,1,true,88)
 for(let j=0;j<38;j++){
  const f=j/38
  g.grid(4,8,(t,v)=>P(rim(f+t/38,v),0,2.36*sin(t*pi)*(.23+.77*v),0),j%2?0xf3e4c2:0xe4c796,13)
  g.tube(samples(10,v=>rim(f,v)),.246,0xfff0d7,0,6)
  let b=polar(V(x,23.26,z),20,tau*f)
  for(let s of [-1,1])g.rod(b,rim((j+1.88*s)/38,1),.314,s>0?0xc77a3f:chalk,6,6)
 }
 g.tube(samples(112,u=>rim(u,1)),.49,0x9a6449,6,8,true)
 g.tube(samples(112,u=>rim(u,0)),.39,gold,5,7,true)
 g.grid(58,1,(u,v)=>lerp(rim(u,0),V(x,42,z),v),0x50717b,1,true,65)
}
function hotel(g,w,x,z,H){
 // A framed garden open through the middle of the hotel.
 const frame={col:0x58706e,trim:0xdac9ac,k:23,space:2.61,bar:.36,depth:.49,lip:.48}
 for(let s of [-1,1]){
  let X=x+13.3*s,Y=H+3*s
  volume(g,X,z,23.31,12,26,Y-23.31,frame)
  g.box(X+6*s,(Y+24)*.5,z,2.26,Y-22.4,9.5,0x9c6e53,4)
  for(let j of [-1,1])g.box(X+6.47*s,(Y+24)*.5,z+12.51*j,2.31,Y-21,2.67,0xf2deba,23)
 }
 for(let [y,h] of [[23.4,12.73],[51.76,4.14],[H-18,14.93]]){
  volume(g,x,z,y,15.1,21,h,frame)
  planted(w,g,x,z+10,y+h,13.6,2,y|0)
  g.box(x,y+.11,z,15.5,1.23,25.23,0x946343,4)
 }
 for(let s of [-1,1]){
  g.box(x,H-2,z+s*10.9,39.5,.72,2,0xf0dfba,23)
  for(let j=-4;j<=4;j++)g.box(x+j*1.32,H-10,z+s*11.18,.21,14,.86,brass2,6)
 }
 g.box(x,H-2,z,13.81,.31,15.09,0x1c9a99,6)
 g.box(x,H+2,z,44,.6,18,chalk,13)
 // The hotel roof now carries the plinth of the music terrace. Its PV modules face the sun above the shell.
 g.box(x,H+2.34,z,42,.11,17,0x495861,6)
 for(let s of [-1,1])for(let t of [-1,1])g.box(x+s*17,H-.6,z+7*t,.51,5.5,.51,0x72644c,6)
}
function terminal(g,x,z){
 volume(g,x,z,23.27,37,29,11.77,{col:0x42768a,trim:0x5a727b,k:6,bar:.13,space:2.12,band:5.7})
 for(let i=-2;i<=2;i++){
  const shape=(u,v)=>V(x+i*11+(u-.5)*11.06,35+sin(pi*u)*6.35+v**3*(13+5*cos(i*1.16))+5.7*sin(pi*v),z+52*(v-.5)+cos(i*1.35)*6)
  g.grid(11,17,shape,i%2?0xede6d2:0xc1d2d6,13)
  for(let j of [0,1])g.tube(samples(21,v=>shape(j,v)),.448,brass2,6,7)
  for(let j of [0,1])g.tube(samples(17,u=>shape(u,j)),.34,white,0,7)
  for(let j=0;j<7;j++){
   let p=shape(0,j/6)
   g.rod(V(x+i*5.9,23.3,z+30*(j/6-.5)),p,.415,white,0,7,.23)
  }
 }
}
export function upper(w,g,n){
 const {id,x,z,height:y}=n
 switch(id){
 case 0:return campus(g,w,x,z,y)
 case 1:return crystal(g,x,z,y)
 case 3:return lofts(g,w,x,z,y)
 case 4:case 8:case 14:return houses(g,w,n)
 case 6:return deco(g,w,x,z,y)
 case 7:return farm(g,w,x,z,y)
 case 11:return cliffs(g,x,z,y)
 case 12:return stadium(g,x,z)
 case 13:return hotel(g,w,x,z,y)
 case 15:return terminal(g,x,z)
 }
}
export function portico(w,g,n){
 let {x,z,id}=n,[c,k,accent]=facade[id],b=id===12||id===7?20:17
 volume(g,x,z,6.59,b*2-1,2*b-2,10.52,{col:0x4c6d77,trim:c,k,space:3.4,bar:.44,depth:.69,lip:.59})
 g.box(x,6.38,z,2*b+1.91,.69,2*b+1.91,c,k)
 g.box(x,5.93,z,b*2,.39,b*2,accent,4)
 g.box(x,5.62,z,16,.48,16,c,k)
 for(let i=0;i<4;i++){
  let a=i*pi/2
  for(let s of [-1,1]){
   let p=V(x+cos(a)*b*.431*s-sin(a)*(b-1),0,z+sin(a)*b*.431*s+cos(a)*(b-1))
   w.block(0,p.x,p.z,1.31)
   if(id===1||id===11||id===15){
    for(let t of [-1,1])g.rod(p,P(p,t*cos(a)*4.54,5.89,t*sin(a)*4.54),.84,accent,6,7,.39)
   }else{
    g.box(p.x,3,p.z,1.66,6,1.59,c,k,a)
    for(let j of [0,1,2])g.box(p.x-sin(a)*.88+(j-1)*cos(a)*.44,2.98,p.z+cos(a)*.88+(j-1)*sin(a)*.44,.195,5.85,.14,accent,6,a)
    g.box(p.x,5.57,p.z,2.55,.47,2.54,c,k)
   }
   g.box(p.x,.4,p.z,1.93,.81,1.91,basalt,20)
  }
  g.rod(V(x+cos(a)*b-sin(a)*b,5.93,z+sin(a)*b+cos(a)*b),V(x-cos(a)*b-sin(a)*b,5.93,z-sin(a)*b+cos(a)*b),.077,0xffd693,5,5)
 }
}

// Housing along the outer seawall changes in height, orientation and construction.
export function coast(w,x,z,h,r,i){
 let t=[1,4,2,3,0,2,3,5,0,1,4,0,2,5,3,4,1,0,1,2,5,3][i]
 if(!t)return false
 let W=r*1.56,D=r*1.42
 if(abs(z)>240)[W,D]=[D,W]
 let H=round((h*(t===1?.61:t===2?.79:t===5?.45:1))/3.65)*3.65
 w.chunk('towers','港湾街坊 '+(i+1),g=>{
  let col=t===1?clay:t===2?0xddc6ae:t===3?0x465969:t===4?0xb7ac91:0xcd8a57,k=t===1?19:t===2?23:t===3?6:t===4?20:4
  w.block(0,x,z,W/2+.6,D/2+.61)
  if(t===3||t===4){
   let dy=H/3
   for(let j=0;j<3;j++){
    let width=W*(1-j*.16),d=D*(1-j*.16),y=j*dy,X=x+sin(j*3.85)*3.6,Z=z+1.36*j
    volume(g,X,Z,y,width,d,dy,{col:0x34526b,trim:col,k,space:t===3?2.19:4.73,bar:t===3?.27:.59,band:t===3?0:3.65,lip:.57,depth:.48})
    g.box(X,y+dy,Z,width+2,.46,d+2,0xc7b08e,13)
    planted(w,g,X,Z+d*.45,y+dy+.27,width*.83,1.62,i+j)
   }
   g.box(x,H+1,z+2,W*.38,2,D*.38,0x3b4b52,7)
  }else{
   volume(g,x,z,0,W,D,H,{col:t===2?0x717769:0x59666a,trim:col,k,space:3.6,bar:.67,band:3.65,lip:t===5?.35:.82,depth:.55})
   for(let s of [-1,1]){
    g.box(x+s*W*.493,H*.5,z,2.21,H+1.14,D*.373,col,k)
    if(t===2){
     for(let j=3.65;j<H;j+=3.65){
      g.box(x,j,z+s*(D/2+.76),W*1.134,.42,2.5,0xe5d3ad,13)
      g.box(x,j+.72,z+s*(D/2+1.88),W*1.134,.97,.12,j%2<1?0x6d8b75:0x496373,6)
     }
    }else ridge(g,x+s*W*.25,z,H,W*.5+1.31,D+1.73,t===5?5.15:7.6,t===5?0x375e61:0x753f36,t===5?7:6)
   }
  }
 })
 return true
}
