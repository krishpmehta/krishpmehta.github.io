// The window: joinery, the view over Karlsruhe's roofs, and a day and night that take two minutes.
import * as T from 'three';
const DAY=120,W=6.4,H=5.4;
/* the roofs, drawn twice: once in colour, once in black with only the windows that light up at night. thr = how dark it must be. */
const city=(x,mask)=>{const C=c=>mask?'#000':c,INK='#1c1412';x.lineJoin='round';
 const poly=(pts,c,lw=4)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=C(c);x.fill();if(lw){x.strokeStyle=C(INK);x.lineWidth=lw;x.stroke()}};
 const box=(a,b,w,h,c,lw)=>poly([[a,b],[a+w,b],[a+w,b+h],[a,b+h]],c,lw);
 const win=(a,b,w,h,thr)=>{box(a-5,b-5,w+10,h+10,'#efe6d4',3);x.fillStyle=mask?`rgb(${Math.round((thr||0)*255)},0,0)`:'#54697a';x.fillRect(a,b,w,h);x.fillStyle=C('#efe6d4');x.fillRect(a+w/2-2,b,4,h);x.fillRect(a,b+h*.38,w,4);box(a-9,b+h+5,w+18,6,'#b9a98f',2)};
 const tiles=(pts,c)=>{poly(pts,c);const [[ax,y0],[bx],[cx,y1],[dx]]=pts;x.strokeStyle=C('#00000038');x.lineWidth=2.5;for(let y=y0+13,n=0;y<y1-4;y+=13,n++){const k=(y-y0)/(y1-y0),l=ax+(dx-ax)*k,r=bx+(cx-bx)*k;x.beginPath();x.moveTo(l,y);x.lineTo(r,y);for(let i=l+8+(n%2)*11;i<r-4;i+=22){x.moveTo(i,y);x.lineTo(i,Math.min(y1,y+9))}x.stroke()}};
 const chimney=(a,b,w,h)=>{box(a,b,w,h,'#8a4a3a',4);box(a-4,b-8,w+8,11,'#b9a08c',4)};
 const eaves=(a,b,ridge,eave,wall,roof)=>{box(a,eave,b-a,900-eave,wall);tiles([[a+16,ridge],[b-16,ridge],[b+10,eave],[a-10,eave]],roof);box(a-12,eave-2,b-a+24,8,'#6d6a68',3)};
 const gable=(a,b,apex,eave,wall,roof)=>{const m=(a+b)/2;poly([[a,900],[a,eave],[m,apex],[b,eave],[b,900]],wall);poly([[m,apex-14],[b+16,eave+10],[b+4,eave+18],[m,apex+10]],roof);poly([[m,apex-14],[a-16,eave+10],[a-4,eave+18],[m,apex+10]],roof)};
 const beams=ls=>{x.strokeStyle=C('#4d3225');x.lineWidth=9;x.beginPath();ls.forEach(([a,b,c,d])=>{x.moveTo(a,b);x.lineTo(c,d)});x.stroke()};
 /* behind */
 gable(212,352,560,636,'#cdbfa8','#84503f');win(266,656,30,44,.45);
 eaves(-20,236,566,640,'#c8b79f','#8f5646');[30,96,162].forEach((a,i)=>win(a,668,30,44,[.5,0,.75][i]));
 box(336,470,64,400,'#cfc3ab');poly([[328,474],[408,474],[392,436],[344,436]],'#5f8a7a');poly([[354,436],[382,436],[368,350]],'#5f8a7a');x.fillStyle=C('#3a3330');x.beginPath();x.arc(368,500,13,0,7);x.fill();x.fillStyle=C('#f5ecd8');x.beginPath();x.arc(368,500,10,0,7);x.fill();
 gable(392,560,548,628,'#d9ceb8','#7d4a3e');win(424,650,28,40,.62);win(494,650,28,40,0);
 eaves(556,748,580,648,'#bcae99','#75504a');[590,650,706].forEach((a,i)=>win(a,672,26,40,[.35,.8,0][i]));
 gable(734,912,536,632,'#e4dac6','#87503f');win(806,586,26,32,.7);beams([[742,668,904,668],[790,600,856,600]]);win(764,690,30,42,0);win(846,690,30,42,.42);
 eaves(906,1050,594,660,'#c2b59f','#7a5348');win(940,684,30,42,.55);win(990,684,30,42,.3);
 /* in front */
 chimney(262,672,36,70);eaves(-40,372,704,800,'#d8c6a6','#a6573f');
 poly([[84,774],[84,726],[126,690],[168,726],[168,774]],'#d8c6a6');poly([[126,676],[180,726],[170,738],[126,698],[82,738],[72,726]],'#8c4735');win(108,734,36,36,.4);
 [['#3e5a3c',0],['#4f7048',1]].forEach(([c,k])=>{[[404,812,48],[452,786,56],[430,850,60],[488,842,46]].forEach(([a,b,r])=>{x.beginPath();x.arc(a-k*8,b-k*9,r*(k?.72:1),0,7);x.fillStyle=C(c);x.fill();if(!k){x.strokeStyle=C(INK);x.lineWidth=4;x.globalCompositeOperation='destination-over';x.lineWidth=8;x.stroke();x.globalCompositeOperation='source-over'}})});
 gable(540,796,600,738,'#efe5d0','#9b4f3a');beams([[548,744,788,744],[580,680,756,680],[668,628,668,680],[548,744,600,700],[788,744,736,700],[548,744,548,880],[788,744,788,880],[668,744,668,880],[548,850,608,744],[788,850,728,744]]);win(602,772,44,60,.25);win(692,772,44,60,.5);win(650,694,36,40,.66);
 chimney(936,642,34,70);eaves(808,1080,690,786,'#cbb994','#8b5a4c');[846,924,1002].forEach((a,i)=>win(a,812,34,46,[0,.45,.6][i]));
};
export const makeWindow=({S,M,mesh,rb,tex})=>{
 const pane=new T.Group();pane.position.set(-9.15,3.75,-6.5);pane.rotation.set(0,Math.PI/2,-.13,'ZYX');S.add(pane);
 const roofs=tex(1024,864,x=>city(x,false)),lights=tex(1024,864,x=>city(x,true));lights.colorSpace=T.NoColorSpace;
 const un={id:{value:899},hot:{value:0},map:{value:roofs},lights:{value:lights},p:{value:0},time:{value:0},lamp:{value:1},par:{value:new T.Vector2()}};
 const view=mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({color:'#17224a'}),0,0,0,pane);view.castShadow=view.receiveShadow=false;
 view.userData.pen=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:un,
 vertexShader:'out vec3 nn;out float z;out vec2 u;void main(){vec4 q=modelViewMatrix*vec4(position,1.);nn=normalMatrix*normal;z=-q.z;u=uv;gl_Position=projectionMatrix*q;}',
 fragmentShader:`layout(location=0) out vec4 A;layout(location=1) out vec4 B;layout(location=2) out vec4 K;in vec3 nn;in float z;in vec2 u;
 uniform float id,hot,p,time,lamp;uniform vec2 par;uniform sampler2D map,lights;
 vec3 hex(int c){return pow(vec3(float(c>>16&255),float(c>>8&255),float(c&255))/255.,vec3(2.2));}
 float rnd(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 a){return .5*noise(a)+.25*noise(a*2.1+7.)+.15*noise(a*4.3+3.)+.1*noise(a*8.7);}
 vec3 grad(float y,vec3 a,vec3 b,vec3 c){return y<.35?mix(a,b,y/.35):mix(b,c,(y-.35)/.65);}
 void main(){const float HZ=.27;
  float h=-cos(6.28319*p),day=smoothstep(-.12,.4,h),dusk=exp(-h*h/.07),dark=1.-smoothstep(-.42,.16,h),deep=1.-smoothstep(-.5,-.05,h),y=clamp((u.y-HZ)/(1.-HZ),0.,1.);
  vec3 c=mix(grad(y,hex(0x33457c),hex(0x1d2a5c),hex(0x0c1434)),grad(y,hex(0xcfe6f2),hex(0x8fc0e6),hex(0x3f82c8)),day);
  c=mix(c,grad(y,hex(0xffb45e),hex(0xe9788a),hex(0x4f4d8e)),dusk*.92);
  vec2 asp=vec2(1.185,1.),far=u+par*.25;
  vec2 g=far*vec2(44.,38.),ci=floor(g);float s=rnd(ci);if(s>.9){vec2 o=.25+.5*vec2(rnd(ci+3.),rnd(ci+9.));c+=deep*smoothstep(.16,.04,length((fract(g)-o)*vec2(.6,1.25)))*(.25+.75*fract(s*91.))*vec3(.85,.9,1.);}
  float a=6.28319*(p-.25);vec2 sp=vec2(.5-.28*cos(a),HZ+.35*sin(a)),mp=vec2(.5+.28*cos(a),HZ-.35*sin(a));float ds=length((far-sp)*asp),dm=length((far-mp)*asp);
  float low=1.-smoothstep(0.,.6,h);vec3 sun=mix(hex(0xfff3c4),hex(0xff8a3c),low);
  c+=sun*exp(-ds*6.)*mix(.35,.75,low)*smoothstep(-.35,.05,h);c=mix(c,mix(sun*1.15,vec3(1.,.93,.7),.45),smoothstep(.054,.05,ds));
  float lit=smoothstep(.046,.042,dm)*smoothstep(.036,.041,length((far-mp+vec2(.018,-.012))*asp));c+=hex(0x8fa6e6)*exp(-dm*9.)*.22*deep;c=mix(c,hex(0xf6ecd2),lit*(1.-day));
  float f=fbm(far*vec2(3.2,8.)+vec2(time*.011,0.)),cl=smoothstep(.5,.6,f)*smoothstep(.02,.3,y),cs=smoothstep(.5,.66,fbm(far*vec2(3.2,8.)+vec2(time*.011,-.35)));
  vec3 cw=mix(hex(0x2b3763),hex(0xffffff),day);cw=mix(cw,hex(0xffc9a0),dusk*.85);vec3 cd=mix(hex(0x1f2a52),hex(0xc3d6e6),day);cd=mix(cd,hex(0xb0607e),dusk*.85);c=mix(c,mix(cw,cd,cs),cl*mix(.6,.85,day));
  vec2 m=u+par*.5;float hf=.335+.04*sin(m.x*4.+2.6)+.012*sin(m.x*11.),hm=.285+.03*sin(m.x*5.2+.4)+.008*noise(m.xx*60.);
  vec2 tw=vec2(m.x-.735,m.y-.365);if(abs(tw.x)<.0085&&tw.y<.05||abs(tw.x)<.012&&tw.y>.04&&tw.y<.056&&fract((tw.x+.012)*125.)<.6)hf=1.;
  vec3 hz=mix(mix(hex(0x1c2650),hex(0x9dbbcf),day),hex(0xa8607c),dusk*.75);if(m.y<hf)c=hz;
  if(m.y<hm)c=mix(mix(hex(0x141c3a),hex(0x86a68e),day),hex(0x704a62),dusk*.7);
  vec2 q=clamp(u+par,0.,1.);vec4 r=texture(map,q);vec3 am=mix(vec3(.075,.1,.22),vec3(.95,.93,.88),day)+dusk*vec3(.42,.1,.02);c=mix(c,r.rgb*am,r.a);
  float th=texture(lights,q).r;if(th>.1&&r.a>.5)c=mix(c,hex(0xffbe62),smoothstep(th-.07,th+.07,dark));
  float k=u.x*1.15+u.y*.8;c+=(smoothstep(.5,.515,k)-smoothstep(.6,.615,k)+.6*(smoothstep(.63,.64,k)-smoothstep(.655,.665,k)))*mix(hex(0x3a3430),vec3(.34),day)*.07;
  c+=dark*lamp*vec3(.05,.026,.008)*exp(-dot((u-vec2(.75,.2))*vec2(3.,2.4),(u-vec2(.75,.2))*vec2(3.,2.4)));
  A=vec4(normalize(nn),1./z);B=vec4(0.,0.,id,2.);K=vec4(c,1.);}`});
 /* joinery */
 const wood=M('#6b4d3c'),sash=M('#7a5946'),trim=M('#5f4435'),brass=M('#b98f4a',.4),mats=[wood,sash,trim].map(m=>[m,m.color.clone()]);
 const bar=(w,h,d,x,y,z,m,id)=>{const k=mesh(rb(w,h,d,.02),m,x,y,z,pane);k.userData.id=id;return k},ring=(w,h,t,d,cx,z,m,id)=>{[-1,1].forEach(s=>{bar(t,h,d,cx+s*(w-t)/2,0,z,m,id);bar(w-2*t,t,d,cx,s*(h-t)/2,z,m,id+1)})};
 ring(W+.5,H+.5,.3,.5,0,.25,wood,900);
 [-1,1].forEach(s=>{const cx=s*W/4;ring(W/2-.05,H-.06,.24,.3,cx,.22,sash,902+(s>0?2:0));[-.17,.17].forEach(y=>bar(W/2-.5,.08,.12,cx,y*H*1,.14,sash,907))});
 bar(.2,H-.1,.14,0,0,.4,trim,909);
 bar(.11,.4,.06,0,-.5,.49,brass,910);bar(.09,.09,.12,0,-.42,.55,brass,911);bar(.07,.4,.06,.03,-.58,.62,brass,911);
 ring(W+1.5,H+1.5,.52,.14,0,.56,trim,912);
 bar(W+2.1,.17,1.05,0,-H/2-.3,.85,sash,914);bar(W+1.6,.42,.16,0,-H/2-.6,.5,trim,915);
 const state={pane,day:0,dusk:0,
  /* t: seconds since the page opened */
  set(t,calm,lamp,cam,seat){const p=calm?.965:(.71+t/DAY)%1,h=-Math.cos(6.28319*p);un.p.value=p;un.time.value=calm?0:t;un.lamp.value=lamp;un.par.value.set((cam.position.z-seat.z)*-.004+(cam.position.x-seat.x)*-.012,(cam.position.y-seat.y)*.01);
   state.day=pane.visible?T.MathUtils.smoothstep(h,-.12,.4):0;state.dusk=pane.visible?Math.exp(-h*h/.07):0;
   const a=.72+.55*state.day,b=.35*state.dusk;mats.forEach(([m,c])=>m.color.setRGB(c.r*(a+b),c.g*(a+b*.45),c.b*(a+b*.15)))}};
 return state};
