import * as T from 'three'
import {V,P,polar,lerp,samples,rng,S,white,cream,brass,pine,leaf,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
// A small shoot with opposite pairs, side twigs, rachis and tip. Geometry spreads
// these individual shoots through the *volume* of each crown (no camera-facing billboards).
export function sprigTexture(){
 const c=document.createElement('canvas');c.width=c.height=1024
 const ctx=c.getContext('2d'),r=rng(18274)
 function leaf(x,y,h,a,light,width){
  ctx.save();ctx.translate(x,y);ctx.rotate(a)
  let w=width*h,side=r(-.22,.22)*h
  ctx.beginPath();ctx.moveTo(0,0)
  ctx.bezierCurveTo(w*.8,-.26*h,w,-.54*h,side,-h)
  ctx.bezierCurveTo(-w,-.78*h,-w*.93,-.33*h,0,0);ctx.closePath()
  ctx.fillStyle='rgb('+Math.round(light*.98)+','+light+','+Math.round(light*.82)+')'
  ctx.fill()
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(0,-.43*h,side,-h)
  ctx.bezierCurveTo(-w,-.78*h,-w*.93,-.33*h,0,0)
  ctx.fillStyle='rgba(39,53,31,.19)';ctx.fill()
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(0,-.38*h,side*.61,-.83*h)
  ctx.strokeStyle='rgba(235,255,148,.36)';ctx.lineWidth=1.72;ctx.stroke()
  ctx.restore()
 }
 function shoot(x,y,L,angle,level,offset){
  let curl=r(-.24,.24),N=level===2?8:5,px=x,py=y
  for(let i=0;i<N;i++){
   let f=i/(N-1),a=angle+curl*f+(i%2?-.058:.058)
   let x=px+L/N*sin(a),y=py-L/N*cos(a)
   ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y)
   ctx.strokeStyle='rgba(93,94,54,.96)';ctx.lineWidth=level===2?8-5*f:level===1?5-3*f:2.7-f;ctx.stroke()
   for(let s of [-1,1]){
    if(level>0&&i>0&&i<=N-2){
     let l=L*(level===2?.56:.42)*(1-.48*f)*r(.75,1.1)
     shoot(x,y,l,a+s*r(.63,1.27),level-1,f)
    }else if(i>0||!level){
     let v=round(r(147,230)*(1-.2*y/1024)),sz=r(34,73)
     if(x>52&&x<970&&y>40&&y<965)leaf(x,y,sz*(1-.18*f),a+s*r(.38,1.47),v,r(.29,.46))
    }
   }
   px=x;py=y
  }
 }
 shoot(498,976,829,.04,2,0)
 let t=new T.CanvasTexture(c);t.anisotropy=2;t.needsUpdate=true
 return t
}
function fan(g,o,d,h,w,a,vertical,c,f=0){
 let t=V(-sin(a),0,cos(a)),L=P(o,d*cos(a),h,d*sin(a))
 let b=t.clone().multiplyScalar(w*.486)
 let e=V(cos(a)*h,-d,sin(a)*h).normalize().multiplyScalar(vertical*w*.52)
 let arm=b.add(e)
 let A=o.clone().sub(arm),B=o.clone().add(arm),C=L.clone().add(arm),D=L.clone().sub(arm)
 const k=g.k.length
 g.quad(A,B,C,D,c,26)
 if(g.k.length===k)return
 // Normals follow the branch envelope rather than the planes of the leaves.
 for(let j=0;j<4;j++){
  const s=(j===0||j===3)?-1:1
  let n=V(cos(a)*.42+t.x*s*.67,.42+(j>=2?.43:0)+f,sin(a)*.42+t.z*s*.67).normalize()
  let off=3*(k+j)
  g.n[off]=n.x;g.n[off+1]=n.y;g.n[off+2]=n.z
 }
}
const colors=[
 [0x396333,0x588638,0x82a640,0x97b851],
 [0x234e36,0x346a3c,0x508039,0x79a349],
 [0x416834,0x6d8b33,0x95aa42,0xb7b34f],
 [0x305747,0x406e52,0x598950,0x81a455],
 [0x702f39,0xb04b4b,0xdd7871,0xffad9c]
]
export function grove(w){
 for(let type=0;type<5;type++){
  const col=colors[type],r=rng(2596+type*3276)
  w.template('tree'+type,g=>{
   let w=type===3?.68:type===1?1.17:1,extra=type===3?2.02:type===4?-.61:0
   let tip=V(.16,5.83+extra,.04)
   g.tube([V(0,0,0),V(.09,1.88,-.07),V(.16,2.68,.035),V(.12,3.92,.086),tip],t=>.235*(1.-t*.89),0x745338,21,8)
   for(let i=0;i<6;i++){
    let p=polar(V(),.58,i*pi/3)
    g.rod(p,V(.05,r(.57,1.11),0),.09,0x6d523b,21,5,.16)
   }
   for(let j=0;j<12;j++){
    let f=j/11,a=j*2.396+r(-.11,.11),R=(2.24-1.49*f)*w*r(.78,1.18)
    let root=V(.119,2.05+(2.7+extra)*f,0),p=V(cos(a)*R,3.79+(3.27+extra)*f+r(-.3,.42),sin(a)*R)
    let bend=lerp(root,p,.58);bend.x+=.17; bend.y-=.12
    g.rod(root,bend,.121-.061*f,0x694631,21,6,.069)
    g.rod(bend,p,.071,0x835d39,21,5,.025)
    for(let k=0;k<4;k++){
     let A=a+(k-1.5)*1.23
     let o=k===1?p:lerp(p,bend,r(.04,.32))
     let q=polar(o,r(.54,.93)*w,A,r(-.13,.8))
     g.rod(o,q,.041,0x71503a,21,4,.018)
     for(let m=0;m<4;m++){
      let dir=A+1.874*m,high=m===3
      let size=r(1.37,2.23)
      let tail=lerp(o,q,r(.27,.91))
      let c=tint(col[clamp(floor(f*1.91+(high?1.04:0)+r(.28,1.69)),0,3)],r(.925,1.24))
      fan(g,tail,high?size*.34:size*w*r(.54,.86),size*(high?.87:r(-.56,.5)),size*r(.88,1.1)*w,dir,r(-1.27,1.27),c)
     }
    }
   }
  })
 }
 w.template('shrub',g=>{
  const r=rng(88233)
  for(let j=0;j<18;j++){
   let a=j*2.4,q=polar(V(),r(.1,.51),a,r(-.05,.1))
   fan(g,q,r(.28,.69),r(.27,.94),r(.59,.94),a,r(-1,1),tint([0x487435,0x709237,0x598c3c,0x33522f][j%4],r(.88,1.26)))
  }
 })
 w.template('flowers',g=>{
  const r=rng(6751)
  for(let i=0;i<48;i++){
   const p=V(r(-1.5,1.5),0,r(-.4,.4)),d=r(0,tau),h=r(.21,.68)
   fan(g,p,r(.06,.28),h,r(.35,.71),d,r(-.82,.89),i%3?0x71923e:0x477937)
   if(i%2===0){
    let o=polar(p,.19,d,h+.131),col=[0xef6743,0xfda626,0xfdf5cd,0xe73b50][floor(i/6)%4]
    g.rod(p,o,.0065,0x668044,9,3)
    for(let j=0;j<6;j++)g.tri(o,polar(o,.071,j*pi/3,.058),polar(o,.093,j*pi/3+1.13,.028),col,16)
    g.tri(P(o,-.026,.025,.012),P(o,.012,.017,-.026),P(o,.026,.026,.036),0xf9a623,16)
   }
  }
 })
}
