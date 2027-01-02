import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeViews} from './views.js';
import {makeWindow} from './window.js';
import {makePen,slab} from './pen.js';
import {levelBox,mxMaster} from './things.js';
import {makeLucy} from './lucy.js';
import {paintEarth} from '../map/earth.js';
// The desk: the scene, the monitor, clicks and the loop. Words come from src/content/ through the page.
const D=JSON.parse(document.querySelector('#data').textContent),verbs=D.sentences;
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;try{R=new T.WebGLRenderer({canvas:$('#c'),antialias:false,powerPreference:'high-performance'})}catch(e){document.body.classList.add('plain');throw e}
/* pixels drawn per CSS pixel: a little over one for clean lines, fewer on phones and big screens, fewer still on a slow machine */
let cut=1;const sharp=(w,h)=>Math.max(1,Math.min(w<=760?1.5:2,devicePixelRatio*1.6,Math.sqrt(3.5e6/(w*h)))*cut);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene();S.background=new T.Color('#0d0a08');S.fog=new T.Fog('#0d0a08',14,34);
const cam=new T.PerspectiveCamera(50,1,.4,60);

/* ---- helpers (1 unit = 10 cm) ---- */
const M=(c,r=.75,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o});
const mesh=(g,m,x=0,y=0,z=0,p=S)=>{const k=new T.Mesh(g,m.isMaterial?m:M(m));k.position.set(x,y,z);k.castShadow=k.receiveShadow=true;p.add(k);return k};
const rb=(w,h,d,r=.04)=>r<.1?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,4,Math.min(r,h/2.01,w/2.01,d/2.01));
const cy=(a,b,h,n=40)=>new T.CylinderGeometry(a,b,h,n);
const redraw=[];
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c),x=c.getContext('2d');t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.draw=()=>{x.clearRect(0,0,w,h);draw(x,w,h);t.needsUpdate=true};redraw.push(t);return t}; // drawn once the fonts are in
const flat=(w,d,t,x,y,z,p,o={})=>{const k=mesh(new T.PlaneGeometry(w,d),M('#fff',.9,{map:t,...o}),x,y,z,p);k.rotation.x=-Math.PI/2;k.castShadow=false;return k};
const items={},hit=[];
const item=(key,label,x,z,ry=0,ly=.9)=>{const g=new T.Group(),i=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;g.add(i);S.add(g);items[key]={key,label,g,i,h:0,v:0,ly};hit.push(g);g.userData.key=key;return i};

/* ---- room: window in the left wall, dark room behind the monitor ---- */
const board=mesh(slab(16.6,.36,8.4,.15),M('#ece5d6',.55),0,-.18,0);
const outside=makeWindow({S,M,mesh,rb,tex,calm});

/* ---- the back wall, and a desk globe at the back right that turns slowly: a red pin for every place in src/content/places.yaml ---- */
mesh(new T.PlaneGeometry(44,30),M('#1c1817',.95),4,6,-6.9).castShadow=false;
const globe=item('map','Places I’ve been',6.55,-2.65,-.35,2.9),GR=1.05,TILT=.41,GY=1.72,brass=M('#b98f4a',.38,{metalness:.3});
const earth=tex(2048,1024,paintEarth);
earth.colorSpace=T.SRGBColorSpace;
/* the stand: a wooden foot, a brass stem, and a half ring that holds the tilted axis */
const RR=GR+.1,bx=RR*Math.sin(TILT),by=GY-RR*Math.cos(TILT);
mesh(cy(.62,.7,.16,48),M('#2e2420',.5),bx,.08,0,globe);mesh(cy(.5,.6,.04,48),M('#b98f4a',.38,{metalness:.3}),bx,.18,0,globe);mesh(cy(.3,.44,.14,40),M('#3a2c25',.5),bx,.27,0,globe);mesh(cy(.11,.16,.12,24),M('#2e2420',.5),bx,.4,0,globe);
mesh(cy(.045,.06,by-.46,16),brass,bx,.46+(by-.46)/2,0,globe);
const tilt_=new T.Group();tilt_.position.set(0,GY,0);tilt_.rotation.z=TILT;globe.add(tilt_);
const marks=tex(2048,32,(x,w,h)=>{x.fillStyle='#c39a55';x.fillRect(0,0,w,h);x.fillStyle='#3a2a1a';for(let k=0;k<=180;k++){const X=k/180*(w-4)+2,l=k%10?.28:k%5?.5:.5;x.fillRect(X-1,k%10?h*.5-h*l/2:h*.2,k%10?2:3,k%10?h*l:h*.6)}});
const ring=mesh(new T.TorusGeometry(RR,.04,10,96,Math.PI),M('#fff',.38,{metalness:.3,map:marks}),0,0,0,tilt_);ring.rotation.set(0,-.75,-Math.PI/2);ring.castShadow=false;
[-1,1].forEach(s=>mesh(new T.SphereGeometry(.06,14,10),brass,0,s*(GR+.05),0,tilt_));
const spin=new T.Group();tilt_.add(spin);
mesh(new T.SphereGeometry(GR,64,40),M('#fff',.55,{map:earth}),0,0,0,spin);
const pinM=M('#b3261e',.35);
(D.pins??[]).forEach(({lat,lon})=>{const f=(lon+180)/360*Math.PI*2,th=(90-lat)/180*Math.PI,v=new T.Vector3(-Math.cos(f)*Math.sin(th),Math.cos(th),Math.sin(f)*Math.sin(th));const k=mesh(new T.SphereGeometry(.05,12,10),pinM,0,0,0,spin);k.position.copy(v.multiplyScalar(GR+.035));k.castShadow=false});

