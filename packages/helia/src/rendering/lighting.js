import {finishes,finishByKind} from './finishes.js'
// Colour data remain in the photograph's display space through grading. Normal data are linear.
export const skyGLSL=`
uniform sampler2D daySky, lateSky;
vec3 sky(vec3 d,bool detail){
 float y=clamp(d.y,0.,1.);
 vec2 p=vec2(.595+(atan(d.z,d.x)-atan(sun.z,sun.x))*.15915494,.5+asin(y)*.3183099);
 // Use an explicit level so that the equirectangular seam doesn't show a blurred vertical line.
 vec3 blue=textureLod(daySky,p,detail?.15:2.25).rgb;
 blue=mix(vec3(dot(blue,vec3(.224,.67,.106))),blue,1.32)*vec3(.967,1.016,1.015);
 vec3 warm=textureLod(lateSky,vec2(p.x+.002,p.y),detail?.32:2.48).rgb;
 warm*=mix(vec3(1.13,.83,.62),vec3(.71,.84,1.07),smoothstep(.05,.84,y));
 vec3 c=mix(blue,warm,dusk);
 float mu=max(dot(d,sun),0.);
 c+=pow(mu,12.)*vec3(.48,.32,.12)*(.25+.67*dusk);
 c+=smoothstep(.99983,.99996,mu)*1.9;
 vec3 stars=mix(vec3(.07,.16,.27),vec3(.008,.024,.084),smoothstep(.04,.86,y))+blue*vec3(.038,.054,.089);
 if(detail&&night>.01){
  stars+=smoothstep(.99962,.99984,mu)*vec3(.97,.98,1.);
  stars+=smoothstep(.9991,.99965,hash(floor(p*vec2(2400.,1200.))))*smoothstep(.02,.38,y)*.58;
 }
 return mix(c,stars,night);
}
vec3 grade(vec3 c){
 c=(c-.47)*1.062+.479;
 float lum=dot(c,vec3(.22,.67,.11));
 c=mix(vec3(lum),c,.96);
 return clamp(min(c,vec3(.853))+.165*(1.-exp(-max(c-.853,0.)*6.)),0.,1.);
}
`
const num=v=>Number(v).toFixed(4)
export const matterGLSL=`
uniform highp sampler2DArray albedos;
uniform highp sampler2DArray surfaces;
const vec2 physical[${finishes.length}]=vec2[${finishes.length}](${finishes.map(([,scale,lum])=>'vec2('+num(scale)+','+num(lum)+')').join(',')});
const int tileID[33]=int[33](${Array.from({length:33},(_,i)=>finishByKind[i]??-1).join(',')});
void finish(inout vec3 color, inout vec3 n, inout float spec, int k,vec3 p,float dist){
 bool laid=k==33;
 if(k>33)return;
 if(laid)k=4;
 int id=tileID[k];
 if(id<0)return;
 vec3 s=abs(n);
 vec3 U=vec3(1.,0.,0.),W=vec3(0.,1.,0.);
 if(s.y>max(s.x,s.z))W=vec3(0.,0.,1.);
 else if(s.x>s.z) U=vec3(0.,0.,1.);
 vec2 uv=vec2(dot(U,p),dot(W,p))/physical[id].x;
 if(laid){
  uv=coords;
  vec2 x=dFdx(uv),y=dFdy(uv);
  vec3 forward=dFdx(p)*y.y-dFdy(p)*x.y;
  if(dot(forward,forward)>.0000000001){
   U=normalize(forward)*sign(x.x*y.y-y.x*x.y);
   W=normalize(cross(n,U));
  }
 }
 vec3 p3=vec3(uv,float(id));
 vec3 alb=texture(albedos,p3).rgb;
 vec4 nr=texture(surfaces,p3);
 float lum=dot(alb,vec3(.276,.611,.113));
 float blend=k==2?.30:k==19?.68:k==4?.41:.14;
 float amp=k==2?.89:k==13?.59:k==4?.79:.94;
 color*=clamp(1.+(mix(vec3(lum),alb,blend)/physical[id].y-1.)*amp,.32,1.59);
 vec2 xy=nr.xy*2.-1.;
 vec3 pert=U*xy.x+W*xy.y;
 n=normalize(n+(pert-n*dot(n,pert))*(k==2?.87:k==13?.48:.82)*(1.-smoothstep(30.,115.,dist)));
 spec=(1.-nr.z)*.37+(k==3||k==23||k==22?.107:.014);
 color*=.35+.65*nr.w;
}
`
export const glassGLSL=`
vec3 glazing(vec3 n,vec3 V,vec3 base,vec3 R,float h){
 vec2 tile=vec2(coords.x,h);
 vec2 cell=floor(tile+.00002);
 vec2 q=fract(tile);
 float r=hash(cell+floor(wp.xz*.004)*31.);
 float span=max(fwidth(tile.x),fwidth(tile.y));
 float frame=max(joint(h,.018),joint(coords.x,.012));
 float fres=.19+.68*pow(1.-abs(dot(n,V)),3.);
 float theta=atan(R.z,R.x)*6.+wp.x*.001+wp.z*.002;
 float cityHeight=12.+hash(floor(vec2(theta,4.)))*94.;
 float ceiling=wp.y+R.y*129.;
 float skyline=1.-smoothstep(cityHeight-3.,cityHeight+3.,ceiling);
 vec3 reflection=mix(sky(R,false),mix(vec3(.128,.21,.244),vec3(.45,.514,.55),hash(floor(vec2(theta,51.))))*(1.-night*.79),skyline*.79);
 reflection*=mix(.8,1.12,r);
 vec3 paper=mix(vec3(.094,.115,.126),base*.34,.58);
 vec3 inside=paper*(1.-night*.63)+base*(.036+.073*r);
 float blinds=hash(cell+3.65);
 float shade=smoothstep(.31,.42,blinds)*step(1.-blinds*.79,q.y);
 shade*=.78+.2*smoothstep(-.4,.5,cos((q.y+.008)*104.));
 inside+=vec3(.23,.202,.157)*shade*(1.-night*.8);
 float lintel=smoothstep(.746,.773,q.y+dot(V,n)*.076)*(1.-smoothstep(.86,.91,q.y));
 float blockLight=hash(floor(wp.xz*.013)+floor(wp.y*.051));
 float lamp=step(.45+.27*blockLight,hash(cell+vec2(2.,56.)));
 float energy=lamp*(.13+dusk*.29+night*.84);
 inside+=mix(vec3(.99,.621,.307),vec3(.683,.811,.936),step(.756,blinds))*energy*(.48+.33*q.y+lintel*.44);
 vec3 c=mix(inside,reflection*(.57+.53*base),clamp(fres+.18,0.,.89));
 c+=pow(max(0.,dot(R,sun)),220.)*vec3(1.6,1.18,.79)*(1.-night);
 c*=1.-.28*(1.-smoothstep(.008,.15,q.y))*(1.-smoothstep(.06,.4,span));
 c=mix(c,mix(vec3(.055,.073,.08),vec3(.14,.174,.178),.52),frame*.87);
 c+=vec3(.215,.22,.223)*joint(coords.x+.018,.004);
 c+=night*(vec3(.178,.104,.032)*lintel*lamp+vec3(.066,.123,.18)*fres);
 return c;
}
`
