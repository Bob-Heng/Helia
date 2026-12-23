import * as T from 'three'
// Screen-space contact shading is evaluated on a half-size depth field. A small,
// depth-guided reconstruction filter keeps the soft shadows on the same surface.
const pass=`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`
const headers=`
varying vec2 uv0;
uniform sampler2D frame, zbuf, shade;
uniform vec2 pixel, viewport;
uniform float night, dusk;
uniform vec2 nf;
float zat(vec2 uv){float d=texture2D(zbuf,uv).x;return max(nf.x,exp2(d*nf.y)-1.);}
vec3 xyz(vec2 uv,float z){return vec3((uv*2.-1.)*viewport,-1.)*z;}
`
const gather=headers+`
// At narrow joints the lane of a 2x2 derivative may land on the backing,
// producing a normal almost parallel to the deck. Pick a neighbour on the
// same plane by fitting reciprocal depth on either side independently.
vec3 axisAt(vec2 uv, vec2 d, float centre, vec3 p, out float err){
 float l=zat(uv-d), r=zat(uv+d);
 float a=zat(uv-2.*d), b=zat(uv+2.*d);
 float dl=abs(centre*(2./l-1./a)-1.);
 float dr=abs(centre*(2./r-1./b)-1.);
 err=min(dl,dr);
 return dl<dr?p-xyz(uv-d,l):xyz(uv+d,r)-p;
}
void main(){
 // Depth texels have exact pixel centres. Sampling their boundaries on
 // the half-resolution pass can turn a flat surface into a striped normal.
 vec2 at=(floor(uv0/pixel)+.5)*pixel;
 float z=zat(at);
 vec3 p=xyz(at,z);

 float nearAO=1.-smoothstep(86.,173.,z);
 float occ=0.,energy=0.;
 vec3 glow=vec3(0.);
 if(nearAO>.001){
  float ex,ey;
  vec3 tx=axisAt(at,vec2(pixel.x,0.),z,p,ex);
  vec3 ty=axisAt(at,vec2(0.,pixel.y),z,p,ey);
  vec3 normal=cross(tx,ty);
  vec3 n=normal*inversesqrt(max(dot(normal,normal),1.e-23));
  float trust=1.-smoothstep(.0013,.012,max(ex,ey));
  float h=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float t=h*6.283185;
  vec2 k=vec2(cos(t),sin(t));
  float range=min(.128,1.43/(viewport.y*z))/pixel.y;
  for(int i=0;i<13;i++){
   float a=(float(i)+.63+h*.33)/13.;
   vec2 uv=at+pixel*k*(1.63+range*a*a);
   uv=(floor(uv/pixel)+.5)*pixel;
   vec3 q=xyz(uv,zat(uv))-p;
   float r2=dot(q,q)+.0006;
   float v=dot(n,q)*inversesqrt(r2);
   occ+=max(0.,v-.086)*max(0.,1.-.127*r2);
   k=mat2(-.73737,.67549,-.67549,-.73737)*k;
  }
  occ=clamp(occ*(2.42/13.),0.,.71)*nearAO*(.23+.77*trust);
 }
 if(night+dusk>.02){
  for(int i=0;i<8;i++){
   float a=float(i)*2.4;
   vec2 v=at+vec2(cos(a),sin(a))*pixel*(1.51+float(i)*1.38);
   vec3 c=texture2D(frame,v).rgb;
   // Avoid veiling glare across a page or face held at reading distance.
   glow+=max(c-.574,0.)*.128*smoothstep(.65,2.15,z);
  }
 }
 gl_FragColor=vec4(glow,1.-occ);
}`
const compose=headers+`
void main(){
 vec2 uv=uv0;
 vec3 base=texture2D(frame,uv).rgb;
 float z=zat(uv);
 float sum=0.;
 vec4 shadeSum=vec4(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 d=vec2(float(i),float(j));vec2 at=uv+pixel*d*1.68;
  float z1=zat(at);
  float weight=1./(1.+dot(d,d)*.68+abs(z-z1)*9./(.63+z*.13));
  shadeSum+=texture2D(shade,at)*weight;sum+=weight;
 }
 vec4 finish=shadeSum/sum;
 base*=vec3(1.)-vec3(.77,.82,.91)*(1.-finish.a);
 base+=finish.rgb*(.28*dusk+.58*night);
 vec2 v=(uv-.5);
 base*=1.025-.17*dot(v,v);
 float luma=dot(base,vec3(.2126,.7152,.0722));
 base=mix(vec3(luma),base,.968);
 base+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.006;
 gl_FragColor=vec4(base,1.);
}`
export function lens(renderer,common){
 const rt=new T.WebGLRenderTarget(4,4,{samples:Math.min(renderer.capabilities.maxSamples,4),depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType),minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const field=new T.WebGLRenderTarget(2,2,{depthBuffer:false})
 const vp=new T.Vector2(),nf=new T.Vector2(),texel=new T.Vector2()
 const uniforms={frame:{value:rt.texture},shade:{value:field.texture},zbuf:{value:rt.depthTexture},pixel:{value:texel},viewport:{value:vp},nf:{value:nf},night:common.night,dusk:common.dusk}
 const make=f=>new T.ShaderMaterial({uniforms,vertexShader:pass,fragmentShader:f,depthTest:false,depthWrite:false})
 const post=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const blur=make(gather),output=make(compose),plane=new T.Mesh(new T.PlaneGeometry(2,2),blur);post.add(plane);plane.frustumCulled=false
 let active=false
 function size(width,height,enable){
  active=enable
  const W=enable?width:4,H=enable?height:4
  rt.setSize(W,H);field.setSize(Math.ceil(W*.5),Math.ceil(H*.5))
  texel.set(1/W,1/H)
 }
 function draw(scene,camera,section){
  if(!active||section){renderer.render(scene,camera);return}
  nf.set(camera.near,Math.log2(1+camera.far))
  const v=Math.tan(camera.fov*Math.PI/360);vp.set(v*camera.aspect,v)
  let stat
  try{
   renderer.setRenderTarget(rt)
   renderer.render(scene,camera)
   stat={...renderer.info.render}
   renderer.setRenderTarget(field)
   plane.material=blur;renderer.render(post,cam)
  }finally{renderer.setRenderTarget(null)}
  plane.material=output;renderer.render(post,cam)
  Object.assign(renderer.info.render,stat,{calls:stat.calls+2,triangles:stat.triangles+4})
 }
 function release(){
  rt.dispose();field.dispose();plane.geometry.dispose()
  blur.dispose();output.dispose()
 }
 return {size,draw,release}
}
