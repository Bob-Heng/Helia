// The player, WebGL and the film exporter use the same eased quadratic shot curve.
export function frameAt(s,n=0){
 const frame=Number.isFinite(n)?Math.max(0,Math.min(s.frames-1,Math.floor(n))):0
 const x=s.frames>1?frame/(s.frames-1):0
 const u=x+(x*x*(3-2*x)-x)*(s.ease??.28)
 const c=s.lenses?.[frame]??s.from.map((a,j)=>{
  const b=s.to?.[j]??a,m=s.via?.[j]
  return a+(b-a)*u+(m==null?0:4*u*(1-u)*(m-(a+b)/2))
 })
 return {c,t:(s.t??21)+frame/24*(s.rate??1),frame}
}
