'use strict';
const assets={};
function loadArt(){return Promise.all(['bosses','kaiju','cover','gear'].map(name=>new Promise((ok,no)=>{let i=new Image;assets[name]=i;i.onload=ok;i.onerror=no;i.src=window.ART?.[name]||'assets/'+name+'.png'})))}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function ring(c,x,y,r,l,color,fill=false,a=0,b=TAU){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=l;c.strokeStyle=color;if(fill){c.fillStyle=fill;c.fill()}c.stroke()}
function line(c,x,y,xx,yy,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function label(c,s,x,y,size,color,align='center',weight=700){
 c.font=weight+' '+size+'px "Microsoft YaHei","PingFang SC",sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y)}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');rect(c,x-r,y-r,2*r,2*r,g)}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function vox(c,g,id,x,y,a,pose,s){
 const w=g==='bosses'?112:56,n=16,k=3,f=((Math.round((a+Math.PI/2)*n/TAU)%n)+n)%n;
 c.imageSmoothingEnabled=false;
 c.drawImage(assets[g],f*w,(id*k+pose)*w,w,w,Math.round(x-w*s*.5),Math.round(y-w*s*.57),w*s,w*s)
}
function armor(c,x,y,w,h,col){
 rect(c,x-2,y-1,w+4,h+4,'#071422');rect(c,x,y+2,w,h,'#314860');rect(c,x,y,w,h-3,col);
 rect(c,x,y,w,2,'#ffffff96');rect(c,x+w-4,y+2,4,h-2,'#15203790');rect(c,x+2,y+h*.56,w-4,2,'#122137b0')
}
function gearSprite(c,id,x,y,a,s,paint=0){
 const f=Math.round(a*32/TAU)&31;
 if(paint&&hue[paint]){c.save();c.filter='hue-rotate('+hue[paint]+'deg)'}
 c.drawImage(assets.gear,f*32,id*32,32,32,Math.round(x-16*s),Math.round(y-16*s),32*s,32*s);if(paint&&hue[paint])c.restore()
}
// Project the initial flight from the socket to the ground trajectory. Use the
// tangent for the trail too. Taper only the last quarter to avoid a sharp kink.
function shotView(q){
 const l=q.launch,d=q.v*q.t;
 if(!l||d>=l.span)return q;
 const u=1-d/l.span,shift=(u<.25?2*u*u:u-.125)/.875;
 const slope=min(1,4*u)/(.875*l.span);
 const vx=cos(q.a)-l.dx*slope,vy=sin(q.a)-l.dy*slope;
 return {x:q.x+l.dx*shift,y:q.y+l.dy*shift,a:Math.atan2(vy,vx),k:q.k,tail:d*len(vx,vy)}
}
function muzzleFlash(c,f,n){
 const dx=cos(f.a),dy=sin(f.a),s=1-n;
 glow(c,f.x,f.y,9+12*s,f.c+'a0');
 for(let i=0;i<4;i++){
   const w=2*Math.ceil((4-i)*s),d=2+i*3*s;
   rect(c,Math.round(f.x+dx*d)-w/2,Math.round(f.y+dy*d)-w/2,w,w,i<2?'#fffcd6':f.c)
 }
}
function pulse(c,f,n){
 // Broken, stepped shock fronts leave hostile telegraphs visually distinct.
 let r=n*f.r,k=Math.ceil(f.r/15)+4;
 c.fillStyle=f.c;
 for(let i=0;i<k;i++){
   const a=i*TAU/k+.27;
   for(let j=0;j<4;j++){
     let b=a+j*.045,l=r*(1-j*.008);
     c.fillRect(Math.round((f.x+cos(b)*l)*.5)*2,Math.round((f.y+sin(b)*l)*.5)*2,2,2)
   }
 }
}
function modelImg(m,q=-1,big=1,paint=0){
 const cv=surface(216,192),c=cv.getContext('2d');
 if(q<0)avatar.portrait(c,m,108,96,202*min(big,1),178*min(big,1),1.1,paint);
 else avatar(c,m,108,135,1.24,0,(q===1?2.05:2.14)*Math.min(big,1.05),q,0,[],paint,false,.48);
 return cv.toDataURL()
}
// Fit the cover's armour to the viewport. Only the empty sky above the
// horns and the wet road underfoot absorb any extra height on tall phones.
function coverArt(c,w,h,titleBottom){
 const im=assets.cover,W=im.width,H=im.height,width=max(w,h*.482),height=width*H/W,x=(w-width)/2;
 const sky=Math.round(H*.225),street=Math.round(H*.81);
 const y=max(titleBottom+4,h*.255)-height*.244;
 const a=Math.round(y+height*sky/H),b=Math.round(y+height*street/H);
 c.save();c.imageSmoothingEnabled=true;c.translate(w,0);c.scale(-1,1);
 c.drawImage(im,0,0,W,sky,x,0,width,a);
 c.drawImage(im,0,sky,W,street-sky,x,a,width,b-a);
 if(b<h)c.drawImage(im,0,street,W,H-street,x,b,width,h-b);
 c.restore()
}
// Inspection uses the same articulated volumes, palette and camera as combat.
const rigAngles=[Math.PI/2,Math.PI,-Math.PI/2,1.09],rigFaces=['正面','侧面','背面','战斗'];
function inspection(c,m,v,paint,q=-1){
 const tone=rigs[m][7];
 rect(c,0,0,360,360,'#0b1829');
 glow(c,180,166,236,tone+'38');
 for(let i=0;i<=360;i+=24){
   rect(c,i,0,1,360,'#77bce315');rect(c,0,i,360,1,'#77bce315')
 }
 for(let i=16;i<350;i+=8){
   const w=i%40?4:9;
   rect(c,0,i,w,1,'#90adca72');rect(c,360-w,i,w,1,'#90adca72')
 }
 for(const x of [17,328])for(const y of [17,328]){
   rect(c,x,y<100?y:y+12,15,3,tone);rect(c,x<100?x:x+12,y,3,15,tone)
 }
 contactShade(c,180,318,80,11);
 avatar.portrait(c,m,180,175,310,282,rigAngles[v],paint,q)
}
function street(d){
 let cv=surface(464,464),c=cv.getContext('2d'),prng=seeded(317+d),color=districts[d][4];
 rect(c,0,0,464,464,districts[d][5]);
 for(let i=0;i<464;i+=29)for(let j=0;j<464;j+=29){
 rect(c,i,j,28,28,prng()>.5?'#0d183022':'#bfdbff08');
 rect(c,i,j,28,1,'#17213436')
 }
 for(let i=0;i<900;i++)rect(c,prng()*464,prng()*464,prng()*9+1,1+prng()*1.2,prng()>.52?'#94c6ed18':'#0b142847');
 for(let j=0;j<4;j++){
 c.save();c.translate(j%2*232,Math.floor(j/2)*232);
 for(let k=0;k<2;k++){for(let i=0;i<5;i++){
 rect(c,0,67+i*23,2,12,'#c9eafa35');rect(c,69+i*23,53,10,3,color+'77')
 }
 for(let i=0;i<6;i++)rect(c,33,-30+i*11,18,5,'#c4e0fe38');c.rotate(Math.PI/2)}
 ring(c,0,0,13,2,'#8699af44','#121c2d6e');
 for(let i=-7;i<=7;i+=4)rect(c,i,-7,1,14,'#93a4bc44');c.restore()
 }
 return cv
}
function building(d,w){
 const cv=surface(180,200),c=cv.getContext('2d'),rng=seeded(w.id+d*55),ww=Math.round(w.w),hh=Math.round(w.h),acc=districts[d][4],top=55-Math.floor(rng()*32),lit=w.id%2?'#66e4ff':acc,forest=[5,6,8].includes(d);
 c.translate(31,84);rect(c,5,0,ww+8,hh+8,'#09112692');rect(c,-7,-5,ww+13,hh+11,'#536178');rect(c,-5,-3,ww+9,hh+7,'#1a2736');
 rect(c,0,top-80,ww,hh+80-top,'#111d2e');
 for(let i=5;i<ww-7;i+=12)for(let j=hh-13;j>hh+top-80;j-=15){rect(c,i,j,9,11,'#091427');rect(c,i+1,j+1,6,6,rng()<.38?lit:'#395574');rect(c,i+1,j+5,7,1,'#101928')}
 armor(c,-2,top-80,ww+4,hh,'#3c5066');rect(c,3,top-76,ww-6,hh-11,'#243349');
 for(let a=10;a<ww-8;a+=6)rect(c,a,top-73,2,hh-15,'#43546a77');
 armor(c,ww*.18,top-89,22,25,'#50617a');ring(c,ww*.18+11,top-78,7,2,'#758297','#1b2536');
 // District skyline: parapets, rain gutters, clipped rooftop equipment.
 rect(c,ww-8,top-73,4,hh-18,'#597087');
 for(let j=0;j<3;j++)rect(c,ww-31,top-67+j*6,16,3,'#708698');
 rect(c,8,top-81+hh,ww-15,3,'#080e1b');
 if(forest){
 for(let i=0;i<11;i++){let x=6+rng()*(ww-9),y=top-70+rng()*(hh-14);rect(c,x-9,y-12,22,19,'#182536');rect(c,x-10,y-14,19,16,acc+'94');rect(c,x-8,y-14,12,4,acc)}
 }else{
 rect(c,ww-14,hh+top-96,19,39,'#081524');rect(c,ww-12,hh+top-94,15,35,lit);
 label(c,['巷','鋼','港','塔','晶','砂','茶','船','林','氷','宙','潮'][d],ww-5,hh+top-78,13,'#12203a');rect(c,ww-10,hh+top-69,10,4,'#101c35');
 glow(c,ww-4,hh+top-76,36,lit+'6b')
 }
 const base=hh+top-80;
 if(d===0||d===6){
   let clr=['#b84c31','#14666e','#85503e','#1f5079'][w.id%4];
   for(let j=0;j<4;j++){
    rect(c,-5+j*2,base-19+j*4,ww+8-j*4,4,j%2?'#22374c':clr);
    rect(c,1,base-18+j*4,ww-13,1,'#9ac3cf83')
   }
   for(let j=0;j<3;j++){
    let x=5+j*(ww-29)/3,y=base+7+j%2*5;
    rect(c,x,y-10,1,11,'#0b1723');rect(c,x-5,y,11,10,'#df3225');
    rect(c,x-3,y-1,7,12,'#ff7628');rect(c,x-2,y+2,5,6,'#ffdb75');rect(c,x,y+11,1,5,'#ff6722');
    glow(c,x,y+5,19,'#ff5d2c71');glow(c,x,hh+5,22,'#ff893531')
   }
   rect(c,10,hh-5,ww-22,6,'#ab4732');rect(c,10,hh-5,ww-22,2,'#ffaf5f')
 }else if([1,5,10].includes(d)){
   for(let j=0;j<2;j++){let x=ww*.55+15*j,y=top-74;
   armor(c,x,y-4,11,30,'#885148');rect(c,x-1,y-5,13,4,'#e9a370');glow(c,x+5,y-4,22,'#ff641f9a')}
   for(let j=3;j<ww-14;j+=12)rect(c,j,hh-3,6,3,'#ffbe56')
 }else if([2,7,9,11].includes(d)){
   for(let j=0;j<3;j++){armor(c,8+j*19,base-37,17,28,['#2c5679','#c35d36','#33757b'][j]);for(let u=0;u<4;u++)rect(c,9+j*19+u*4,base-35,1,19,'#060d2666')}
 }else{
   line(c,ww*.56,base-27,ww*.56,top-81,'#839bad',2);
   ring(c,ww*.56,top-64,12,3,acc);glow(c,ww*.56,top-64,33,acc+'70')
 }
 for(let j=0;j<2;j++){let x=j?ww-6:4;rect(c,x-2,hh-11,4,13,'#172338');dot(c,x,hh-11,3,acc);glow(c,x,hh-11,23,acc+'6a')}
 return cv
}
// The warning strip is the swept area of the boss, including its two end caps.
function chargeLane(c,e){
 const q=e.lunge;if(q)warningStrip(c,q,q.r,clamp(1-q.wind/1.1,0,1),true)
}
function dangerCue(g,boss){
 const q=boss?.lunge;
 if(q&&lineDist(g,boss,{x:q.ex,y:q.ey})<q.r)return '横移躲开冲锋';
 let next;
 for(let w of g.warnings)if(w.t<=w.max&&(!next||w.t<next.t)&&
     !(g.guard>w.t&&w.reason==='敌方火力')&&warningCovers(w,g))next=w;
 if(!next)return '';
 if(next.carrier!=null)return !g.dashWait&&g.mobs.some(m=>m.id===next.carrier&&m.hp>0)?'侧移或冲撞金芯反击':'轨道炮 · 侧移离开火线';
 return ({ray:'横移躲开火线',spot:'离开红圈',ring:'避开红色环带',out:'进入安全圈'})[next.k]
}
function contactShade(c,x,y,w,h){
 const r=Math.round;
 const step=Math.max(1,r(h/5));
 for(let j=-5;j<=5;j++){
   let a=r(w*Math.sqrt(1-(j/5.55)**2));
   rect(c,r(x)-a,r(y)+j*step,2*a,step,'#030c1a5e');
   if(j>-4&&j<4){
     const b=r(a*(.84-.022*j*j));
     rect(c,r(x)-b,r(y)+j*step,2*b,step,'#01091577')
   }
 }
}
// Projected locking pins, then a ground plane impulse. Both views use
// the same two mechanical latch times as the voxels and the sound cues.
function coupling(c,x,y,over,scale,q){
 if(over<=0||over<6.37)return;
 const t=8-over,impact=t-1.16,click=t-.51,color=flareColor(q);
 c.save();c.translate(x,y);c.scale(scale,scale);
 if(click>-.045&&click<.19){
   const f=(click+.045)/.235;
   c.globalAlpha=Math.min(1,(1-f)*1.8);
   for(let s of [-1,1])for(let k=0;k<8;k++){
     let px=s*(41+f*(26+k*5)),py=-19+f*(k-4)*14;
     rect(c,Math.round(px),Math.round(py),s*(10-5*f),k%3===0?5:3,k%2?'#ffad38':'#fff4af')
   }
 }
 // The two latches eject hot flecks in opposite directions. Short exhaust
 // plumes follow the locking rails, then fall away before the landing.
 for(const s of [-1,1]){
   const f=(t-(s<0?.455:.535))/.34;
   if(f<0||f>=1)continue;
   c.globalAlpha=1-f;
   for(let i=0;i<12;i++){
     const dx=27+f*(40+(i*13)%52),dy=-24+(i-6)*7*f+42*f*f;
     rect(c,Math.round(s*dx),Math.round(dy),s*(9-i%6),2+i%3,i%2?color:'#fff6cf')
   }
 }
 if(impact>=0&&impact<.44){
   const f=impact/.44,r=44+93*f*(2-f);
   if(!settings.low){
     c.globalAlpha=.68*(1-f)*(1-f);
     glow(c,0,-10,128,color+'af');
     for(let k=0;k<22;k++){
       const a=TAU*k/22,d=r*(.67+.29*(k%3)),w=3+6*(1-f);
       const px=Math.round(cos(a)*d),py=Math.round(24+sin(a)*d*.37-(30+k%5*6)*sin(f*Math.PI));
       rect(c,px,py,w,w,'#1a2536');rect(c,px,py,w,2,k%2?color:'#fff3c8')
     }
   }
   c.globalAlpha=1-f;
   for(let k=0;k<28;k++){
     let a=TAU*k/28,xx=cos(a),yy=sin(a);
     if(yy<0&&Math.abs(xx)<.62)continue;
     const b=r+(k%3)*9*f;
     rect(c,Math.round(xx*b)-4,Math.round(20+yy*b*.62),8,3,k%2?color:'#fff6be');
     if(k%3===0)rect(c,Math.round(xx*(b+7)),Math.round(17+yy*b*.62-24*sin(f*Math.PI)),4,5,'#ffca6a')
   }
 }
 c.restore()
}
class Renderer{
 constructor(canvas){
 this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.tiles=new Map
 }
 resize(){
 let cv=this.canvas,ratio=Math.min(devicePixelRatio||1,settings.low?1:2,900/cv.clientWidth);
 cv.width=cv.clientWidth*ratio>520?780:390;cv.height=Math.round(cv.clientHeight*cv.width/cv.clientWidth);
 this.W=390;this.H=390*cv.height/cv.width;this.c.setTransform(cv.width/390,0,0,cv.width/390,0,0)
 }
 floorFor(g){
 const key=[g.trip.ver,g.seed,g.d,!!g.trip.ruins].join('/');
 if(this.surfaceKey!==key){
   this.bg=g.trip.ver>=2?cityFloor(g):street(g.d);this.surfaceKey=key
 }
 return this.bg
 }
 // A single slow image upload must not make the screen flicker. Drop cosmetic
 // layers only after sustained load, then require two seconds of headroom.
 sampleCost(ms){
   if(settings.low||!(ms>=0)||ms>250)return;
   if(!this.trimEffects){
     this.pressure=max(0,this.pressure+(ms>19?2:-1));
     if(this.pressure>=24){this.trimEffects=true;this.calm=0}
   }else{
     this.calm=ms<12?this.calm+1:max(0,this.calm-5);
     if(this.calm>=120){this.trimEffects=false;this.pressure=0}
   }
 }
 reset(g){
 this.pressure=0;this.calm=0;this.trimEffects=false;
 this.tiles.clear();this.floorFor(g);this.cx=g.x;this.cy=g.y;this.lastFrame=g.frame;this.resize()
 }
 // Draw just this obstacle into a reusable buffer. Cut away only pixels under
 // the current armour silhouette. Roofs, eaves and neighbours stay opaque.
 cover(art,x,y,w,h,g,sprite){
   const c=this.worldCtx;
   x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
   if(!sprite||x>g.x+150||x+w<g.x-150||y>g.y+95||y+h<g.y-160){
     c.drawImage(art,x,y,w,h);return
   }
   const sw=w,sh=h;
   if(!this.cut||this.cut.width<sw||this.cut.height<sh)
     this.cut=surface(max(400,sw),max(416,sh));
   const a=this.cut.getContext('2d');
   a.save();a.imageSmoothingEnabled=false;
   a.clearRect(0,0,sw,sh);a.drawImage(art,0,0,sw,sh);
   const s=sprite.size,dx=sprite.x-x,dy=sprite.y-y;
   a.globalCompositeOperation='source-atop';a.drawImage(sprite.silhouette(),dx,dy,s,s);
   a.globalCompositeOperation='destination-out';a.globalAlpha=.46;
   a.drawImage(sprite.art,dx,dy,s,s);
   a.restore();
   c.drawImage(this.cut,0,0,sw,sh,x,y,w,h)
 }
 draw(g,input,stick){
 // One logical pixel grid across the street, weapons and the animated hull.
 // UI is rendered after the single nearest-neighbour upscale.
 const lean=settings.low||this.trimEffects;
 const W=this.W,H=this.H;
 if(!this.world||this.world.height!==Math.ceil(H)){
   this.world=surface(W,Math.ceil(H));this.worldCtx=this.world.getContext('2d')
 }
 let c=this.worldCtx,t=g.t,col=g.color,accent=districts[g.d][4];
 c.clearRect(0,0,W,Math.ceil(H));
 const frames=clamp(g.frame-this.lastFrame,1,6);this.lastFrame=g.frame;
 this.cx+=(g.x+input.x*19-this.cx)*(1-.885**frames);this.cy+=(g.y+input.y*31-this.cy)*(1-.88**frames);
 let X=W/2-this.cx,Y=H*.446-this.cy;
 const age=8-g.over,impact=fusionKick(g.over),body=fusionShape(g.over);
 if(settings.shake&&g.active){
   const jolt=impact*6+max(0,1-Math.abs(age-.51)/.085)*2.5;
   X+=cos(age*105)*jolt;Y+=sin(age*88)*jolt
 }
 if(settings.shake&&g.frame-g.kickAt<6){const lag=g.frame-g.kickAt,d=(lag<2?-1:1)*(6-lag)*.39;X+=cos(g.kickAngle)*d;Y+=sin(g.kickAngle)*d}
 if(g.hurt>.42&&!g.trip.job?.ride&&settings.shake){X+=cos(t*121)*2.8;Y+=sin(t*108)*3}
 c.save();
 if(settings.shake&&g.active&&age<1.53){
   const focus=1+.085*fusionCurve(age,0,.44)-.14*fusionCurve(age,.55,1.08)+.055*fusionCurve(age,1.14,1.51)+impact*.062;
   const ax=g.x+X,ay=g.y+Y;
   c.translate(ax,ay);c.scale(focus,focus);c.translate(-ax,-ay)
 }
 X=Math.round(X);Y=Math.round(Y);
 c.translate(X,Y);c.imageSmoothingEnabled=false;
 if(g.trip.ver>=2)c.drawImage(this.bg,-LIMIT,-LIMIT,LIMIT*2,LIMIT*2);else for(let x=Math.floor(-X/464)*464;x<W-X;x+=464)for(let y=Math.floor(-Y/464)*464;y<H-Y;y+=464)c.drawImage(this.bg,x,y);
 for(let i of [-1,1]){
 let z=i<0?-LIMIT-800:LIMIT;
 rect(c,z,-1900,800,3800,'#060d20ca');rect(c,-1900,z,3800,800,'#060d20ca');
 line(c,i*LIMIT,-LIMIT,i*LIMIT,LIMIT,accent,3);line(c,-LIMIT,i*LIMIT,LIMIT,i*LIMIT,accent,3)
 }
 // The street lights switch to emergency power, then the sky warms before extraction.
 if(!lean&&!g.practice){
   const phase=min(1,max(0,(t-73)/12)),dawn=min(1,max(0,(t-210)/21));
   c.save();c.globalAlpha=phase*(1-dawn);rect(c,-X,-Y,W,H,'#170d40'+'46');
   c.globalAlpha=dawn;rect(c,-X,-Y,W,H,'#f76e2320');
   const red=g.frame-g.alarm;
   if(red>=0&&red<293){c.globalAlpha=.48+.22*sin(red*.14);for(const side of [-1,1])glow(c,g.x+side*183,g.y+sin(red*.037)*125,210,'#ff361a85')}
   c.globalAlpha=1;
   streetAir(c,g,X,Y,W,H);
   c.restore()
 }
 // One shared contact plane, not simulation order. Never reorder the live
 // arrays: target selection, replay and checkpoint state rely on their order.
 const feet=avatar.groundY(g),depth=[],raise=(y,paint)=>depth.push({y,paint,index:depth.length});
 let sprite=null;
 terrainArt(c,g,false,raise);
 const visible=p=>p.x+X>-130&&p.x+X<W+100&&p.y+Y>-150&&p.y+Y<H+100;
 for(let w of g.walls){
 if(w.x+w.w+X < -48 || w.x+X>W+62||w.y+w.h+Y< -54||w.y+Y>H+148)continue;
 if(w.kind===5)continue;
 const front=w.y+w.h;
 const landmark=g.trip.ruins?.find(p=>!p.done&&p.wall.x===w.x&&p.wall.y===w.y);
 if(landmark){
   const art=siteImage(g,landmark),width=Math.round(max(93,w.w+17)),height=Math.round(min(190,width*art.height/art.width));
   const cx=Math.round(w.x+w.w*.5),ink=siteTypes[landmark.k][2];
   contactShade(c,cx,front-12,width*.55,24);
   if(!lean)glow(c,cx,front-height*.54,width*.93,ink+'65');
   raise(front,()=>this.cover(art,cx-width*.5,front-height+4,width,height,g,sprite));continue
 }
 if(w.kind===6||w.kind===7){
   raise(front,()=>this.cover(localModel(w.kind===6?'tea':'ship'),w.x,w.y-6,w.w,w.h+7,g,sprite));continue
 }
 if(w.kind!=null){
   verge(c,g,w,raise);
   const cx=w.x+w.w/2,cy=w.y+w.h;
   const art=townProp(g.d,w.kind,w.id%(g.d===0||g.d===6?5:3));
   const width=w.w+19,height=min(w.h+80,max(w.h+12,Math.round(art.height*width/art.width)));
   contactShade(c,cx+3,cy-w.h*.32,w.w*.56,w.h*.40);
   if(!lean){
     glow(c,cx,cy-10,width*.6,accent+'32');
     if(g.d===0&&w.kind!==2&&w.kind!==3)for(let n of [-1,1])glow(c,cx+n*width*.24,cy-24,31,'#ff742851')
   }
   raise(front,()=>this.cover(art,Math.round(cx-width/2),Math.round(cy-height+3),width,height,g,sprite));
   continue
 }
 if(!this.tiles.has(w))this.tiles.set(w,building(g.d,w));
 raise(front,()=>this.cover(this.tiles.get(w),Math.round(w.x)-31,Math.round(w.y)-84,180,200,g,sprite))
 }
 c.globalAlpha=1;
 if(!lean){
 c.globalCompositeOperation='screen';
 let day=g.d===0||g.d===2||g.d===7;
 glow(c,90-X,145-Y,240,accent+'28');
 glow(c,343-X,467-Y,260,'#2d81fc2b');
 if(day||g.d===9||g.d===11){
 for(let n=1;n<=63;n++){
  let x=(n*131+X*.31+1200-t*31)%420;if(x<0)x+=420;
  let y=(Y*.36+2200+n*n*113+(day?t*460:t*39))%(H+25);
  if(day)line(c,x-X,y-Y,x-X-1,y-Y+8,'#afd9ff44',.7);
  else rect(c,Math.round(x-X),Math.round(y-Y),2,2,'#bcf3ff7d')
 }
 }
 c.globalCompositeOperation='source-over';
 }
 for(let z of g.zones)if(visible(z)){
   footprint(c,z.x,z.y,z.r,z.c+'2b');tilesAround(c,z.x,z.y,z.r,z.c+'99',24,1,3)
 }
 prototypeField(c,g,raise);
 if(g.relay&&visible(g.relay))rescueSite(c,g,raise);
 if(g.trip.job)fieldMotion(c,g,X,Y,W,H,raise);
 paintFront(c,g,raise);
 const bay=g.raid?.crate;
 if(bay&&visible(bay)){
   const x=Math.round(bay.x),y=Math.round(bay.y),ink='#73efff';
   footprint(c,x,y,29,'#06374dc9');tilesAround(c,x,y,28,ink,12,3,5);
   raise(y+7,()=>{
     glow(c,x,y-13,39,'#34c6ff83');
     rect(c,x-20,y-6,40,13,'#07182c');rect(c,x-17,y-3,34,6,'#3c6988');
     for(let j of [-16,10]){rect(c,x+j,y-13,6,16,'#5886a9');rect(c,x+j,y-13,6,4,ink)}
     drawFit(c,graftArt(bay.part),x,y-17+Math.round(2*sin(t*6)),39,38)
   })
 }
 if(!g.practice)ruinField(c,g,raise,visible);
 if(!g.practice)for(const p of g.trip.sites)if(visible(p)||p.k==='job'&&g.d===7)paintPlace(c,g,p,t,raise);
 for(let a of g.gems)if(visible(a)){
 gearSprite(c,a.v>1?40:39,a.x,a.y+1.3*sin(t*4+a.x),t*1.7+a.x,a.v>1?1.8:1.24)
 }
 const charging=g.boss;if(charging?.lunge)chargeLane(c,charging);
 for(const w of g.warnings)if(w.t<=w.max)impactZone(c,w);
 for(let e of g.mobs){
 if(!visible(e))continue;
 if(e.wait>0){
   entryPads(c,e);
   if(e.core)tilesAround(c,e.x,e.y,26,'#ffdc66',20,1-e.wait/.85,4);
   continue
 }
 let x=e.x,y=e.y;
 if(g.frame-e.recoilAt<7){
   const k=e.recoilPower*min(1,(7-g.frame+e.recoilAt)/5);x+=Math.round(k*cos(e.recoilA));y+=Math.round(k*sin(e.recoilA))
 }
 contactShade(c,x,y+7,e.r*1.28,e.r*.65);
 if(e.rime>g.frame)tilesAround(c,e.x,e.y,e.r+2,'#90e7ff',9,1,3);
 if(e.blockade&&g.frame-g.alarm<330){
   for(let j=0;j<3;j++)for(const s of [-1,1])rect(c,x-2+s*j*3,y-16-j*2,4,3,j?'#ff8051':'#fff4a8')
 }
 if(g.raid&&!g.raid.won&&e.raid===g.raid.start){
   for(const s of [-1,1]){
     rect(c,x+s*(e.r+4)-2,y-4,4,9,'#f59542');rect(c,x+s*(e.r+4)-2,y-6,4,3,'#ffedb5')
   }
 }
 if(e.elite)tilesAround(c,x,y,e.r+5,e.boss?'#ff6246':'#ffbe51',e.boss?28:14,1,4);
 raise(y+7,()=>{
 if(e.core){
   const bob=sin(t*7)*1.6;
   glow(c,x,y-10,43,'#ff9b1680');
   drawFit(c,reactorCarrier(e.a),x,y-8+bob,48,48);
   const Y=Math.round(y-37+bob);
   if(e.battery&&g.warnings.some(w=>w.carrier===e.id)){
     for(let n=-1;n<=1;n+=2){
       const x0=Math.round(x)+n*22;
       rect(c,x0-3,Y+11,7,18,'#261819');
       rect(c,x0-2,Y+12,5,13,'#f85732');
       rect(c,x0-1,Y+13,3,5,'#fff7a1')
     }
   }
   for(const s of [-1,1])for(let i=0;i<5;i++){
     rect(c,Math.round(x)+s*i*2-2,Y-i,4,5,'#451d0d');
     rect(c,Math.round(x)+s*i*2-2,Y-i,4,3,'#ffdf65')
   }
   if(e.hp<e.maxhp){rect(c,x-13,y+16,26,4,'#0b1728');rect(c,x-12,y+17,24*e.hp/e.maxhp,2,'#ffbc43')}
   return
 }
 if(e.flash>.022&&!lean)c.filter=e.flash>.058?'brightness(2.4)':'brightness(1.45)';
 if(e.boss&&e.castEnd>g.frame){
   tilesAround(c,x,y,48,'#ff845c',30,1-(e.castEnd-g.frame)/(e.castEnd-e.castAt),5);
   for(const s of [-1,1])for(let j=0;j<3;j++)rect(c,Math.round(x+s*(48+j*3))-2,Math.round(y-15+j*5),4,7,e.plate?'#ffd877':'#fff4d5')
 }
 if(e.wardEnd>g.frame)tilesAround(c,x,y,e.r+5,'#7ce7ff',16,1,3);
 if(e.role){
   const jump=e.jump?sin(Math.PI*e.jump/67):0,bob=e.role===6?5+3*sin(t*6):0;
   const px=x,py=y;
   drawFit(c,squadSprite(e),px,py-9-bob-30*jump,e.r*3.3,e.r*3.3);
   if(g.frame-e.tell<66&&dist(g,e)>85)tagPlate(c,squads[e.role],px,py-37-30*jump,'#ffeab8',11)
 }else vox(c,e.boss?'bosses':'kaiju',e.boss?g.d:e.type,x,y+(e.type===8?10:0),-e.a,e.stun>0?2:Math.floor(t*5)%2,e.boss?1.37:e.elite?2:1.29);c.filter='none';
 if(e.legend)tagPlate(c,'遗迹守卫',x,y-52,'#f4c1ff',12);
 if(e.donor!=null){
   const ink=graftBook[e.donor][2];
   glow(c,x+11,y-15,27,ink+'95');drawFit(c,graftArt(e.donor),x+11,y-15,32,35);
   if(dist(g,e)>82)tagPlate(c,'可拆 · '+graftBook[e.donor][0],x,y-50,ink,11)
 }
 if(!e.boss&&(e.hp<e.maxhp||e.elite)){rect(c,x-8,y-e.r-13,16,3,'#3d1d32');rect(c,x-8,y-e.r-13,16*e.hp/e.maxhp,2,'#ff765b')}
 })
 }
 powerVisuals(c,g,raise);
 for(const shot of g.shots){
 const q=shotView(shot);
 raise(shot.y,()=>{
 if(shot.hops!=null){
   glow(c,q.x,q.y,17,shot.hops?'#ff732aa6':'#ffc4568a');
   gearSprite(c,16,q.x,q.y,t*7,1.2);rect(c,Math.round(q.x)-3,Math.round(q.y)-4,5,3,'#ffffbc');return
 }
 if(shot.form!=null){formRound(c,shot,q);return}
 if(q.k==='lantern'){glow(c,q.x,q.y,19,'#ff8d369e');drawFit(c,localModel('lamp'),q.x,q.y,24,24);return}
 let cc=shot.graft!=null?graftBook[shot.graft][2]:shot.child!=null?(shot.child===3?'#ff782f':'#93eaff'):
   q.k==='fire'||q.k==='seek'?'#ffad50':q.k==='ice'?'#d1f9ff':col;
 if(q.k==='return')gearSprite(c,g.m===0?33:28,q.x,q.y,t*12,1.5,g.challenge?0:profile.paint);
 else{
   // Stepped tracers, with the silhouette aligned to the current velocity.
   const vx=cos(q.a),vy=sin(q.a);
   for(let i=q.tail==null?5:min(5,Math.floor(q.tail/3));i>=0;i--){
     const w=q.k==='fire'?12-i*2:i<2?5:3;
     rect(c,Math.round(q.x-i*3*vx-w*.5),Math.round(q.y-i*3*vy-w*.5),w,w,i>3?cc+'77':i>1?cc+'c4':cc)
   }
 if(shot.graft!=null||shot.child!=null){
   const ice=shot.graft===2||shot.child===2||shot.child===11;
   const long=ice||shot.graft===1;
   for(let j=0;j<(long?9:5);j++){
     const size=long?max(2,5-(j>>1)):j===4?4:6;
     const x=Math.round(q.x-vx*j-size/2),y=Math.round(q.y-vy*j-size/2);
     rect(c,x,y,size,size,j<2?'#fffdef':cc)
   }
 }else if(q.k==='seek')gearSprite(c,37,q.x,q.y,Math.PI/2-q.a,1.4);
   else if(q.k==='spool')gearSprite(c,38,q.x,q.y,t*12,1.45);
   else if(q.k==='hammer')gearSprite(c,16,q.x,q.y,t*10,1.35);
   else{
     let r=q.k==='fire'?3:1.5;
     rect(c,Math.round(q.x-r),Math.round(q.y-r),2*r,2*r,'#fffdeb')
   }
 }
 })
 }
 for(const p of g.devices||[]){
   if(!['mag','mine','turret','fence','saw'].includes(p.kind)||p.kind!=='mag'&&p.due>g.frame)continue;
   raise(p.y+8,()=>deviceSprite(c,p,g.frame))
 }
 for(let f of g.effects){
 if(f.kind==='muzzle'||f.kind==='recover')continue;
 raise(f.kind==='beam'||f.kind==='strike'||f.kind==='reversal'?feet-.01:f.y,()=>{
 let n=1-f.t/f.max;c.globalAlpha=1-n;
 if(f.kind==='reversal')returnSalvo(c,f,n);
 if(f.kind==='impact')strikeSprite(c,f,n);
 if(f.kind==='arc')cableArc(c,f,n);
 if(f.kind==='drive'){
   const dx=cos(f.a),dy=sin(f.a);
   for(const side of [-1,1]){
     const k=side*(16+10*n),x=f.x-dy*k,y=f.y+dx*k+9;
     stitches(c,x,y,x-15*dx,y-15*dy,4,f.c);
     rect(c,Math.round(x),Math.round(y),3,3,'#e0ffff')
   }
 }
 if(f.kind==='beam')f.wire?cableArc(c,f,n):powerBeam(c,f,n);
 if(g.trip.power)powerEffect(c,f,n);
 if(f.kind==='strike')strikeArt(c,f,n);
 if(f.kind==='ring')pulse(c,f,n);
 if(f.kind==='pop'){
 let b=Math.ceil((1-n)*7);
 rect(c,f.x-b*1.6,f.y-b,b*3.2,b*2,'#ffa54c');rect(c,f.x-b,f.y-b*1.5,2*b,b*3,'#ffdc7c');rect(c,f.x-b*.5,f.y-b*.5,b,b,'#ffffe1');
 for(let k=0;k<(lean?3:8);k++){let a=k*2.4+f.x,r=f.r*n*(1-k*.048);rect(c,f.x+cos(a)*r,f.y+sin(a)*r,4,4,k%2?'#fff7a5':f.c)}
 }
 c.globalAlpha=1
 })
 }
 glow(c,g.x,g.y,61+body*35,col+(g.active?'93':'4d'));
 if(g.active)glow(c,g.x,g.y+9,40,'#ffb73336');
 contactShade(c,g.x,feet,34+16*body,11+9*body);
 raise(feet,()=>{
 if(g.active&&age<1.46){
   const tension=fusionCurve(age,0,.21)*(1-fusionCurve(age,.91,1.44));
   rect(c,-X,-Y,W,H,'rgba(3,9,23,'+(.32*tension)+')');
   if(!lean){
     c.globalAlpha=tension;
     glow(c,g.x,g.y-21,104,flareColor(g.route)+'98');
     for(let i=0;i<23;i++){
       const a=i*2.4,r=182-135*((age*1.94+i*.327)%1);
       let dx=cos(a),dy=sin(a);
       for(let j=0;j<6;j++)rect(c,Math.round(g.x+dx*(r+j*3)),Math.round(g.y-10+dy*(r+j*3)),2,2,j<2?'#fffbcb':'#a8eaff75')
     }
     c.globalAlpha=1
   }
 }
 if(impact)glow(c,g.x,g.y-12,150*impact+10,'#ffcb7399');
 sprite=avatar(c,g.m,g.x,combatY(g),g.aim,combatPose(g),combatScale(g),g.route,g.over,g.arm,g.challenge?0:profile.paint,g.level>=2,t,g.salvo,g,lean);
 for(const f of g.effects)if(f.kind==='recover'){
   const v=f.t/f.max,dx=g.x+(f.x-g.x)*v,dy=g.y+(f.y-g.y)*v-64*sin(v*Math.PI);
   glow(c,dx,dy,37,f.c+'90');drawFit(c,graftArt(f.id),dx,dy,32,38)
 }
 coupling(c,g.x,combatY(g),g.over,1,g.route);
 if(g.braceUntil>g.frame){
   const hot=g.clutchAt===g.comboAt,cy=combatY(g),wide=body*14+48;
   for(let i=0;i<16;i++){
     const a=TAU*i/16+t*1.8,dx=Math.round((g.x+cos(a)*wide)/2)*2,dy=Math.round((cy+sin(a)*wide*.84)/2)*2;
     rect(c,dx-3,dy-3,8,8,'#0d263d');rect(c,dx-2,dy-2,5,5,hot?'#ffbb46':'#5affd7');
     rect(c,dx-2,dy-2,4,2,'#fcffff')
   }
 }
 for(const f of g.effects)if(f.kind==='muzzle'&&avatar.exposed(g,f))muzzleFlash(c,f,1-f.t/f.max);
 const counterAge=g.t-g.lastDodge;
 if(counterAge>=0&&counterAge<.48){
   c.save();c.globalAlpha=1-counterAge/.48;
   for(let s of [-1,1])for(let j of [0,1,2]){
     let x=g.x+s*(48+j*8+counterAge*99),y=g.y-24+j*11;
     rect(c,x,y,s*(19+j*3),3,j===0?'#f7fff3':'#80ffed')
   }
   c.restore()
 }
 if(g.heat>0)glow(c,g.x,g.y,86,col+'28');
 if(g.dash){
   const dx=cos(g.dir),dy=sin(g.dir);
   for(const s of [-1,1])for(let j=0;j<8;j++){
     const u=48-3*j,v=s*(4+4*j);
     rect(c,Math.round(g.x+dx*u-dy*v)-2,Math.round(g.y+dy*u+dx*v)-8,6,5,j<3?'#fff9ca':'#6bfff7')
   }
 }
 });
 depth.sort((a,b)=>a.y-b.y||a.index-b.index);
 const coveredProp=(art,x,y,w,h)=>{
   const z=min(w/art.width,h/art.height),a=Math.round(art.width*z),b=Math.round(art.height*z);
   this.cover(art,Math.round(x-a/2),Math.round(y-b/2),a,b,g,sprite)
 };
 for(const v of depth)v.paint(coveredProp);
 c.restore();
 this.c.save();this.c.imageSmoothingEnabled=false;
 this.c.drawImage(this.world,0,0,W,Math.ceil(H));this.c.restore();
 if(g.practice)trialFrame(g,this.canvas);this.hud(g,W,H,X,Y,stick)
 }

