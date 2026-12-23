import * as T from 'three'
// Retain metric coordinates. Use signed normalized 16-bit normals and,
// where possible, unsigned normalized UVs (better than .02 px at 1k).
// The atlas and the lettering have their own full precision addresses.
export function packAttributes(w){
 const seen=new Set(),stats=w.buffers={before:0,after:0}
 for(const obj of w.chunks){
  const g=obj.geometry
  if(!g||seen.has(g))continue
  seen.add(g)
  const a=g.attributes
  if(!g.index||!a.kind)continue
  const bytes=()=>Object.values(a).reduce((v,b)=>v+(b.array?.byteLength||0),g.index.array.byteLength)
  stats.before+=bytes()
  if(!obj.userData.deform&&!obj.userData.dynamic&&!obj.userData.cabin&&!obj.userData.selfDrive&&a.normal?.array instanceof Float32Array&&a.normal.usage===T.StaticDrawUsage){
   const n=a.normal.array,t=new Int16Array(n.length)
   for(let i=0;i<t.length;i++)t[i]=Math.max(-32767,Math.min(32767,Math.round(n[i]*32767)))
   g.setAttribute('normal',new T.BufferAttribute(t,3,true))
   const u=a.uv?.array
   if(u instanceof Float32Array&&a.uv.usage===T.StaticDrawUsage){
    let ok=true
    for(let i=0;i<u.length;i++)if(u[i]<0||u[i]>1){ok=false;break}
    if(ok&&!a.kind.array.includes(12)&&!a.kind.array.includes(29)){
     const v=new Uint16Array(u.length)
     for(let i=0;i<v.length;i++)v[i]=Math.round(u[i]*65535)
     g.setAttribute('uv',new T.BufferAttribute(v,2,true))
    }
   }
  }
  stats.after+=bytes()
 }
}
