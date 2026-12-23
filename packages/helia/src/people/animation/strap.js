import {V} from '../../core/geo.js'
// Coordinates shared by the vehicle builder, the hand rig and the alignment test.
// Rolling stock uses the bogie datum. The finished floor is at 719.5 mm.
export const handhold={pitch:.58,y:2.363,z:.719,r:.01356,span:.078,lean:.414,dx:.017,setback:.358}
export function grabLoop(g,i,s){
 const {pitch,y,z,r,span}=handhold,x=pitch*i,Z=z*s
 const body=Math.abs(i)===4?0xedb657:0xffedb7
 // Radiused D-loop with a straight lower grip. The sleeve clears the thumb.
 const contour=[[0,0],[-span,0],[-.092,.006],[-.098,.018],[-.096,.039],[-.064,.102],
  [-.042,.123],[-.019,.131],[.019,.131],[.042,.123],[.064,.102],[.096,.039],
  [.098,.018],[.092,.006],[span,0],[0,0]]
 g.tube(contour.map(([u,v])=>V(x+u,y+v,Z)),r,body,0,9,true)
 g.box(x,2.523,Z,.058,.089,.027,0x476064,28)
 g.rod(V(x-.037,2.554,Z),V(x+.037,2.554,Z),.037,0x889b9e,6,8)
 g.rod(V(x,2.517,Z-.017),V(x,2.517,Z+.017),.009,0xccbb96,6,7)
}
