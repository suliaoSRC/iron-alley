'use strict';
// Draw the same circles and swept capsules used by collision tests on a two-unit
// grid. Only geometry is cached. Palette, timing and opacity are frame data.
const scans=new Map(),corridors=new WeakMap();
function diskMask(r,inner=0){
 const ro=Math.max(1,Math.round(r)),ri=Math.max(0,Math.round(inner));
 const key=ro*4096+ri;
 if(scans.has(key))return scans.get(key);
 const path=new Path2D();
 for(let y=-ro;y<ro;y+=2){
   const s=(y+1)*(y+1),a=Math.round(Math.sqrt(Math.max(0,ro*ro-s))),b=ri*ri>s?Math.round(Math.sqrt(ri*ri-s)):0;
   if(b){path.rect(-a,y,a-b,2);path.rect(b,y,a-b,2)}
   else if(a)path.rect(-a,y,2*a,2)
 }
 if(scans.size>=192)scans.delete(scans.keys().next().value);
 scans.set(key,path);return path
}
function footprint(c,x,y,r,ink,inner=0){
 c.save();c.translate(Math.round(x),Math.round(y));c.fillStyle=ink;c.fill(diskMask(r,inner));c.restore()
}
function trackMask(w,r){
 if(corridors.has(w))return corridors.get(w);
 const dx=w.ex-w.x,dy=w.ey-w.y,l=Math.hypot(dx,dy)||1;
 const nx=dy*r/l,ny=-dx*r/l;
 const hull=[[nx,ny],[dx+nx,dy+ny],[dx-nx,dy-ny],[-nx,-ny]];
 const path=new Path2D();
 const left=Math.min(dx,0)-r,right=Math.max(dx,0)+r;
 for(let y=Math.floor(Math.min(0,dy)-r);y<Math.max(0,dy)+r;y+=2){
   const v=y+1;
   let a=right,b=left;
   for(let i=0;i<4;i++){
     const p=hull[i],q=hull[(i+1)%4];
     if((p[1]<=v)!==(q[1]<=v)){
       let x=p[0]+(v-p[1])*(q[0]-p[0])/(q[1]-p[1]);a=Math.min(a,x);b=Math.max(b,x)
     }
   }
   for(let i=0;i<2;i++){
     const d=v-i*dy;
     if(Math.abs(d)<r){const h=Math.sqrt(r*r-d*d);a=Math.min(a,i*dx-h);b=Math.max(b,i*dx+h)}
   }
   if(b>a)path.rect(Math.round(a),y,Math.round(b)-Math.round(a),2)
 }
 corridors.set(w,path);return path
}
function stitches(c,x,y,u,v,w,col,period=0){
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))/2));
 const a=(u-x)/steps,b=(v-y)/steps;
 c.fillStyle=col;
 for(let i=0;i<=steps;i++){
   if(period&&i%period>=period*.62)continue;
   c.fillRect(Math.round(x+a*i-w/2),Math.round(y+b*i-w/2),w,w)
 }
}
function tilesAround(c,x,y,r,color,count,progress=1,width=4){
 c.fillStyle=color;
 for(let i=0;i<Math.ceil(count*progress);i++){
   const a=TAU*i/count;
   c.fillRect(Math.round(x+sin(a)*r-width/2),Math.round(y-cos(a)*r-width/2),width,width)
 }
}
function warningStrip(c,w,r,progress,rush){
 c.save();c.translate(Math.round(w.x),Math.round(w.y));
 const sx=w.ex-w.x,sy=w.ey-w.y,l=Math.hypot(sx,sy)||1,ux=sx/l,uy=sy/l;
 const mask=trackMask(w,r);
 if(!rush){
   // Keep the exact hit capsule but let the ground show through until dodge time.
   const urgent=w.t<=.35;
   c.fillStyle=urgent?'#f3453130':'#d44e4216';c.fill(mask);
   for(const i of [-1,1]){
     const a=uy*r*i,b=-ux*r*i;
     stitches(c,a,b,sx+a,sy+b,2,urgent?'#ff8868da':'#f376698e',urgent?0:8)
   }
   const px=sx*progress,py=sy*progress;
   stitches(c,0,0,px,py,2,urgent?'#ffc293ac':'#fd937868',9);
   for(const side of [-1,1]){
     const x=px+uy*r*side,y=py-ux*r*side;
     rect(c,x-2,y-2,4,4,urgent?'#ffe399':'#ff9d7c')
   }
   for(let k=0;k<2;k++)for(let j=-8;j<=8;j++){
     let a=Math.atan2(sy,sx)+Math.PI*(1-k+j/16);
     rect(c,Math.round(k*sx+cos(a)*r)-1,Math.round(k*sy+sin(a)*r)-1,2,2,urgent?'#ff967a':'#e5797284')
   }
   c.restore();return
 }
 c.fillStyle=w.wind<=.35?'#ff32165e':'#fa2b193d';c.fill(mask);
 c.save();c.clip(mask);
 for(let d=-r;d<l+r*2;d+=15){
   const x=ux*d,y=uy*d;
   stitches(c,x+uy*r,y-ux*r,x-uy*r-ux*18,y+ux*r-uy*18,2,'#ffae642d')
 }
 c.restore();
 for(let i of [-1,1]){
   const a=uy*r*i,b=-ux*r*i;
   stitches(c,a,b,sx+a,sy+b,3,'#ff6653');
   stitches(c,a,b,sx*progress+a,sy*progress+b,3,'#fff1b2',6)
 }
 for(let end of [0,1])for(let j=-18;j<=18;j++){
   const a=Math.atan2(sy,sx)+Math.PI*(1-end+j/36);
   rect(c,Math.round(end*sx+cos(a)*r)-1,Math.round(end*sy+sin(a)*r)-1,3,3,'#ff7959')
 }
 if(rush){
   // The central lane can be obscured by the two machines. Keep escape
   // chevrons outside the collision boundary, where both are visible.
   for(let d=18;d<l-8;d+=28){
     const h=progress*l>d?8:3;
     for(let s of [-1,1]){
       const x=ux*d+uy*(r+6)*s,y=uy*d-ux*(r+6)*s;
       for(let j of [-1,1])stitches(c,x+ux*5*j,y+uy*5*j,x+uy*h*s,y-ux*h*s,3,
         w.wind<=.35?'#fff8c1':h===8?'#ffb04d':'#ff795e')
     }
   }
   for(let d=9;d<l-5;d+=26){
     const x=ux*d,y=uy*d;
     for(let i of [-1,1])stitches(c,x+i*uy*9,y-i*ux*9,x+ux*9,y+uy*9,4,d<progress*l?'#fff8c4':'#ff9175')
   }
 }
 c.restore()
}
function impactZone(c,w){
 const p=1-w.t/w.max;
 if(w.k==='ray')return warningStrip(c,w,w.r+8,p,false);
 const r=w.r+(w.k==='spot'?8:0),band=w.k==='ring',outside=w.k==='out';
 c.save();c.translate(Math.round(w.x),Math.round(w.y));
 const edge=band?r+24:r;
 if(outside){
   c.fillStyle='#f5362c51';const clip=new Path2D();
   clip.rect(-3200,-3200,6400,6400);clip.addPath(diskMask(r));c.fill(clip,'evenodd')
 }else footprint(c,0,0,edge,w.t<=.35?'#ff3c1a68':'#ff473744',band?r-24:0);
 if(band)footprint(c,0,0,r-21,'#ff7056',r-24);
 footprint(c,0,0,edge+1,outside?'#7fffd8':'#ff725b',edge-2);
 const count=Math.max(16,Math.floor(edge*.65));
 tilesAround(c,0,0,edge-2,'#ffefb0',count,p,4);
 for(let i=0;i<8;i++){
   const a=TAU*i/8,k=outside?1:-1;
   const rr=edge+6*k;
   rect(c,Math.round(cos(a)*rr)-2,Math.round(sin(a)*rr)-2,5,5,'#fff8d6')
 }
 c.restore()
}
function floorBeacon(c,x,y,r,col,active,progress=0){
 const n=Math.max(16,Math.ceil(r/2)*2);
 footprint(c,x,y,r,col+(active?'19':'0f'));
 tilesAround(c,x,y,r,col+(active?'a6':'62'),n,1,3);
 for(let i=0;i<4;i++){
   let a=i*TAU/4,px=Math.round(x+cos(a)*r),py=Math.round(y+sin(a)*r);
   rect(c,px-5,py-3,11,8,'#081a29');
   rect(c,px-4,py-3,9,5,'#526679');rect(c,px-3,py-3,7,3,col)
 }
 if(progress>0)tilesAround(c,x,y,r,'#77ffe1',n,progress,6)
}
function entryPads(c,e){
 const x=Math.round(e.x),y=Math.round(e.y),r=e.r+6;
 footprint(c,x,y,r,'#ff3e252b');
 for(let i of [-1,1])for(let j of [-1,1]){
   let u=x+i*(r-4),v=y+j*(r-4);
   rect(c,u,v,-i*8,-j*3,'#ff654d');rect(c,u,v,-i*3,-j*9,'#ff9f66');
   rect(c,u,v,-i*3,-j*3,'#fff1b4')
 }
 tilesAround(c,x,y,min(r,e.wait*r),'#ffdc89',12,1,3)
}
function cableArc(c,f,n){
 const dx=f.ex-f.x,dy=f.ey-f.y,l=Math.hypot(dx,dy);
 if(!l)return;
 const count=Math.max(3,Math.ceil(l/10)),phase=Math.floor(n*6);
 for(let s of [-1,1]){
   let x=f.x,y=f.y-6;
   for(let i=1;i<=count;i++){
     const b=i===count?0:s*(2+((i+phase+(s<0?2:0))%3)*2);
     const xx=f.x+dx*i/count+dy*b/l,yy=f.y-6+dy*i/count-dx*b/l;
     stitches(c,x,y,xx,yy,2,s<0?'#67e7fe':'#fff5a3');
     if((i+6-phase)%5===0){
       const u=Math.round(xx),v=Math.round(yy);
       rect(c,u-3,v-4,7,7,'#32cde2');rect(c,u-2,v-3,4,5,'#fffbe0')
     }
     x=xx;y=yy
   }
 }
 drawFit(c,localModel('insulator'),f.x,f.y-5,16,23)
}
function powerBeam(c,f,n){
 let dx=f.ex-f.x,dy=f.ey-f.y;
 if(!Number.isFinite(dx+dy))return;
 const wide=n<.45?6:4;
 stitches(c,f.x,f.y,f.ex,f.ey,wide+2,'#05162b83');
 stitches(c,f.x,f.y,f.ex,f.ey,wide,f.c);
 stitches(c,f.x,f.y,f.ex,f.ey,2,'#fff9cd',7);
 for(let k of [0,1]){
   const x=Math.round(f.x+k*dx),y=Math.round(f.y+k*dy);
   rect(c,x-4,y-4,9,10,'#132034');rect(c,x-3,y-4,7,7,f.c);
   rect(c,x-1,y-3,3,4,'#ffffd8')
 }
}
function tagPlate(c,txt,x,y,ink,sz=12){
 c.save();c.font='700 '+sz+'px "Microsoft YaHei","PingFang SC",sans-serif';
 const w=Math.ceil(c.measureText(txt).width/2)+9;
 x=Math.round(x);y=Math.round(y);
 rect(c,x-w,y-13,2*w,21,'#050d1bee');rect(c,x-w+2,y-13,2*w-4,2,'#425371');
 rect(c,x-w,y-9,3,12,ink);rect(c,x+w-3,y-9,3,12,ink);label(c,txt,x,y+2,sz,ink);c.restore()
}


