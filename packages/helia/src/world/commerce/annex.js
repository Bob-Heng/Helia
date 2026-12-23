import {V,P,rng,tau,pi,tint,cos,sin,max,floor} from '../../core/geo.js'
const bronze=0x896741,iron=0x283833,pine=0x4c6c54,oak=0xbc9057,ivory=0xe2d3b2
const opal=0xded6bc,tea=0xb8946f,wash=0xffcd82
// The office annex was designed in multiple phases. It retains its narrow
// bronze sash grid. External maintenance ledges are fixed to every third slab.
export function annex(w,g){
 let r=rng(4639)
 for(let b=0;b<=1;b++){
  let [X,Z,W,D,H,n,step]=b?[108,-164,20.15,27,74,6,4]:[110,-162,23,34,29,12,2.55]
  for(let j=0;j<4;j++){
   let A=j*pi/2,c=cos(A),s=sin(A),wid=j%2?D:W,reach=(j%2?W:D)/2,N=Math.round(wid/step),u=wid/N
   let pt=(x,h,v)=>V(X+x*c-(v+reach)*s,h,Z+x*s+(v+reach)*c)
   let B=(x,h,v,dx,dy,dz,col,k=6,angle=0)=>{
    let p=pt(x,h,v);g.box(p.x,p.y,p.z,dx,dy,dz,col,k,A+angle)
   }
   for(let k=0;k<N;k++){
    let x0=u*(k+.5)-wid/2
    B(x0,H+n*1.825,.044,.072,n*3.65,.092,iron)
    if(k>0)B(x0-u/2,H+n*1.825,.721,.074,n*3.65,.143,bronze)
    for(let h=0;h<n;h++){
     let y=H+3.65*h
     B(x0,y+2.984,.072,u-.212,.127,.242,iron)
     if((h+3)%3===0||b&&h===2){
      for(let d of [.66,.88,1.108,1.32])B(x0,y+.276,d,u,.059,.149,bronze)
      for(let d of [-1,1]){
       g.rod(pt(x0+d*u*.326,y-.131,.187),pt(x0+d*u*.326,y+.246,1.329),.039,iron,6,5)
       B(x0+d*u*.326,y+.677,1.338,.039,.96,.041,bronze)
      }
      for(let m of [.433,1.119])B(x0,y+m,1.339,u,.048,.052,bronze)
     }
     if(r()<.17){
      const f=1+floor(r(0,6))
      for(let m=0;m<f;m++)B(x0,y+2.84-m*.145,.154,u-(b?.358:.483),.073,.141,tea)
     }
    }
   }
   for(let [y,m] of [[H,1],[H+n*3.65,0]]){
    B(0,y+.045,.243,wid+1.446,.142,1.051,opal)
    if(m)B(0,y+.124,.855,wid+.968,.038,.094,wash,5)
   }
  }
 }
 // A replanted terrace at the setback. Folded copper fascias, rain gutter
 // and metallic drip line replace the old continuous spandrel.
 for(let [y,wid,dep,x,z] of [[74.07,25.262,36.852,110,-162],[96.238,22.52,29.92,108,-164]]){
  g.box(x,y,z,wid,.646,dep,ivory,13)
  g.box(x,y+.039,z,wid+.146,.147,dep+.146,bronze,6)
  g.box(x,y-.329,z,wid-.077,.032,dep-.077,iron,6)
  for(let s of [-1,1]){
   let X=x+s*(wid-.417)*.5,Z=z+s*(dep-.417)*.5
   for(let m of [.537,1.528]){
    g.box(X,y+m,z,.075,.067,dep-.42,bronze,6)
    g.box(x,y+m,Z,wid-.42,.067,.075,bronze,6)
   }
   for(let k=0;k<=20;k++){
    g.box(X,y+.939,z+(dep-.42)*(k/20-.5),.05,1.287,.049,iron,6)
    g.box(x+(wid-.42)*(k/20-.5),y+.939,Z,.05,1.287,.049,iron,6)
   }
   for(let k=0;k<6;k++){
    let u=x+(wid-1.683)*(k/6-5/12),v=Z-s*.724
    g.box(u,y+.67,v,wid/6-.302,.677,1.212,0x94795a,13)
    g.box(u,y+1.01,v,wid/6-.31,.214,1.179,pine,9)
    for(let m=0;m<4;m++){
     let X=u+m*.727-1.09
     w.instance('towers','shrub',X,y+1.042,v+r(-.236,.236),r(.714,1.415),r(-3,3),{dist:337})
     if(m===0)w.instance('towers','垂藤',X,y+1.07,Z+s*.335,r(.411,.662),s<0?pi:0,{dist:313})
    }
   }
  }
 }
 g.box(108,96.617,-164,21.72,.094,29.244,0xb7a07f,4)
 for(let j=0;j<17;j++){
  let x=j<8?100.17:j<15?115.41:104.91+5.29*(j-15),z=j<15?-174.648+3.176*(j%8):-172.39
  g.box(x,97.034,z,2.733,.752,2.808,0x948675,20)
  g.box(x,97.452,z,2.65,.131,2.734,pine,9)
  w.instance('towers','tree'+j%4,x,97.502,z,.712+.227*sin(j*4.216),j,{dist:506})
 }
 // A roof plant room, west-facing greenhouse and a tilting rack of PV glass.
 g.box(108,98.25,-163.871,8.79,3.25,12.663,0x637775,1)
 for(let s of [-1,1]){
  for(let k=0;k<=8;k++)g.box(108+s*4.406,98.32,-170.29+1.602*k,.113,3.45,.109,iron,6)
  for(let k=0;k<=6;k++)g.box(103.55+1.489*k,98.32,-163.871+s*6.371,.13,3.45,.145,bronze,6)
  g.box(108,99.68,-163.871+s*6.391,8.891,.062,.165,wash,5)
  g.box(108,98.173,-163.871+s*6.361,8.847,.077,.114,bronze,6)
 }
 g.box(108,99.971,-163.871,9.727,.281,13.545,ivory,13)
 for(let k=0;k<6;k++){
  for(let j=0;j<=6;j++){
   let x=103.354+j*1.557,z=-169.246+k*2.141
   g.rod(V(x,100.146,z-1.02),V(x,100.652,z+.983),.053,bronze,6,6)
   g.rod(V(x,100.106,z+.708),V(x,100.595,z+.708),.045,iron,6,5)
   if(j===6)continue
   g.quad(V(x,100.162,z-1.02),V(x+1.52,100.162,z-1.02),V(x+1.52,100.674,z+.978),V(x,100.674,z+.978),0x376277,7)
  }
 }
}
