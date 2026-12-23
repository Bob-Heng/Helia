// Vehicle elevators beneath the Tide Exchange. Surveyed in the axes of
// the B3 garage. The commercial concourse is one level above the machine room.
import {V,P,pi,mix,min,max,abs,cos,sin,clamp,smooth} from '../../core/geo.js'
import {slot,carve} from '../../core/carve.js'
import {display,jp} from '../../ui/signage/displays.js'
export const parkY=[-12,-16.5,-21],parkNames=['出库层','共享车位','长时停车']
export const centres=[51.32,56.03],hoistZ=-51.07
const forest=0x275552,ash=0x53615d,paper=0xefe8d5,glow=0xfaf2da,brass=0xdca760,paint=0xf2c974
const levelTone=[0x247465,0xb75e43,0x327789]
const doorZ=-54.397
function door(g,j){
 const k=j*.033
 g.box(0,.507,k,3.93,1.03,.028,0x9bafaa,6)
 for(let i=-5;i<=5;i++)g.box(i*.359,.501,k-.017,.009,.981,.013,0x7d8c8c,6)
 g.box(0,.044,k-.025,3.959,.074,.056,j===0?ash:0x627270,6)
 if(j===0)for(let s of [-1,1])g.box(s*1.684,.067,k-.065,.296,.039,.035,paint,5)
 if(j===1){
  for(let s of [-1,1]){
   g.box(s, .437,k-.043,1.157,.28,.046,ash,6)
   g.box(s, .437,k-.073,1.103,.218,.025,0x244947,1)
   g.box(s, .44,k+.034,1.125,.229,.052,0x254448,6)
  }
 }
}
function carBody(g){
 g.box(0,-.148,0,4.323,.283,6.308,0x495657,6)
 g.box(0,-.197,0,4.303,.17,6.326,0x957d53,6)
 g.box(0,3.091,.031,4.303,.196,6.268,0x576763,6)
 for(let j=-3;j<=3;j++)g.box(0,2.964,j*.904,4.15,.071,.89,0xb7c7bf,6)
 for(let s of [-1,1]){
  g.box(0,.008,s*2.609,4.241,.017,1.063,0x909586,6)
  for(let j=-7;j<=7;j++)g.box(j*.264,.022,s*2.747,.113,.009,.339,brass,6,-.49)
  g.box(0,.024,s*3.065,4.229,.012,.111,paper)
  // Open panels between the guide rails let the passing levels be seen.
  g.box(s*2.168,.437,.003,.059,.916,6.185,0xb5bbb1,6)
  g.box(s*2.129,2.68,.003,.095,.731,6.185,0xb5bbb1,6)
  g.box(s*2.145,.615,0,.046,.307,6.029,forest,6)
  g.box(s*2.137,.87,.01,.044,.087,6.115,0xd8b76c,6)
  g.box(s*2.019,2.498,.009,.098,.091,6.178,glow,5)
  for(let j=-2;j<=2;j++){
   g.box(s*2.156,1.573,j*1.498,.077,2.797,.085,0x708179,6)
   g.box(s*2.126,1.559,j*1.498,.033,.824,.037,0xaccdc4,6)
  }
  for(let j=-1;j<=1;j++)g.box(s*1.147,2.909,j*1.948,.211,.061,1.817,glow,5)
  for(let j=-6;j<=6;j++)g.box(s*1.705,2.909,j*.425,.088,.057,.093,ash,6)
 }
 g.box(0,1.486,3.077,4.274,3.01,.123,0xbbc4ba,6)
 g.box(0,.353,2.96,4.194,.667,.17,forest)
 for(let s of [-1,1]){
  g.box(s*1.956,1.621,2.973,.133,2.54,.26,ash,6)
  g.box(s*1.956,1.739,2.828,.048,1.165,.071,0x86e9b7,5)
 }
 g.box(0,1.54,2.943,2.323,.832,.18,ash,6)
 for(let j=-6;j<=6;j++)g.box(.148*j,2.35,2.995,.073,.19,.05,0x596a64,6)
}
function turnPlate(g){
 g.cyl(0,-.01,0,2.095,.064,0x687778,6,80)
 g.ring(0,.014,0,2.011,.021,brass,6,82,1,6)
 for(let s of [-1,1]){
  g.box(s*.763,.025,0,.49,.024,3.117,0x495652,6)
  for(let k=-7;k<=7;k++)g.box(s*.764,.04,k*.209,.472,.01,.034,0x949a8e,6)
  g.box(s*1.124,.028,0,.064,.013,3.027,paint)
 }
}
function levelFacade(g,X,x,y,i,h){
 const tint=levelTone[i]
 const box=(u,v,t,a,b,d,c,k)=>g.box(x+u,y+v,doorZ+t,a,b,d,c,k)
 const stop=V(x,y,doorZ)
 // The rolling shutters retract in three overlapping leaves.
 box(0,(2.934+h)*.5,.057,4.546,h-2.934,.202,tint,20)
 box(0,3.075,-.067,4.319,.26,.127,0x395150,6)
 box(0,2.962,-.147,3.937,.057,.049,glow,5)
 for(let s of [-1,1]){
  box(s*2.126,1.693,.059,.297,3.49,.21,0x848e86,6)
  box(s*2.109,1.469,-.094,.196,2.924,.132,forest,6)
  box(s*2.114,1.83,-.185,.047,1.643,.028,0x93e6bc,5)
  box(s*2.104,.152,-.209,.313,.304,.279,ash,6)
  box(s*2.104,.27,-.211,.328,.065,.292,brass,6)
  for(let j=0;j<3;j++)box(s*2.111,.526+j*.13,-.179,.159,.047,.032,paint)
  box(s*1.194,.03,-1.379,.091,.029,2.446,paper)
  box(s*1.484,.028,-.419,.293,.025,.244,paint)
 }
 box(0,.025,-.464,2.46,.031,.084,paint)
 g.tri(P(stop,-.416,.057,-1.876),P(stop,.416,.057,-1.876),P(stop,0,.057,-1.199),paint)
 g.box(x,y+.045,doorZ-2.06,.123,.021,.603,paint)
 g.way({icon:'carLift',title:'车辆升降机',code:X?'02':'01',sub:'Car lift',tone:'ink'},x,y+3.499,doorZ-.116,2.685,.525,pi)

}
function floorDesign(w){
 const bays=[]
 for(let [i,y] of parkY.entries()){
  let cs=levelTone[i]
  if(i)bays.push({p:V(72,y,-57.34),a:pi,site:null,under:i})
  w.chunk('garage','潮汐交易所 · P'+(i+1)+' 车行导向',g=>{
   const line=(x,z,W,D,c=paper,h=.063)=>g.box(72+x,y+h,-72+z,W,.009,D,c)
   const A=(x,z)=>V(72+x,y+.068,-72+z)
   const plate=(x,z,angle,text,wid,ht=2.945)=>{
    const t=i?3.789:4.521
    for(let s of [-1,1])g.rod(A(x+s*wid*.37*cos(angle),z+s*wid*.37*sin(angle)).setY(y+ht),A(x+s*wid*.37*cos(angle),z+s*wid*.37*sin(angle)).setY(y+t),.021,ash,6)
    g.way(text,72+x,y+ht,-72+z,wid,.613,angle,angle===pi?
     {title:'客梯',sub:'Lift lobby',icon:'lift',tone:'ink',dir:'up'}:
     {title:parkNames[i],sub:i===1?'Shared cars':'Long stay',tone:'ink',code:'P'+(i+1)})
   }
   if(i)plate(-10.626,14.017,-pi*.5,{title:'车辆升降机',dir:'up',icon:'carLift',tone:'ink',sub:'Vehicle lift'},3.412,3.047)
   if(i===0){
    line(-11.901,14.636,.176,3.294,paint)
    line(-11.642,14.636,.064,3.294,paint)
    return
   }
   // Pedestrian route skirts the lift lobby and stops short of both lift doors.
   plate(-.027,11.351,pi,{title:'共享汽车',sub:'Car share',code:'EV',tone:'ink'},2.559)
   plate(3.529,17.513,pi,{title:parkNames[i],sub:i===1?'Shared cars':'Long stay',code:'P'+(i+1),tone:'ink'},2.926)
   for(let s of [-1,1]){
    line(2.99*s,14.66,.128,3.671)
    line(0,14.66+s*1.787,5.851,.096)
    for(let j=0;j<2;j++){
     let m=s*(1.277+j*.596)
     line(m,10.37,.308,3.644,paper)
    }
    for(let t of [-1,1]){
     line(s*9.66,t*19.37,2.127,.115,paint)
     g.box(72+s*9.66,y+.164,-72+t*23.248,1.741,.301,.104,ash,6)
     g.box(72+s*9.66,y+.24,-72+t*23.146,1.489,.09,.035,paint,5)
    }
    for(let j=-2;j<=2;j++){
     const x=j*8.739,z=s*13.24
     g.box(72+x,y+3.53,-72+z,3.782,.15,.39,ash,6)
     g.box(72+x,y+3.436,-72+z,3.614,.073,.227,glow,5)
    }
    // Recessed charging sockets on the long walls.
    for(let j=-4;j<=4;j++){
     const x=72+j*4.34,z=-72+24.42*s
     if(s>0&&j< -2)continue
     g.box(x,y+.876,z,.534,1.462,.327,0xe0e3d5,6)
     g.box(x,y+1.293,z-.17*s,.429,.403,.035,ash,6)
     g.box(x,y+1.415,z-.195*s,.338,.049,.019,0x85edcb,5)
     g.tube([V(x+.244,y+.833,z),V(x+.428,y+.527,z-.233*s),V(x+.542,y+.27,z-.23*s),V(x+.69,y+.296,z-.184*s),V(x+.667,y+.707,z-.113*s),V(x+.341,y+1.147,z)],.026,ash,6,6)
    }
   }
   for(let k=-1;k<=1;k++)line(k*.775,14.66,.56,.083,paint)
   for(let x of [-12,-11.4,-10.8,-10.2]){
    let z=14.15
    g.tri(A(x+.464,z-.475),A(x+.464,z+.475),A(x,z),paint)
   }
   for(let k=-8;k<=8;k++)line(k*2.69,-14.78,1.306,.099)
  },{dist:110})
 }
 return bays
}
// Retain the roof above P1. Pass down through both intermediate floor plates
// and clear the soffit strips, which otherwise cross the moving vehicles.
export function vehicleLifts(w){
 const pockets=centres.map(x=>slot(x,-16.5,hoistZ,4.527,10.342,6.468))
 for(let c of w.chunks)if(c.name==='B3 · 停车与充电'||c.name.startsWith('潮汐立体车库 · P')||c.name==='P2 · 梁板'||c.name==='P3 · 梁板')carve(c.geometry,pockets)
 const spurs=floorDesign(w)
 const units=centres.map((x,index)=>{
  const mesh=(title,fn,options={})=>w.chunk('garage','车辆升降机 '+(index+1)+' · '+title,fn,{dist:110,...options})
  const mover=(title,fn)=>mesh(title,fn,{dynamic:true})
  const doors=parkY.map((y,i)=>{
   w.block(y,x,hoistZ,2.298,3.38)
   return [0,1,2].map(j=>mover('P'+(i+1)+' 层门',g=>door(g,j)))
  })
  mesh('井道与导轨',g=>{
   const mid=-14.28
   g.box(x,mid,hoistZ+3.262,4.563,14.234,.197,0x79817c,20)
   g.box(x,-21.462,hoistZ,4.507,.178,6.671,ash,20)
   for(let s of [-1,1]){
    g.box(x+s*2.282,mid,hoistZ,.121,14.387,6.53,0x677570,20)
    for(let p of [-1,1]){
     g.box(x+s*2.225,mid,hoistZ+p*1.448,.028,14.165,.147,0xb2a57d,6)
     g.box(x+s*2.217,mid,hoistZ+p*2.987,.019,14.165,.092,ash,6)
    }
    for(let [i,y] of parkY.entries()){
     g.box(x+s*2.199,y+1.495,hoistZ,.021,.987,6.599,levelTone[i])
     g.box(x+s*2.19,y+1.923,hoistZ,.02,.047,6.535,0xf9f9ea,5)
     for(let j=-2;j<=2;j++)g.box(x+s*2.192,y+.911,hoistZ+j*1.311,.026,.076,.611,glow,5)
    }
   }
   for(let [i,y] of parkY.entries())levelFacade(g,index,x,y,i,i===0?5.019:4.5)
  })
  const body=mover('轿厢',carBody),disc=mover('回转台',turnPlate)
  const inside=display(body,2.202,.718,0,1.533,2.834,pi)
  function move(y,a,f,clear,state,code){
   body.position.set(x,y,hoistZ)
   disc.position.copy(body.position);disc.rotation.y=-a
   for(let i=0;i<3;i++){
    const lift=(f===i?clear:0)*2.943
    for(let j=0;j<3;j++)doors[i][j].position.set(x,parkY[i]+mix(j*.965,2.949+j*.046,lift/2.943),doorZ)
   }
   let H=Math.round(-y*10)/10
   inside(state+code+H,(ctx,W,D)=>{
    ctx.fillStyle='#163937';ctx.fillRect(0,0,W,D)
    ctx.fillStyle='#fcf2d4';ctx.font='600 79px Arial';ctx.fillText(code,31,68)
    ctx.fillStyle='#d1ebd4';ctx.font='500 40px'+jp;ctx.fillText(state,178,62,313)
    ctx.fillStyle='#89b6a1';ctx.font='500 20px Arial';ctx.fillText('TIDE   /   CAR  LIFT   0'+(index+1),34,131)
    ctx.textAlign='right';ctx.fillStyle='#eed090';ctx.font='500 25px Consolas';ctx.fillText('−'+H.toFixed(1)+' m',474,131)
   })
  }
  let ready=0
  const rest=i=>{ready=i;move(parkY[i],0,i,0,'候梯中','P'+(i+1))}
  rest(index)
  return {x,index,body,disc,doors,move,rest,get ready(){return ready}}
 })
 return w.vehicleLifts={spurs,units}
}