/* ---- taskbar icons ---- */
const gh=new Path2D('M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z');
const tile=(x,a,b=a)=>{const g=x.createLinearGradient(0,0,0,100);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.roundRect(0,0,100,100,27);x.fill();x.fillStyle=x.strokeStyle='#fff6e2';x.lineCap=x.lineJoin='round'};
const URLS={...Object.fromEntries(D.links),Photos:'/photos/',Email:'mailto:'+D.email};
const apps=[
 ['LinkedIn','',x=>{tile(x,'#4b8fd0','#2c659f');x.beginPath();x.arc(30,29,7.5,0,7);x.fill();x.beginPath();x.roundRect(23.5,42,13,35,3);x.fill();x.beginPath();x.moveTo(45,77);x.lineTo(45,42);x.lineTo(57.5,42);x.lineTo(57.5,47.5);x.bezierCurveTo(64,38,80,39,80,58);x.lineTo(80,77);x.lineTo(67,77);x.lineTo(67,60);x.bezierCurveTo(67,50.5,58,50.5,58,60);x.lineTo(58,77);x.fill()}],
 ['GitHub','',x=>{tile(x,'#fff8e8','#e6dac0');x.translate(19,19);x.scale(3.9,3.9);x.fillStyle='#1d1a18';x.fill(gh)}],
 ['Spotify','',x=>{tile(x,'#5bcb85','#2f9459');x.strokeStyle='#14231a';[[35,8.5,58],[51,7.5,50],[66,6.5,42]].forEach(([y,l,w])=>{x.lineWidth=l;x.beginPath();x.moveTo(50-w/2,y+2);x.quadraticCurveTo(52,y-10,50+w/2,y+7);x.stroke()})}],
 ['Letterboxd','',x=>{tile(x,'#3a3f48','#22252b');[['#f0913f',29],['#4fc978',50],['#5fb2e0',71]].forEach(([c,X])=>{x.fillStyle=c;x.beginPath();x.arc(X,50,15.5,0,7);x.fill()});x.fillStyle='#fff6e2';[39.5,60.5].forEach(X=>{x.beginPath();x.ellipse(X,50,5,11.2,0,0,7);x.fill()})}],
 ['Instagram','',x=>{tile(x,'#7a3fd0');const g=x.createRadialGradient(28,104,4,28,104,118);[[0,'#f5d07c'],[.3,'#ee8f4c'],[.6,'#cf4c74'],[1,'#7f55ab']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.beginPath();x.roundRect(0,0,100,100,27);x.fill();x.lineWidth=6.5;x.beginPath();x.roundRect(24,24,52,52,16);x.stroke();x.beginPath();x.arc(50,50,12.5,0,7);x.stroke();x.fillStyle='#fff6e2';x.beginPath();x.arc(65,35,3.6,0,7);x.fill()}],
 ['Photos','',x=>{tile(x,'#fff8e8','#e6dac0');['#d9534a','#4b8fd0','#43a868','#eeb640'].forEach((c,k)=>{x.save();x.translate(50,50);x.rotate(k*Math.PI/2);x.fillStyle=c;x.beginPath();x.moveTo(1.2,-33);x.arc(1.2,-17.2,15.8,-Math.PI/2,Math.PI/2);x.closePath();x.fill();x.restore()})}],
 ['Email','',x=>{tile(x,'#f0c66f','#d1923c');x.beginPath();x.roundRect(20,30,60,41,8);x.fill();x.strokeStyle='#c98a38';x.lineWidth=5;x.beginPath();x.moveTo(23,36);x.lineTo(50,55);x.lineTo(77,36);x.stroke()}]].filter(a=>a[1]=URLS[a[0]]);
let IC=84,PITCH=118,DY=622;const DX=i=>820+(i-(apps.length-1)/2)*PITCH;

/* ---- monitor ---- */
/* Mac-style dock: icons grow under the pointer, push their neighbours aside, and hop when clicked */
const ds=apps.map(()=>({s:1,b:0})),dockNow=()=>{const gap=PITCH-IC,tot=ds.reduce((a,d)=>a+d.s*IC,0)+gap*(ds.length-1);let X=820-tot/2;return ds.map(d=>{const w=d.s*IC,o={s:d.s,x:X+w/2,y:DY+IC/2-w/2-Math.abs(Math.sin(d.b*Math.PI*2))*d.b*IC*.6};X+=w+gap;return o})};
let line=verbs[0]+'.',caret=1,hi=-1,foc=null,phone=false,lampOn=true;
const bend=(g,r=12)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/r,q=r-p.getZ(i);p.setX(i,q*Math.sin(a));p.setZ(i,r-q*Math.cos(a))}g.computeVertexNormals();return g};
const SK=1.25;
/* the screen is a car's wiring harness: one wire per dock icon, all running to a round motorsport connector */
const HUES={LinkedIn:['#4aa8ff','#44658c'],GitHub:['#f1ede4','#8d897f'],Spotify:['#3ddc84','#4a7a60'],Letterboxd:['#ff9a3d','#946642'],Instagram:['#ff5aa5','#8c5570'],Photos:['#4fd2cb','#4a7f7c'],Email:['#ffe15a','#988a50']};
const WIRE=apps.map(a=>HUES[a[0]][0]),DIM=apps.map(a=>HUES[a[0]][1]),GOLD='#f2d296',SOFT='#bab1a0'; // the verb, and the rest of the sentence
let loom=null;const sig=Array(apps.length).fill(null),fire=(k,d)=>{if(!calm)sig[k]={t:0,d}},PINS=Math.max(6,apps.length),pinAt=k=>{const a=k/PINS*6.2832-1.05;return [54*Math.cos(a),54*Math.sin(a)]};
const path=d=>{const s=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('d',d);return {p:new Path2D(d),el:s}};
const layLoom=()=>{if(loom?.phone===phone)return;loom={phone,th:phone?6:7,w:WIRE.map((_,k)=>{const X=DX(k);
 if(phone){const y=380+k*10,e=1530+k*14,q=24+k*13;return path(`M${X} 470V${y+18}Q${X} ${y} ${X+18} ${y}H${e-q}Q${e} ${y} ${e} ${y-q}V-12`)}
 const y=466+k*13,e=1388+k*13,q=24+k*13;return path(`M${X} 580V${y+24}Q${X} ${y} ${X+24} ${y}H${e-q}Q${e} ${y} ${e} ${y-q}V380`)})}};
const drawLoom=x=>{layLoom();const {th}=loom;x.save();x.lineCap='round';x.lineJoin='round';
 const wire=(p,c)=>{x.strokeStyle='#000';x.lineWidth=th+5;x.stroke(p);x.strokeStyle=c;x.lineWidth=th;x.stroke(p)},hue=k=>hi===k?WIRE[k]:DIM[k];
 loom.w.forEach((w,k)=>wire(w.p,hue(k)));
 if(hi>=0)wire(loom.w[hi].p,hue(hi));
 if(!phone)[1234,1262].forEach(X=>{x.fillStyle='#2b2d33';x.strokeStyle='#000';x.lineWidth=4;x.beginPath();x.roundRect(X,456,14,7+13*apps.length,4);x.fill();x.stroke()});
 /* connector, seen face on */
 if(!phone){x.translate(1420,308);x.scale(.86,.86);const C=(R,f,lw=5)=>{x.beginPath();x.arc(0,0,R,0,7);x.fillStyle=f;x.fill();x.strokeStyle='#000';x.lineWidth=lw;x.stroke()};C(138,'#2f3239',6);x.strokeStyle='#15161a';x.lineWidth=5;x.beginPath();for(let k=0;k<48;k++){const a=k/48*6.2832;x.moveTo(122*Math.cos(a),122*Math.sin(a));x.lineTo(132*Math.cos(a),132*Math.sin(a))}x.stroke();C(114,'#42454d');C(98,'#0d0e11');
  x.fillStyle='#42454d';[0,1.1,2.2,3.5,4.9].forEach((a,k)=>{x.save();x.rotate(a-1.57);x.beginPath();x.roundRect(88,k?-5:-11,14,k?10:22,3);x.fill();x.restore()});
  for(let k=0;k<PINS;k++){const [X,Y]=pinAt(k);x.fillStyle=k<apps.length?hue(k):'#3a3c43';x.beginPath();x.arc(X,Y,17,0,7);x.fill();x.fillStyle='#0d0e11';x.beginPath();x.arc(X,Y,7,0,7);x.fill()}
  x.fillStyle='#42454d';x.beginPath();x.arc(0,0,12,0,7);x.fill();x.fillStyle='#0d0e11';x.beginPath();x.arc(0,0,5,0,7);x.fill()}
 x.restore()};
/* icons, drawn once */
const pics=apps.map(a=>{const c=document.createElement('canvas');c.width=c.height=300;const x=c.getContext('2d');x.scale(2.5,2.5);x.translate(10,10);x.shadowColor='#0006';x.shadowBlur=10;x.shadowOffsetY=4;x.beginPath();a[2](x);return c});
let big=0;
/* the screen is three layers, so a moving caret or a growing icon only redraws its own strip */
const F='Gambarino,serif',TX=()=>phone?96:104,TY=()=>phone?160:170;
const gnd=tex(1640*SK,700*SK,x=>{x.save();x.scale(SK,SK);x.fillStyle='#16171b';x.fillRect(0,0,1640,700);drawLoom(x);x.textAlign='left';x.fillStyle=SOFT;x.font=`400 ${phone?100:78}px ${F}`;x.fillText('I’m Krish!',TX(),TY());
 if(!phone){const d=new Date();x.textAlign='right';x.fillStyle='#fff6e2e0';x.font=`400 30px ${F}`;x.fillText(d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+'   '+d.toTimeString().slice(0,5),1600,58)}x.restore()});
