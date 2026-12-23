// Aurora Central's three flaps read the actual signal clocks. Times use
// model seconds. The indicator turns around a physical horizontal axle.
import {V,pi,sin,abs,clamp,smooth} from '../../core/geo.js'
import {journeyAt} from './islandService.js'
export function vault(u,v,h=0){
 const x=(u-.5)*246
 const level=13.3+31.6*(1-abs(2*u-1)**1.36)**1.17+5.3*sin(2*pi*v+u*5.9)+8.6*sin(pi*v)**2
 return V(x,level+h,-758+(v-.5)*(118+22*sin(pi*u)))
}
// Follow the polygonal underside of the two adjoining ribs. Short flying
// rails at the crown transfer each vertical tie to both ribs.
export function suspend(g,p,r,metal){
 const u=p.x/246+.5,k=u*48,i=Math.floor(k)
 const at=j=>vault(i/48,j/18,-1.87).lerp(vault((i+1)/48,j/18,-1.87),k-i)
 const v=(p.z+758)/(118+22*sin(pi*u))+.5,j=Math.floor(18*v)
 const a=at(j),b=at(j+1),f=clamp((p.z-a.z)/(b.z-a.z))
 const top=a.clone().lerp(b,f),radius=Math.max(.039,r*1.471)
 g.rod(a,b,radius,metal,6,6)
 g.rod(p,top,r,metal,6,7)
 g.ball(top.x,top.y,top.z,radius*1.731,radius*1.731,radius*1.731,metal,6,7,5)
}
export const regionalTime=(t,i)=>((t+i*38)%98+98)%98
const ease=x=>smooth(clamp(x))
export function gateOpen(t,j){
 if(j===2){
  const trip=journeyAt(t)
  return trip.end===1?ease((trip.time-1.149)/.368)*ease((6.045-trip.time)/.337):0
 }
 const time=regionalTime(t,j===0?-1:1)
 return ease((time-33.182)/.574)*ease((54.427-time)/.517)
}
export function departureBoard(w,g){
 const X=11.5,Y=18.522,Z=-767,frame=0x1d3035,edge=0x425354
 const W=13.474,H=4.211
 g.box(X,Y,Z-.126,W,H,.151,frame,6)
 for(let s of [-1,1]){
  g.box(X,Y+2.042*s,Z+.052,W,.131,.528,edge,6)
  g.box(X+6.684*s,Y,Z+.052,.107,H,.528,edge,6)
  g.box(X+6.418*s,Y,Z+.055,.417,H-.217,.499,frame,6)
 }
 g.box(X,19.87,Z+.068,12.45,1.076,.28,frame,6)
 const widths=[1.568,4.692,2.212,2.904],h=.704
 const extent=widths.reduce((a,b)=>a+b)+.081*3
 const codes=['R14','R29','N2']
 for(let j=0;j<3;j++){
  const y=18.856-j*.803
  let x=X-extent/2
  for(let k=0;k<4;k++){
   const width=widths[k],mid=x+width/2,aspect=+(width/h).toFixed(4)
   if(k<3){
    g.box(mid,y,Z+.125,width+.039,h+.036,.411,frame,6)
    g.sign(['@F',j,k,aspect].join('|'),mid,y,Z+.358,width,h)
   }else{
    const panel=w.chunk('sky','光穹 · 检票状态 '+codes[j],g=>{
     g.box(0,0,0,width+.017,h+.011,.043,0x172b2f,6)
     g.sign(['@F',j,3,aspect].join('|'),0,0,.046,width,h)
     g.sign(['@F',j,4,aspect].join('|'),0,0,-.046,width,h,pi)
     for(let t of [-1,1])g.box(t*width*.5,0,0,.083,.051,.074,0xbdb7a8,6)
    },{dynamic:true,dist:271})
    panel.position.set(mid,y,Z+.312)
    const turn=t=>{panel.rotation.x=pi*gateOpen(j===2?t-(w.highRails?.N2.delay||0):t,j)}
    turn(0);w.ticks.push(turn)
   }
   x+=width+.081
  }
  g.box(X,y-.401,Z+.075,12.46,.042,.403,edge,6)
 }
}
