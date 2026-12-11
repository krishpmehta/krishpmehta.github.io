// The floor-to-ceiling window: joinery, curtains, a day and night that take two minutes, and some weather.
import * as T from 'three';
import {skyline,street} from './city.js';
const DAY=120,W=6.4,H=20,FLOOR=-7.5;
/* weather: one spell every two and a half minutes. Snow only falls from November to March. */
const month=new Date().getMonth(),SPELLS=month>9||month<3?['snow','rain','snow','mist','rain']:['rain','mist','rain'];
const GLSL=`layout(location=0) out vec4 A;layout(location=1) out vec4 B;layout(location=2) out vec4 K;in vec3 nn;in float z;in vec2 pos;
uniform float id,hot,p,time,lamp,hy,ox,sq,rain,snow,mist,cover;uniform vec2 par;uniform sampler2D mid,midM,near_,nearM;
const float HZ=.27;
vec3 hex(int c){return pow(vec3(float(c>>16&255),float(c>>8&255),float(c&255))/255.,vec3(2.2));}
float rnd(vec2 a){a=fract(a*vec2(.1031,.1173)+.07);a+=dot(a,a.yx+33.33);return fract((a.x+a.y)*a.x*7.31);}
float noise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 a){return .5*noise(a)+.25*noise(a*2.1+7.)+.15*noise(a*4.3+3.)+.1*noise(a*8.7);}
vec3 grad(float y,vec3 a,vec3 b,vec3 c){return y<.35?mix(a,b,y/.35):mix(b,c,min(1.,(y-.35)/.65));}
float flakes(vec2 a,float n,float sp,float s){a*=n;a.y+=time*sp;a.x+=sin(time*.4+floor(a.y)*1.7+s)*.25+s;vec2 c=floor(a),f=fract(a)-.5,o=.3*(2.*vec2(rnd(c+s),rnd(c+s+5.))-1.);float r=.07+.11*rnd(c+9.);return smoothstep(r,r*.45,length((f-o)*vec2(sq,1.)))*step(.45,rnd(c+2.+s));}
float streaks(vec2 a,float n,float sp,float s){a.x=(a.x+a.y*.09)*n;float c=floor(a.x),o=rnd(vec2(c,s)),y=fract(a.y*1.1+time*sp*(.8+.4*o)+o*9.);return smoothstep(.22,.05,abs(fract(a.x)-.5))*smoothstep(0.,.05,y)*smoothstep(.2,.06,y)*step(.4,rnd(vec2(c,floor(a.y*1.1+time*sp*(.8+.4*o)+o*9.))));}
void main(){vec2 u=vec2((pos.x+ox)/${W.toFixed(1)}+.5,(pos.y-hy)/5.4+HZ);
 float h=-cos(6.28319*p),day=smoothstep(-.12,.4,h),dusk=exp(-h*h/.07),dark=1.-smoothstep(-.42,.16,h),deep=1.-smoothstep(-.5,-.05,h),y=clamp((u.y-HZ)/.73,0.,1.2),grey=max(max(rain,snow*.85),mist*.8),clear=1.-grey;
 vec3 c=mix(grad(y,hex(0x3a4c84),hex(0x1f2d62),hex(0x0c1434)),grad(y,hex(0xdcecf2),hex(0x9cc8e6),hex(0x4a8bcb)),day);
 c=mix(c,grad(y,hex(0xffc070),hex(0xe67f86),hex(0x544f8c)),dusk*.92);
 vec3 gr=mix(hex(0x222a40),hex(0xb4bec6),day);gr=mix(gr,hex(0x8f7480),dusk*.7);c=mix(c,gr*(1.-.12*y),grey*.85);
 vec2 asp=vec2(1.185,1.),far=u+par*.25;
 vec2 g=far*vec2(44.,38.),ci=floor(g);float s=rnd(ci);if(s>.88){vec2 o=.25+.5*vec2(rnd(ci+3.),rnd(ci+9.));c+=deep*clear*smoothstep(.16,.04,length((fract(g)-o)*vec2(sq,1.1)))*(.25+.75*rnd(ci+4.))*vec3(.85,.9,1.);}
 float a=6.28319*(p-.25);vec2 sp=vec2(.5-.28*cos(a),HZ+.36*sin(a)),mp=vec2(.5+.28*cos(a),HZ-.36*sin(a));float ds=length((far-sp)*asp),dm=length((far-mp)*asp),low=1.-smoothstep(0.,.6,h);
 vec3 sun=mix(hex(0xfff3c4),hex(0xff8a3c),low);c+=sun*exp(-ds*6.)*mix(.35,.75,low)*smoothstep(-.35,.05,h)*clear;c=mix(c,mix(sun*1.15,vec3(1.,.93,.7),.45),smoothstep(.054,.05,ds)*clear);
 float lit=smoothstep(.046,.042,dm)*smoothstep(.036,.041,length((far-mp+vec2(.018,-.012))*asp));c+=hex(0x8fa6e6)*exp(-dm*9.)*.22*deep*clear;c=mix(c,hex(0xf6ecd2),lit*(1.-day)*clear);
 vec2 cp=far*vec2(2.6,7.)+vec2(time*.011,0.);float f=fbm(cp),cl=smoothstep(.47-.2*grey,.53-.15*grey,f)*smoothstep(.02,.28,y),cs=smoothstep(.45,.56,fbm(cp+vec2(.06,-.4)));
 vec3 cw=mix(hex(0x34406c),hex(0xffffff),day),cd=mix(hex(0x232d55),hex(0xc9d9e6),day);cw=mix(cw,hex(0xffcfa6),dusk*.85);cd=mix(cd,hex(0xb8667f),dusk*.85);cw=mix(cw,gr*1.12,grey*.8);cd=mix(cd,gr*.82,grey*.8);c=mix(c,mix(cw,cd,cs),cl*mix(.6,.9,day));
 /* a few birds by day */
 for(int i=0;i<4;i++){float fi=float(i);vec2 bp=vec2(fract(time*.012+fi*.045+.1)*1.3-.15,.52+.02*sin(fi*5.)+.012*sin(time*.4+fi)),b=(far-bp)*vec2(60.,60.);float wing=.5+.35*sin(time*5.+fi*2.);c=mix(c,hex(0x2a2a33),day*clear*smoothstep(.22,.1,abs(b.y-abs(b.x)*wing+.3))*step(abs(b.x),1.));}
 vec3 hz=mix(mix(hex(0x1c2650),hex(0xa3bccb),day),hex(0xa8607c),dusk*.75);hz=mix(hz,gr*.86,grey*.8);
 vec2 m=u+par*.45;float hf=.345+.04*sin(m.x*4.+2.6)+.012*sin(m.x*11.),hm=.3+.03*sin(m.x*5.2+.4)+.008*noise(m.xx*60.);
 vec2 tw=vec2(m.x-.62,m.y-.36);if(abs(tw.x)<.0085&&tw.y<.05||abs(tw.x)<.012&&tw.y>.04&&tw.y<.056&&fract((tw.x+.012)*125.)<.6)hf=1.;
 if(m.y<hf)c=hz;if(m.y<hm){vec3 gn=mix(mix(hex(0x141c3a),hex(0x84a088),day),hex(0x704a62),dusk*.7);gn=mix(gn,mix(hex(0x39456b),hex(0xe9eef2),day),cover*.7);c=mix(gn,gr*.8,grey*.6);}
 c=mix(c,gr,mist*.55);
 vec3 am=mix(vec3(.075,.1,.22),vec3(.97,.95,.9),day)+dusk*vec3(.42,.1,.02);am*=1.-.28*grey*day;vec3 white=vec3(.86,.9,.96),glow=hex(0xffbe62);
 vec2 q=u+par*.7;vec2 t=vec2(clamp(q.x,0.,1.),(q.y+.190)/.810);if(t.y<1.){vec4 r=texture(mid,t),k=texture(midM,t);vec3 al=mix(r.rgb,white,cover*.9*k.g);vec3 l=mix(al*am,hz,.3+.1*dusk);l=mix(l,gr,mist*.6+.15*grey);if(k.r>.1&&k.g<.2)l=mix(l,glow*.85,smoothstep(k.r-.07,k.r+.07,max(dark,grey*.35))*(1.-.4*mist));c=mix(c,l,r.a);}
 vec3 wet=mix(hex(0x8f9ec4),hex(0xe8f0f6),day),flake=mix(hex(0x9fadd0),vec3(1.),day);
 if(rain>.01)c=mix(c,wet,rain*.5*streaks(u,90.,2.4,3.));if(snow>.01)c=mix(c,flake,snow*.8*max(flakes(u*asp,34.,2.6,1.),flakes(u*asp,25.,2.4,4.)));
 q=u+par;t=vec2(clamp(q.x,0.,1.),clamp((q.y+.75)/1.25,0.,1.1));if(t.y<1.){vec4 r=texture(near_,t),k=texture(nearM,t);vec3 al=mix(r.rgb,white,cover*.92*k.g);vec3 l=al*am;float dk=max(dark,grey*.45);l=mix(l,gr,mist*.28);if(k.r>.1&&k.g<.2){float on=smoothstep(k.r-.07,k.r+.07,dk);l=mix(l,glow*(.85+.15*sin(t.y*900.)),on);}c=mix(c,l,r.a);}
 vec2 lp=(q-vec2(.59,-.18))*asp;c+=glow*exp(-dot(lp,lp)*60.)*.35*dark;
 /* balcony railing */
 float ry=(${(FLOOR+9).toFixed(1)}-2.5-hy)/5.4+HZ,d=ry-u.y,bx=abs(fract(u.x*13.)-.5);float iron=step(0.,d)*max(max(step(d,.016),step(abs(d-.075),.006)),step(bx,.06));
 c=mix(c,mix(hex(0x07080d),hex(0x26282e),max(day,dusk*.6)),iron);c=mix(c,white*am,cover*step(-.012,d)*step(d,.004));
 if(rain>.01){c=mix(c,wet,rain*.75*streaks(u+.3,40.,2.8,8.));vec2 dg=u*vec2(17.,14.),dc=floor(dg+vec2(0.,time*.03*step(.8,rnd(floor(dg.xx)))));vec2 dd=fract(dg)-.5-.28*(2.*vec2(rnd(dc+1.),rnd(dc+6.))-1.);float dr=length(dd*vec2(sq,1.)),on=step(.62,rnd(dc+3.))*smoothstep(.25,.6,rain);c=mix(c,c*.8+wet*.1,on*smoothstep(.1,.085,dr));c=mix(c,wet,on*.6*smoothstep(.045,.03,length((dd-vec2(.02,.03))*vec2(sq,1.))));}
 if(snow>.01)c=mix(c,flake,snow*.95*max(flakes(u*asp,16.,1.9,2.),flakes(u*asp,11.,1.6,6.)));
 float k=u.x*1.15+u.y*.8;c+=(smoothstep(.5,.515,k)-smoothstep(.6,.615,k)+.6*(smoothstep(.63,.64,k)-smoothstep(.655,.665,k)))*mix(hex(0x3a3430),vec3(.3),day)*.06;
 vec2 rf=(u-vec2(.75,.2))*vec2(3.,2.4);c+=dark*lamp*vec3(.05,.026,.008)*exp(-dot(rf,rf));
 A=vec4(normalize(nn),1./z);B=vec4(0.,0.,id,2.);K=vec4(c,1.);}`;