// Foreground rounds and stepped trails. px() speaks in the projectile's
// moving coordinate system; no full-screen filters or offscreen buffers.
function formRound(c,b,p){
 const id=b.form,C=weaponColor[id],a=p.a,vx=cos(a),vy=sin(a);
 const white='#fff9de',dark='#142538',t=b.t,s=b.hand;
 const px=(u,v,w,col)=>rect(c,Math.round(p.x+u*vx-v*vy-w/2),Math.round(p.y+u*vy+v*vx-w/2),w,w,col);
 const tail=min(p.tail??40,settings.low?22:40);
 for(let i=2;i<tail;i+=3){
   const k=1-i/44,w=id===3?13*k:id===21?6*k:4*k;
   px(-i,0,Math.ceil(w),C+(i>20?'66':'be'));
   if(id===21||id===7||id===12)for(let j of [-1,1])px(-i,sin(i*.34-t*33)*5*j,2,C+'be')
 }
 switch(id){
 case 1:for(let i=0;i<9;i+=2)px(-i,0,6-i*.4,C);px(0,0,4,white);break;
 case 2:px(0,0,15,dark);px(-3,0,12,'#426bcd');px(2,0,9,C);px(4,0,5,white);break;
 case 3:for(let j=0;j<10;j++){
    let h=5+13*t;
    px(sin(j*2.7+t*10)*h,cos(j*2-t*16)*h,6+j*.45,j<5?'#fb5229c8':'#ff9d37d0')
   }px(0,0,11,'#ffdc62');px(3,0,6,white);break;
 case 12:
   for(let i=0;i<9;i++){
     const h=8-i*.78;
     for(let k=-1;k<=1;k++)px(-8+2*i,k*h*.7,h*.8+1,i%3===0?'#637791':'#bccfe4');
     px(-8+2*i,cos(39*t+i*.95)*h*.77,3,i%2?white:C)
   }
   px(-10,0,8,dark);px(-10,0,5,C);break;
 case 4:
   for(let j=0;j<12;j++){
     const u=j*TAU/12+t*19*s;
     px(10*cos(u),10*sin(u),5,j%2?C:'#ed4e1c')
   }
   px(0,0,13,dark);px(0,0,9,C);px(0,0,4,white);break;
 case 6:case 8:
   for(let j of [-1,1])for(let i=1;i<=3;i++)px(-i*2,j*i*(id===6?3:1.6),5,i===3?C:'#388148');
   px(0,0,9,dark);px(-3,0,7,'#60993b');px(3,0,6,C);px(-9,0,4,white);break;
 case 7:for(let j=0;j<6;j++)px(10-j*3,0,j+3,j%2?'#faaf2f':dark);px(7,0,4,white);break;
 case 21:for(let j=-9;j<=6;j++)px(2*j,0,2+max(0,7-Math.abs(j)),j%3?C:'#dfffff');break;
 case 22:for(let i=0;i<9;i++){px(7-i*2,s*i*i*.12,5-i*.3,i%2?C:white);px(9-i*2,s*i*i*.08,3,'#91f9ff')}break;
 case 23:for(let j=0;j<6;j++)for(let k=0;k<3;k++){
     let u=j*TAU/6+16*t;px(cos(u)*4*k,sin(u)*4*k,4,k?C:white)
   }break
 }
}
function strikeArt(c,f,u){
 const {x,y,ex:X,ey:Y,style:k,q,r,s,c:C}=f,dx=X-x,dy=Y-y,m=len(dx,dy)||1;
 const V='#f2feff',B=C+'74',ticks=settings.low?10:19;
 const seg=(x,y,xx,yy,w,col)=>stitches(c,x,y,xx,yy,w,col);
 const point=(p,h)=>[x+p*dx-dy*h/m,y+p*dy+dx*h/m];
 const bar=(a,b,h,j,w,col)=>seg(...point(a,h),...point(b,j),w,col);
 function spray(xx,yy,n,reach,color){
   for(let i=0;i<n;i++){
     let a=i*2.4+s*.33,d=(.25+.8*u)*reach*(1-i*.028);
     seg(xx+d*cos(a),yy+d*sin(a),xx+(d-6)*cos(a),yy+(d-6)*sin(a),i%3?3:4,i%3?color:V)
   }
 }
 function halo(xx,yy,r,phase,n=16,wide=3){
   for(let j=0;j<n;j++){
     const a=phase+j*TAU/n,b=a+3.8/n;
     seg(xx+cos(a)*r,yy+sin(a)*r,xx+cos(b)*r,yy+sin(b)*r,wide,j%3?C:V)
   }
 }
 if(k==='impact'||k==='shard'||k==='punch'||k==='cross'){
   spray(x,y,settings.low?3:9,r,C);
   if(q===2||q===17||q===15)halo(x,y,r*(.34+.66*u),.23,11,5);
   if(q===19||q===10||q===21)for(const j of [-1,1])seg(x-r*j,y-r*.7,x+r*j,y+r*.7,4,V);
   return
 }
 if(k==='shear'||k==='slice'){
   // A forward-swept wing carves a crescent. Scissor tips close as serrated blades.
   if(k==='slice'){
     let h=0;
     for(let j=1;j<=10;j++){
       const z=sin(j*.314)*s*(f.i?1:-1)*19;
       bar((j-1)/10,j/10,h,z,6,B);bar((j-1)/10,j/10,h,z,3,V);
       bar((j-1)/10,j/10,h*1.56,z*1.56,2,C);h=z
     }
   }else{
     bar(0,1,0,0,5,C);bar(0,1,0,0,2,V);
     for(let j=0;j<10;j++)bar(j/10,(j+.55)/10,0,(j%2?1:-1)*6,3,C)
   }
   return
 }
 if(k==='ram'||k==='wedge'||k==='fist'||k==='rail'||k==='bite'){
   const w=k==='rail'?6:k==='wedge'?32:k==='fist'?12:8;
   for(let j of [-1,1]){
     bar(0,.81,0,j*w,4,B);bar(.81,1,j*w,0,4,C);
     if(k==='wedge'||k==='bite')bar(.45,1,2*j*w,0,5,C)
   }
   bar(0,1,0,0,6,C);bar(0,1,0,0,2,V);
   if(k==='fist'||k==='rail')for(let j=0;j<5;j++)bar(j/5,j/5,-w,w,4,C);
   return
 }
 if(k==='gas'){spray(x,y,9,r,C);return}
 if(k==='roar'||k==='vortex'||k==='auger'){
   for(let j=0;j<5;j++){
     let p=(j+u)/5,h=(k==='auger'?12:k==='roar'?6+p*60:9+21*p),a=u*5+j*1.5;
     for(let l=0;l<12;l++){
       const b=a+l*.44,d=b+.42;
       bar(p+cos(b)*h*.36/m,p+cos(d)*h*.36/m,h*sin(b),h*sin(d),l%3?3:4,l<4?V:C)
     }
   }
   if(k==='auger')bar(0,1,0,0,4,V);return
 }
 if(k==='arc'||k==='crack'||k==='thread'||k==='bolt'){
   const n=10,z=k==='bolt'?120:0;
   let a=x,b=y-z;
   for(let j=1;j<=n;j++){
     const t=j/n,h=j===n?0:sin(j*7.71+Math.floor(u*4)+s)*(k==='thread'?1:8);
     const xx=x+t*dx+h,yy=y+t*dy-(1-t)*z+h*.79;
     seg(a,b,xx,yy,k==='thread'?4:7,k==='crack'?'#562635':B);
     seg(a,b,xx,yy,k==='thread'?2:3,k==='crack'?'#ffbd5a':k==='thread'?C:V);
     if(j%3===0&&k!=='thread')seg(xx,yy,xx+15*s,yy+h*2,2,C);
     a=xx;b=yy
   }
   spray(X,Y,settings.low?3:6,17,C);return
 }
 if(k==='mirror'){
   for(const j of [-1,1])for(let i=0;i<4;i++)seg(x,y-18+i*4,x+j*(34-i*4),y-41+7*i,5,C);
   seg(x,y,x,y-34,6,V);return
 }
 if(k==='web')for(let j=0;j<6;j++){
   let a=j*TAU/6;seg(x,y,x+cos(a)*r,y+sin(a)*r,2,C)
 }
 const rr=r*(k==='vacuum'||k==='web'?1-.6*u:.26+.74*u);
 if(k==='steam'||k==='vacuum'||k==='chime')seg(x,y,X,Y,4,C);
 halo(X,Y,rr,s*u,ticks,k==='chime'?5:3);
 if(k==='chime'||k==='blizzard')halo(X,Y,rr*.83,-s*u,ticks);
 if(k==='steam'&&!settings.low)for(let j=0;j<12;j++){
   const th=j*TAU/12,xx=X+cos(th)*rr,yy=Y+sin(th)*rr-21*u;
   for(let m=0;m<3;m++)rect(c,xx-13+4*m,yy-7*m,24-3*m,10,m===1?'#ebf6faa0':'#ebf6fa74')
 }
 if(k==='steam'||k==='blizzard'||k==='cinder')spray(X,Y,ticks,r,C)
}
function weaponSound(q,i){
 const hz=[106,180,79,201,132,95,309,603,243,928,630,264,155,182,125,84,246,67,463,838,738,1167,924,1440][q];
 const low=q===2||q===15||q===17;
 if(q===16){
   tone(hz+i*60,hz+i*56,.55,.06,'sine');tone(hz*2.02,hz*2,.34,.03,'triangle');return
 }
 tone(hz*1.6,hz*.51,low?.23:.12,low?.058:.038,q>17?'triangle':'square');
 if(low||q===3||q===5||q===11)latchNoise(low?1010:2700,.18,.22);
 else tone(hz*2.1,hz*.9,.095,.019,'sine',.03)
}

