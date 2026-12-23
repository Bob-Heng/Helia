import {V,P,rng,cos,sin,pi,tau,hypot,floor,max,min} from '../../core/geo.js'
// Render-ready set dressing referenced to the same spatial transforms used by the walkable city.
// [asset, variation, x, y, z, sx, sy, sz, rotation around +Y, visible radius, source type]
export function artDepartment(w){
 const items=[]
 let r=rng(87107)
 let masked=false
 function place(key,choice,p,s=1,A=0,R=34,type=0){
  if(masked)return
  const scale=typeof s==='number'?[s,s,s]:s
  items.push([key,choice,p.x,p.y,p.z,...scale,A,R,type])
 }
 const add=(p,a)=>function add(name,x,y,z,s=1,ang=0,id=0,d=29,type=0){
  place(name,id,P(p,x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)),s,a+ang,d,type)
 }
 function furnish(fresh){
 for(let [key,def] of w.protos){
  // Keep the sequence of plant choices stable beyond the new right of way.
  for(let l of fresh?def.locs:def.survey||def.locs){
   if(!!l.opt.quay!==fresh)continue
   masked=!!l.reclaimed
   const v=l.m.elements,pos=V(v[12],v[13],v[14]),angle=Math.atan2(-v[2],v[0]),A=add(pos,angle),sz=v[5]
   if(l.opt.show)continue
   if(l.layer==='metro'){
    if(key==='flowers')A('flower_gazania',0,-.016,0,.54,angle,0,19)
    if(key==='shrub')A('fern_02',0,.05,0,sz*.85,angle,0,36)
    continue
   }
   if(key==='外摆 · 香草'){
    A('potted_plant_02',0,0,0,sz*r(1.24,1.67),1.86,0,54,1)
    if(r()>.48)A('potted_plant_04',.413*sz,.014,.22*sz,sz*r(1.11,1.57))
   }else if(key==='橡木种植箱'){
    for(let j=-3;j<=3;j++){
     A('flower_gazania',j*.299,.785,.262,r(1,1.45),r(0,tau),j+3)
     A('periwinkle_plant',j*.291,.775,r(-.13,.12),r(.69,1.46),r(0,tau),j+3)
    }
    A('fern_02',-.706,.766,-.067,1.15,.71);A('fern_02',.741,.761,0,.89,-.513,1)
   }else if(key.startsWith('tree')){
    // Offsets below the level of the paving keep roots in the soil.
    if(key!=='tree4'&&r()>.29&&sz>.519){
     let big=!key.endsWith('3')&&pos.y<2&&r()<.63
     if(big)A('jacaranda_tree',0,-.079,0,[sz*.361,sz*.413,sz*.349],0,0,114,2)
     else A('tree_small_02',0,-.034,0,[sz*1.38,sz*1.69,sz*1.47],0,0,99,2)
    }
    if(pos.y<.1){
     for(let i=0;i<6;i++){
      let b=r(0,tau),d=r(.14,.62)
      A('grass_medium_02',d*cos(b),-.039,d*sin(b),r(.69,1.67),r(0,tau),i,24)
     }
    }
   }else if(key==='shrub'&&r()>.61){
    A(r()>.34?'fern_02':'anthurium_botany_01',0,-.025,0,sz*r(.85,1.63),0,floor(r(0,3)),32)
   }else if(key==='flowers'){
    for(let j=0;j<6;j++)A('flower_gazania',(j-2.5)*.44*sz,.096*sz,r(-.32,.32),sz*r(.81,1.33),r(0,tau),j,23)
   }else if(key.startsWith('露台 ')){
    // Match the existing seats. The replacement mesh provides curved tubing and slatted timber.
    for(let s of [-1,1])A('outdoor_table_chair_set_01',s*.807,0,0,[.92,1.07,.94],-s*pi/2,0,53,3)
    if(key.endsWith('3'))A('wine_bottles_01',.069,.831,-.365,.894,.537,0,25)
    else A('potted_plant_04',-.07,.831,.348,r(.65,.89))
   }else if(key.startsWith('推车 ')){
    if(key.endsWith('3')){
     for(let i=-4;i<=4;i++)A('book_encyclopedia_set_01',.63+.056*i,1.069,.355,r(1.23,1.54),0,i+4)
    }else if(key.endsWith('1')){
     A('strawberry_chocolate_cake',.327,1.07,.319,1.33)
     A('potted_plant_04',.917,1.068,-.309,1.59)
    }else if(key.endsWith('2'))A('potted_plant_02',-.827,1.063,.118,.677)
   }
  }
 }
 }
 furnish(false)
 masked=false
 for(let b of w.retailers||[]){
  let {p,a,span,kind,index,style,walk,indoor,height}=b,sw=span*.5,sign=index%2?1:-1
  const A=add(p,-a)
  if(span<3.7)continue
  let mid=(sw+.86)*.5
  for(let side of [-1,1]){
   let x=side*mid
   if(b.depot)continue
   if(b.display==='影社'||b.display==='新书'&&side>0||b.display==='乐器'&&side<0)continue
   if(b.display==='煎茶'||b.display==='手冲'||b.display==='陶艺'||b.display==='腕表')continue
   if(kind===0){
    for(let j=-1;j<=1;j++)A('wine_bottles_01',x+.161*j,1.119,-.218,1.16,.53*j,(j+1+index)%4,22)
   }else if(kind===1)A('strawberry_chocolate_cake',x+side*.231,1.119,-.241,.763)
   else if(kind===2)A('potted_plant_04',x,1.119,-.213,1.236,r(0,tau))
   else if(kind===3){
    for(let j=-3;j<=3;j++)A('book_encyclopedia_set_01',x+.046*j,1.119,-.224,1.11,0,j+3,20)
   }else if(kind===6){
    A('wicker_basket_01',x,1.119,-.253,.786)
    for(let j=-1;j<=1;j++)A(j===0?'food_pears_asian_01':'food_apple_01',x+.076*j,1.176,-.253,j===0?1.4:.82,1+j)
   }else if(kind===7)A('brass_vase_03',x,1.119,-.257,2.15)
   else if(kind===5&&walk)A('vintage_radio_transceiver',x,.113,-3.11,.981)
  }
  if(walk){
   if(!b.roofLift)A('potted_plant_02',-.66, .084,-5.51,1.56)
   A('brass_vase_03',sw-.885,1.01,-3.123,1.63)
   if(kind===4||kind===5)A('vintage_suitcase',-sw+.94,1.01,-3.16,.852,0,kind%2)
   if(kind===1)A('strawberry_chocolate_cake',sw-.886,1.01,-3.81,1.235)
   if(kind===0){
    A('chinese_tea_table',0,.084,-4.948,.98)
    A('chinese_armchair',-.981,.084,-4.884,.75,pi/2)
    A('chinese_armchair',.981,.084,-4.884,.75,-pi/2)
   }
  }
  if(indoor)continue
  if(style==='port'||style==='heritage'||style==='works'){
   A('industrial_wall_lamp',sign*(sw-.107),2.465,.383,.921)
   if(index%9===1&&span>5)A('hand_truck',-sign*(sw-.83),.067,.614,.876,.518)
  }
  if(span>5.03&&index%3===1){
   let x=sign*(sw-.975)
   A('planter_box_02',x,.075,.567,1.076)
   for(let j=-2;j<=2;j++){
    A('anthurium_botany_01',x+.24*j,.479,.537,r(.55,.95),r(0,tau),j+2,38)
    A('periwinkle_plant',x+.24*j,.465,.681,r(.73,1.45),r(0,tau),j+2,28)
   }
  }
 }
 // Added street furniture has an independent seed, so the established
 // shop windows and hero plants keep their precise variants.
 r=rng(200821)
 furnish(true)
 return items.concat(w.furnish||[])
}
