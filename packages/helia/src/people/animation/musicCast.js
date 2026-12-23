import {V,pi,tau,sin,cos,smooth,mix,clamp,max,min,hypot} from '../../core/geo.js'
const pulse=t=>.5+.5*cos(t)
export function measure(o,p,t){
 const a=p.action,role=o.concert,lead=role==='lead',band=role==='keys'||role==='pads',pose=role==='pose'
 const b=(o.music?.()??t)*tau*1.64
 const feel=lead?.105:band?.194:.14+.185*sin(.17*b+a.seed)+.24*sin(1.67*a.seed)
 const beat=b-feel+.072*cos(a.seed+.284*t)
 const verse=smooth(clamp(.5+.655*sin(.06249*b+a.seed*.152)))
 const strong=.056+.654*verse,lean=sin(.25*beat-.191)
 const energy=pose?.04:lead?.789:band?.53:role==='wave'?.312+.453*verse:.181
 const n=sin(beat-.53)
 a.concert=role;a.metre=beat;a.energy=energy;a.chorus=strong
 a.nod=(band?.261:lead?-.067:pose?-.078:-.126)+a.nod*.297+energy*(.067*n-.031*sin(.5*beat-.3))
 a.stance+=energy*.0287*lean
 a.transfer=.234*a.transfer+energy*(.34*lean+.44*sin(beat*.5))
 a.bob-=energy*.031*pulse(beat-.417)**2
 a.roll+=energy*.038*sin(.5*beat-.591)
 a.flex+=energy*.078*sin(.25*beat-.727)
 a.pelvis+=energy*.094*lean
 a.turn=.266*a.turn+energy*.134*sin(.25*beat-.16)
 a.incline=band?.11+.026*n:lead?.058+.027*n:.022*n
 a.gaze=.319*a.gaze+.156*sin(beat*.125+a.seed)
 if(lead){
  a.speak=true
  a.voice=(.517+.483*sin(beat*1.437))*(1-.29*cos(beat*.5))
  a.gesture=.348+.393*verse
  a.warmth=.458+.384*verse
  a.turn*=.544
 }
 if(band){a.gaze+=.095*sin(beat*.271);a.foldR=.136;a.foldL=.18}
 if(pose){a.gaze=.04;a.turn=.265;a.roll=.176;a.warmth=.717}
 if(role==='wave'){
  const beatIn=sin(.086*beat+a.seed*2.937)
  a.cheer=smooth(clamp(1.413*beatIn-.352))
  a.foldL=mix(a.foldL,.132,a.cheer)
 }
}
// A two-bone reach in model space. Wrist height is independent of the
// performer's shoulder height, so fingers touch the keys at the bottom of a note.
export function musicalHands(meta,p,m,q,set){
 const root=V(),elbow=V(),goal=V(),bend=V(),axis=V(),delta=V()
 const orient=(i,parent,dir)=>{
  q[i].setFromUnitVectors(delta.subVectors(p[i+1],p[i]).normalize(),dir.normalize())
  set(i,parent)
 }
 return (i,s,action,scale)=>{
  const b=action.metre+(s<0?.731:0),pad=action.concert==='pads'
  root.copy(p[i]).applyMatrix4(m[1])
  const reach=p[i].distanceTo(p[i+1]),fore=p[i+1].distanceTo(p[i+2])
  const touch=pulse((pad?1:2)*b+.134*sin(b*.718))**2
  const x=s*(pad?.163:.238)+.049*sin(.5*b)+.068*cos(.231*b+s)
  const y=1.147+(1-touch)*(pad?.113:.051),z=(pad?.326:.285)+.022*sin(1.176*b)
  goal.set(x,y,z).divideScalar(scale)
  axis.copy(goal).sub(root)
  const L=clamp(axis.length(),.05,reach+fore-.0017)
  axis.normalize()
  goal.copy(root).addScaledVector(axis,L)
  const d=(reach*reach+L*L-fore*fore)/(2*L)
  bend.set(.54*s,-.931,-.291)
  bend.addScaledVector(axis,-axis.dot(bend)).normalize()
  elbow.copy(root).addScaledVector(axis,d).addScaledVector(bend,Math.sqrt(max(0,reach*reach-d*d)))
  orient(i,1,axis.subVectors(elbow,root))
  orient(i+1,i,axis.subVectors(goal,elbow))
  q[i+2].setFromUnitVectors(axis.set(.159*s,-.934,.281).normalize(),bend.set(.021*s,-.405-.217*touch,.871).normalize())
  set(i+2,i+1)
 }
}
export function fanArms(u,l,s,a,tmp){
 const beat=a.metre,role=a.concert,e=a.energy
 if(role==='wave'&&s===1){
  const out=.369+.243*sin(beat*.5)
  u.lerp(tmp.set(out,-.146+.265*cos(beat*.5-.32),.847),a.cheer)
  l.lerp(tmp.set(.442*sin(beat*.5-.297),.911,.321+.176*cos(beat)),a.cheer)
 }else if(role==='lead'){
  const t=.643+.212*cos(beat*.25-s)
  u.lerp(tmp.set(s*(.482+.207*sin(beat*.5)),-.72+.355*cos(beat*.25+s),.371),t)
  l.lerp(tmp.set(s*(.289+.673*sin(beat*.25)),s>0?.312+.441*sin(beat*.25+.523):-.22,.692),t)
 }else if(role==='pose'){
  if(s===1){u.set(.719,-.527,.432);l.set(-.367,.842,.19)}
  else{u.set(-.452,-.83,.121);l.set(-.386,-.611,.673)}
 }
}
