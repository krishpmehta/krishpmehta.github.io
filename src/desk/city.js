// The view from the window, drawn in ink: the skyline behind, the houses across the street in front.
// Each is drawn twice: in colour, and as a mask (red: how dark it must be before a window lights up; green: where snow settles).
const kit=(x,mask)=>{const INK='#1c1412',C=(c,m='#000')=>mask?m:c,SNOW='#00ff00';x.lineJoin='round';x.lineCap='butt';
 const poly=(p,c,lw=4,m)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=C(c,m);x.fill();if(lw){x.strokeStyle=C(INK);x.lineWidth=lw;x.stroke()}};
 const box=(a,b,w,h,c,lw,m)=>poly([[a,b],[a+w,b],[a+w,b+h],[a,b+h]],c,lw,m);
 const win=(a,b,w,h,thr,{frame='#efe6d4',stone='#b9a98f',shut}={})=>{if(shut)[-1,1].forEach(s=>{const X=s<0?a-w*.5-6:a+w+6;box(X,b-4,w*.5,h+8,shut,3);x.strokeStyle=C('#00000040');x.lineWidth=2;for(let y=b+6;y<b+h;y+=8){x.beginPath();x.moveTo(X+3,y);x.lineTo(X+w*.5-3,y);x.stroke()}});
  box(a-5,b-5,w+10,h+10,frame,3);x.fillStyle=mask?`rgb(${Math.round((thr||0)*255)},0,0)`:'#4d6272';x.fillRect(a,b,w,h);if(!mask){x.fillStyle='#8ea4b1';x.beginPath();x.moveTo(a,b+h);x.lineTo(a,b+h*.45);x.lineTo(a+w*.5,b);x.lineTo(a+w*.75,b);x.fill()}x.fillStyle=C(frame);x.fillRect(a+w/2-2,b,4,h);x.fillRect(a,b+h*.36,w,4);box(a-8,b+h+5,w+16,6,stone,2,'#00aa00')};
 const tiles=(p,c)=>{poly(p,c,4,SNOW);const [[ax,y0],[bx],[cx,y1],[dx]]=p;x.strokeStyle=C('#00000034','#00b400');x.lineWidth=2.5;for(let y=y0+12,n=0;y<y1-4;y+=12,n++){const k=(y-y0)/(y1-y0),l=ax+(dx-ax)*k,r=bx+(cx-bx)*k;x.beginPath();x.moveTo(l+3,y);x.lineTo(r-3,y);for(let i=l+8+(n%2)*10;i<r-4;i+=20){x.moveTo(i,y);x.lineTo(i,Math.min(y1,y+8))}x.stroke()}};
 const chimney=(a,b,w,h)=>{box(a,b,w,h,'#8a4a3a',4);x.strokeStyle=C('#00000030');x.lineWidth=2;for(let y=b+12;y<b+h;y+=12){x.beginPath();x.moveTo(a+2,y);x.lineTo(a+w-2,y);x.stroke()}box(a-4,b-8,w+8,11,'#b9a08c',4,SNOW)};
 const eaves=(a,b,ridge,eave,wall,roof)=>{box(a,eave,b-a,1560-eave,wall);tiles([[a+16,ridge],[b-16,ridge],[b+10,eave],[a-10,eave]],roof);box(a-12,eave-2,b-a+24,8,'#6d6a68',3)};
 const gable=(a,b,apex,eave,wall,roof)=>{const m=(a+b)/2;poly([[a,1560],[a,eave],[m,apex],[b,eave],[b,1560]],wall);poly([[m,apex-14],[b+16,eave+10],[b+4,eave+20],[m,apex+10]],roof,4,SNOW);poly([[m,apex-14],[a-16,eave+10],[a-4,eave+20],[m,apex+10]],roof,4,SNOW)};
 const beams=ls=>{x.strokeStyle=C('#4d3225');x.lineWidth=9;x.beginPath();ls.forEach(([a,b,c,d])=>{x.moveTo(a,b);x.lineTo(c,d)});x.stroke()};
 const tree=(a,b,r)=>{const bl=[[0,0,1],[-.75,.35,.72],[.75,.3,.76],[-.3,-.5,.7],[.4,-.45,.66],[0,.7,.85]];x.fillStyle=x.strokeStyle=C(INK);bl.forEach(([u,v,k])=>{x.beginPath();x.arc(a+u*r,b+v*r,k*r+4,0,7);x.fill()});bl.forEach(([u,v,k])=>{x.beginPath();x.arc(a+u*r,b+v*r,k*r,0,7);x.fillStyle=C('#3f5a3f','#004c00');x.fill()});x.save();x.beginPath();bl.forEach(([u,v,k])=>{x.moveTo(a+u*r+k*r,b+v*r);x.arc(a+u*r,b+v*r,k*r,0,7)});x.clip();bl.slice(0,5).forEach(([u,v,k])=>{x.beginPath();x.arc(a+u*r-r*.14,b+v*r-r*.22,k*r*.7,0,7);x.fillStyle=C('#587751','#00c000');x.fill()});x.restore()};
 return {C,SNOW,poly,box,win,tiles,chimney,eaves,gable,beams,tree}};

