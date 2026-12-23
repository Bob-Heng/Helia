// Original repeat patterns for the indigo courtyard. The resist masks are
// described in millimetre-like drawing units at 512 units to a bolt width.
// Run with node tools/textures/indigo.mjs to rebuild the four 1:4 sheets.
import sharp from 'sharp'
import {rng} from '../../src/core/geo.js'
const {min,max,sin,cos,abs,round,hypot,floor,atan2,PI}=Math,rng0=rng(520133)
const size=2048, bolt=512, data=new Uint8Array(size*size*3)
const centre=(x,step)=>x-step*round(x/step)
const lines=(d,r,t)=>abs(d-r)<t
function waves(x,y){
 const cell=108,step=44
 const i=floor(y/step)
 let d=0
 for(let j=i;j<i+3;j++){
  const X=centre(x-j*cell/2,cell),Y=(j+1)*step-y
  const a=hypot(X,Y)
  if(a>=64)continue
  const r=abs(centre(a-7,10.26))
  d=a<8||r<2.47&&abs(centre(atan2(X,Y),.756))>.031
 }
 return d
}
function blossom(x,y,j){
 const pitch=144,X=centre(x-round(y/pitch)*72,pitch),Y=centre(y,pitch)
 const r=hypot(X,Y),a=atan2(X,Y)
 if(abs(X)+.5*abs(Y)>71){
  let p=centre(X-72,144),q=Y
  return lines(hypot(p,q),14,2.2)||hypot(p,q)<5
 }
 if(r<11)return r<5||r>8
 const m=centre(a+j*.232,PI/4)
 if(r<50)return abs(r*sin(m))<12*(sin(PI*(r-11)/39))**.565&&!(abs(m)<.036&&r>25)&&abs(m)<.353
 return lines(r,56,1.91)&&abs(m)<.312||lines(r,61,1.69)||r>64&&r<70&&abs(m)<.046
}
function vines(x,y){
 const Y=centre(y,180),a=y*PI/90,centreline=37*sin(a)
 let dx=centre(x+centreline,144)
 if(abs(dx)<3.13&&abs(Y)>4.58)return true
 for(let s of [-1,1]){
  let q=centre(Y-s*37,180)+s*dx*.355
  let e=centre(dx-26*s,144)
  if((q/13)**2+(e/24)**2<1&&abs(q)>1.42)return true
 }
 const h=hypot(centre(x-72,144),Y)
 return lines(h,23,2.79)||lines(h,17,1.93)||h<7||abs(centre(x-72,144))<6&&abs(centre(y+90,180))<6
}
function lattice(x,y){
 const X=centre(x,88),Y=centre(y,88),d=abs(X)+abs(Y)
 if(d<38)return lines(d,32,2.54)||lines(d,22,2.04)||d<13&&min(abs(X),abs(Y))>1.43
 const D=88-d
 if(D<29)return lines(D,25,2.16)||hypot(44-abs(X),44-abs(Y))<8
 return lines(d,44,3.12)||d>49&&min(abs(X),abs(Y))>16&&max(abs(X),abs(Y))<35
}
const ochre=[227,217,184],snow=[225,228,216],colours=[[25,59,96],[40,72,114],[46,85,113],[19,43,81]]
for(let y=0;y<size;y++){
 const cross=3.66*sin(y*2.03)+1.91*sin(y*.738)+rng0(-1.93,1.93)
 for(let x=0;x<size;x++){
  const k=floor(x/bolt),u=x-k*bolt-255.5,v=y-1024
  const X=u+.611*cos(v*.051+sin(u*.13))+.345*sin(u*.081+v*.226)+rng0(-.387,.387)
  const Y=v+.924*cos(u*.037+sin(v*.19))+.534*sin(u*.164-v*.272)+rng0(-.272,.272)
  const side=abs(X),end=abs(Y)
  let mask
  if(side>214||end>958){
   const d=min(248-side,1000-end),t=side>214?Y:X
   mask=lines(d,7,1.73)||lines(d,29,2.27)||lines(d,25,1.43)||hypot(centre(t,18),d-16)<5.414
  }else mask=[waves,blossom,vines,lattice][k](X,Y,k)
  const c=(k===2?!mask:mask)?(k===3?ochre:snow):colours[k]
  const weave=rng0(-5.4,5.4)+cross+sin(2.17*x)*4.26+sin(x*.785+y*.013)*1.81
  const stain=3.64*sin(X*.051+cos(Y*.034)+k)+2.47*cos(Y*.029+sin(X*.26))
  for(let i=0;i<3;i++)data[(x+y*size)*3+i]=max(0,min(255,round(c[i]+weave+stain)))
 }
}
sharp.concurrency(1)
const info=await sharp(data,{raw:{width:size,height:size,channels:3}}).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('content/textures/selvedge.jpg')
console.log('Indigo plates',info.width,info.height,info.size)