const strip=(X,Y,w,h,draw)=>({X,Y,w,h,t:tex(w*SK,h*SK,x=>{x.save();x.scale(SK,SK);x.drawImage(gnd.image,X*SK,Y*SK,w*SK,h*SK,0,0,w,h);x.translate(-X,-Y);draw(x);x.restore()})});
const nameOf=(x,i,p)=>{const f=phone?76:30,bh=f*1.66,X=p.x;x.font=`400 ${f}px ${F}`;x.textAlign='center';const k=x.measureText(apps[i][0]).width+f*1.3,y=p.y-p.s*IC/2-bh-(phone?22:16),c=Math.min(1620-k/2,Math.max(20+k/2,X));x.fillStyle='#000';x.beginPath();x.roundRect(c-k/2,y,k,bh,bh*.3);x.fill();x.beginPath();x.moveTo(X-f/3,y+bh-1);x.lineTo(X+f/3,y+bh-1);x.lineTo(X,y+bh+f/3);x.fill();x.fillStyle='#fff6e2';x.fillText(apps[i][0],c,y+bh*.7)};
const words=strip(88,185,1450,215,x=>{const X=TX()-4;x.font=`400 100px ${F}`;big=Math.min(phone?178:168,100*(phone?1380:1060)/Math.max(...verbs.map(v=>x.measureText('I '+v+'.').width)));const Y=TY()+big*.98;
 x.textAlign='left';x.font=`400 ${big}px ${F}`;const verb=line.split(' ')[0],A=x.measureText('I ').width,B=A+x.measureText(verb).width;x.fillStyle=SOFT;x.fillText('I',X,Y);x.fillText(line.slice(verb.length),X+B,Y);x.fillStyle=GOLD;x.fillText(verb,X+A,Y);if(caret){x.fillStyle=SOFT;x.beginPath();x.roundRect(X+12+A+x.measureText(line).width,TY()+big*.26,8,big*.84,4);x.fill()}if(phone&&hi>=0)nameOf(x,hi,dockNow()[hi])});
const bar=strip(20,400,1600,300,x=>{const dk=dockNow(),h=IC+(phone?48:30),a=dk[0],b=dk[dk.length-1],pd=phone?30:24,x0=a.x-a.s*IC/2-pd;x.fillStyle='#24262cf5';x.beginPath();x.roundRect(x0,DY-h/2,b.x+b.s*IC/2+pd-x0,h,IC*.4);x.fill();x.strokeStyle='#ffffff38';x.lineWidth=2;x.stroke();
 dk.forEach((p,i)=>{const s=p.s*IC/100;x.drawImage(pics[i],p.x-60*s,p.y-60*s,120*s,120*s)});if(!phone&&hi>=0)nameOf(x,hi,dk[hi])});
let seen='';const scr={draw(only){const k=[phone,hi,new Date().getMinutes()]+'';if(k!==seen||!only){seen=k;gnd.draw();only=null}if(only!=='bar')words.t.draw();if(only!=='words')bar.t.draw()}};
const mon=item('monitor','Next sentence',.2,-2.7,0,.75);const tilt=new T.Group();tilt.position.y=2.85;tilt.rotation.x=-.12;mon.add(tilt);
const sm=mesh(bend(new T.PlaneGeometry(8.3,3.54,60,1)),new T.MeshBasicMaterial({map:gnd,toneMapped:false,color:'#f2f2f2'}),0,0,.02,tilt);sm.castShadow=sm.receiveShadow=false;[gnd,words.t,bar.t].forEach(m=>{m.generateMipmaps=false;m.minFilter=T.LinearFilter});sm.userData.id=900;
/* a thin ribbon along each wire, of which only a short moving stretch is drawn */
const spark=(g,p,c='#fff')=>{const m=mesh(g,new T.MeshBasicMaterial({color:c,toneMapped:false}),0,0,.032,p);m.castShadow=m.receiveShadow=m.visible=m.frustumCulled=false;m.raycast=()=>{};m.userData.id=900;return m};
const onScr=(X,Y,v)=>{const a=(X/1640-.5)*8.3/12;return v.set(12*Math.sin(a),(.5-Y/700)*3.54,12*(1-Math.cos(a)))};
const ribs=WIRE.map(c=>spark(new T.BufferGeometry(),tilt,new T.Color(c).lerp(new T.Color('#fff'),.55)));let ribFor=null;
[words,bar].forEach((s,n)=>{const g=new T.PlaneGeometry(1,1,48,1),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){onScr(s.X+(p.getX(i)+.5)*s.w,s.Y+(.5-p.getY(i))*s.h,v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const m=spark(g,tilt);m.material.map=s.t;m.material.color.copy(sm.material.color);m.position.z=.023+n*.002;m.visible=true});

const layRibs=()=>{layLoom();if(ribFor===loom)return;ribFor=loom;loom.w.forEach((w,k)=>{const L=w.el.getTotalLength(),N=Math.ceil(L/7),pos=[],idx=[],v=new T.Vector3(),hw=loom.th*.34;let n=0;for(let i=0;i<=N;i++){const a=w.el.getPointAtLength(L*i/N),b=w.el.getPointAtLength(Math.max(0,L*i/N-1)),c=w.el.getPointAtLength(Math.min(L,L*i/N+1)),l=Math.hypot(c.x-b.x,c.y-b.y)||1,nx=-(c.y-b.y)/l*hw,ny=(c.x-b.x)/l*hw;onScr(a.x+nx,a.y+ny,v);pos.push(v.x,v.y,v.z);onScr(a.x-nx,a.y-ny,v);pos.push(v.x,v.y,v.z);
 const hide=(phone?a.y>448:a.x<DX(k)+88||Math.hypot(a.x-1420,a.y-308)<122||[1241,1269].some(q=>Math.abs(a.x-q)<11));if(i&&!hide){const o=i*2;idx.push(o-2,o-1,o,o,o-1,o+1);n++}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===2?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);ribs[k].geometry=g;ribs[k].userData.n=n})};
const satin=M('#1d1d20',.38,{metalness:.35});
mesh(bend(new T.BoxGeometry(8.48,3.74,.16,60,1,1)),M('#26262b',.45),0,0,-.1,tilt);
mesh(rb(.42,2.5,.16,.06),satin,0,1.3,-.55,mon);mesh(slab(2.5,.07,1.5,.12),satin,0,.04,-.35,mon);
const monL=new T.PointLight('#ffb08c',3,8,1.6);monL.position.set(.2,2.2,-1);S.add(monL);

/* a sticky note hanging from the monitor's lower edge */
const note=mesh(new T.PlaneGeometry(.86,.86,24,24),new T.MeshBasicMaterial({map:tex(512,512,x=>{x.fillStyle='#f0da92';x.fillRect(0,0,512,512);x.fillStyle='#e6cb79';x.fillRect(0,0,512,64);
 x.fillStyle='#c4a653';x.strokeStyle='#2b2118';x.lineWidth=6;x.lineJoin='round';x.beginPath();x.moveTo(512,400);x.lineTo(410,410);x.lineTo(400,512);x.fill();x.stroke();
 x.fillStyle='#22304f';x.textAlign='center';x.translate(256,256);x.rotate(-.03);x.strokeStyle='#22304f';x.lineWidth=2.5;[['© '+new Date().getFullYear(),112,-6],['Krish Mehta',80,98]].forEach(([s,n,y])=>{x.font=`400 ${n}px Kalam,cursive`;x.fillText(s,0,y,440);x.strokeText(s,0,y,440)});x.setTransform(1,0,0,1,0,0)})}),0,0,0,tilt);
/* the lower right corner is folded over, the lower edge curls up */
{const p=note.geometry.attributes.position,q=note.geometry.attributes.uv;for(let i=0;i<p.count;i++){let u=q.getX(i),v=1-q.getY(i);const d=Math.max(0,u+v-912/512)/2;u-=d;v-=d;q.setXY(i,u,1-v);p.setXYZ(i,(u-.5)*.86,(.5-v)*.86,v*v*.1)}note.geometry.computeVertexNormals();note.castShadow=false}
const stick=tall=>{const X=tall?165:130,Y=tall?782:770;onScr(X,Y,note.position);note.position.z+=.05;note.rotation.set(0,-(X/1640-.5)*8.3/12,.03,'YXZ');note.scale.setScalar(tall?1.12:1)};

/* ---- red lamp: one white pool on the desk ---- */
const lamp=item('lamp','Lamp on or off',0,0),head=new T.Group();head.position.set(-2.2,5,-1.9);head.rotation.set(.35,0,.35);lamp.add(head);
const shade=mesh(new T.LatheGeometry([[0,.43],[.1,.42],[.17,.36],[.2,.1],[.42,-.22],[.45,-.26]].map(a=>new T.Vector2(...a)),40),M('#b02a2a',.4,{side:2}),0,0,0,head);
const bulb=mesh(new T.SphereGeometry(.2,20,14),new T.MeshBasicMaterial({color:'#fff6e0',toneMapped:false}),0,-.16,0,head);
const neck=mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-2.35,5.4,-2.05],[-2.6,6,-2.5],[-2.8,7,-3.4],[-2.6,8.5,-5]].map(a=>new T.Vector3(...a))),30,.07,10),M('#7a1c1c',.4),0,0,0,lamp);
[shade,bulb,neck].forEach(k=>k.castShadow=false);
const spot=new T.SpotLight('#fff0d8',0,20,.92,.38,1.5);spot.position.set(-2.1,4.8,-1.75);spot.target.position.set(-1,0,1.25);spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0004;spot.shadow.normalBias=.02;spot.shadow.radius=4;S.add(spot,spot.target);
const hemi=new T.HemisphereLight('#a89c90','#4a3626',.4),fill=new T.DirectionalLight('#ffe6cc',.35);fill.position.set(2,5,9);S.add(hemi,fill);

