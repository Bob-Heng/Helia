import {roadSection} from './roadSection.js'
import {darkRoad} from '../transport/roads/roadKey.js'
import {laneWidth} from '../transport/roads/interchange.js'
import {depthDeclaration} from './pixelDepth.js'
import {lightField,lighting} from './nocturne.js'
import {lens} from './optics.js'
import {sprigTexture} from '../world/landscape/botany.js'
import {skyGLSL,glassGLSL,matterGLSL} from './lighting.js'
import * as T from 'three'
import {V,clamp,rng,mix,pi,atlasColumns,atlasBands} from '../core/geo.js'

import {scenery,trackBuffers,transforms} from './scenery.js'
import {grade,dimensions} from './quality.js'
import {makeAtlas} from '../ui/signage/lettering.js'
const routeInk=role=>'vec3('+[16,8,0].map(shift=>(((darkRoad(role)>>shift)&255)/255).toFixed(5)).join(',')+')'
function noiseTexture(){
 let n=512,a=new Uint8Array(n*n*4),rand=rng(4762)
 let r=Float32Array.from({length:n*n},()=>rand())
 const s=(x,y)=>r[(x&511)+((y&511)<<9)]
 function value(x,y,n){let u=x%1,v=y%1;u=u*u*(3-2*u);v=v*v*(3-2*v)
 return mix(mix(s(x,y),s((x+1)%n,y),u),mix(s(x,(y+1)%n),s((x+1)%n,(y+1)%n),u),v)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let i=(y*n+x)*4
  a[i]=s(x,y)*255
  a[i+1]=255*(value(x/4,y/4,128)*.52+value(x/2,y/2,256)*.31+s(x,y)*.17)
  a[i+2]=255*(value(x/16,y/16,32)*.52+value(x/8,y/8,64)*.26+value(x/4,y/4,128)*.145+value(x/2,y/2,256)*.075)
  a[i+3]=255
 }
 const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
const common=`
uniform float dusk,night,clock,cut;
uniform vec3 sun;
uniform sampler2D noises;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float fb(vec2 p){return texture2D(noises,p).b;}
${skyGLSL}`
const vert=`
${depthDeclaration.vertex}
uniform vec3 sun;
attribute float kind;
attribute vec3 color;
varying vec3 wp,nor,col,localPoint;
varying vec2 coords;
varying float typ;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m*=instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 if(kind>29.5&&kind<30.5){
   vec2 u=normalize(sun.xz);
   p=m[3];p.xz+=vec2(-u.y,u.x)*position.x-u*position.z*clamp(.806/sun.y,1.,2.12);
 }
 wp=p.xyz;
 localPoint=position;
 nor=mat3(m)*normal;
 col=color;
 typ=kind;
 coords=uv;
 gl_Position=projectionMatrix*(viewMatrix*p);
 #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
 vFragDepth=1.+gl_Position.w;
 vIsPerspective=float(projectionMatrix[2][3]==-1.);
 #endif
}`
const frag=common+`
${depthDeclaration.fragment}
varying vec3 wp,nor,col,localPoint;
varying vec2 coords;
varying float typ;
uniform float shadowPower,reflectionOn,low,mirror;
uniform mat4 modelMatrix;
uniform float mounting;
uniform vec4 accessOrigin;
uniform mat4 shadowVP,reflectVP;
uniform sampler2D atlas,reflection,sprig,indigo,journal,tidePrint,fanzine,plantPaper;
uniform vec2 resolution;
uniform highp sampler2DShadow farSun, localSun;
uniform mat4 localVP;
uniform float nearby;
float compareSun(highp sampler2DShadow tex,vec3 s, float w){
 // Five hardware-filtered taps. Softness varies with the scale of the cascade.
 vec3 p=vec3(w,w,0.);
 float result=texture(tex,s)*.24;
 result+=texture(tex,s+vec3(.42,1.04,0.)*p)*.19;
 result+=texture(tex,s+vec3(-1.04,.42,0.)*p)*.19;
 result+=texture(tex,s+vec3(-.42,-1.04,0.)*p)*.19;
 result+=texture(tex,s+vec3(1.04,-.42,0.)*p)*.19;
 return result;
}
float shade(vec3 p,vec3 n){
 float slope=1.-abs(dot(n,sun));
 vec3 biasN=slope*n;
 vec3 l=(localVP*vec4(p+.068*biasN,1.)).xyz*.5+.5;
 float fade=nearby*(1.-smoothstep(.34,.497,max(abs(l.x-.5),abs(l.y-.5))));
 float mask=1.;
 if(fade<.999){
  vec3 s=(shadowVP*vec4(p+.4*biasN,1.)).xyz*.5+.5;
  if(min(s.x,s.y)>.001&&max(s.x,s.y)<.999){
   s.z-=.000045+.00018*slope;
   mask=compareSun(farSun,s,.84/float(textureSize(farSun,0).x));
  }
 }
 if(fade>.001){
  l.z-=.000026+.000071*slope;
  mask=mix(mask,compareSun(localSun,l,1.12/float(textureSize(localSun,0).x)),fade);
 }
 return mix(1.,mask,shadowPower);
}
float joint(float v,float w){
 float q=max(.0001,fwidth(v));return (1.-smoothstep(w-q*.46,w+q*.46,abs(fract(v+.5)-.5)))*(1.-smoothstep(.09,.4,q));
}
${lighting}
${glassGLSL}
${matterGLSL}
void main(){
 if(mirror>.5&&wp.y<.315)discard;
 vec3 n=normalize(nor);
 vec3 V=normalize(cameraPosition-wp);
 if(dot(n,V)<0.)n=-n;
 vec3 R=reflect(-V,n);
 float dist=length(cameraPosition-wp);
 int k=int(floor(typ+.5));
 #include <logdepthbuf_fragment>
 #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
 // Ink, pavement paint and projecting blades have their own physical
 // surfaces. A small sub-pixel allowance keeps distant lettering legible.
 // Break ties where two finishes meet at a construction joint. Keep
 // the offset proportional to the actual depth precision of the float.
 float ink=(k==12||k==29)?17.0:(k==5||k==27)?10.0:
   (k==6||k==7)?7.0:(k==17||k==18)?8.0:(k==3||k==8||k==22||k==23||k==24)?4.0:
   (k==4||k==19||k==21)?1.0:(k==2||k==9)?-5.0:0.;
 gl_FragDepth=clamp(gl_FragDepth-ink*.000000095,0.,1.);
 #endif
 if(k==43){gl_FragColor=vec4(col,1.);return;}
 if(k==30){
   if(night>.98||wp.y<-.1)discard;
   vec2 uv=coords*2.-1.;
   float d=length(vec2(uv.x*(1.85+.98*smoothstep(.64,.87,uv.y)),uv.y));
   float alpha=(1.-smoothstep(.54,1.06,d))*(1.-night)*.32*shade(wp,vec3(0.,1.,0.));
   gl_FragColor=vec4(.08,.105,.14,alpha);return;
 }
 if(k==37||k==38){
   vec2 q=coords*2.-1.;
   float d=length(q);
   if(d>=1.)discard;
   if(k==37)gl_FragColor=vec4(.014,.025,.029,.64*(1.-smoothstep(.36,1.,d)));
   else gl_FragColor=vec4(1.,.898,.67,(.48*night+.096*dusk+.17*(1.-smoothstep(-3.,.4,wp.y)))*pow(1.-d,1.56));
   return;
 }
 if(k==17||k==18){
   float d=length(coords*2.-1.);
   if(d>=1.)discard;
   gl_FragColor=k==17?vec4(.019,.077,.05,.33*(1.-smoothstep(.0,1.,d))):vec4(.99,.69,.3,(.46*night+.06*dusk)*pow(1.-d,2.));return;
 }
 vec3 c=col;
 if(k==26){vec4 q=texture2D(sprig,coords);if(q.a<.37)discard;c*=.41+q.rgb*.95;}
 if(k==2&&n.y<-.8&&wp.y<0.){k=15;c=vec3(.42,.37,.295);}
 float rough=0.;
 vec3 flatN=n;
 // A deck moves in its own frame. Interpolate its original vertices instead
 // of subtracting two large projected coordinates at fragment precision.
 // On the city fabric, retain continuous paving across chunk boundaries.
 bool carried=mounting>.5,railCab=mounting>1.5;
 vec3 surface=carried?localPoint:wp;
 mat3 axes=mat3(1.);
 if(carried)axes=mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));
 vec3 surfN=carried?transpose(axes)*n:n;
 finish(c,surfN,rough,k,surface,dist);
 n=carried?normalize(axes*surfN):surfN;
 R=reflect(-V,n);
 float a=clamp(dot(n,sun),0.,1.);
 float lit=(wp.y< -5.2||cut>.5)?1.:shade(wp,flatN);
 float up=n.y*.5+.5;
 vec3 env=vec3(.408,.441,.492)+up*vec3(.212,.248,.293);
 if(k==26)a=.26+.61*abs(dot(n,sun));
 vec3 direct=vec3(.627,.528,.398)*a*lit;
 vec3 sunlit=mix(env+direct,env*vec3(.899,.825,.85)+vec3(.824,.466,.19)*a*lit,dusk);
 sunlit=mix(sunlit,env*vec3(.397,.508,.653)+vec3(.053,.085,.135)*a*lit,night);
 vec3 local=vec3(0.);
 if(dusk>.0&&wp.y<27.){
  local=spill(wp,n);
  sunlit+=local*(.169*dusk+.831*night)*smoothstep(-5.2,-.4,wp.y);
 }
 if(wp.y>88.28&&wp.y<104.77&&dusk>.01){
  sunlit+=terrace(wp,n)*(.216*dusk+.784*night);
 }
 // Pendants over the reading ring, and warm task lighting at the desks.
 if(wp.y>63.97&&wp.y<83.43&&dusk>.01){
  vec2 delta=wp.xz-vec2(72.,72.);
  float r=length(delta);
  if(r<26.375){
   float h=wp.y-64.;
   float d=length(vec2(r-16.46,h-4.566));
   float under=1.-smoothstep(2.,12.,h);
   float east=cos(atan(delta.y,delta.x)*8.);
   float desk=exp(-abs(r-22.24)*.871)*(.51-.32*east);
   float pendant=1./(1.+d*.25);
   float dome=.11+.097*cos((r+h)*.63);
   vec3 oak=vec3(.873,.756,.591);
   float lux=(.376+pendant*.64+desk*.677)*under+dome;
   lux*=mix(.701,1.,smoothstep(.68,1.63,dist));
   float mask=(1.-smoothstep(25.66,26.35,r))*(1.-smoothstep(17.1,19.4,h));
   sunlit+=oak*lux*mask*(.21*dusk+.79*night)*(.72+.27*up);
  }
 }
 if(k==2){
  c*=vec3(.86,.89,.84)*(.88+.23*fb(surface.xz*.0095));
 }else if(k==3||k==22||k==23||k==24){
  c*=.936+.126*fb(surface.xz*.0048);
 }else if(k==0){
  vec2 p=abs(surfN.y)>.6?surface.xz:(abs(surfN.x)>.68?surface.zy:surface.xy);
  c*=.959+.062*texture2D(noises,p*.245).g+.026*fb(p*.016);
  rough=.056;
 }else if(k==6){
  c*=.891+.182*texture2D(noises,(surface.xz+vec2(0.,surface.y))*.264).g;
  rough=.65;
 }else if(railCab&&k==28&&surfN.y>.97&&abs(surface.y-.7195)<.0009){
  // Inlaid resilient flooring. Keep the fine chips and welded joins
  // independent of platform light pools, also on the reverse service.
  vec2 chip=texture2D(noises,surface.xz*.726).rg;
  float jointDist=abs(mod(surface.x,2.74)-1.37);
  float jointMask=1.-smoothstep(.0013,.0026+fwidth(surface.x)*.58,jointDist);
  c*=.887+.165*chip.x+.061*chip.y-.11*jointMask*(1.-smoothstep(3.,9.,dist));
  rough=.043;
 }else if(k==7){
  c=mix(c,vec3(.68,.84,.88),.45*max(joint(coords.x*8.,.014),joint(coords.y*5.,.016)));
  rough=.38;
 }else if(k==31){
  float jet=fb(wp.xz*.231+vec2(.17*wp.y,-.87*clock));
  c=mix(vec3(.23,.62,.665),vec3(.95,.995,1.),smoothstep(.23,.78,jet));
  c+=.31*pow(max(0.,dot(R,sun)),5.);
  rough=.66;
 }else if(k==34){
  c*=texture2D(indigo,coords).rgb;
  sunlit+=vec3(.216,.192,.139)*max(0.,dot(-n,sun))*lit*(1.-night);
  sunlit+=.053*pow(1.-abs(dot(n,V)),3.);
 }else if(k==32){
  c*=.56+.49*fb(wp.xz*.151)+.276*fb(wp.xy*.045);
  c+=.062*vec3(.4,.55,.59)*smoothstep(730.,2500.,dist);
 }else if(k==9||k==26){
  sunlit+=vec3(.068,.081,.015)*lit*(1.-night);c*=.826+.17*up+.092*fb(surface.xz*.17);
 }else if(k==16){sunlit+=vec3(.15,.105,.125)*(1.-night);}
 else if(k==15){sunlit*=.77;}
 else if(k==25){c=mix(vec3(.098,.168,.181),c,.71);rough=.71;}
 float underground=(cut>.5?1.:1.-smoothstep(-5.3,-.55,wp.y));
 float plaza=0.;
 vec2 wells=abs(abs(wp.xz)-vec2(144.,72.));
 plaza=carried?0.:1.-smoothstep(18.,30.,max(wells.x,wells.y));
 underground*=1.-plaza*.72;
 vec3 amb=vec3(.73,.762,.75)+vec3(.18,.145,.105)*up;
 float stripx=max(abs(cos(surface.x*.392699)),abs(cos(surface.z*.392699)));
 amb+=vec3(.102,.085,.053)*pow(stripx,4.);
 if(wp.y< -7.)amb*=.785;
 if(wp.y< -24.)amb*=1.15;
 // Ceiling strips warm the upper walls. The stone carries a rough
 // reflected image at the actual ceiling height.
 vec3 stationGlint=vec3(0.);
 float metrolight=0.;
 if(railCab&&wp.y< -24.){
   // The saloon's linear lights travel with the car. Platform strips,
   // courtyard spill and their projected reflections stay outside it.
   float band=abs(abs(surface.z)-.72);
   amb=vec3(.711,.748,.756)+vec3(.167,.161,.132)*up;
   amb+=vec3(.074,.071,.063)*exp(-2.8*band*band);
   metrolight=1.;
 }
 if(!carried&&accessOrigin.w>.5&&wp.y< -2.1&&wp.y> -30.8&&cut<.5){
   vec2 bayPos=wp.xz-accessOrigin.xy;
   float ax=abs(bayPos.x),az=abs(bayPos.y);
   float effect=(1.-smoothstep(42.2,46.,max(ax,az)))*(1.-smoothstep(-4.41,-1.4,wp.y));
   float base=wp.y< -23.77?-29.:wp.y< -13.05?-18.4:wp.y< -6.34?-12.:-5.;
   float height=clamp(wp.y-base,0.,5.16);
   float side=smoothstep(10.06,12.32,az);
   float br=abs(mod(az-2.218,2.834)-1.417);
   float wx=abs(mod(ax+1.842,3.368)-1.684);
   float span=mix(br,wx,side);
   float pool=1.-smoothstep(.06,2.412,span);
   float power=.668+pool*.233+.089*cos(.968*bayPos.x+.8)+.083*sin(.941*bayPos.y);
   vec3 warmth=mix(vec3(1.,.819,.562),vec3(.747,.939,1.),smoothstep(2.,5.,accessOrigin.z));
   vec3 indirect=vec3(.382,.439,.463)*(.779+.244*up);
   float spread=mix(.625,.902,abs(n.y));
   float fresnel=pow(1.-abs(dot(n,V)),2.47);
   vec3 washLight=indirect+warmth*(.142+max(n.y,0.)*.35+spread*.201)*power;
   washLight+=vec3(1.,.84,.637)*.081*(1.-smoothstep(.71,2.89,height))*(1.-abs(n.y));
   if(k==15)washLight*=.669;
   if(abs(n.y)<.91)washLight*=.916+.084*smoothstep(0.,.35,height);
   float core=length(bayPos);
   washLight*=.793+.207*smoothstep(5.31,7.73,core);
   float layerWeight=1.-.83*(1.-smoothstep(.081,.863,abs(wp.y+12.)))*(1.-step(28.,max(ax,az)));
   metrolight=effect*layerWeight;
   amb=mix(amb,washLight,metrolight*.892);
   if((k==23||k==3||k==6||k==13||k==25)&&R.y>.089&&dist<47.){
     vec2 hit=bayPos+R.xz*(4.716-height)/max(.123,R.y);
     vec2 gap=abs(mod(abs(hit)-vec2(1.834,2.218),vec2(3.368,2.834))-vec2(1.684,1.417));
     float sheen=mix(gap.y,gap.x,side);
     float glow=1.-smoothstep(.034,.136+.018*dist,sheen);
     float soft=1.-smoothstep(.031,.776,sheen);
     float coat=(k==23||k==25?.159:k==6?.103:.063);
     stationGlint=warmth*coat*(glow*.669+soft*.312)*(.387+.711*fresnel)*metrolight*(1.-smoothstep(10.,44.,dist));
   }
 }
 sunlit=mix(sunlit,amb,underground);
 // Layered shopping streets, including a reflection of the true soffit
 // datum. Wet exterior paving stops at the doors.
 bool prism=abs(wp.x+144.)<50.61&&abs(wp.z+16.75)<27.18&&wp.y>-9.69&&wp.y<31.51;
 bool zine=abs(wp.x-230.)<20.531&&abs(wp.z-18.5)<21.966&&wp.y>-5.225&&wp.y<30.;
 if(!carried&&(prism||zine)&&dist<163.){
  vec2 d=wp.xz-(prism?vec2(-144.,-24.5):vec2(229.3,18.41));
  float stage=zine&&wp.y>=17.985?1.:0.;
  float tail=1.-smoothstep(103.,163.,dist);
  if(prism&&wp.y<-5.04)tail*=1.-smoothstep(12.43,13.02,d.y);
  float ceiling=wp.y>=26.94?31.5:wp.y>=22.428?27.:wp.y>=17.93?22.5:wp.y>=13.92?18.:wp.y>=9.43?14.:wp.y>=4.939?9.5:wp.y>=-.062?5.:wp.y>=-5.072?0.:-5.;
  float ch=mix(ceiling,29.93,stage)-wp.y;
  float H=clamp(ch,0.,10.82);
  float atrium=length(d/(prism?vec2(16.784,6.517):vec2(5.423,9.082)));
  float ring=1.-smoothstep(.687,1.799,atrium);
  vec2 grid=abs(mod(d+vec2(2.08,1.71),vec2(4.16,3.42))-vec2(2.08,1.71));
  float spots=exp(-.87*dot(grid,grid));
  float along=1.-smoothstep(.5,2.6,min(abs(d.y-(prism?10.13:10.66)),abs(d.y+8.694)));
  float skywell=1.-smoothstep(.0,12.,abs(d.y-20.31));
  float wash=mix(.743,.422,night);
  vec3 lamp=prism?vec3(1.,.831,.609):mix(vec3(1.,.644,.538),vec3(.612,.808,1.),smoothstep(-10.4,14.,d.x));
  vec3 skylight=vec3(.704,.821,.941)*(.126+.21*ring+.146*skywell)*wash;
  vec3 bounce=lamp*(.146+.142*abs(n.y)+.129*spots+.069*along);
  vec3 keyLight=(bounce+vec3(.315,.32,.315)+skylight)*(.817+up*.238);
  keyLight+=vec3(.996,.712,.442)*(.104+.086*along)*max(0.,-n.y);
  keyLight*=.812+.188*smoothstep(.23,1.79,H);
  keyLight+=lamp*.049*(1.-abs(n.y));
  // Moving pools on the convention floor track the ceiling truss.
  if(stage>.5){
    vec2 A=wp.xz-vec2(228.81,4.13);
    float fade=1.-smoothstep(9.,25.,length(A));
    float q=A.x+3.92*sin(.473*clock+.218*A.y)+.133*(wp.y-18.);
    float j=A.x-4.33*cos(.261*clock+.088*A.y)-.234*(wp.y-18.);
    vec3 colour=vec3(.727,.209,.314)*exp(-.279*q*q)+vec3(.16,.628,.943)*exp(-.292*j*j);
    keyLight=keyLight*vec3(.83,.85,.919)+(.514*colour+vec3(.065,.044,.164))*fade;
  }
  sunlit=mix(sunlit,max(sunlit*.963,keyLight),tail);
  if(k==3||k==23||k==6||k==13||k==25){
   float refl=pow(1.-abs(dot(n,V)),2.21);
   vec2 p=d+R.xz*max(.391,H-.415)/max(.106,R.y);
   float edge=length(p/(prism?vec2(16.116,6.414):vec2(5.523,9.362)));
   float circle=abs(edge-1.)*6.6;
   float bands=abs(mod(p.x+.029,4.062)-2.031);
   float line=min(circle,min(abs(p.y-10.151),abs(p.y+8.708)));
   float spark=1.-smoothstep(.039,.261+dist*.018,line);
   float velvet=smoothstep(.069,.392,R.y)*(1.-smoothstep(19.,51.,dist));
   stationGlint+=lamp*tail*velvet*(.302+.698*refl)*(.26*spark+.111*exp(-line*2.12)+.057*exp(-bands*bands*4.076));
   metrolight=max(metrolight,.946*tail);
  }
 }
 if(k==36){
  vec2 d=wp.xz+vec2(144.,24.5);
  float r1=length(d-vec2(-4.31,.0)),r2=length(d-vec2(3.87,-.44));
  float flow=sin(7.7*r1-.936*clock)*cos(6.1*r2-1.113*clock);
  vec2 rip=R.xz*3.+d*.056+flow*.099;
  vec3 o=vec3(.411,.732,.695)*(.712+.17*sin(5.63*rip.y+.2*clock));
  c=mix(c,o,.33+.444*pow(1.-abs(dot(n,V)),1.746));
  c+=vec3(.359,.244,.139)*pow(max(0.,cos(rip.x*8.86+d.y)),6.)+.014*flow;
 }else if(k==39){
  c=texture2D(tidePrint,coords).rgb*(.913+.049*lit+.062*night)*col;
  c+=.038*pow(1.-abs(dot(V,n)),3.);
 }else if(k==41){
  c=texture2D(fanzine,coords).rgb*(.847+.168*lit+.04*night)*col;
  c+=vec3(.059,.048,.041)*pow(1.-abs(dot(n,V)),4.);
 }else if(k==42){
  // Printed cards, viewed on a rotating register and in the seed trays.
  c=texture2D(plantPaper,coords).rgb*(.803+.146*lit+.034*night)*col;
  c+=vec3(.066,.054,.047)*pow(1.-abs(dot(n,V)),4.);
 }else if(k==40){
  vec2 u=coords-.5;
  float wave=sin(8.*u.x+clock*.76)*.185+cos(4.*u.x+.41*clock)*.067;
  float bend=abs(u.y-wave);
  c=mix(vec3(.071,.106,.225),vec3(.235,.146,.412),.5+.5*sin(u.x*3.-u.y*6.+clock*.655));
  c+=vec3(.109,.523,.756)*exp(-19.*bend)+vec3(.884,.213,.129)*exp(-17.*abs(bend-.077));
  c+=vec3(.99,.719,.459)*pow(max(0.,cos(length(u)*46.+clock*.72)),57.)*.161;
 }else if(k==5){c*=1.16+night*.39;}
 else if(k==12||k==29){vec2 uv=coords;if(!gl_FrontFacing){
    if(k==12){
      float cells=${atlasBands[1]?'uv.y<.1875?18.:27.':atlasColumns+'.'};
      uv.x=(floor(uv.x*cells)+1.-fract(uv.x*cells))/cells;
    }
    else uv.y=(floor(uv.y*64.)+1.-fract(uv.y*64.))/64.;
   }c=texture2D(atlas,uv).rgb*(.85+.125*lit+night*.19);
   // Unlit schedules on pale stock receive the canopy light. Preserve
   // their paper contrast when the backlit stop headers switch on.
   if(k==12&&col.r<.53)c*=1.-.461*night-.213*dusk;
 }
 else if(k==35){
  float sideLight=.896+.047*lit+.041*abs(n.y);
  c=texture2D(journal,coords).rgb*sideLight*mix(vec3(1.),vec3(.986,.934,.865),night);
 }
 else if(k==27){c*=.86+.16*lit+.28*night;}
 else if(k==6&&night>.0&&wp.y>7.){
  float glint=pow(1.-abs(dot(V,n)),2.)*.19;
  c=c*sunlit+c*vec3(.104,.074,.035)*night+sky(R,false)*(.124+glint);
 }
 else if(k==1||k==10){
  if(k==1)c=glazing(n,V,c,R,wp.y/3.65)*(.80+.21*lit);
  else {
   float r=hash(floor(coords*vec2(17.,4.)));
   c=mix(vec3(.12,.265,.28),c,.35+.6*r);
   c+=vec3(.13,.09,.044)*smoothstep(.5,1.,coords.y);
   c+=local*.268*night;
   c*=1.-.53*max(joint(coords.x*5.,.012),joint(coords.y*1.,.025));
  }
 }else if(k==11){
  vec2 p=wp.xz*.038;
  vec2 d=vec2(clock*.002,clock*.003);
  float a1=fb(p+d),a2=fb(p*.59-d);
  float f=.165+.695*pow(1.-max(0.,V.y),3.);
  vec3 rc=sky(R,true);
  if(reflectionOn>.5){
   vec4 rr=reflectVP*vec4(wp,1.);
   vec2 uv=rr.xy/rr.w*.5+.5+(vec2(a1,a2)-.5)*vec2(.019,.044);
   rc=texture2D(reflection,clamp(uv,.001,.999)).rgb;
  }
  c=mix(c*(.69+a1*.22+a2*.19)*sunlit,rc,f);
  c+=vec3(.34,.59,.51)*max(0.,.11-abs(a1-a2))*lit;
  c+=vec3(.95,.92,.62)*smoothstep(.7,.84,a1*.55+a2*.45)*(.35+.65*lit);
  c+=vec3(1.,.83,.59)*pow(clamp(dot(R,sun)+(a1-.5)*.33,0.,1.),80.);
 }else{
  c*=sunlit;
  c+=stationGlint;
  c+=(1.-metrolight)*(rough+.041)*vec3(1.,.878,.666)*pow(max(0.,dot(R,sun)),32.)*lit*(1.-night);
  if(rough>.13)c+=rough*sky(R,false)*(.156-.132*metrolight);
  if(!carried&&!prism&&!zine&&night>.01&&wp.y>-.5&&wp.y<4.01&&n.y>.76&&(k==3||k==22||k==23||k==24)){
   vec3 mirrored=spill(wp+R*min(16.,4./max(.07,R.y)),n);
   float fres=pow(1.-abs(dot(n,V)),1.68);
   float fade=fres*(.085+rough*.657);
   c+=mirrored*fade*night;
   if(reflectionOn>.5&&wp.y<.36&&dist<72.){
    vec4 screen=reflectVP*vec4(wp.x,0.,wp.z,1.);
    vec2 uv=screen.xy/screen.w*.5+.5;
    vec3 puddle=texture2D(noises,wp.xz*.036).rgb;
    uv+=vec2(.007,.059)*(puddle.rg-.5)+.018*n.xz;
    vec3 splash=texture2D(reflection,clamp(uv,.001,.999)).rgb*.42;
    splash+=texture2D(reflection,clamp(uv+vec2(.003,.012),.001,.999)).rgb*.29;
    splash+=texture2D(reflection,clamp(uv-vec2(.003,.012),.001,.999)).rgb*.29;
    float wet=.49+.51*smoothstep(.19,.64,puddle.b);
    c=mix(c,splash,night*wet*(.13+fres*.46)*(1.-smoothstep(48.,72.,dist)));
   }
  }
 }
 float fog=1.-exp(-pow(dist*(.00112+.00023*dusk),1.48));
 vec3 haze=mix(mix(vec3(.784,.86,.904),vec3(.886,.696,.562),dusk),vec3(.095,.178,.317),night);
 if(night>.01&&wp.y>20.)fog*=1.-.414*night;
 if(cameraPosition.y< -2.&&cut<.5){haze=mix(haze,vec3(.16,.26,.273),underground);fog=max(fog,underground*(1.-exp(-dist*.0027)));}
 if(cut>.5){
   fog=.035;haze=vec3(.25,.5,.6);
   if(cut>1.5&&cut<2.5&&k==8){
     vec3 route=wp.y>-.5?vec3(.407,.515,.532):${routeInk('link')};
     if(coords.y>1.5&&coords.y<3.5){
       if(coords.x> -2.7&&coords.x<${(laneWidth+2.7).toFixed(3)})route=${routeInk('arterial')};
       else if(coords.y<2.5)route=${routeInk('ring')};
     }else if(coords.y>3.5&&coords.y<4.5)route=${routeInk('ring')};
     c=mix(c,route,.79);
   }
   if(k==13)c*=1.18;
 }
 c=mix(c,haze,clamp(fog,0.,.975));
 c+=pow(max(dot(-V,sun),0.),9.)*.065*vec3(1.,.713,.38)*(1.-night)*(1.-underground);
 gl_FragColor=vec4(grade(c),k==14?.109:k==25?.204:1.);
}`
// Each station door and window keeps its opaque frame and a translucent glazing pass.
// Mixed batches share vertex buffers and only need a second index range.
function splitGlass(world){
 const visited=new Map(),opaque=world.mats.main,pane=world.mats.pane
 for(let o of world.chunks){
  if(o.material!==opaque)continue
  let g=o.geometry
  if(!visited.has(g)){
   let a=g.attributes.kind.array,idx=g.index.array
   let counts=0
   for(let j=0;j<idx.length;j+=3)if(a[idx[j]]===25||a[idx[j]]===14)counts+=3
   if(!counts)visited.set(g,opaque)
   else if(counts===idx.length)visited.set(g,pane)
   else{
    let arr=new idx.constructor(idx.length),start=idx.length-counts,i=0,k=start
    for(let j=0;j<idx.length;j+=3){
     let glass=a[idx[j]]===25||a[idx[j]]===14,w=glass?k:i
     arr[w]=idx[j];arr[w+1]=idx[j+1];arr[w+2]=idx[j+2]
     if(glass)k+=3
     else i+=3
    }
    g.setIndex(new T.BufferAttribute(arr,1))
    g.clearGroups();g.addGroup(0,start,0);g.addGroup(start,counts,1)
    visited.set(g,[opaque,pane])
   }
  }
  o.material=visited.get(g)
 }
}
import {shelter} from './sight.js'
import {packAttributes} from './vertexPacking.js'
import {cabinetCulling} from './cabinetCulling.js'
export function makeRenderer(world,canvas,maps,options={}){
 let profile=options.profile||grade(1),quality=profile.q
 const renderer=new T.WebGLRenderer({canvas,logarithmicDepthBuffer:true,antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false})
 // Our shaders already return the graded display value. Use one program
 // for both the direct view and the offscreen optics pass.
 renderer.outputColorSpace=T.LinearSRGBColorSpace
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,1,.075,5500)
 camera.rotation.order='YXZ';world.viewer=camera.position
 const sun=V(.61,.85,.46).normalize()
 let uniforms={mounting:{value:0},accessOrigin:{value:new T.Vector4(0,0,0,0)},...maps,illumination:{value:lightField(world)},sprig:{value:sprigTexture()},sun:{value:sun},dusk:{value:0},night:{value:0},clock:{value:0},noises:{value:noiseTexture()},atlas:{value:makeAtlas(world,renderer,profile.atlas,options.staged)},shadowPower:{value:1},farSun:{value:null},localSun:{value:null},nearby:{value:0},localVP:{value:new T.Matrix4()},shadowVP:{value:new T.Matrix4()},reflectVP:{value:new T.Matrix4()},resolution:{value:new T.Vector2()},reflectionOn:{value:0},mirror:{value:0},reflection:{value:null},low:{value:0},cut:{value:0}}
 // All three frames share the same linked program, lighting and textures.
 // Keep material groups (opaque/frame + glass) on the same moving frame.
 const mounts=[uniforms,...[1,2].map(value=>({...uniforms,mounting:{value}}))]
 const mounted=new Map()
 function surfaceShader(key,uniforms){
  const clear=key==='pane'||key==='shade'
  const shader=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,transparent:clear,depthWrite:!clear})
  if(clear)shader.forceSinglePass=true
  return shader
 }
 for(let [key,m] of Object.entries(world.mats)){
  const shader=surfaceShader(key,uniforms)
  mounted.set(shader,[shader,null,null])
  mounted.get(shader).key=key
  world.mats[key]=shader
  world.root.traverse(o=>{if(o.material===m)o.material=shader})
 }
 packAttributes(world)
 const sight=world.visibility=shelter(world)
 world.ticks.unshift(()=>sight.frame(camera))
 splitGlass(world)
 for(const o of world.chunks){
  if(!o.userData.dynamic||o.isInstancedMesh)continue
  const mode=o.userData.railCar?2:1
  const attach=m=>{
   const same=mounted.get(m)
   return same?(same[mode]??=surfaceShader(same.key,mounts[mode])):m
  }
  o.material=Array.isArray(o.material)?o.material.map(attach):attach(o.material)
 }
 const stock=cabinetCulling(world),selectRange=scenery(world)
 scene.add(world.root)
 const skyDome=new T.Mesh(new T.SphereGeometry(2250,40,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:`${depthDeclaration.vertex}
varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
 #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
 vFragDepth=1.+gl_Position.w;
 vIsPerspective=float(projectionMatrix[2][3]==-1.);
 #endif
}`,
 fragmentShader:common+`
${depthDeclaration.fragment}
varying vec3 dir;void main(){
 #include <logdepthbuf_fragment>
 vec3 n=normalize(dir);
 if(cut>.5){
   vec2 p=(cameraPosition.xz-n.xz*(cameraPosition.y+35.)/min(n.y,-.0001))/50.;
   vec2 g=abs(fract(p-.5)-.5)/max(fwidth(p),vec2(.00001));
   float grid=1.-min(min(g.x,g.y),1.);
   gl_FragColor=vec4(vec3(.041,.138,.164)+vec3(.034,.095,.094)*max(0.,-n.y)+grid*.044,1.);
 }else gl_FragColor=vec4(grade(sky(n,true)),1.);
 }`}))
 scene.add(skyDome);skyDome.frustumCulled=false;skyDome.renderOrder=999
 const updateTransforms=transforms(scene,world)
 const cache=world.residency=trackBuffers(world,canvas)
 function sunTarget(width){
  let texture=new T.DepthTexture(width,width,T.UnsignedIntType)
  texture.compareFunction=T.LessEqualCompare
  texture.magFilter=texture.minFilter=T.LinearFilter
  return new T.WebGLRenderTarget(width,width,{depthTexture:texture,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 }
 const shadow=sunTarget(profile.far),nearShadow=sunTarget(profile.near||1)
 const visibleBefore=new Uint8Array(world.chunks.length)
 const skyline=new T.Scene()
 const silhouettes=new T.Mesh(sight.skyline(),new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}))
 silhouettes.frustumCulled=false
 skyline.add(silhouettes)
 const orthoFar=new T.OrthographicCamera(-1450,1450,1450,-1450,.5,4000)
 const orthoNear=new T.OrthographicCamera(-96,96,96,-96,.2,1300)
 const nearCentre=V(0,-6000,0)
 const depth=new T.ShaderMaterial({colorWrite:false,side:T.DoubleSide,uniforms:{sprig:uniforms.sprig},
  vertexShader:vert,fragmentShader:`uniform sampler2D sprig;varying float typ;varying vec2 coords;void main(){
   if((typ>24.5&&typ<25.5)||(typ>13.5&&typ<14.5))discard;
   if(typ>25.5&&typ<26.5&&texture2D(sprig,coords).a<.39)discard;
   gl_FragColor=vec4(1.);
  }`})
 function shadows(centre=null){
  const local=!!centre,ortho=local?orthoNear:orthoFar,target=local?nearShadow:shadow
  const focus=centre||V(0,18,-126)
  ortho.position.copy(sun).multiplyScalar(local?810:2110).add(focus);ortho.lookAt(focus);ortho.updateMatrixWorld()
  const detailOn=world.nearby?.visible
  const chunks=world.chunks
  if(local){
   skyDome.visible=false
   if(world.nearby)world.nearby.visible=false
   for(let i=0;i<chunks.length;i++){
    const o=chunks[i],u=o.userData
    visibleBefore[i]=o.visible
    let show=!u.noShadow&&(u.layer==='park'||u.layer==='towers'||u.layer==='sky'||u.layer==='land')&&!u.stock&&!u.citizen&&!u.cabin&&!u.selfDrive
     &&u.mat!=='pane'&&u.mat!=='water'&&u.mat!=='shade'
    if(show&&o.isInstancedMesh){
     const s=o.geometry.boundingSphere
     // Canopies, columns and structural furniture matter in the near map.
     if(!s||s.radius<(quality>1?.86:1.74))show=false
    }
    if(show&&u.dist&&u.dist<(quality>1?34:88))show=false
    o.visible=show
   }
   scene.overrideMaterial=depth
  }
  try{
   renderer.setRenderTarget(target)
   renderer.render(local?scene:skyline,ortho)
  }finally{
   renderer.setRenderTarget(null)
   if(local){
    scene.overrideMaterial=null;skyDome.visible=true
    if(world.nearby)world.nearby.visible=detailOn
    for(let i=0;i<chunks.length;i++)chunks[i].visible=!!visibleBefore[i]
   }
  }
  uniforms[local?'localSun':'farSun'].value=target.depthTexture
  uniforms[local?'localVP':'shadowVP'].value.multiplyMatrices(ortho.projectionMatrix,ortho.matrixWorldInverse)
  if(local)nearCentre.copy(centre)
  else{
   // Keep a valid sampler even when the local cascade has never been allocated.
   uniforms.localSun.value=target.depthTexture
   pendingFar=false;nearCentre.y=-6000
  }
 }
 const optics=lens(renderer,uniforms)
 let frame=0,lastMirror=-100,pendingFar=true
 const ref=new T.WebGLRenderTarget(1,1,{depthBuffer:true}),mirrorCam=camera.clone()
 function invalidate(){
  pendingFar=true;nearCentre.y=-6000;lastRef.y=-5000;lastMirror=-100
  uniforms.reflectionOn.value=0;uniforms.reflection.value=null
 }
 function resize(w=innerWidth,h=innerHeight,q=quality){
  w=Math.max(1,w);h=Math.max(1,h)
  const next=grade(q)
  if(next!==profile){
   profile=next;quality=next.q
   shadow.setSize(next.far,next.far);nearShadow.setSize(next.near||1,next.near||1)
   invalidate()
  }
  world.lod=profile.crowd;world.detailRange=profile.range;world.stockRange=profile.stock
  uniforms.low.value=quality<.9?1:0
  camera.aspect=w/h;camera.updateProjectionMatrix()
  const scale=dimensions(w,h,devicePixelRatio,profile)
  if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale)||renderer.getPixelRatio()!==scale||uniforms.resolution.value.x===0){
   renderer.setDrawingBufferSize(w,h,scale)
   uniforms.resolution.value.set(canvas.width,canvas.height)
  }
  optics.size(canvas.width,canvas.height,profile.ao)
  const rw=Math.max(1,Math.round(canvas.width*profile.reflection)),rh=Math.max(1,Math.round(canvas.height*profile.reflection))
  if(ref.width!==rw||ref.height!==rh){ref.setSize(rw,rh);lastRef.y=-5000}
 }
 function reflect(){
  const dir=camera.getWorldDirection(V());dir.y*=-1
  mirrorCam.copy(camera);mirrorCam.position.y*=-1
  mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(dir.add(mirrorCam.position));mirrorCam.updateMatrixWorld()
  const chunks=world.chunks,shown=world.nearby?.visible
  for(let i=0;i<chunks.length;i++){
   const o=chunks[i],u=o.userData
   visibleBefore[i]=o.visible
   if(!o.visible)continue
   if(u.mat==='water'||u.mat==='pane'||u.mat==='shade'||u.citizen||u.cabin||u.stock||u.dist<(uniforms.night.value>.5?110:193)||u.layer==='land'||u.layer==='concourse'||u.layer==='garage'||u.layer==='metro'||u.layer==='roads')o.visible=false
  }
  if(world.nearby)world.nearby.visible=false
  uniforms.reflectionOn.value=0;uniforms.reflection.value=null;uniforms.mirror.value=1
  try{
   renderer.setRenderTarget(ref);renderer.render(scene,mirrorCam)
  }finally{
   renderer.setRenderTarget(null)
   for(let i=0;i<chunks.length;i++)chunks[i].visible=!!visibleBefore[i]
   if(world.nearby)world.nearby.visible=shown
   uniforms.mirror.value=0
  }
  uniforms.reflectVP.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
  uniforms.reflection.value=ref.texture;uniforms.reflectionOn.value=1
  lastMirror=frame
 }
 let frustum=new T.Frustum(),tmp=new T.Matrix4(),worldCentroid=V(),lastRef=V(0,-6000,0),lastDir=V()
 let roadView
 function draw(t,section=0,force=false,span=0){
  uniforms.clock.value=t;uniforms.cut.value=section
  if(section===2){
   roadView??=roadSection(world,skyDome)
   roadView.show(span||camera.position.length())
   uniforms.reflectionOn.value=uniforms.mirror.value=uniforms.nearby.value=0
   renderer.render(roadView.scene,camera)
   cache.trim(profile.geometry)
   frame++
   return
  }
  if(world.visitor)skyDome.renderOrder=section?-1:999
  updateTransforms()
  selectRange(camera.position,quality,force)
  if(pendingFar)shadows()
  const pos=camera.position,h=pos.y
  stock(pos,section,force,world.stockRange||quality)
  const access=world.access
  access?.view(pos,t,section)
  const gate=access?.near>=0?access.plans[access.near]:null
  uniforms.accessOrigin.value.set(gate?.x||0,72,gate?.k||0,gate&&!world.elevator?.sealed?1:0)
  const inPort=gate?.portals.some(q=>Math.abs(q.x-pos.x)<8.24&&Math.abs(pos.z-72)<25)
  const arriving=!section&&h<-.15&&h>=-11.84&&(Math.max(Math.abs(pos.x),Math.abs(pos.z))>350)
  const nearOn=!section&&h> -5.19&&h<174&&quality>=.9&&(quality>1||h>-.5||Math.hypot(Math.abs(pos.x)-144,Math.abs(pos.z)-72)<44)
  if(nearOn&&pos.distanceToSquared(nearCentre)>1936)shadows(pos)
  uniforms.nearby.value=nearOn?1:0
  const parkingLink=h<-.03&&h> -21.6&&Math.abs(pos.x)<276&&Math.abs(pos.z)<269
  const district=!section&&h>-12.9&&h<60&&(pos.x>-221&&pos.x< -73&&Math.abs(pos.z)<77||pos.x>187&&pos.x<275&&pos.z>-56.25&&pos.z<79)
  const insideHall=pos.x>93.4&&pos.x<129&&pos.z> -119&&pos.z< -78&&h> -14.1&&h<39
  camera.updateMatrixWorld();frustum.setFromProjectionMatrix(tmp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(let o of world.chunks){
   let {layer:L,cover,dist,dynamic}=o.userData
   let show=true
   if(section)show=!cover&&(section===1?L==='concourse':L==='metro')
   else if(insideHall)show=(L==='park'||L==='concourse'||L==='towers'||L==='land'||L==='sky')&&(h>=-.35||o.userData.hall||o.isInstancedMesh||L!=='park')
   else if(arriving)show=L!=='metro'&&L!=='concourse'&&(h< -5||L!=='garage'&&L!=='roads'||!!o.userData.portal)
   else if(h< -6)show=h< -24?L==='metro':L==='garage'||L==='roads'
   else if(L==='metro'||L==='garage'||L==='roads')show=L==='roads'&&!!o.userData.portal
   else if(h< -2.4&&Math.max(Math.abs(Math.abs(pos.x)-144),Math.abs(Math.abs(pos.z)-72))>64)show=L==='concourse'
   else if(L==='concourse'&&h>-.45&&!o.name.includes('下沉花园')&&!o.userData.court&&!o.isInstancedMesh)show=false
   if(o.userData.hall&&!section&&h> -1&&h<71&&L==='concourse'&&Math.hypot(pos.x-111,pos.z+96)<70)show=true
   if(access&&!section){
    const u=o.userData
    if(gate){
     if(h<=-13&&L==='metro')show=true
     if(h<=-13&&(L==='garage'||L==='roads'))show=false
     if(h<4.75&&h> -13.4&&L==='concourse')show=true
     if(inPort&&h> -4.272&&(L==='sky'||L==='park'||L==='towers'||L==='land'||L==='offshore'))show=true
    }
    if(access.porch&&(L==='park'||L==='concourse'||L==='land'||L==='towers'||L==='sky'))show=true
    if(parkingLink){
     if(u.garageLink)show=true
     if(h> -12.99&&h< -4.818&&L==='concourse')show=true
     if(h> -6.984&&h< -2.741&&(L==='garage'||o.name==='设备层背景'))show=true
     if(pos.x>71&&pos.x<139&&pos.z< -38&&pos.z> -122){
      if((h< -2&&L==='garage')||h< -6&&h> -17&&u.hall&&L==='concourse')show=true
     }
    }
    if(district){
     if(u.retail||u.mall&&h> -10||L==='concourse'&&(h<1||o.isInstancedMesh))show=true
     if(h>=-5.18&&(L==='park'||L==='land'||L==='towers'||L==='sky'))show=true
     if(h< -2.25&&L==='garage')show=true
    }
    if(u.passage!==undefined){
     const near=gate&&(u.station===gate.k||u.station<0)
     show=u.passage===0?h>-.67||near&&h> -8.241:
      near&&(u.passage===1?h<4.6&&h> -21.65:u.passage===2?h< -8.75:u.passage===3?h< -6.25:h< -15.3)
    }
   }
   if(o.userData.citizen)show=!section&&(h<=119||h<142&&Math.abs(pos.x)<32&&Math.abs(pos.z+26.98)<3.677)&&o.count>0
   if(o.userData.cabin)show=!!o.userData.active&&!section
   if(show&&dist&&!force&&!section){
    if(!o.boundingSphere&&o.isInstancedMesh)o.computeBoundingSphere()
    const s=o.boundingSphere||o.geometry.boundingSphere
    const centre=dynamic?worldCentroid.copy(s.center).applyQuaternion(o.quaternion).add(o.position):s.center
    if(pos.distanceToSquared(centre)>(s.radius+dist*(world.detailRange||Math.min(quality,1.3)))**2)show=false
   }
   if(world.elevator?.sealed&&!section)show=false
   if(o.userData.selfDrive)show=!section&&o.userData.active&&!world.elevator?.sealed
   if(o.userData.liftCar)show=world.elevator.active&&!section
   if(o.userData.stock&&!o.count)show=false
   o.visible=!!show&&!o.userData.waiting
  }
  let wet=uniforms.night.value>.5&&h<6&&!world.elevator?.sealed
  let seeWater=quality>1&&!section&&!world.elevator?.sealed&&h>0&&(wet||world.waterMeshes.some(o=>o.visible&&frustum.intersectsObject(o)))
  if(seeWater){
   let dir=camera.getWorldDirection(V())
   const step=pos.distanceToSquared(lastRef),turn=dir.distanceToSquared(lastDir),since=frame-lastMirror
   if(force||step>144||turn>.08||since>=3&&(step>(wet?.34:10)||turn>(wet?.0016:.0064))||since>28){
    reflect();lastRef.copy(pos);lastDir.copy(dir)
   }
   uniforms.reflectionOn.value=1
  }else uniforms.reflectionOn.value=0
  if(world.nearby)world.nearby.visible=!section&&!world.elevator?.sealed
  const cull=!section&&!force&&!world.elevator?.sealed
  try{
   if(cull)sight.cut(camera)
   optics.draw(scene,camera,section)
  }finally{
   if(cull)sight.restore()
  }
  cache.trim(profile.geometry)
  frame++
 }
 function time(v){
  world.dial=v>1?72420:v>0?63360:36000
  uniforms.dusk.value=clamp(v);uniforms.night.value=clamp(v-1)
  sun.set(.61,.85-.59*clamp(v),.46+.31*clamp(v)).normalize()
  invalidate()
 }
 async function prepare(report){
  invalidate()
  const atlas=uniforms.atlas.value
  // Ask the driver to link programs while the lettering is drawn in tiles.
  const programs=renderer.compileAsync(scene,camera)
  if(atlas.rebuild)await atlas.rebuild(value=>report(.73*value))
  await programs
  await report(.76)
  const mapsToUpload=Object.values(maps).map(o=>o.value)
  for(let i=0;i<mapsToUpload.length;i++){
   renderer.initTexture(mapsToUpload[i])
   await report(.76+.19*(i+1)/mapsToUpload.length)
  }
  shadows()
  await report(1)
 }
 // Release event listeners belonging to the old driver state while that
 // context is still lost. If e.g. a shadow map is resized *after* recovery,
 // its old listener would otherwise try to delete the new context's handles.
 // CPU attributes, instances, maps and the passenger pose all survive.
 canvas.addEventListener('webglcontextlost',()=>{
  invalidate()
  shadow.dispose();nearShadow.dispose();ref.dispose();optics.release()
  uniforms.farSun.value=uniforms.localSun.value=null
  const geos=new Set(),materials=new Set([depth]),textures=new Set()
  function collect(o){
   if(!o.geometry)return
   geos.add(o.geometry)
   if(o.isInstancedMesh)o.dispose()
   if(Array.isArray(o.material))for(const m of o.material)materials.add(m)
   else if(o.material)materials.add(o.material)
  }
  scene.traverse(collect);skyline.traverse(collect);roadView?.scene.traverse(collect)
  for(const g of geos)g.dispose()
  for(const m of materials){
   for(const {value} of Object.values(m.uniforms||{})){
    if(value?.isTexture&&!value.isRenderTargetTexture)textures.add(value)
   }
   m.dispose()
  }
  for(const t of textures)t.dispose()
 })
 canvas.addEventListener('webglcontextrestored',invalidate)
 resize()
 return {camera,renderer,scene,uniforms,resize,draw,time,prepare,get quality(){return quality},get profile(){return profile},get frames(){return frame}}
}