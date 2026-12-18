// The globe's paper, after old desk globes: tinted coasts, ripples along the shore, rhumb lines from a compass rose, lettered oceans, aged paper.
// Painted on a canvas twice as wide as it is high, so it wraps a sphere: the desk globe and the close-up one both use it.
import { LAND } from './land.js';
/* the Great Lakes, drawn by hand from their coordinates (the land outline leaves lakes out), so Chicago sits on Lake Michigan */
const LAKES = 'M87.9,43.30L89.5,43.40L91.0,43.10L92.4,43.50L93.5,43.55L95.0,43.25L95.4,43.50L95.2,42.60L94.1,42.05L93.0,41.40L91.7,41.60L90.6,42.00L89.2,42.40L87.9,43.20ZM92.5,48.35L93.0,48.35L93.4,48.10L93.7,47.60L93.8,47.00L93.6,46.40L93.5,45.80L93.9,45.20L94.4,44.80L95.0,44.25L94.5,44.10L93.6,44.20L93.0,44.40L92.4,45.10L92.2,45.60L92.5,46.20L92.1,46.80L92.2,47.60L92.4,48.10ZM96.0,44.10L96.4,43.90L97.5,43.90L98.5,44.10L99.3,44.10L100.0,44.70L99.8,45.40L98.7,45.20L98.3,45.70L98.3,46.40L97.6,47.00L97.4,46.40L96.6,46.00L96.7,45.20L96.0,44.60L95.3,44.20ZM96.6,48.30L97.2,48.40L98.4,48.50L99.5,48.00L100.6,47.40L101.1,47.10L100.2,47.15L99.0,47.40L98.0,47.70L96.9,48.00ZM100.2,46.75L101.1,46.70L102.4,46.75L103.4,46.50L103.7,45.90L103.0,45.90L102.0,46.00L101.0,46.15L100.4,46.40Z';
export const paintEarth = (x, w, h) => {const lakes=new Path2D(LAKES);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;x.save();x.scale(w/360,h/180);x.lineJoin=x.lineCap='round';
 const land=new Path2D(LAND),ice=new Path2D();ice.moveTo(0,180);for(let a=0;a<=360;a+=6)ice.lineTo(a,167+2.2*Math.sin(a*.09)+1.4*Math.sin(a*.23));ice.lineTo(360,180);ice.closePath();
 const blots=(n,c,r0,r1,a)=>{x.fillStyle=c;for(let k=0;k<n;k++){x.globalAlpha=a*(.4+.6*rnd());x.beginPath();x.arc(rnd()*360,rnd()*180,r0+rnd()*(r1-r0),0,7);x.fill()}x.globalAlpha=1};
 /* sea, mottled */
 x.fillStyle='#4f7b93';x.fillRect(0,0,360,180);blots(700,'#5f8ba0',1,7,.22);blots(500,'#3f6680',1,6,.16);
 /* ripples along every shore, fading out to sea */
 [[5.2,'#86aec0',.22],[3.4,'#8fb6c7',.32],[1.8,'#9cc0cf',.5]].forEach(([lw,c,a])=>{x.globalAlpha=a;x.strokeStyle=c;x.lineWidth=lw;x.stroke(land);x.stroke(ice)});x.globalAlpha=1;
 /* rhumb lines and two small compass roses */
 const rose=(cx,cy,r)=>{x.strokeStyle='#e9dfc633';x.lineWidth=.22;x.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8;x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r*3,cy+Math.sin(a)*r*3)}x.stroke();
  x.fillStyle='#efe6cf';x.strokeStyle='#191714';x.lineWidth=.3;for(let k=0;k<8;k++){const a=k*Math.PI/4,l=k%2?r*.55:r,b=a+Math.PI/2;x.beginPath();x.moveTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.lineTo(cx+Math.cos(b)*r*.16,cy+Math.sin(b)*r*.16);x.lineTo(cx-Math.cos(b)*r*.16,cy-Math.sin(b)*r*.16);x.closePath();x.globalAlpha=k%2?.65:.9;x.fill();x.stroke()}x.globalAlpha=1;x.beginPath();x.arc(cx,cy,r*.22,0,7);x.fillStyle='#b3261e';x.fill();x.stroke()};
 rose(150,118,6);rose(28,104,5);
 /* graticule: equator, tropics, meridians */
 x.strokeStyle='#efe6cf55';x.lineWidth=.28;x.beginPath();for(let k=1;k<6;k++){x.moveTo(0,k*30);x.lineTo(360,k*30)}for(let k=0;k<12;k++){x.moveTo(k*30,0);x.lineTo(k*30,180)}x.stroke();
 x.setLineDash([1.2,1]);x.strokeStyle='#efe6cf70';x.beginPath();[66.56,113.44].forEach(y=>{x.moveTo(0,y);x.lineTo(360,y)});x.stroke();x.setLineDash([]);x.strokeStyle='#efe6cf90';x.lineWidth=.45;x.beginPath();x.moveTo(0,90);x.lineTo(360,90);x.stroke();
 /* oceans, lettered */
 x.fillStyle='#efe6cfa8';x.textAlign='center';[['Atlantic Ocean',150,98,5.6],['Pacific Ocean',40,96,6.4],['Pacific Ocean',338,92,6.4],['Indian Ocean',258,120,5.2]].forEach(([s,X,Y,n])=>{x.font=`italic 500 ${n}px "Playfair Display Variable",serif`;x.letterSpacing=`${n*.18}px`;x.fillText(s.toUpperCase(),X,Y)});x.letterSpacing='0px';
 /* land: pale inside, a deeper hand-tinted band along the coast, mottled */
 x.save();x.clip(land);x.fillStyle='#b4bf86';x.fillRect(0,0,360,180);blots(900,'#9fb273',.6,4,.35);blots(500,'#d3cb98',.6,3,.3);x.strokeStyle='#8fa865';x.lineWidth=2.6;x.globalAlpha=.75;x.stroke(land);x.globalAlpha=1;x.restore();
 x.fillStyle='#5a87a0';x.fill(lakes);x.strokeStyle='#191714';x.lineWidth=.3;x.stroke(lakes);x.fillStyle='#ece6d8';x.fill(ice);x.strokeStyle='#191714';x.lineWidth=.42;x.stroke(land);x.stroke(ice);x.restore();
 /* aged paper: fine grain, a few foxing spots, and the seams between the twelve gores */
 const im=x.getImageData(0,0,w,h),d=im.data;for(let k=0;k<d.length;k+=4){const n=(rnd()-.5)*22;d[k]+=n;d[k+1]+=n;d[k+2]+=n*.8}x.putImageData(im,0,0);
 x.save();x.scale(w/360,h/180);blots(60,'#8a6a3a',.3,1.6,.12);x.strokeStyle='#19171433';x.lineWidth=.3;x.beginPath();for(let k=0;k<12;k++){x.moveTo(k*30+15,0);x.lineTo(k*30+15,180)}x.stroke();
 const g=x.createLinearGradient(0,0,0,180);g.addColorStop(0,'#5a3e1a2e');g.addColorStop(.18,'#0000');g.addColorStop(.82,'#0000');g.addColorStop(1,'#5a3e1a2e');x.fillStyle=g;x.fillRect(0,0,360,180);x.restore()};