/* ---- Philips light: tilted smoked bowl, black band ---- */
const ir=item('iris','Light colour',-6.7,-2.1,0,2.5),bowl=new T.Group(),axis=new T.Vector3(.2,.5,.84).normalize();bowl.position.y=.95;bowl.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);ir.add(bowl);
mesh(new T.LatheGeometry([[0,-.95],[.3,-.92],[.58,-.78],[.8,-.5],[.92,-.15],[.94,.08]].map(a=>new T.Vector2(...a)),56),M('#3a3a41',.2),0,0,0,bowl);
mesh(cy(.12,.12,.9),'#0c0c0e',0,-.4,0,bowl);mesh(new T.LatheGeometry([[.94,.08],[.95,.36],[.93,.4],[.88,.39]].map(a=>new T.Vector2(...a)),56),M('#4a4a50',.45),0,0,0,bowl);
const face=M('#5d5858',.6,{emissive:'#000'}),core=M('#8a8480',.6,{emissive:'#000'});[[.9,face,.37],[.56,core,.385]].forEach(([r,m,y])=>{const k=mesh(new T.CircleGeometry(r,64),m,0,y,0,bowl);k.rotation.x=-Math.PI/2;k.castShadow=false;k.userData.id=905});
const shine=mesh(new T.RingGeometry(.74,.8,40,1,1.75,1.15),new T.MeshBasicMaterial({color:'#cfc9c2'}),0,.39,0,bowl);shine.rotation.x=-Math.PI/2;shine.castShadow=false;shine.raycast=()=>{};shine.userData.id=905;
const foot=mesh(new T.CircleGeometry(.62,40),new T.MeshBasicMaterial({color:'#2a2522'}),.02,.006,.1,ir);foot.rotation.x=-Math.PI/2;foot.castShadow=false;foot.scale.y=.6;foot.userData.id=906;
const hues=[null,'#ff7a2e','#ff3478','#4b63ff','#2fd08c'];let hue=0;const irL=new T.PointLight('#000',0,20,1.4);irL.position.copy(axis).multiplyScalar(1.5).add(new T.Vector3(-6.7,1.1,-2.1));S.add(irL);

/* ---- keyboard ---- */
const kb=new T.Group();kb.position.set(.35,.02,1.05);kb.rotation.y=.04;S.add(kb);mesh(slab(3.62,.12,1.42,.08),M('#8c8c93',.5),0,.06,0,kb);
const ones=s=>s.split(',').flatMap(k=>[k,1]),three=['_',.4,'',1,'',1,'',1];
const rows=[['ESC',1,'_',1,...ones('F1,F2,F3,F4'),'_',.5,...ones('F5,F6,F7,F8'),'_',.5,...ones('F9,F10,F11,F12'),...three],['^',1,...ones('1,2,3,4,5,6,7,8,9,0,ß,´'),'BACKSPACE',2,...three],['TAB',1.5,...ones('Q,W,E,R,T,Z,U,I,O,P,Ü,+'),'ENTER',1.5,...three],['CAPSLOCK',1.75,...ones('A,S,D,F,G,H,J,K,L,Ö,Ä,#'),'ENTER',1.25],['SHIFT',1.25,...ones('<,Y,X,C,V,B,N,M'),',',1,'.',1,'-',1,'SHIFT',2.75,'_',1.4,'ARROWUP',1],['CONTROL',1.25,'',1.25,'ALT',1.25,' ',6.25,'',1.25,'',1.25,'',1.25,'CONTROL',1.25,'_',.4,...ones('ARROWLEFT,ARROWDOWN,ARROWRIGHT')]];
const labels=[...new Set(rows.flat().filter(k=>typeof k==='string'&&k.trim()&&k!=='_'&&k.length<4))];
const atlas=tex(1024,512,(x,w,h)=>{x.fillStyle='#29292e';x.fillRect(0,0,w,h);x.fillStyle='#f1f1f4';x.font='600 34px "Geist Variable",sans-serif';x.textAlign='center';labels.forEach((l,i)=>x.fillText(l,(i%16)*64+32,(i/16|0)*64+44))});
const km=M('#fff',.6,{map:atlas}),keys={},all=[],U=.189,caps=[];
rows.forEach((r,ri)=>{let x=-1.74;for(let i=0;i<r.length;i+=2){const l=r[i],w=r[i+1]*U;if(l!=='_'){const g=new T.BoxGeometry(w-.025,.12,.165),uv=g.attributes.uv,p=g.attributes.position,n=labels.indexOf(l);for(let v=0;v<24;v++){if(p.getY(v)>0){p.setX(v,p.getX(v)*(1-.03/w));p.setZ(v,p.getZ(v)*.84)}if(v>7&&v<12&&n>=0&&r[i+1]===1)uv.setXY(v,((n%16)+uv.getX(v))/16,1-((n/16|0)+1-uv.getY(v))/8);else uv.setXY(v,.99,.01)}g.computeVertexNormals();g.translate(x+w/2,.17,-.56+ri*.2+(ri?.04:0));g.setAttribute('kid',new T.Float32BufferAttribute(new Float32Array(24).fill(all.length+1),1));const k={t:0,y:.17,at:caps.length*24};caps.push(g);all.push(k);(keys[l]??=[]).push(k)}x+=w}});
/* every key is in one mesh, drawn once instead of ninety times; a key goes down by moving its own corners */
const cap=mesh(mergeGeometries(caps),km,0,0,0,kb);cap.userData.id=700;const capY=cap.geometry.attributes.position.array.filter((_,i)=>i%3===1);
const keyTick=dt=>{const a=cap.geometry.attributes.position;let moved=false;for(const k of all){if(!k.t&&k.y===.17)continue;k.t=Math.max(0,k.t-dt*7);const y=.17-.06*Math.sin(Math.min(1,k.t)*Math.PI/2);if(y===k.y)continue;k.y=y;moved=true;for(let v=k.at;v<k.at+24;v++)a.array[v*3+1]=capY[v]+y-.17}if(moved)a.needsUpdate=true};
const press=c=>{const a=keys[c.toUpperCase()];if(a)a[0].t=1};
kb.userData.key='keys';items.keys={key:'keys',label:'Type',g:kb,ly:.55};hit.push(kb);