// This isolated range uses the same attack clock, hit tests, part transforms
// and particles as the field. It never steps campaign logic or writes a save.
function rangeDemo(q){
 const g=new Run(0,q/3|0,2451,false,-1);
 function reset(){
   Object.assign(g,{t:0,frame:0,over:6.4,walls:[],mobs:[],shots:[],effects:[],zones:[],salvo:null,cycle:0,aim:.49,dir:.49,level:4,route:q,aux:999,last:{x:-76,y:0},nodes:[{x:-29,y:-97},{x:-92,y:-58}]});
   for(const [i,z] of [0,-.51,.51].entries()){
     const r=i?153:175;
     g.mobs.push({id:i+1,x:cos(g.aim+z)*r,y:sin(g.aim+z)*r,hp:30000,maxhp:30000,wait:0,r:17,type:0,a:0})
   }
 }
 reset();
 return function preview(c,age,volume=true){
   const end=Math.floor(age*60);
   if(end+1<g.frame)reset();
   let hit=-1;
   while(g.frame<=end){
     for(let f of g.effects)f.t-=R;
     g.effects=g.effects.filter(f=>f.t>0);
     g.attack(g.mobs[0]);if(g.salvo?.last===g.frame)hit=g.salvo.i-1;
     g.tickShots(R);g.frame++;g.t=g.frame*R;g.over=6.4-g.t;
     for(let m of g.mobs){m.flash-=R;if(dist(g,m)>202){m.x*=.89;m.y*=.89}}
   }
   if(volume&&hit>=0)weaponSound(q,hit);
   c.save();c.imageSmoothingEnabled=false;
   contactShade(c,0,17,51,14);
   for(let m of g.mobs){
     contactShade(c,m.x,m.y+11,20,6);
     vox(c,'kaiju',0,m.x,m.y,angle(m,g),m.flash>0?2:0,1.45);
     if(m.flash>0)glow(c,m.x,m.y,37,'#fff3c080')
   }
   for(const z of g.zones)tilesAround(c,z.x,z.y,z.r,z.c,18,1);
   for(const b of g.shots)if(b.form!=null)formRound(c,b,shotView(b));
   for(const f of g.effects){
     c.globalAlpha=f.t/f.max;
     if(f.kind==='strike')strikeArt(c,f,1-f.t/f.max);
     if(f.kind==='ring')pulse(c,f,1-f.t/f.max)
   }
   c.globalAlpha=1;
   avatar(c,g.m,0,combatY(g),g.aim,0,combatScale(g),q,g.over,[],profile.paint,true,g.t,g.salvo);
   for(const f of g.effects)if(f.kind==='muzzle'&&avatar.exposed(g,f))muzzleFlash(c,f,1-f.t/f.max);
   c.restore()
 }
}
function firingBay(c,demo,q,age){
 c.save();c.beginPath();c.rect(-174,-146,348,292);c.clip();
 c.translate(-50,-6);c.scale(.92,.92);demo(c,age-3.34);c.restore()
}


