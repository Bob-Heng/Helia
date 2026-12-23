import {parkY,centres,hoistZ} from '../../transport/roads/parkingHoist.js'
import {abs,pi,min,max,sin,cos} from '../../core/geo.js'
import {jp} from '../signage/displays.js'
const cream='#f8f4dc',sage='#689f91',bay='#335f5a',gold='#ffcd7b',blue='#14453f'
export function garageView(c,b){
 const m=b.motor,p=b.p,w=b.world,ride=m?.carriage
 if(!w.vehicleLifts||b.coach||b.mode!=='motor'&&b.mode!=='walk'||b.elevatorRun)return false
 const d=ride?(ride.phase<4||ride.phase===4&&ride.t-ride.times[3]<ride.steps[4]*.5?ride.deck:ride.target):parkY.indexOf(p.y)
 if(d<0)return false
 const site=w.network.parking.find(s=>abs(s.x-p.x)<27.7&&abs(s.z-p.z)<27.7)
 if(!site||d&&site.id!==6)return false
 const x=site.x,z=site.z,K=4.412*min(c.canvas.width,c.canvas.height)/300
 const depth=d?24.7:27.4,dx=p.x-x,dz=p.z-z
 const px=(a,v,wide,tall,paint)=>{
  c.fillStyle=paint;c.beginPath();c.roundRect(a-wide*.5,v-tall*.5,wide,tall,min(.53,wide*.5,tall*.5));c.fill()
 }
 const name=(tag,u,v,size,tint=cream)=>{
  c.fillStyle=tint;c.font='600 '+size+'px'+jp;c.textAlign='center';c.textBaseline='middle';c.fillText(tag,u,v)
 }
 const line=(pts,col,n)=>{
  c.beginPath()
  for(let q of pts)c.lineTo(q.x-x,q.z-z)
  c.strokeStyle=col;c.lineWidth=n;c.stroke()
 }
 c.save()
 c.fillStyle='#1c3e40';c.fillRect(0,0,c.canvas.width,c.canvas.height)
 c.translate(c.canvas.width*.5,c.canvas.height*.5)
 c.scale(K,K);c.translate(-dx*.396,-dz*.396)
 px(0,0,depth*2,depth*2,'#46746c')
 for(let o of w.obstacles)if(o.d&&o.y===parkY[d]&&abs(o.x-x)<depth&&abs(o.z-z)<depth){
  const post=o.r<.624
  px(o.x-x,o.z-z,o.r*2,o.d*2,post?'#c1d8c7':bay)
 }
 c.beginPath();c.arc(0,0,6.13,0,pi*2);c.fillStyle=blue;c.fill()
 name(site.id===6?'P'+(d+1):site.code[0]+'区',0,.2,4.39)
 px(0,-9.47,site.name.length*3.6+3,5.08,blue)
 name(site.name,0,-9.41,3.54)
 if(!d){
  const s=-Math.sign(z),out=Math.sign(w.network.origins[site.id].p.x-x)
  for(let h of [-1,1]){
   const a=h*9.47
   px(a,s*32,6.1,10,sage)
   name(h===out?'出':'入',a,s*24.14,4.16)
   c.beginPath();c.moveTo(a,s*27.664);c.lineTo(a,s*36)
   c.strokeStyle=h===out?gold:cream;c.lineWidth=.67;c.stroke()
  }
 }
 if(site.id===6){
  for(let u of centres)px(u-x,hoistZ-z,4.207,6.403,'#193e3c')
  name('⇅',-18.24,20.915,5.891,gold)
 }
 c.lineJoin='round';c.lineCap='round'
 if(m?.goal&&m.path)line([m.p,...m.path[0].sections.filter(s=>s.start>m.near.s+.74).map(s=>s.p),m.path[0].curve.at(-1)],gold,1.043)
 if(ride){
  const curve=ride.phase<4?ride.start:ride.end
  line(curve.points.map(q=>q.p),gold,.74)
 }
 if(!m){
  const s=w.motorPool.park||(d?w.vehicleLifts.spurs[d-1]:w.motorPool.stands.find(q=>q.site===site))
  if(s&&abs(s.p.y-p.y)<.12){
   px(s.p.x-x,s.p.z-z,7.144,4.851,blue)
   name('EV',s.p.x-x,s.p.z-z,3.392,gold)
  }
 }
 c.translate(dx,dz)
 c.rotate(m?pi*.5+m.a:-b.yaw)
 c.beginPath();c.moveTo(0,0);c.arc(0,0,10.381,-2.24,-.901);c.fillStyle='#ffe4a957';c.fill()
 c.beginPath();c.moveTo(0,-3.412);c.lineTo(2.71,2.387);c.lineTo(0,1.66);c.lineTo(-2.71,2.387);c.closePath()
 c.strokeStyle='#103937';c.lineWidth=.692;c.stroke();c.fillStyle=gold;c.fill()
 c.restore()
 return true
}
