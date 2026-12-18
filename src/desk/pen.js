/* Draws the desk as clean flat colour with ink outlines: one lit tone, one shade tone, a little hatching. */
import * as T from 'three';
export const slab=(w,h,d,r)=>{const s=new T.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:16}).rotateX(-Math.PI/2).translate(0,-h/2,0)};
export const makePen=(R,S,spot,fill)=>{
 const white1=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white1.needsUpdate=true;const black=new T.Color(0);let id=1;const list=[];
 S.traverse(m=>{if(m.isLight)m.visible=m===spot||m===fill;if(!m.isMesh)return;const o=m.material;m.userData.col=o;list.push(m);
  const kid=!!m.geometry.attributes.kid; // a mesh made of many parts carries each part's own id
  m.userData.pen??=new T.ShaderMaterial({glslVersion:T.GLSL3,side:2,uniforms:{id:{value:m.userData.id??id++},col:{value:o.color},emi:{value:o.emissive||black},map:{value:o.map||white1},cut:{value:o.transparent&&o.map?.5:-1},flat_:{value:o.isMeshBasicMaterial?2:0},hot:{value:0}},
  vertexShader:(kid?'in float kid;out float kk;':'')+'out vec3 nn;out float z;out vec2 u;void main(){'+(kid?'kk=kid;':'')+'vec4 p=modelViewMatrix*vec4(position,1.);nn=normalMatrix*normal;z=-p.z;u=uv;gl_Position=projectionMatrix*p;}',
  fragmentShader:(kid?'in float kk;':'')+'layout(location=0) out vec4 a;layout(location=1) out vec4 b;layout(location=2) out vec4 k;uniform float id,cut,flat_,hot;uniform vec3 col,emi;uniform sampler2D map;in vec3 nn;in float z;in vec2 u;void main(){vec4 m=texture(map,u);if(m.a<cut)discard;vec3 q=normalize(nn);if(!gl_FrontFacing)q=-q;float f=max(flat_,2.*step(.02,dot(emi,vec3(1.))));a=vec4(q,1./z);b=vec4(0.,0.,id'+(kid?'+kk':'')+',f+hot);k=vec4(m.rgb*col+emi,1.);}'})});
 spot.decay=0;spot.penumbra=.12;spot.shadow.camera.near=.5;spot.shadow.bias=-.0006;spot.shadow.normalBias=.03;fill.position.set(2,5,4);S.add(new T.AmbientLight('#fff',.75));S.background=S.fog=null;
 const G=new T.WebGLRenderTarget(4,4,{count:3,type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),LT=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}),white=new T.MeshLambertMaterial({color:'#fff',side:2});
 const un={A:{value:G.textures[0]},B:{value:G.textures[1]},K:{value:G.textures[2]},L:{value:LT.texture},px:{value:new T.Vector2()},w:{value:1},lamp:{value:1},halo:{value:0},shade:{value:new T.Vector3()}};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,uniforms:un,vertexShader:'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`out vec4 o;in vec2 u;uniform sampler2D A,B,K,L;uniform vec2 px;uniform float w,lamp,halo;uniform vec3 shade;
 const vec3 INK=vec3(.0075,.006,.0055),ROOM=vec3(.0042,.0036,.0034),Y=vec3(.21,.72,.07);
 void main(){vec2 m=1.5*w*px,v=clamp(u,m,1.-m);vec4 a=texture(A,v),b=texture(B,v);vec3 k=texture(K,v).rgb;float obj=step(.5,b.z),e=0.,hot=mod(b.w,2.),lm=dot(k,Y)*obj;
 for(int i=0;i<4;i++){float t=float(i)*.7854;vec2 d=vec2(cos(t),sin(t))*w*px;vec4 a1=texture(A,v+d),a2=texture(A,v-d),b1=texture(B,v+d),b2=texture(B,v-d);hot=max(hot,max(mod(b1.w,2.),mod(b2.w,2.)));
  float j1=step(.5,abs(b1.z-b.z)),j2=step(.5,abs(b2.z-b.z));e+=j1+j2;
  if(j1+j2<.5&&obj>.5)e+=step(dot(a1.xyz,a.xyz),.72)+step(dot(a2.xyz,a.xyz),.72)+2.*step(.004,abs(a1.w+a2.w-2.*a.w));}
 e=clamp(e/3.,0.,1.);
 /* the colour round about only matters on a line */
 if(e>0.)for(int i=0;i<4;i++){float t=float(i)*.7854;vec2 d=vec2(cos(t),sin(t))*w*px;lm=max(lm,max(dot(texture(K,v+d).rgb,Y),dot(texture(K,v-d).rgb,Y)));}
 float l=texture(L,u).r,s=mix(1.,clamp((.98-l)*1.15,0.,1.),lamp)*step(b.w,1.5);
 vec2 q=u/px/w;float p=fract((q.x-q.y)/7.),h=smoothstep(.5*s+.06,.5*s-.06,abs(p-.5))*step(.06,s)*smoothstep(.9,.99,lamp);
 vec3 c=mix(k*vec3(1.06,1.,.92),k*shade,s*step(b.w,1.5)<.02?0.:mix(smoothstep(.2,.42,s)*.72,1.,h*.85));
 if(b.w>1.5)c=k;
 c=mix(ROOM,c,obj);
 vec3 line=mix(c*.5+vec3(.20,.175,.14)*(.35+.65*lamp),INK,smoothstep(.03,.085,lm));
 vec3 glow=hot>.95?vec3(.62,.025,.02):vec3(.8,.33,.04);c=mix(c,mix(line,glow,min(1.,hot*1.1)),e);
 /* the glow round a thing that wants a tap: wider, and fading the further out it reaches */
 if(halo>0.){float own=mod(b.w,2.),g=0.;for(int i=0;i<40;i++){float t=float(i)*2.4,d=1.5+float(i)*.55;g+=(1.-float(i)/40.)*mod(texture(B,v+vec2(cos(t),sin(t))*d*w*px).w,2.);}g/=20.5;c=mix(c,vec3(1.,.42,.04),own>0.?own*.14:smoothstep(0.,.42,g)*.92);}
 c=min(c,1.);o=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}`}));quad.frustumCulled=false;
 const Q=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1);Q.add(quad);
 return {
  /* compiles every shader the frame needs without holding the page up; nothing is drawn until it is done */
  warm(cam){const one=new T.Mesh(new T.BoxGeometry(),white),go=(o,rt,s)=>{R.setRenderTarget(rt);const p=R.compileAsync(o,cam,s);R.setRenderTarget(null);return p};
   list.forEach(m=>m.material=m.userData.pen);const p=[go(S,G),go(one,LT,S),go(Q,null)];list.forEach(m=>m.material=m.userData.col);return Promise.all(p).catch(()=>{})},
  size(W,H,small){const k=R.getPixelRatio();G.setSize(W*k,H*k);LT.setSize(W*k/2,H*k/2);un.px.value.set(1/(W*k),1/(H*k));un.w.value=k*(small?.65:.8)},
  hot(g,on){g?.traverse(m=>{if(m.isMesh)m.userData.pen.uniforms.hot.value=on})},
  render(cam,lamp,glow,gi,halo=0,sky={day:0,dusk:0}){un.halo.value=halo;un.lamp.value=lamp;const d=1-lamp,f=(a,b,c,e,g)=>a*lamp+b*d+c*gi*(.28+.3*d)+(e*sky.day+g*sky.dusk)*(.06+.24*d);un.shade.value.set(f(.47,.115,glow.r,.8,.75),f(.375,.1,glow.g,.95,.4),f(.32,.12,glow.b,1.1,.3));spot.intensity=4.2;fill.intensity=1.1;
   S.overrideMaterial=white;R.setRenderTarget(LT);R.setClearColor('#000',0);R.render(S,cam);S.overrideMaterial=null;
   list.forEach(m=>m.material=m.userData.pen);R.shadowMap.autoUpdate=false;R.setRenderTarget(G);R.render(S,cam);R.shadowMap.autoUpdate=true;list.forEach(m=>m.material=m.userData.col);
   R.setRenderTarget(null);R.render(Q,qc)}}
};