/* ---- speaker, Lucy with the Raspberry Pi, newspaper, mouse ---- */
const sp=item('music','Music',-.1,-1.1,.03,1.1),spk=new T.Group();spk.position.y=.48;sp.add(spk);
levelBox(mesh,M,tex,slab,spk);
/* light bars on the grille, only while music is open */
const barM=new T.MeshBasicMaterial({color:'#ffd27a',toneMapped:false}),bars=Array.from({length:15},(_,i)=>{const b=mesh(new T.PlaneGeometry(.05,.36),barM,(i-7)*.11,0,.462,spk);b.castShadow=false;b.visible=false;b.raycast=()=>{};return b});
const lucy=makeLucy({M,mesh,rb,slab,calm},item('projects','Projects',3.5,-.75,-.25)),led=lucy.led;
const np=item('paper','Writing',-4.5,1.45,.2,.5);
/* the newspaper's front: a headline, two columns of print and an engraving of a pen at work */
const pt=tex(1100,840,(x,w,h)=>{const K='#191714',G='#8b867a',PF='"Playfair Display Variable",serif',fit=(s,f,max,px)=>{x.font=f(px);const k=x.measureText(s).width;x.font=f(px*Math.min(1,max/k))};
 x.fillStyle='#f1ede2';x.fillRect(0,0,w,h);x.fillStyle=K;x.textAlign='center';x.font='700 128px UnifrakturCook,serif';x.fillText('The Dispatch',w/2,122);x.fillRect(40,146,w-80,2);x.font='24px "Old Standard TT",serif';x.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),w/2,174);x.textAlign='left';x.fillText('Karlsruhe',44,174);x.textAlign='right';x.fillText('Late edition',w-44,174);x.fillRect(40,186,w-80,5);x.fillRect(40,195,w-80,2);
 x.textAlign='center';x.font=`italic 500 62px ${PF}`;x.fillText('Some of my',w/2,268);fit('Thoughts & Writings',p=>`900 ${p}px ${PF}`,w-90,130);x.fillText('Thoughts & Writings',w/2,378);x.fillRect(40,418,w-80,2);
 x.fillStyle=G;[44,754].forEach((X,c)=>{for(let n=0;n<16;n++)x.fillRect(X,446+n*23,[302,290,302,280][(n+c)%4]*(n===15?.55:1),7)});
 x.strokeStyle=K;x.lineWidth=3;x.strokeRect(378,444,344,292);x.save();x.beginPath();x.rect(380,446,340,288);x.clip();x.lineWidth=1.6;x.strokeStyle='#19171455';for(let y=452;y<660;y+=8){x.beginPath();x.moveTo(380,y);x.lineTo(720,y);x.stroke()}x.fillStyle='#f1ede2';x.fillRect(380,660,340,80);x.fillStyle=K;x.fillRect(380,658,340,3);
 x.lineCap='round';x.lineWidth=5;x.strokeStyle=K;x.beginPath();x.moveTo(404,704);x.bezierCurveTo(424,672,440,676,434,700);x.bezierCurveTo(430,722,456,712,466,690);x.bezierCurveTo(476,672,490,684,480,704);x.bezierCurveTo(476,716,500,710,512,698);x.stroke();
 x.translate(512,698);x.rotate(.62);const part=(d,f)=>{const p=new Path2D(d);x.fillStyle=f;x.fill(p);x.lineWidth=4;x.stroke(p)};part('M0 0C-8-34-30-62-27-96L27-96C30-62 8-34 0 0Z','#f1ede2');x.beginPath();x.moveTo(0,-4);x.lineTo(0,-62);x.stroke();x.beginPath();x.arc(0,-66,6,0,7);x.fillStyle=K;x.fill();part('M-27-96L-33-150L33-150L27-96Z','#2b2823');part('M-33-150L-36-420L36-420L33-150Z','#3a352d');x.fillStyle='#b9b09c';x.fillRect(-34,-160,68,14);x.fillStyle='#f1ede244';x.fillRect(-22,-420,9,256);x.restore();
 x.fillStyle=K;x.textAlign='center';x.font='italic 26px "Old Standard TT",serif';x.fillText('Written at this desk',550,776)});
[2,1,0].forEach(n=>{const g=new T.PlaneGeometry(3.5,2.67,36,28);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/1.75,z=p.getZ(i)/1.33;p.setY(i,.02+(2-n)*.025+Math.max(0,x*.75+z*.75-.55)**2*(.3-n*.09)+Math.max(0,-x*.8-z*.6-.65)**2*.2+.035*Math.exp(-(((z-.02)*6)**2)))}g.computeVertexNormals();mesh(g,M(n?'#ddd6c4':'#fff',.95,{map:n?null:pt,side:2}),n*.04,0,n*.03,np).rotation.y=-n*.025});
/* the résumé: one sheet, drawn small */
const cvi=item('cv','Résumé',2.45,1.45,-.06,.4);
const cvt=tex(640,828,(x,w,h)=>{x.fillStyle='#fdfcf9';x.fillRect(0,0,w,h);x.fillStyle='#111';x.textAlign='left';x.font='700 62px "Geist Variable",sans-serif';x.fillText('Krish Mehta',54,98);x.fillStyle='#8d8a84';x.fillRect(54,124,430,7);x.fillRect(54,142,300,7);x.fillStyle='#111';x.fillRect(54,172,w-108,4);
 let y=218;[['Education',4],['Engineering',7],['Work',5],['Projects',4],['Skills',4]].forEach(([s,n])=>{x.fillStyle='#111';x.font='700 25px "Geist Variable",sans-serif';x.fillText(s,54,y);x.fillRect(54,y+10,w-108,2);y+=34;for(let k=0;k<n;k++){x.fillStyle='#b3afa7';if(k%4===0)x.fillRect(54,y,82,7);x.fillStyle=k%4===0?'#3a3835':'#9d9992';x.fillRect(166,y,[300,392,360,384,330][(k*3+n)%5],7);y+=15}y+=24})});
[0].forEach(n=>{const g=new T.PlaneGeometry(1.6,2.07,16,20);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.02+(1-n)*.02+Math.max(0,p.getX(i)/.75+p.getZ(i)/1.06-1.25)**2*(n?.05:.13));g.computeVertexNormals();mesh(g,M(n?'#e9e6de':'#fff',.95,{map:n?null:cvt,side:2}),n*.05,0,n*.03,cvi).rotation.y=-n*.05});
const pad=new T.Group();pad.position.set(4.35,0,1.5);pad.rotation.y=-.36;S.add(pad);mesh(slab(2.1,.04,1.6,.14),M('#2b2b31',.95),0,.02,0,pad);const mse=new T.Group();mse.scale.setScalar(.95);pad.add(mse);mxMaster(mesh,M,tex,mse);