export const makeWindow=({S,M,mesh,rb,tex,calm})=>{
 const pane=new T.Group();S.add(pane);
 const data=(w,h,d)=>{const t=tex(w,h,d);t.colorSpace=T.NoColorSpace;return t},un={id:{value:899},hot:{value:0},mid:{value:tex(1024,700,skyline(false))},midM:{value:data(1024,700,skyline(true))},near_:{value:tex(1024,1080,street(false))},nearM:{value:data(1024,1080,street(true))},par:{value:new T.Vector2()}};
 for(const k of ['p','time','hy','ox','rain','snow','mist','cover'])un[k]={value:0};un.lamp={value:1};un.sq={value:1};
 const view=mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({color:'#17224a'}),0,0,0,pane);view.castShadow=view.receiveShadow=false;
 view.userData.pen=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:un,vertexShader:'out vec3 nn;out float z;out vec2 pos;void main(){vec4 q=modelViewMatrix*vec4(position,1.);nn=normalMatrix*normal;z=-q.z;pos=position.xy;gl_Position=projectionMatrix*q;}',fragmentShader:GLSL});
 /* joinery */
 const wood=M('#6b4d3c'),sash=M('#7a5946'),trim=M('#5f4435'),brass=M('#b98f4a',.4);
 const bar=(w,h,d,x,y,z,m,id)=>{const k=mesh(rb(w,h,d,.02),m,x,y,z,pane);k.userData.id=id;return k},ring=(w,h,t,d,cx,z,m,id)=>{[-1,1].forEach(s=>{bar(t,h,d,cx+s*(w-t)/2,0,z,m,id);bar(w-2*t,t,d,cx,s*(h-t)/2,z,m,id+1)})};
 ring(W+.5,H+.5,.3,.5,0,.25,wood,900);
 [-1,1].forEach(s=>{const cx=s*W/4;ring(W/2-.05,H-.06,.24,.3,cx,.22,sash,902+(s>0?2:0));[8.6,5.2,1.8,-1.6,-5].forEach(y=>bar(W/2-.5,.09,.12,cx,y,.14,sash,907))});
 bar(.2,H-.1,.14,0,0,.4,trim,909);bar(.1,.62,.06,0,.1,.49,brass,910);bar(.34,.09,.08,.15,.16,.56,brass,911);
 ring(W+1.5,H+1.5,.52,.14,0,.56,trim,912);
 /* linen curtains, pulled aside */
 const linen=M('#fff',.9,{side:2,map:tex(256,64,(x,w,h)=>{x.fillStyle='#9c8b78';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){const X=i*w/4;x.fillStyle='#8d7d6a';x.fillRect(X+w/8,0,w/11,h);x.fillStyle='#3b3028';x.fillRect(X+w/8+w/11,0,3,h)}})});
 const drapes=[-1,1].map(s=>{const g=new T.PlaneGeometry(1.7,H+1,72,1),a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin((a.getX(i)/1.7+.5)*4*6.2832)*.07);g.computeVertexNormals();const k=mesh(g,linen,s*(W/2+.62),0,.85,pane);k.userData.id=916;k.castShadow=false;return k});
 const mats=[wood,sash,trim,linen].map(m=>[m,m.color.clone()]);
 const state={pane,day:0,dusk:0,busy:0,
  /* left of the desk, or on the wall behind the monitor on a phone; top: how high up that wall the screen reaches */
  place(tall,top){pane.position.set(tall?.95:-9.15,H/2+FLOOR,tall?-6.6:-6.5);pane.rotation.set(0,tall?0:Math.PI/2,tall?0:-.13,'ZYX');un.hy.value=(tall?3.4+(top-3.5)*.33:2.5)-pane.position.y;un.sq.value=tall?1:.55},
  /* t: seconds since the page opened */
  set(t,dt,lamp,cam,seat){const p=calm?.965:(.71+t/DAY)%1,h=-Math.cos(6.28319*p),n=Math.floor(t/150),w=t%150,k=calm?0:T.MathUtils.smoothstep(w,50,60)*(1-T.MathUtils.smoothstep(w,96,108)),kind=SPELLS[n%SPELLS.length];
   for(const x of ['rain','snow','mist'])un[x].value=kind===x?k:0;un.cover.value=T.MathUtils.clamp(un.cover.value+dt*(un.snow.value>.4?1/24:-1/40),0,1);state.busy=k>.01||un.cover.value>0;
   un.p.value=p;un.time.value=calm?0:t;un.lamp.value=lamp;un.par.value.set((cam.position.z-seat.z)*-.004+(cam.position.x-seat.x)*-.012,(cam.position.y-seat.y)*.01);
   state.day=T.MathUtils.smoothstep(h,-.12,.4)*(1-.35*k);state.dusk=Math.exp(-h*h/.07)*(1-.6*k);
   const a=.72+.55*state.day,b=.35*state.dusk;mats.forEach(([m,c])=>m.color.setRGB(c.r*(a+b),c.g*(a+b*.45),c.b*(a+b*.15)))}};
 return state};