// Reversed batteries share their telegraph's endpoints and full hit width.
function returnSalvo(c,f,n){
 const dx=f.ex-f.x,dy=f.ey-f.y,d=len(dx,dy)||1;
 const nx=-dy/d,ny=dx/d,side=f.r*(.4+.6*min(1,5*n));
 const width=n<.24?11:n<.6?7:4;
 stitches(c,f.x,f.y,f.ex,f.ey,width+6,'#0a3545');
 stitches(c,f.x,f.y,f.ex,f.ey,width+2,'#17cfc7');
 stitches(c,f.x,f.y,f.ex,f.ey,width,'#eaffef');
 for(let j=-1;j<=1;j+=2){
   const x=f.x+side*nx*j,y=f.y+side*ny*j;
   stitches(c,x,y,x+dx,y+dy,3,'#84ffde',10);
   for(let k=0;k<7;k++){
     const t=(k+n*2)/7;
     if(t>1)break;
     const px=f.x+dx*t,py=f.y+dy*t,h=side*j;
     stitches(c,px,py,px+h*nx+ny*13,py+h*ny-nx*13,3,'#68fff1');
     const u=Math.round(px+h*nx+ny*13),v=Math.round(py+h*ny-nx*13);
     rect(c,u-3,v-3,7,7,'#152d45');rect(c,u-2,v-2,5,5,'#fff1a6')
   }
 }
}