/* ---- the five things that open: the name on their note, where the note sits, and a roomy box round them [w,h,d,x,y,z], so a near miss still counts ---- */
const OPENS={projects:['Things I’ve built',[0,2.72,0],[2.5,2.9,2.3,0,1.4,.2]],cv:['My résumé',[0,.1,-1.02],[1.95,.5,2.45,0,.1,0]],paper:['My writing',[0,.1,-1.3],[3.95,.5,3.1,0,.1,0]],music:['My music',[0,.95,-.2],[2.9,1.3,1.6,0,.5,0]],map:['Places I’ve been',[0,2.95,0],[2.7,3.2,2.6,.2,1.5,0]]};
const near=Object.entries(OPENS).map(([k,[,,[w,h,d,x,y,z]]])=>{const b=mesh(new T.BoxGeometry(w,h,d),M('#fff'),x,y,z,items[k].g);b.visible=false;b.layers.set(1);b.userData.key=k;return b});

const ink=makePen(R,S,spot,fill);
/* ---- camera and layout ---- */
const seat=new T.Vector3(),look=new T.Vector3(),P=new T.Vector3(),L=new T.Vector3(),tp=new T.Vector3(),tl=new T.Vector3(),ptr=new T.Vector2(),q=new T.Vector3();
let hov=null,W,H,first=true;
const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(sharp(W,H));R.setSize(W,H,false);{const n=W<=760?1024:2048;if(spot.shadow.mapSize.x!==n){spot.shadow.mapSize.set(n,n);spot.shadow.map?.dispose();spot.shadow.map=null}}ink.size(W,H,W<=760);cam.aspect=W/H;const tall=cam.aspect<.9;if(phone!==(W<=760)){phone=W<=760;[IC,PITCH,DY]=phone?[158,206,572]:[84,118,622];scr.draw()}
 cam.fov=T.MathUtils.clamp(T.MathUtils.radToDeg(2*Math.atan((tall?.42:.82)/cam.aspect)),52,tall?84:72);cam.updateProjectionMatrix();
 seat.set(0,tall?8:6.5,tall?9.4:7.3);look.set(0,tall?.1:1.2,tall?1.05:-.85);kb.position.x=tall?-.55:-.35;kb.position.z=tall?1.35:1.05;board.scale.z=tall?1.7:1;board.position.z=tall?2.94:0;
 items.paper.g.position.set(tall?-.92:-4.12,0,tall?6.15:1.45);items.paper.g.scale.setScalar(tall?.96:.94);items.paper.g.rotation.y=tall?.1:.2;items.cv.g.position.set(tall?1.82:2.45,0,tall?6.2:1.45);items.cv.g.scale.setScalar(tall?1.2:1);{const g=items.projects.g,k=tall?.92:.9,x=tall?2.5:3.3,z=tall?1.3:-.5,r=tall?-.3:-.42;g.position.set(x,0,z);g.rotation.y=r;g.scale.setScalar(k);lucy.lay(x,z,r,k)}pad.position.set(tall?1.2:4.65,0,tall?3.15:1.5);pad.children[0].visible=!tall;items.map.g.position.set(tall?2.5:6.5,0,tall?4.3:-2.65);items.map.g.scale.setScalar(tall?.72:1);stick(phone);outside.place(tall,8-16*Math.tan(.757-T.MathUtils.degToRad(cam.fov)/2));
 if(first){first=false;P.copy(seat).add(q.set(0,.5,1));L.copy(look)}};addEventListener('resize',size);size();

/* ---- opening things ---- */
const toast=s=>{const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)};
const view=makeViews({calm,onChange:k=>{foc=k;heat()}});
const open=k=>{if(k==='lamp')lampOn=!lampOn;else if(k==='iris')hue=(hue+1)%hues.length;else if(k==='keys'||k==='monitor')next();else if(k==='music')spkA.click();else view.open(k)};
addEventListener('keydown',e=>{if(view.shown||foc)return;if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab'||e.key==='Escape'||(e.target.closest?.('a,button')&&(e.key==='Enter'||e.key===' ')))return;press(e.key);if(!e.repeat)next()});
const ray=new T.Raycaster(),aim=e=>ptr.set(e.clientX/W*2-1,1-e.clientY/H*2),pick=e=>{aim(e);ray.setFromCamera(ptr,cam);let o=ray.intersectObjects(hit.filter(g=>g.visible),true)[0]?.object;while(o&&!o.userData.key)o=o.parent;if(o&&o.userData.key!=='monitor')return items[o.userData.key];ray.layers.set(1);const b=ray.intersectObjects(near,false)[0]?.object;ray.layers.set(0);return b?items[b.userData.key]:o?items.monitor:null};
const c=R.domElement;addEventListener('pointermove',e=>{if(e.pointerType!=='touch')aim(e)});
c.onpointermove=e=>{hov=e.pointerType==='touch'?null:pick(e);c.style.cursor=hov?'pointer':'default';heat()};c.onpointerleave=()=>{hov=null;heat()};let was=null,warmth=0;const hot=(g,v)=>{warmth++;ink.hot(g,v)},heat=()=>{const n=foc||hov?.key==='monitor'?null:hov;if(n===was)return;hot(was?.g,0);hot(n?.g,1);was=n};
/* a finger gets the same red outline while it is down */
c.onpointerdown=e=>{if(e.pointerType!=='touch')return;hov=pick(e);ptr.set(0,0);heat()};['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{if(e.pointerType==='touch'&&hov)setTimeout(()=>{hov=null;heat()},180)}));
c.onclick=e=>{const t=pick(e);if(e.pointerType==='touch')ptr.set(0,0);if(foc){if(t?.key!==foc)view.close();return}if(t)open(t.key)};
const list=$('#list nav');['monitor','lamp','iris'].forEach(k=>{const b=document.createElement('button');b.textContent=items[k].label;b.dataset.k=k;list.append(b)});list.onclick=e=>{const k=e.target.dataset.k;if(k&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();open(k)}};
/* taskbar: real links laid over the icons on the monitor */
const spkA=$('#spk');spkA.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();view.open('music')};spkA.onpointerenter=spkA.onpointerdown=spkA.onfocus=()=>{hov=items.music;heat()};spkA.onpointerleave=spkA.onblur=()=>{hov=null;heat()};
const dock=$('#dock');
apps.forEach(([n,u],i)=>{const a=document.createElement('a');a.setAttribute('aria-label',n);a.href=u;if(n==='Email')a.addEventListener('click',()=>navigator.clipboard?.writeText(D.email).then(()=>toast(D.email+' copied'),()=>toast(D.email)));else if(n==='Photos')a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();open('photos')});else{a.target='_blank';a.rel='noopener'}
 a.draggable=false;a.onfocus=()=>{if(a.matches(':focus-visible'))kf=i};a.onblur=()=>kf=-1;a.addEventListener('click',()=>{if(!calm)ds[i].b=1});dock.append(a)});
