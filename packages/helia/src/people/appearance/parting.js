// Sparse pre-skinning fit shared with film/engine.py. UVs, vertex IDs,
// joint indices and the supplied mesh archive are unchanged.
import fit from '../../../content/actors/parting.json' with {type:'json'}
export function styleFringe(model,p,n){
 const q=fit[model.id]
 if(!q)return
 for(let j=0;j<q.i.length;j++){
  const dst=3*q.i[j]
  for(let k=0;k<3;k++){
   p[dst+k]=q.p[j*3+k]
   n[dst+k]=q.n[j*3+k]
  }
 }
}
