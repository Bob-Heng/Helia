// Sweep the two side parts above the exposed eye, leaving the back and
// crown anchored. Work along a fitted scalp arc, then transport the
// original normals using the inverse-transpose Jacobian. The artist's
// bind vertices and UVs stay in the original archive.
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Matrix3,Vector3} from 'three'
import cast from '../../content/actors/actors.json' with {type:'json'}
const c=gunzipSync(fs.readFileSync('content/actors/actors.gz'))
const {abs,hypot,sin,cos,min,max,atan2}=Math
function fade(x,a,b){
 const t=min(1,max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
// Bring the front of the wire rims away from the lashes, without
// dislodging their earpieces. The square frames retain their hinge
// positions for the passenger who steadies them with his index finger.
function glasses(x,y,z,cut,id){
 const round=cut.startsWith('toigo')
 const depth=fade(z,-.077,-.003)
 const lift=round?.0022:0
 const face=fade(abs(x),.066,.026)
 const near=fade(y,.012,-.018)
 const dst=round?.00642-(id==='teacher'?.00428:.00495)*fade(y,-.002,-.020)*fade(abs(x),.026,.013):face*(.0006+.0047*near)*(id==='neighbour'?.71:1)-fade(abs(x),.017,.007)*(id==='neighbour'?.00239:.00244)
 const brow=id==='designer'?.0039*fade(abs(x),.007,.017)*fade(abs(x),.068,.041)*fade(y,-.008,.004):0
 return [x,y+depth*lift,z+depth*(dst+brow)]
}
function parting(x,y,z,cut,id){
 if(cut.includes('glasses'))return glasses(x,y,z,cut,id)
 const bob=cut==='bob02',wave=cut==='bob01'
 const z0=bob?.085:.081
 const depth=z+z0,arc=atan2(x,depth),r=hypot(x,depth)
 const edge=fade(y,bob?-.106:-.054,bob?-.041:-.012)
 const end=fade(y,.105,.012)
 const front=fade(z,bob?-.041:-.056,bob?.026:.016)
 const side=fade(x,.057,-.011)
 const w=wave?fade(y,-.182,-.075)*fade(y,.116,-.031)*fade(arc,-1.737,-.081)*fade(arc,1.3,.316):edge*end*front*side
 if(!w)return [x,y,z]
 const swing=(wave?.655:bob?.301:.064)*w
 const lift=(wave?.218:bob?.207:id==='reader'?.251:.208)*w
 const h=y-.004
 const a=arc-swing
 const R=r*cos(lift)-h*sin(lift)
 return [R*sin(a)*(wave?1-.146*w:1),h*cos(lift)+r*sin(lift)+.004,R*cos(a)-z0]
}
let records={}
for(let m of cast){
 const groups=m.groups.filter(x=>['bob02','bob01','short03'].includes(x.part)||x.part.includes('glasses'))
 if(!groups.length)continue
 const block=(k,n,T=Float32Array)=>new T(c.buffer,c.byteOffset+m.offset+m[k],n)
 const p=block('verts',3*m.vertices),n=block('normal',3*m.vertices,Int8Array)
 const tri=block('tri',m.indices,Uint16Array)
 const used=o=>Array.from(new Set(tri.subarray(o.first,o.first+o.count)))
 const eyes=used(m.groups.find(x=>x.part==='low-poly'))
 const center=k=>{
  let a=eyes.map(i=>p[3*i+k])
  return .5*(min(...a)+max(...a))
 }
 const Y=center(1),Z=center(2)
 const out={i:[],p:[],n:[]}
 let peak=0,lo=1,maxnorm=0,bad=0
 const epsilon=.00002
 const v=new Vector3(),cols=[v.clone(),v.clone(),v.clone()],axes=new Matrix3()
 for(const g of groups)for(let j of used(g)){
  const src=[p[j*3],p[j*3+1]-Y,p[j*3+2]-Z]
  const q=parting(...src,g.part,m.id)
  const d=Math.hypot(...q.map((x,k)=>x-src[k]))
  if(d<.0000001)continue
  peak=max(peak,d)
  for(let k=0;k<3;k++){
   src[k]+=epsilon
   const h=parting(...src,g.part,m.id)
   src[k]-=epsilon*2
   const l=parting(...src,g.part,m.id)
   src[k]+=epsilon
   cols[k].fromArray(h).sub(v.fromArray(l)).divideScalar(2*epsilon)
  }
  axes.fromArray(cols.flatMap(c=>c.toArray()))
  const det=axes.determinant()
  lo=min(lo,det)
  if(det<0)bad++
  const norm=v.fromArray(n,j*3).normalize()
  const other=norm.clone().applyMatrix3(axes.invert().transpose()).normalize()
  maxnorm=max(maxnorm,norm.angleTo(other))
  out.i.push(j)
  out.p.push(...[q[0],q[1]+Y,q[2]+Z].map(x=>+x.toFixed(8)))
  out.n.push(...other.toArray().map(x=>Math.round(x*127)))
 }
 console.log(m.id,out.i.length,'shift mm',+(peak*1e3).toFixed(2),'min Jacobian',+lo.toFixed(3),'folds',bad,'largest normal delta',Math.round(57.3*maxnorm))
 assert(out.n.length===3*out.i.length&&out.p.every(Number.isFinite))
 records[m.id]=out
 if(process.argv.includes('--strict'))assert(lo>.075&&maxnorm<1.46)
}
const result=JSON.stringify(records)
const dest=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:'content/actors/parting.json'
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(dest,'utf8').trim(),result)
else fs.writeFileSync(dest,result)
