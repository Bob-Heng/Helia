// On-device trip planner. Route finding runs in one dedicated worker, while
// the walker, rendering and the arrival clocks continue on the main thread.
import {createFootRouter} from '../../transport/walking/walkingGraph.js'
const atlas='__WALK_GRID__'
export function planTrips(){
 let worker,router,ticket=0,unpack=null
 const jobs=new Map()
 async function data(){
  if(unpack)return unpack
  unpack=(async()=>{
   const s=atob(atlas),packed=Uint8Array.from(s,d=>d.charCodeAt(0))
   const flow=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
   return new Uint8Array(await new Response(flow).arrayBuffer())
  })()
  return unpack
 }
 function fallback(){
  if(worker)worker.terminate()
  worker=false
  for(let [id,task] of jobs){
   jobs.delete(id)
   data().then(a=>{
    router??=createFootRouter(a)
    task.accept(router.search(...task.params))
   }).catch(task.reject)
  }
 }
 function thread(){
  const code='const create='+createFootRouter.toString()+';let r;onmessage=e=>{ const {bytes,id,params}=e.data;if(bytes){r=create(bytes);return}try{postMessage({id,result:r.search(...params)})}catch(err){postMessage({id,error:String(err)})}}'
  const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
  try{
   const slot=new Worker(url)
   slot.onmessage=({data})=>{
    const j=jobs.get(data.id)
    jobs.delete(data.id)
    if(j){
     if(data.error)j.reject(Error(data.error))
     else j.accept(data.result)
    }
   }
   slot.onerror=e=>{e.preventDefault();fallback()}
   return slot
  }finally{URL.revokeObjectURL(url)}
 }
 const point=p=>({x:p.x,y:p.y,z:p.z})
 return async(from,to,mode='rail',accessible=false)=>{
  const params=[point(from),point(to),mode,accessible]
  const a=await data()
  if(worker===undefined){
   try{worker=thread();worker.postMessage({bytes:a})}catch{fallback()}
  }
  if(!worker){
   router??=createFootRouter(a)
   return router.search(...params)
  }
  return new Promise((accept,reject)=>{
   const id=++ticket
   jobs.set(id,{accept,reject,params})
   worker.postMessage({id,params})
  })
 }
}