 hud(g,W,H,X,Y,stick){
 let c=this.c,top=Math.round(safeTop()),e=g.boss,t=g.t;
 instruments(c,g,W,H,top);
 if(e){
   const weak=e.weak>.16;
   trim(c,45,top+77,300,35,'#231420f5',weak?'#ffc761':'#c86448');
   const casting=e.castEnd>g.frame,phase=['Ⅰ','Ⅱ','Ⅲ'][e.band||0];
   const status=casting?orders[g.d][0]+' · '+(g.dashWait?'避开红区':'冲撞打断'):weak?'弱点暴露　伤害 +25%':'击败 '+districts[g.d][1];
   label(c,phase+'　'+status,195,top+93,13,casting?'#ffbd7d':weak?'#ffda72':'#ffd4bf');
   meter(c,55,top+99,280,7,e.hp/e.maxhp,weak?'#ffc665':'#ff6346',10);
   for(const px of [145,245])rect(c,px,top+98,2,9,'#fff1cf');
   if(casting)meter(c,55,top+107,280,3,(e.castEnd-g.frame)/(e.castEnd-e.castAt),'#ffdd67',1)
 }
 let msg=g.noteT>0?g.note:'';
 if(!msg&&!g.dashes&&!g.practice&&t>4&&t<7.6)msg='移动中松手，再快速推满摇杆冲刺';
 if(g.raid&&!g.raid.won&&g.frame-g.raid.start>152){
   const sec=Math.ceil((900-g.frame+g.raid.start)/60);
   msg='围攻  '+sec+'秒　橙标 '+g.raid.marks+'/'+g.raid.goal+'　奖励过载'
 }
 if(g.active&&msg.startsWith('过载合体')&&g.route>=0)msg='过载合体　/　'+formNames[g.route];
 if(g.active&&!msg&&g.over>=5.4)msg=routes[g.route][3];
 if(!g.practice&&!g.mod&&g.t>=110&&dist(g,g.work)<52)msg='正在改装  '+Math.round(g.task/3*100)+'%';
 const near=!g.practice&&g.trip.sites.find(p=>(!p.done||p.k==='gate')&&dist(g,p)<57&&(p.k!=='drop'||t>=150));
 if(near&&!msg){
   if(near.k==='gate'&&g.trip.warp<=0)msg=g.moving?'松手停留 1 秒跃迁':'跃迁中  '+Math.floor(100*near.progress)+'%';
   if(near.k==='radio')msg='接通信标  '+Math.floor(100*near.progress)+'%';
   if(near.k==='vault'&&g.trip.keys<2)msg=siteTip(g,near);
   if(near.k==='work'&&t<110)msg='改装站 · '+clock(110-t)+' 后开放';
   if(near.k==='guard'&&near.clear)msg='靠近拾取 · 伤害 +10%';
 }
 const danger=dangerCue(g,e);
 const stay=!danger&&g.warnings.some(w=>w.k==='out'&&w.t<=w.max&&!warningCovers(w,g));
 const urgent=danger&&(e?.lunge?.wind>0&&e.lunge.wind<=.35&&lineDist(g,e,{x:e.lunge.ex,y:e.lunge.ey})<e.lunge.r||
   g.warnings.some(w=>w.t<=.35&&w.t<=w.max&&warningCovers(w,g)));
 if(g.trip.job&&msg===jobHint(g))msg='';
 const bay=g.raid?.crate;
 if(bay){
   const x=bay.x+X,y=bay.y+Y,ink='#73efff',name=graftName(g.grafts.slice(0,-1).concat(bay.part));
   const cx=clamp(x,67,W-67),cy=clamp(y+(bay.y>g.y?35:-51),top+158,H-107);
   if(dist(bay,g)>48){
     const off=x<0||x>W||y<top+130||y>H-85;
     tagPlate(c,(off?['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(angle(g,bay)*4/Math.PI)+8)%8]:'冲刺换')+' '+name,cx,cy,ink)
   }
   const age=g.frame-g.raid.start;
   if(age<150||g.raid.won)msg='对准蓝箱冲刺换炮 · 每局一次　'+Math.ceil((900-age)/60)+'秒';
   if(age>=150&&(age<265||g.raid.won&&age%260<112))msg='换下'+graftBook[g.grafts[g.grafts.length-1]][0]+' · '+kitEffect(g.grafts.slice(0,-1).concat(bay.part))
   if(dist(g,bay)<20)msg='拉开一点距离，再对准蓝箱冲刺'
 }
 if(g.frame-g.shiftAt<91)msg='换装 · '+graftName(g.grafts)+'　冲刺快速回充';
 if(g.reprise&&g.frame-g.reprise.from<114)msg='复战 · '+graftName(g.grafts)+'　自动沿用选卡';
 msg=frontNotice(g)||msg;
 if(g.relay&&g.frame-g.alarm<154)msg='两翼夹击 · 靠近'+relays[g.relay.kind][0]+'启动';
 if(g.relay?.forge){
   const p=g.relay.forge,dx=X+p.x,dy=Y+p.y;
   if(g.frame-g.alarm<189)msg='二选一 · 冲撞改铸 或 步行补给';
   else if(g.frame-g.alarm<357)msg='改铸 · '+prototypes[g.proto][2];
   tagPlate(c,(dx<45?'← ':dx>345?'→ ':'')+'冲撞改铸 '+Math.ceil((g.relay.end-g.frame)/60)+'秒',clamp(dx,68,322),clamp(dy+(dy>g.y+Y-68?47:-64),top+160,H-128),'#ffcc6c',11)
 }
 if(g.frame-g.temperAt<166)msg='改铸 · '+prototypes[g.proto][2];
 if(g.frame-g.forgeAt<130)msg='超武锻成 · '+recipes[g.forgeId][1];
 if(!g.reprise){const note=ruinNotice(g);if(note)msg=note;else if(g.frame-g.ruinAt<116)msg=g.note}
 if(danger)msg=danger;else if(stay)msg='留在安全区';else if(!msg)msg=streetTip(g);
 if(!e){
   const p=g.trip.power;
   const eta=max(0,Math.ceil((g.summonAt||18000)/60-t));
   if(g.reprise){
     const t=g.reprise.parent.tape,s=forkScore(g,t.state);
     panelCut(c,12,top+74,366,22,'#101727ed');
     label(c,'复战 '+(max(0,900-s.frames)/60).toFixed(1)+' 秒　　击破 '+s.kills+' / 原局 '+t.base.kills+'　　受击 '+s.hits+' / 原局 '+t.base.hits,195,top+89,12,'#9bfde3')
   }else if(!g.practice&&!g.endless){
     panelCut(c,12,top+74,129,22,'#101727e3');
     label(c,eta?'首领倒计时  '+clock(eta):'首领接近中',21,top+89,12,'#ffdd96','left')
   }
   if((g.siege||signalSite(g)||g.uplink?.done&&(!p||g.frame-g.airAt<120))&&!g.reprise){
     const s=g.siege,b=signalSite(g),air=g.uplink?.done;
     const text=s?'拆炮 '+s.down+'/2'+(air&&!s.auto&&s.down<2&&g.frame<16920&&!g.summonAt?' · 04:42 空袭':' · 破甲 '+(s.down*8+(s.down===2&&air&&!s.auto?4:0))+'%'):b?'空袭信标　'+Math.ceil((g.uplink.end-g.frame)/60)+' 秒':'空袭 '+(g.airShots||0)+' · '+Math.ceil(max(0,g.uplink.next-g.frame)/60)+' 秒';
     panelCut(c,224,top+74,154,22,'#111e31ef');
     label(c,text,301,top+89,12,b||s?'#ffdb88':'#8afbe5')
   }else if(p&&!g.reprise){
     const flash=t-p.flare<.64;
     const x=g.practice?12:226;
     panelCut(c,x,top+74,152,22,flash?'#65371cf7':'#111e31ef');
     const suffix=p.lastPulse==='counter'?'反击':p.lastPulse==='lock'?'合体齐发':'发动';
     label(c,chipName(g.d,3)+(p.rentalUntil?' 试用 '+Math.ceil((p.rentalUntil-g.frame)/60)+'秒':flash?' · '+suffix:''),x+9,top+89,12,flash?'#ffdf93':'#85f9ee','left')
   }
   if(g.practice&&g.targetScore!=null)tagPlate(c,'目标 '+(g.targetScore+1)+' 击破',320,top+87,'#8dffde');
 }
 const reversed=!danger&&!stay&&g.frame-g.reflectAt<59;
 if(!danger&&!stay&&g.frame-g.breakerAt<30)msg='破甲弹命中 ×'+g.breakerShots;
 if(!danger&&!stay&&g.frame-g.bankAt<76)msg=(g.bankAt===g.reflectAt?'反夺成功':'挡伤反击')+' · 首领破甲弹 '+g.breakers+'/3';
 if(reversed)msg=g.bankAt===g.reflectAt?'反夺 · 冲刺重置 · 破甲弹 +1':'反夺轨道炮 · 冲刺重置';
 if(g.breakers&&!e&&!g.reprise){
   panelCut(c,145,top+74,75,22,'#101626e3');
   label(c,'破甲 '+g.breakers+'/3',182,top+89,12,'#ffd56d')
 }
 if(!msg&&g.canSummon&&g.trip.chip>=0&&t%24<3)msg='可提前迎战 · 打开街区图';
 if(g.runes?.length){
   const x=64,y=top+72;meter(c,x,y,74,3,g.linkMeter/8,links[g.runes[0]][2],8)
 }
 if(!danger&&!e&&g.frame-g.frenzyAt<57)tagPlate(c,'瞬击  × '+g.volleyPeak,195,top+151,'#ffd879',15);
 else if(!danger&&!e&&g.frame-g.linkAtMod<42&&g.linkProcs%5===1)tagPlate(c,linkInfo(g)[0],195,top+151,links[g.runes[0]][2],12);
 if(!msg&&g.trip.job&&g.trip.chip<0&&!g.practice&&!e&&!g.endless)battleLine(c,g,'探索 · '+jobHint(g),top+117,false,'#84ffe8');
 if(msg)battleLine(c,g,msg,top+(e?135:117),!!danger,stay||reversed?'#80ffde':'#ffca6a',urgent);
 if(!danger&&!stay&&!g.practice&&!bay&&!g.reprise&&!g.siege?.lock)drawGuide(c,g,W,H,X,Y,top);
 if(g.frame-g.linkAt<31&&!danger&&!stay&&!(g.chainHits>=2&&g.frame-g.chainFrame<54)){
   const life=(g.frame-g.linkAt)/31;
   c.save();c.globalAlpha=clamp((1-life)*3,0,1);
   tagPlate(c,graftName(g.grafts)+'  × '+g.linkCount,195,H*.66-14*life,'#97faff',13);c.restore()
 }
 if(g.chainHits>=2&&g.frame-g.chainFrame<54&&!danger){
   const y=H*.66-10*min(1,(g.frame-g.chainFrame)/28);
   c.save();c.globalAlpha=clamp((54-g.frame+g.chainFrame)/18,0,1);
   tagPlate(c,'连锁  × '+g.chainHits,195,y,'#ffe687',15);c.restore()
 }
 if(e&&!((e.x+X)>0&&e.x+X<W&&e.y+Y>0&&e.y+Y<H))label(c,'首领',195+cos(angle(g,e))*150,.45*H+sin(angle(g,e))*150,14,'#ff906e');
 lowerDeck(c,g,W,H,stick,danger)
 }
}


function deviceSprite(c,p,t){
 const x=Math.round(p.x),y=Math.round(p.y)-3;
 const col=p.kind==='mine'?p.hot?'#92efff':'#ffd75f':p.kind==='mag'?'#ff8356':'#6df2ea';
 if(p.kind==='saw'){
   for(let j=0;j<8;j++){
     const a=t*.33+j*TAU/8;
     rect(c,x+Math.round(9*cos(a))-2,y+Math.round(9*sin(a))-2,5,5,j%2?'#8db4cc':'#deffff')
   }
 }
 const h=p.kind==='fence'?18:p.kind==='turret'?12:7;
 rect(c,x-8,y-3,16,8,'#101831');rect(c,x-6,y-h,12,h+3,'#283959');
 rect(c,x-4,y-h,8,h,'#50748c');rect(c,x-4,y-h+2,8,3,(t%12<6)?'#f6fffb':col);
 if(p.kind==='turret'){rect(c,x-7,y-8,5,6,'#e7a530');rect(c,x+2,y-8,5,6,'#e7a530')}
}
function strikeSprite(c,f,n){
 const t=n*f.max,x=Math.round(f.x),y=Math.round(f.y)-10,h=f.heavy?2:1;
 if(t<.1){
   const r=Math.ceil((1-t*10)*(f.dead?9:5))*h;
   rect(c,x-r,y-2,2*r,4,f.c);rect(c,x-2,y-r,4,2*r,'#fffacd');
   rect(c,x-r*.47,y-r*.44,r*.96,r*.9,'#fffef1')
 }
 if(t<.27){
   const u=t/.27;
   for(let j=0;j<(settings.low?3:f.heavy||f.dead?10:5);j++){
     const a=f.a+sin(j*4.36)*1.38+(j%4===3?Math.PI:0);
     const d=(1-(1-u)**3)*f.r*(j%3*.32+.52);
     const dx=Math.round(x+cos(a)*d),dy=Math.round(y+sin(a)*d-10*Math.sin(u*3.14)+14*u*u);
     const s=j%3===1&&f.dead?5:3;
     if(s===5)rect(c,dx-1,dy-1,s+2,s+2,'#1e293e');
     rect(c,dx,dy,s,s-1,j%3?f.c:'#ffffd3');
     if(s===5)rect(c,dx,dy+3,s,2,'#697b90')
   }
 }
 if(f.damage){
   const v=Math.round(y-13-min(1,n*2.9)*16);
   label(c,String(f.damage),x+1,v+2,14,'#061120','center');
   label(c,String(f.damage),x,v,14,f.heavy?'#ffe27b':'#ffffff','center')
 }
}
