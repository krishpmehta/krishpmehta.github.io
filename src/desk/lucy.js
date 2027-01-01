/* Lucy, the robot owl, with the Raspberry Pi round her neck on a lanyard, like a badge. Sizes are her CAD sizes: 1 unit = 10 cm, feet at 0. */
import * as T from 'three';
const MINT='#a2d5bb',DARK='#2b2a30',ORANGE='#e68c1e';
/* a prism from a flat outline [x,z], standing between two heights */
const prism=(pts,y0,y1)=>{const s=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));return new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,y0,0)};
const both=half=>[...half,...half.slice().reverse().map(([x,z])=>[-x,z])];
const SHELL=both([[.45,.7],[.75,0],[.45,-.7]]);
/* her printed wings (CAD outline, in mm): a shoulder plate with a scalloped edge over four pointed feathers, flat, hanging at her sides */
const PLATE=[[80,92.3],[92,95.3],[106,95.3],[116,90.3],[120,72.3],[118.5,66],[114,62.9],[107,67],[100,62.9],[93,67],[86,62.9],[78.8,67],[77,79.3]];
const FEATHERS=[[[78.4,70],[88.5,70],[86,35.3],[81,27.3],[78,52.3]],[[88.5,70],[100,70],[96,31.3],[90,19.3],[86,35.3]],[[100,70],[111.5,70],[106,33.3],[100,17.3],[96,31.3]],[[111.5,70],[119.6,70],[117,47.3],[110,21.3],[106,33.3]]];
/* measured from the shoulder, which is where the wing turns */
const plate=(side,poly,z)=>new T.ShapeGeometry(new T.Shape(poly.map(([x,y])=>new T.Vector2(side*(x-88)/100,(y-88)/100)))).translate(0,0,z);

