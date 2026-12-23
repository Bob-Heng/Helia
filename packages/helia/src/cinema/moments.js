// Street-level viewpoints. The clock controls the city. There are no
// replay actors, hidden pedestrians or copies of the photographed props.
// key, short title, location, film shot, start, time at the initial
// field of view, light, eye base and point of interest, resident ids
import cut from '../../content/cinema/edit.json' with {type:'json'}
import {frameAt} from './frames.mjs'
export const moments=[
 ["porter","赶车的人","北岸站台",7,34.17,3.32,0,[-24.924,10.2,-743.454,-27.517,11.19,-744.064,50.552],[2384]],
 ["hall","各往一边","光穹站厅",8,20.504,3.87,0,[2.435,10.2,-706.173,-1.953,11.177,-706.42,35.5],[1865,1856]],
 ["maple","十二号木样","循环材料馆",9,20.178,3.92,0,[624.391,10.2,-63.147,624.418,11.516,-65.861,31.324],[3726,3727]],
 ["cup","趁热喝一口","燕翼长廊",9,20.402,3.64,0,[628.941,10.2,-62.72,627.266,11.628,-65.38,31],[1886]],
 ["chime","钟楼下的停顿","钟楼百货街",11,16.87,4.632,0,[169.166,0,144.524,171.335,1.286,145.222,34.31],[3082]],
 ["fan","扇上的日轮","榕屿里",12,22.852,4.442,0,[-113.756,0,141.085,-111.011,1.314,141.038,34.488],[3241,3242]],
 ["well","树影落进地下","西庭光廊",13,18.241,3.71,0,[-142.646,-5,66.87,-146.372,-3.919,65.983,39.31],[3667,3669]],
 ["watch","列车到站前","千叶市集站",14,43.523,8.27,0,[-85.65,-29,79.245,-88.41,-28.081,77.981,44.29],[1581]],
 ["stairs","迎面而来","琥珀环庭",15,30.58,4.61,0,[106.708,0,-89.687,107.069,-0.989,-96.196,24.28],[1800,1799]],
 ["harbour","并肩去码头","港口长堤",18,13.45,4.63,1,[-639.446,0,-61.288,-642.981,1.239,-59.188,36.435],[648,3781]],
 ["talk","转角的对话","泊月灯街",24,22.878,4.9,2,[858.94,0,-123.015,861.266,0.987,-124.201,43.6],[3429,3430]],
 ["lens","取景器里的灯","岛上游具",24,22.781,5.036,2,[860.236,0,-121.753,861.563,1.497,-121.779,43.105],[3219]]
]
export function streetMoment(b,key,n=null){
 const row=moments.find(r=>r[0]===key)
 if(!row)return null
 const [,,,shot,t,hold,light,[x,y,z,tx,ty,tz,lens]]=row
 const ground=b.valid(x,z,y)
 if(ground===null)return null
 b.mode='walk'
 b.p.set(x,ground,z);b.lastSafe=b.p.clone();b.bob=0
 b.face(tx,ty,tz)
 if(Number.isInteger(n)&&n>=0){
  const q=frameAt(cut[shot-1],n)
  return {shot,t:q.t,light,lens,hold:Math.min(hold,1.527),frame:q.frame}
 }
 return {shot,t,light,lens,hold}
}