const dockAt=(X,Y,v)=>{const x=(X/1640-.5)*8.3,a=x/12;return sm.localToWorld(v.set(12*Math.sin(a),(.5-Y/700)*3.54,12*(1-Math.cos(a))))};
let kf=-1,inside=false;document.documentElement.addEventListener('pointerleave',()=>inside=false);addEventListener('pointermove',e=>inside=e.pointerType!=='touch');
/* a finger can slide along the dock: the icon under it grows and shows its name, lifting off opens it, sliding away cancels */
let tx=null,mute=0;
dock.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;tx={x:e.clientX,y:e.clientY,far:false};aim(e)});
addEventListener('pointermove',e=>{if(!tx||e.pointerType!=='touch')return;aim(e);if(Math.hypot(e.clientX-tx.x,e.clientY-tx.y)>12)tx.far=true});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{const f=tx;if(!f||e.pointerType!=='touch')return;if(n==='pointerup'&&f.far){const a=dock.children[hi];mute=performance.now()+400;a?.click()}setTimeout(()=>{if(tx===f){tx=null;ptr.set(0,0)}},f.far?0:350)}));
dock.addEventListener('click',e=>{if(e.isTrusted&&performance.now()<mute){e.preventDefault();e.stopImmediatePropagation()}},true);dock.oncontextmenu=e=>{if(tx)e.preventDefault()};
const dockTick=dt=>{let mx=null;if(!foc&&(tx||inside&&!phone)){ray.setFromCamera(ptr,cam);const h=ray.intersectObject(sm)[0];if(h){const X=h.uv.x*1640,Y=(1-h.uv.y)*700,n=dockNow();if(Y>DY-IC*(tx?2.4:hi>=0?1.15:.7)&&X>n[0].x-IC*.9&&X<n[n.length-1].x+IC*.9)mx=X}}
 const n=dockNow();let want=kf;if(mx!==null)want=n.reduce((b,p,i)=>Math.abs(p.x-mx)<Math.abs(n[b].x-mx)?i:b,0);let dirty=want!==hi;hi=want;
 ds.forEach((d,i)=>{const at=mx!==null?mx:kf>=0?DX(kf):null,to=at===null?1:1+(phone?.36:.62)*Math.cos(Math.min(1,Math.abs(at-DX(i))/(PITCH*2.3))*Math.PI/2)**2,p=d.s;d.s+=(to-d.s)*(calm?1:1-Math.exp(-dt*16));if(Math.abs(d.s-to)<.003)d.s=to;if(Math.abs(d.s-(d.w??1))>.006||d.s===to&&d.w!==d.s&&Math.abs(d.s-(d.w??1))>.001){d.w=d.s;dirty=true}if(d.b>0){d.b=Math.max(0,d.b-dt*1.1);dirty=true}});if(dirty)scr.draw('bar');
 const v=new T.Vector3(),pos=(X,Y)=>{dockAt(X,Y,v).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]};dockNow().forEach((p,i)=>{const g=(PITCH-IC)/2,r=p.s*IC/2,l=pos(p.x-r-g,p.y),q_=pos(p.x+r+g,p.y),top=pos(p.x,p.y-r-g),bot=pos(p.x,DY+IC/2+g),a=dock.children[i],s=`width:${q_[0]-l[0]}px;height:${bot[1]-top[1]}px;transform:translate(${l[0]}px,${top[1]}px)`;if(a.k!==s){a.k=s;a.style.cssText=s}})};

/* ---- the monitor types, the keyboard follows ---- */
let vi=0,ci=line.length,dir=-1,wait=2.6,quick=false;
const type=dt=>{wait-=dt;if(wait>0)return;if(dir>0){ci++;press(verbs[vi].concat('.')[ci-1]);wait=.05+Math.random()*.06;if(ci>verbs[vi].length){dir=-1;wait=2.8}}else{ci-=quick?2:1;press('BACKSPACE');wait=quick?.016:.032;if(ci<=0){ci=0;dir=1;quick=false;vi=(vi+1)%verbs.length;wait=.3}}line=verbs[vi].concat('.').slice(0,ci);scr.draw('words')};
/* a click on the keyboard, or any key, moves on to the next sentence */
const next=()=>{if(calm){vi=(vi+1)%verbs.length;line=verbs[vi]+'.';scr.draw()}else if(dir<0&&!quick){quick=true;wait=0}};

/* pointing at an icon sends one slow glint along its wire */
let lit=-1;
const wireTick=dt=>{layRibs();if(hi!==lit){lit=hi;if(hi>=0&&!sig[hi])fire(hi,1.4)}
 ribs.forEach((m,k)=>{const s=sig[k];m.visible=!!s;if(!s)return;s.t+=dt/s.d;const n=m.userData.n,L=10,h=Math.floor(s.t*(n+L)),a=Math.max(0,h-L),b=Math.min(n,h);m.visible=b>a;m.geometry.setDrawRange(a*6,(b-a)*6);if(s.t>=1){sig[k]=null;m.visible=false}})};

/* the wave: a glow runs over the desk from the bottom left to the top right (on a phone up along the right side). Each thing lights up before the last one has faded, rises a little and shows its note. It comes back every few seconds for as long as the desk is open. It breaks off while the visitor points at something, and starts again afterwards, or once the mouse has lain still for a while */
const PATH=['paper','music','cv','projects','map'],TALL=['paper','cv','map','projects','music'],STEP=.5,NOTE=2.1,REST=3,STILL=4;let run=[],wave=-1,rest=.5;const glow={},soft=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)},since=k=>{const i=run.indexOf(k);return wave<0||i<0?-1:wave-i*STEP};
const pointing=()=>clock-moved<STILL,sweep=dt=>{const busy=foc||tx||pointing()&&(hov&&hov.key!=='monitor'||hi>=0);
 if(busy){wave=-1;rest=Math.max(rest,foc?.7:1.2)}
 else if(wave>=0){wave+=dt;if(wave>(run.length-1)*STEP+NOTE){wave=-1;rest=REST}}
 else if(ready&&(rest-=dt)<=0){run=phone?TALL:PATH;wave=0}
 for(const k of PATH){const u=since(k),to=u<0?0:soft(u/.4)*(1-soft((u-.85)/.8));glow[k]=(glow[k]??0)+(to-(glow[k]??0))*(1-Math.exp(-dt*18));if(Math.abs(to-glow[k])<.01)glow[k]=to}};
/* the thing at the front of the wave */
const front=()=>wave<0?null:run[Math.min(run.length-1,Math.floor(wave/STEP))];
/* with reduced motion everything that opens keeps a steady glow instead */
const hint=k=>!(k in OPENS)?0:calm?(foc?0:.8):+(glow[k]??0).toFixed(2);

/* a frame is drawn only when something on it has changed: what the visitor moves at once, the rest (typing, the keys, the LED, the sky) at most 30 times a second. The sky's clock also turns the globe. */
let prev='',hush='',at=0;const stamp=t=>[cam.matrixWorld.elements.map(v=>v.toFixed(4)),W,H,R.getPixelRatio(),lampI.toFixed(3),irI.toFixed(3),now.getHex(),warmth,bar.t.version,Object.values(items).map(o=>(o.h||0).toFixed(3)),ribs.map(m=>m.visible?m.geometry.drawRange.start+m.geometry.drawRange.count:''),hov===items.music?t:0].join();
const quiet=t=>[led.visible,redraw.reduce((a,x)=>a+x.version,0),all.reduce((a,k)=>a+k.y,0).toFixed(3),lucy.key(),calm?0:Math.floor(t*(outside.busy?24:12))].join();
/* a slow machine gets fewer pixels */
/* fast: the screen's own frame time, learnt from frames with nothing drawn before them, so a screen held at 30 Hz is not taken for a slow machine */
let slow=[],cuts=0,fast=1,idle=0;const pace=dt=>{if(cuts>2||document.hidden)return;slow.push(dt);if(slow.length<30)return;const m=slow.sort((a,b)=>a-b)[15];slow=[];if(m>Math.max(.024,fast*1.45)){cuts++;cut*=.8;size()}else cuts=9};