/* 1024 × 700 */
export const skyline=mask=>x=>{const {C,SNOW,poly,box,win,eaves,gable,beams,chimney}=kit(x,mask);x.save();x.translate(0,-328);
 gable(206,352,566,640,'#cdbfa8','#84503f');win(264,652,30,44,.45);
 eaves(-20,236,570,644,'#c8b79f','#8f5646');chimney(150,540,24,40);[30,96,162].forEach((a,i)=>win(a,668,30,44,[.5,0,.75][i]));
 /* the church */
 box(336,470,64,400,'#cfc3ab');poly([[328,474],[408,474],[392,436],[344,436]],'#5f8a7a',4,SNOW);poly([[354,436],[382,436],[368,346]],'#5f8a7a');box(350,540,36,44,'#4a4038',3);x.fillStyle=C('#3a3330');x.beginPath();x.arc(368,502,14,0,7);x.fill();x.fillStyle=C('#f5ecd8','#660000');x.beginPath();x.arc(368,502,10.5,0,7);x.fill();
 gable(392,560,552,632,'#d9ceb8','#7d4a3e');win(424,650,28,40,.62);win(494,650,28,40,0);
 eaves(556,748,584,652,'#bcae99','#75504a');chimney(690,556,22,40);[590,650,706].forEach((a,i)=>win(a,672,26,40,[.35,.8,0][i]));
 /* the palace tower */
 box(806,458,64,400,'#e3cd94');[[818,486],[846,486],[818,560],[846,560]].forEach(([a,b],i)=>win(a,b,13,40,[.3,.3,.55,0][i],{frame:'#f3e7c6'}));box(798,446,80,13,'#f0e2bd',4);poly([[800,446],[808,420],[826,404],[850,404],[868,420],[876,446]],'#6b9484',4,SNOW);box(828,378,20,27,'#f0e2bd',3,'#550000');poly([[824,378],[852,378],[838,346]],'#6b9484',4,SNOW);
 gable(888,1050,548,640,'#e4dac6','#87503f');win(952,600,26,32,.7);beams([[896,676,1042,676]]);win(916,692,30,42,0);win(986,692,30,42,.42);
 eaves(730,906,604,668,'#c2b59f','#7a5348');x.restore()};

/* 1024 × 1080 */
export const street=mask=>x=>{const {C,SNOW,poly,box,win,tiles,chimney,eaves,gable,beams,tree}=kit(x,mask);x.save();x.translate(0,-432);
 const T=[.3,0,.55,.75,.4,0,.65,.5,.25,.8,0,.45,.35,.7,0,.6];let n=0;const thr=()=>T[n++%T.length];
 const rows=(a,b,top,cols,count,w,h,o,trim)=>{for(let r=0;r<count;r++){const y=top+r*132;if(trim)box(a-4,y-36,b-a+8,9,trim,3,'#00aa00');for(let c=0;c<cols;c++)win(a+(b-a)*(c+.5)/cols-w/2,y,w,h,thr(),o)}};
 /* yellow house */
 chimney(250,664,38,70);eaves(-40,318,700,806,'#dcc59c','#a6573f');
 [[96,0],[214,1]].forEach(([m])=>{poly([[m-38,790],[m-38,738],[m,706],[m+38,738],[m+38,790]],'#dcc59c');poly([[m,692],[m+52,738],[m+42,750],[m,714],[m-42,750],[m-52,738]],'#8c4735',4,SNOW);win(m-17,744,34,36,thr())});
 rows(0,318,858,3,5,40,64,{stone:'#b5705a',frame:'#f0e6d2'},'#b5705a');
 /* half-timbered house */
 gable(334,596,604,776,'#efe5d0','#8f4b39');beams([[388,740,542,740],[414,704,516,704],[465,640,465,704]]);
 for(let y=776;y<1500;y+=132){beams([[334,y,596,y],[334,y+16,596,y+16],[334,y,334,y+132],[596,y,596,y+132],[465,y+16,465,y+132],[340,y+124,374,y+16],[590,y+124,556,y+16]])}
 win(448,652+64,34,40,.6);rows(352,578,822,2,5,40,60,{shut:'#5d7360',frame:'#f3ead6'});
 /* salmon house with a slate roof */
 chimney(958,676,36,70);tiles([[640,712],[1060,712],[1080,806],[606,806]],'#5b6472');[[704],[824],[944]].forEach(([m])=>{box(m-26,736,52,64,'#e6d8bf',4);poly([[m-34,738],[m+34,738],[m,714]],'#47505d',4,SNOW);win(m-15,748,30,44,thr())});
 box(614,806,440,760,'#c58c74');box(604,800,460,16,'#e6d8bf',4,SNOW);rows(614,1054,862,4,5,42,68,{stone:'#e6d8bf',frame:'#f0e6d2'},'#e0cfb2');
 box(700,1060,150,10,'#3a3a3f',3,SNOW);x.strokeStyle=C('#2a2a2e');x.lineWidth=4;for(let a=704;a<850;a+=13){x.beginPath();x.moveTo(a,1022);x.lineTo(a,1062);x.stroke()}x.beginPath();x.moveTo(700,1022);x.lineTo(850,1022);x.stroke();
 /* trees and a street lamp */
 tree(312,1096,74);tree(926,1130,82);x.strokeStyle=C('#1c1412');x.lineWidth=9;x.beginPath();x.moveTo(604,1560);x.lineTo(604,1040);x.stroke();poly([[586,996],[622,996],[616,1040],[592,1040]],'#f3e6bf',4,'#3c0000');poly([[580,996],[628,996],[604,974]],'#2a2a2e',3,SNOW);x.restore()};