export const makeLucy=({M,mesh,rb,slab,calm},root)=>{
 const flat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false}),disc=(r,c,x,y,z,p)=>{const k=mesh(new T.CircleGeometry(r,40),flat(c),x,y,z,p);k.castShadow=k.receiveShadow=false;return k};
 /* body */
 mesh(prism(SHELL,.15,1.29),M(MINT),0,0,0,root);mesh(prism(SHELL.map(a=>a.map(v=>v*.985)),.11,.15),M(DARK),0,0,0,root);
 [-.31,.31].forEach(x=>[-.11,0,.11].forEach((o,n)=>mesh(rb(.1,.14,n===1?.44:.36),M(ORANGE),x+o,.07,n===1?.7:.66,root)));
 const belly=mesh(new T.CylinderGeometry(.33,.33,.03,40),M(ORANGE),0,.76,.715,root);belly.rotation.x=Math.PI/2;
 mesh(new T.CylinderGeometry(.4,.4,.2,24),M(DARK),0,1.3,0,root);
 /* head: turns on the neck, and leans back to look up at whoever sits in the chair */
 const head=new T.Group();head.position.set(0,1.32,-.05);head.rotation.order='YXZ';root.add(head);
 mesh(prism(SHELL,0,.85),M(MINT),0,0,.05,head);
 const cap=new T.Group();cap.position.set(0,.85,.05);head.add(cap);
 mesh(rb(1.08,.32,.8),M(DARK),0,.16,.18,cap);mesh(rb(1.4,.05,1.4),M('#34333a'),0,.345,0,cap);mesh(rb(.84,.2,.02),M('#15171c'),0,.16,.59,cap);
 const beak=new T.Shape([[-.085,.09],[.085,.09],[0,-.09]].map(a=>new T.Vector2(...a)));mesh(new T.ExtrudeGeometry(beak,{depth:.06,bevelEnabled:false}),M(ORANGE),0,.15,.75,head);
 const eyes=[-.2,.2].map(x=>{const rim=mesh(new T.CylinderGeometry(.225,.225,.05,40),M(DARK),x,.44,.765,head);rim.rotation.x=Math.PI/2;
  disc(.18,'#08080a',x,.44,.795,head);const e=new T.Group();e.position.set(x,.44,.8);head.add(e);
  const ball=disc(.15,'#f6e6cd',0,0,0,e),pupil=new T.Group();pupil.position.z=.004;e.add(pupil);disc(.075,'#080402',0,0,0,pupil);disc(.026,'#fffaeb',-.026,.03,.003,pupil);
  const lid=mesh(new T.CircleGeometry(.152,40,Math.PI*.19,Math.PI*.62),flat('#8d7561'),0,0,.009,e);lid.castShadow=false;return {e,ball,pupil,lid}});
 /* the Pi hangs from her neck and rests on her belly. The group turns at the neck, so it can swing */
 const hold=new T.Group(),pi=new T.Group();hold.position.set(0,1.3,.7);root.add(hold);pi.rotation.x=Math.PI/2-.1;pi.position.set(0,-.72,.11);pi.scale.setScalar(.82);hold.add(pi);
 /* the lanyard */
 [-1,1].forEach(s=>{const a=new T.Vector3(s*.4,.03,-.02),b=new T.Vector3(s*.035,-.3,.1),k=mesh(rb(.075,a.distanceTo(b)+.06,.02),M('#f2c230'),0,0,0,hold);k.position.copy(a).add(b).multiplyScalar(.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.sub(b).normalize())});mesh(rb(.13,.13,.04),M('#b9bec7'),0,-.33,.11,hold);
 const steel=()=>M('#b9bec7');
 mesh(slab(1.35,.07,.92,.06),M('#1f8a4c',.5),0,0,0,pi);mesh(rb(.34,.07,.34),M('#1b1b1f'),-.12,.06,.02,pi);mesh(rb(.22,.05,.22),M('#1b1b1f'),.22,.06,-.06,pi);
 [-.3,-.02].forEach(z=>mesh(rb(.32,.17,.24),steel(),.54,.12,z,pi));mesh(rb(.34,.15,.24),steel(),.53,.11,.31,pi);mesh(rb(.94,.08,.12),M('#141416'),-.16,.07,-.37,pi);mesh(rb(.9,.05,.06),M('#e8c15a'),-.16,.135,-.37,pi);
 const led=mesh(new T.SphereGeometry(.04,10,8),flat('#5cff8a'),-.3,.06,.38,pi);
 /* wings */
 const wings=[-1,1].map(s=>{const w=new T.Group();w.position.set(s*.74,1,.14);w.rotation.x=-.14;root.add(w);FEATHERS.forEach(f=>mesh(plate(s,f,0),M(DARK,.6,{side:2}),0,0,0,w));mesh(plate(s,PLATE,.03),M('#36353c',.6,{side:2}),0,0,0,w);return w});
 /* the cable: out of the Pi's lower edge, round her feet, and back to the monitor. It lies on the desk: only the end at the Pi goes up when she does */
 const wire=mesh(new T.BufferGeometry(),M('#3c3a40',.6),0,0,0,root.parent);let rest=null;
 const lay=(x,z,ry,k)=>{const a=(X,Y,Z)=>new T.Vector3(X,Y,Z),b=(X,Y,Z)=>a(X-x,Y,Z-z).applyAxisAngle(a(0,1,0),-ry).divideScalar(k);
  wire.geometry.dispose();wire.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([a(-.42,.24,.84),a(-.46,.1,.98),a(-.8,.04,1),a(-1.12,.04,.45),a(-1.1,.04,-.3),b(x-1.6*k,.04,-1.95),b(1.2,.04,-2.9),b(.6,.5,-3.2)]),70,.036,8);rest=wire.geometry.attributes.position.array.slice()};

 /* ---- how she moves ---- */
 const LEAN=-.3,at={yaw:0,nod:0,ex:0,ey:0,up:0,wing:0,sway:0,roll:0,wide:1},face=new T.Vector3();let blinkAt=2.5,roam=0,cheer=9,rx=0,ry_=0,key='';
 const ease=(k,to,dt,r)=>{at[k]+=(to-at[k])*(1-Math.exp(-dt*r));if(Math.abs(to-at[k])<.0005)at[k]=to};
 const pose=shut=>{head.rotation.set(LEAN+at.nod,at.yaw,at.roll);eyes.forEach(o=>{o.pupil.position.x=at.ex*.062;o.pupil.position.y=at.ey*.055;o.pupil.scale.setScalar(at.wide);o.lid.visible=at.wide<1.12;o.e.scale.y=shut?.1:1});
  hold.rotation.z=at.sway;wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*at.wing);
  const lift=root.position.y;if(rest&&lift!==lay.up){lay.up=lift;const p=wire.geometry.attributes.position,n=p.count/71;for(let i=0;i<p.count;i++){const u=Math.floor(i/n)/70;p.array[i*3+1]=rest[i*3+1]+lift*Math.max(0,1-u*9)**2}p.needsUpdate=true}};
 return {led,lay:(...a)=>{lay(...a);lay.up=null;pose(false)},
  /* where her face is, for the eyes and the label */
  top:v=>cap.localToWorld(v.set(0,.38,0)),
  /* gaze: the spot on the screen she looks at, or null to look about by herself. cheer: somebody points at her, or it is her turn to ask for a tap */
  tick({t,dt,cam,gaze,cheer:glad,open}){
   if(calm){at.wing=glad?.5:0;at.wide=glad?1.2:1;pose(false);key=at.wing+''+at.wide;return}
   cheer=glad?(at.up<.02?0:cheer+dt):cheer+dt;
   if(glad){rx=-.1;ry_=.3}
   else if(gaze){head.getWorldPosition(face).project(cam);rx=T.MathUtils.clamp((gaze.x-face.x)*1.5,-1,1);ry_=T.MathUtils.clamp((gaze.y-face.y-.1)*1.5,-1,1)}
   else if(t>roam){roam=t+1.6+Math.random()*2.6;const home=Math.random()<.5;rx=home?-.15:Math.random()*1.6-.8;ry_=home?.1:Math.random()*.9-.5}
   /* the eyes lead, the head follows, as on the real one */
   ease('ex',rx,dt,16);ease('ey',ry_,dt,16);ease('yaw',rx*.62,dt,4.5);ease('nod',-ry_*.2,dt,4.5);ease('up',glad||open?1:0,dt,9);ease('roll',glad?.09:0,dt,7);ease('wide',glad||open?1.3:1,dt,12);
   /* three flaps that die down, then the wings stay half up; the Pi swings along */
   const beat=Math.exp(-cheer*1.3);at.wing=at.up*(.5+.55*beat*Math.sin(cheer*13));at.sway=at.up*.09*beat*Math.sin(cheer*7);
   if(t>blinkAt+.13)blinkAt=t+2+Math.random()*3.5;const shut=t>blinkAt&&!glad;pose(shut);
   eyes.forEach(o=>o.ball.material.color.set(open?'#ffd27a':'#f6e6cd'));
   key=[...Object.values(at).map(v=>v.toFixed(3)),shut,open].join()},
  key:()=>key};
};