/* ---- the notes: say what a thing opens, while it is pointed at or the wave passes. They can be clicked too ---- */
const noteAt=(k,v)=>(k==='projects'?lucy.top(v):items[k].g.localToWorld(v.set(...OPENS[k][1]))).project(cam);let moved=-9,clock=0;
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')moved=clock});
const notes=PATH.map(k=>{const el=document.createElement('div'),b=el.appendChild(document.createElement('span'));b.textContent=OPENS[k][0];$('#notes').append(el);b.onpointerenter=e=>{if(e.pointerType!=='touch'){hov=items[k];heat()}};b.onpointerleave=e=>{if(e.pointerType!=='touch'){hov=null;heat()}};b.onclick=()=>{if(!foc)open(k)};return {k,el,b,w:0}});
const noteTick=()=>{for(const n of notes){const u=since(n.k),on=!foc&&ready&&(hov&&hov.key in OPENS&&(pointing()||wave<0)?hov.key===n.k:u>.12&&u<NOTE);n.el.classList.toggle('on',on);
 if(!n.w||on&&!n.on)n.w=n.b.offsetWidth;n.on=on;noteAt(n.k,q);const half=n.w/2+8,s=`translate(${Math.min(W-half,Math.max(half,(q.x+1)/2*W)).toFixed(1)}px,${((1-q.y)/2*H).toFixed(1)}px)`;if(n.s!==s){n.s=s;n.el.style.transform=s}}};

/* ---- loop ---- */
const glowC=new T.Color();let ready=false,warm=false,last=0,lampI=0,t0=null,blink=0,irI=0,drew=false;const black=new T.Color('#000'),base=new T.Color('#a89c90'),now=new T.Color('#ff7a2e');
const tick=ms=>{requestAnimationFrame(tick);t0??=ms;const t=clock=(ms-t0)/1000,dt=Math.min(.1,(ms-last)/1000);last=ms;if(idle>1&&dt>.004)fast=Math.min(fast,dt);
 lampI+=((lampOn&&ready?1:0)-lampI)*(1-Math.exp(-dt*9));const on=hues[hue];irI+=((on?1:0)-irI)*(1-Math.exp(-dt*6));if(on)now.lerp(black.set(on),1-Math.exp(-dt*6));
 spot.intensity=150*lampI;note.material.color.setScalar(.22+.74*lampI);bulb.material.color.set(lampI>.5?'#fff6e0':'#5b5048');fill.intensity=.15+.55*lampI;hemi.intensity=.3+.12*lampI+(foc==='monitor'?.15:.45)*irI;hemi.color.copy(base).lerp(now,irI*.75);
 irL.color.copy(now);irL.intensity=46*irI;face.emissive.copy(now).multiplyScalar(irI*1.1);core.emissive.copy(now).multiplyScalar(irI*1.8);
 monL.color.lerp(glowC.set(GOLD),.05);monL.intensity+=(3-monL.intensity)*.08;
 if(!calm){if(!foc)type(dt);wireTick(dt);const b=Math.floor(t*1.8)%2;if(b!==blink){blink=b;caret=b;if(wait>.1&&!foc)scr.draw('words')}}

 keyTick(dt);
 led.visible=Math.sin(t*9)+Math.sin(t*23)>-.3;const jam=hov===items.music,beat=jam&&!calm;spk.scale.setScalar(1+(beat?Math.abs(Math.sin(t*6.5))*.02:0));bars.forEach((b,n)=>{b.visible=jam;b.scale.y=calm?.5:.2+.8*Math.abs(Math.sin(t*(3+n%4)+n*1.3))});
 if(!calm)sweep(dt);let halo=0;for(const k of ['paper','projects','cv','music','iris','map']){const o=items[k],nudge=hint(k),up=hov===o&&!foc?.14:calm?0:nudge*.14;halo=Math.max(halo,nudge);o.v+=((up-o.h)*90-o.v*9)*dt;o.h+=o.v*dt;o.i.position.y=Math.max(0,o.h);if(nudge!==o.n&&o!==was){o.n=nudge;hot(o.g,nudge*.94)}}
 tp.copy(seat);tl.copy(look);
 if(foc==='photos'){const z=cam.aspect<.9?12.2:8.6/Math.min(1.4,cam.aspect);tp.set(.2,3.7,-2.6+z);tl.set(.2,2.85,-2.6)}else if(foc){items[foc].g.getWorldPosition(q);tl.lerp(q,.6);tp.lerp(q,.28)}else if(!calm&&!phone){tp.x+=ptr.x*.5;tp.y+=ptr.y*.2;tl.x+=ptr.x*.7;tl.y+=ptr.y*.25}
 spin.rotation.y=calm?3.4:3.4+t*.16;const e=calm?1:1-Math.exp(-dt*3.4);P.lerp(tp,e);L.lerp(tl,e);cam.position.copy(P);cam.lookAt(L);cam.updateMatrixWorld();outside.set(t,dt,lampI,cam,seat);
 {const k=calm?null:front();let gaze=null;if(inside&&!phone&&t-moved<1.5)gaze=ptr;else if(k&&k!=='projects')gaze=noteAt(k,q);if(inside&&!phone&&!gaze&&!k)gaze=ptr;
  lucy.tick({t,dt,cam,gaze:foc?null:gaze,cheer:!foc&&(hov===items.projects||since('projects')>=0&&since('projects')<NOTE),open:foc==='projects'})}noteTick();
 dockTick(dt);{const v=new T.Vector3();let a=1e9,b=1e9,c2=-1e9,d=-1e9;for(const x of [-1.2,1.2])for(const y of [.08,.88])for(const z of [-.45,.45]){items.music.g.localToWorld(v.set(x,y,z)).project(cam);const X=(v.x+1)/2*W,Y=(1-v.y)/2*H;a=Math.min(a,X);b=Math.min(b,Y);c2=Math.max(c2,X);d=Math.max(d,Y)}const s=`left:${a}px;top:${b}px;width:${c2-a}px;height:${d-b}px;visibility:${foc?'hidden':'visible'}`;if(spkA.k!==s){spkA.k=s;spkA.style.cssText=s}}
 if(!warm||phone&&view.shown&&!view.moving){idle++;return} // a page laid over a phone hides the whole desk
 const s=stamp(t),z=quiet(t);if(s!==prev||z!==hush&&ms-at>28&&!(foc==='music'&&view.shown)){if(ready&&drew)pace(dt);drew=prev!=='';prev=s;hush=z;at=ms;idle=0;ink.render(cam,lampI,now,irI,halo,outside)}else{drew=false;idle++}};
const shaders=ink.warm(cam).then(()=>warm=true);requestAnimationFrame(tick);
const fonts=['600 40px "Geist Variable"','400 40px Gambarino','900 40px "Playfair Display Variable"','italic 500 40px "Playfair Display Variable"','700 40px UnifrakturCook','400 20px "Old Standard TT"','400 40px "Kalam"'].map(f=>document.fonts.load(f));
const got=Promise.allSettled(fonts);let early=false;Promise.all([Promise.race([got.then(()=>early=true),new Promise(r=>setTimeout(r,2500))]),shaders]).then(()=>{redraw.forEach(x=>x.draw());scr.draw();$('#c').classList.add('on');if(calm){ready=true;lampI=1}else setTimeout(()=>ready=true,350);setTimeout(view.warm,600)});got.then(()=>{if(!early)redraw.forEach(x=>x.draw())}); // fonts that came late: draw again
