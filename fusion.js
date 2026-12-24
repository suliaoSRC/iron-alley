'use strict';
// Drive every joint from the battle clock. Restoring a save mid-lock or reversing
// on expiry gives the same pose without playing a separate movie or freezing input.
const fusionCurve=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
const fusionTime=over=>over>0?min(8-over,over*1.84):0;
const fusionShape=over=>fusionCurve(fusionTime(over),.42,1.11);
const fusionKick=over=>over?max(0,1-Math.abs((8-over)-1.16)/.125):0;
// Live guns and the sprite share the same walk cycle, zoom, and draw origin.
const combatPose=g=>g.moving?1+Math.floor(g.walk*1.4)%2:0;
const formScale=[2.55,2.46,2.46,2.16,2.54,2.65,2.37,2.59,2.69,2.22,2.48,2.55,2.58,2.72,2.35,2.49,2.72,2.42,2.38,2.68,2.46,2.36,2.33,2.57];
const combatScale=g=>2.03+((formScale[g.route]||2.38)-2.03)*fusionShape(g.over)+.14*fusionKick(g.over);
const combatY=g=>g.y-10;
const fusionCaption=age=>age<0||age>=8?'常态':age>=7.28?'解除合体':age<.43?'武装回收':age<.65?'中枢锁定':age<.96?'骨架展开':age<1.16?'装甲咬合':'过载合体';
const displayScale=(q,power)=>3.14+power*(min(3.88,formScale[q]*1.42)-3.14);
const displayY=(q,power)=>202-power*([9,20,22,23].includes(q)?15:30);
const flareColor=q=>['#6cecff','#ff8230','#ceff52','#47dbff','#ffc451','#ff9735','#fb76ff','#80f9ff'][q/3|0]||'#ffe087';
// The transform that places the voxel piece also drives its live outlet.
function weaponStroke(q,part,p,v,dt){
 const name=part.emit?.[0],role=part.act,s=part.s||1,i=v.i-1;
 const snap=1-fusionCurve(dt,0,.22),arc=Math.sin(Math.PI*clamp(dt/.28,0,1));
 const hot=v.hand===s?snap:0,offset=v.hand===s?arc:0;
 switch(q){
 case 0:if(name==='gun'||role==='shield'){p[1]+=7*snap;p[4]-=.22*snap;if(role)p[0]+=s*4*arc}break;
 case 1:if(!i&&role==='jaw')p[4]+=.58*snap;
   if(!i&&role==='mane'){p[0]*=1+.42*arc;p[2]+=(p[2]-27)*.4*arc}
   if(i&&role==='cannon')p[1]-=7*arc;break;
 case 2:if(role==='cannon'){p[1]-=11*arc;p[4]-=.12*arc}
   if(role==='shield')p[1]+=5*snap;break;
 case 3:if(role==='jaw')p[4]+=.47*snap;if(name==='gun'||role==='jaw')p[0]+=4*Math.sin((i-3)*.53)*v.side*snap;
   if(name?.startsWith('route'))p[5]+=s*.26*snap;break;
 case 4:if(role==='wheel')p[4]+=3*offset;if(name==='left'||name==='right')p[1]-=6*offset;break;
 case 5:if(role==='lid'||name==='vent'){p[2]+=(i?9:-3)*snap;p[4]-=i*.39*arc}break;
 case 6:if(name?.startsWith('route')){p[2]+=5*hot;p[4]-=.25*hot;p[1]-=6*offset}break;
 case 7:if(name==='gun'){p[1]+=6*snap;p[5]+=4*arc}
   if(part.stage===2&&part.s&&!name)p[5]+=.48*s*arc;break;
 case 8:if(part.rack!=null){p[3]+=(2-i)*.22;if(part.rack===i)p[4]-=.28*snap}break;
 case 9:if(role==='wing'){p[5]+=.49*s*hot;p[3]+=.43*s*offset}break;
 case 10:if(name==='left'||name==='right')p[3]+=(i?-.65:.32)*s*snap;break;
 case 11:if(name==='left'||name==='right'){p[5]+=5*s*offset;p[1]+=6*hot}break;
 case 12:if(name?.startsWith('route')){p[1]+=9*hot;p[5]+=s*3*offset}break;
 case 13:if(name==='gun'){p[1]+=6*snap;p[5]+=arc*4}break;
 case 14:if(role==='link')p[0]+=p[1]<0?Math.sin(i*1.5-part.joint*.6)*8*snap:0;
   if(part.hinge?.[1]===1.36)p[4]+=.45*snap;break;
 case 15:if(name===(i<2?'route':'back')+v.hand)p[2]+=10*arc-2*snap;break;
 case 16:if(name==='bell'){p[5]+=.21*v.hand*snap;p[2]+=5*arc}
   if(role==='pendulum')p[5]+=v.hand*.97*snap;break;
 case 17:if(name?.startsWith('route')){p[1]+=10*hot;p[4]-=.4*hot;p[0]-=s*9*hot}break;
 case 18:if(name==='left'||name==='right'){p[0]+=s*(i?-6:6)*snap;p[4]+=arc*3}break;
 case 19:if(name==='left'||name==='right'){p[3]+=s*(i?-1.13:.43)*snap;p[1]+=i?9*snap:0}break;
 case 20:if(name==='mast')p[2]+=7*arc;
   if(part.stage===2&&part.s)p[3]+=s*.53*arc;break;
 case 21:if(name==='left'||name==='right')p[1]-=11*offset;break;
 case 22:if(role==='wing'){p[3]+=s*(i?-.33:.59)*snap;p[5]+=s*.37*arc}break;
 case 23:if(name?.startsWith('flake')){p[5]+=i*.18*(1-fusionCurve(dt,.12,.30));p[4]-=name==='flake'+i?.32*snap:0}break
 }
}
// The trophy on an elite, its selection card and the player's hardpoint
// all use the same geometry. Local Y=0 faces the target.
function graftVolume(id,rank=1){
 const v=new SS.Vol(18,28,22),black=0x101c35,steel=0x405679,silver=0xbfd7ef;
 const color=[0xe95526,0x127fbe,0x6779db,0xe0971f][id];
 const hot=Object.assign([[255,137,40],[54,255,255],[155,205,255],[255,223,73]][id],{em:1});
 v.box(4,12,0,13,26,5,black).box(2,13,4,15,24,12,steel).box(3,14,12,14,25,13,silver);
 for(const x of [2,13])v.box(x,16,3,x+2,26,13,color).box(x,22,12,x+2,23,14,hot);
 if(id===0){
   v.box(4,2,5,13,18,12,black).box(3,3,4,14,7,13,color).box(4,0,5,13,3,12,steel)
    .box(5,0,6,12,0,11,black).box(6,0,7,11,0,10,hot);
   for(let j=0;j<4;j++)v.box(4,8+j*3,10,13,9+j*3,14,j===3?color:silver);
 }else if(id===1){
   v.box(7,5,7,10,18,10,hot);
   for(const x of [2,12])v.box(x,1,5,x+3,16,12,black).box(x,2,11,x+3,15,13,silver)
     .box(x+1,0,7,x+2,16,9,hot).box(x,6,4,x+3,8,13,color)
 }else if(id===2){
   for(const x of [4,13])for(let i=0;i<17;i++){
     const w=min(3,i>>1);
     v.box(x-w,i,8-w,x+w,i,8+w,i<6?hot:color).box(x,i,8+w,x,i,9+w,hot)
   }
   for(let i=0;i<6;i++)v.box(7,12+i,10+i,10,19+i,12+i,i>3?hot:color)
 }else{
   v.box(2,6,2,15,20,15,black).box(1,8,4,16,13,14,color)
     .box(4,7,15,13,16,16,color).box(8,7,15,9,17,17,steel);
   for(const x of [5,12])for(const z of [6,12])
     v.box(x-2,5,z-2,x+2,7,z+2,steel).box(x-1,4,z-1,x+1,6,z+1,hot);
   v.box(4,14,15,13,19,16,silver)
 }
 // Rear exhaust grille, recessed indicator and two lateral panel breaks.
 v.box(5,24,3,12,26,12,black).box(6,26,9,11,27,10,hot);
 for(let i=0;i<3;i++)v.box(6,26,3+2*i,11,27,3+2*i,steel);
 for(const x of [1,15])v.box(x,14,5,x+1,19,11,black)
   .box(x,15,9,x+1,18,10,silver).box(x,16,6,x+1,19,6,hot);
 for(let i=0;i<rank;i++)v.box(5+i*3,20,14,6+i*3,25,16,i===2?hot:color);
 if(rank>=2)for(const x of [0,15])v.box(x,9,7,x+2,19,15,black).box(x,10,15,x+2,17,16,hot);
 if(rank===3)v.box(5,23,12,12,26,19,steel).box(6,23,19,11,26,20,hot);
 return v
}
const foundryCache=new Map();
function forgeShape(id,hot=true){
 const cache=id+32*Number(hot);if(foundryCache.has(cache))return foundryCache.get(cache);
 const v=new SS.Vol(24,34,29),f=id>>1,odd=id%2;
 const black=0x101931,steel=0x475880,edge=0xb7d5e8;
 const col=[0xff883a,0x32a9ed,0xf0b622,0xb4d535,0x4ecbee,0xc270f0,0xef4a2d,0x637cff,0xe0702d,0xc1323e,0x35b4a7,0x3e72ed,0xeeb438,0xa272db,0x129bd5,0x6d56bf][f];
 const glow=lamp(hot?[0xffdf7a,0x77ffff,0xffda57,0xcaff91,0xbfffff,0xffa2ff,0xffa441,0xacbbff,0xffdb80,0xff9869,0x9effcc,0xb8f4ff,0xffed92,0xf3c7ff,0x67ffff,0xd2a6ff][f]:col);
 v.box(5,15,1,18,29,8,black).box(6,15,6,17,29,10,steel).box(8,21,10,15,30,13,col);
 const bar=(x,d,w=3)=>v.box(x,d,9,x+w,24,14,steel).box(x,d,14,x+w,19,15,edge).box(x,d,10,x+w,d+2,14,black).box(x+1,d,11,x+w-1,d,13,glow);
 const disk=(x,y,r)=>v.cyl(x,y,8,14,r,r,black).cyl(x,y,14,17,r,r-1,col).cyl(x,y,17,20,r-3,r-3,edge).cyl(x,y,20,21,2,2,glow);
 switch(f){
 case 8:bar(9,0,5);if(odd){for(let x of [5,18])disk(x,14,5)}else for(let y of [4,16])v.box(1,y,6,22,y+5,19,steel).box(2,y,17,21,y+3,20,col).box(5,y,20,18,y+1,20,glow);break;
 case 9:for(let x of odd?[7,13]:[1,7,13,19])bar(x,odd?1:6);disk(11,21,8);if(!odd)v.box(1,8,15,22,11,18,col);break;
 case 10:if(odd){bar(10,1);for(let i=0;i<6;i++)for(let x of [2*i,20-2*i])v.box(x,3+i*2,10,x+3,9+i*2,17,col).box(x,3+i*2,15,x+2,5+i*2,18,glow)}
 else{disk(11,13,10);for(let j=0;j<8;j++){let x=Math.round(10+9*Math.cos(j*TAU/8)),y=Math.round(12+10*Math.sin(j*TAU/8));v.box(x,y,12,x+3,y+3,16,edge)}}break;
 case 11:if(odd){bar(8,0,7);for(let d of [3,10,17])v.box(4,d,7,19,d+1,19,edge).box(6,d,10,17,d,17,glow)}
 else for(let x of [5,17]){bar(x-1,2);disk(x,12,5);disk(x,23,5)}break;
 case 12:if(odd){disk(11,18,9);for(let x of [3,18])v.box(x,4,8,x+2,16,25,steel).box(x,4,25,x+2,8,28,glow)}
 else{bar(7,1,9);for(let x of [1,17])v.box(x,7,6,x+5,24,18,col).box(x,5,9,x+5,9,20,edge);disk(11,19,7)}break;
 case 13:if(odd){for(let x of [5,17])for(let y of [8,21])disk(x,y,5)}
 else{v.cyl(11,15,5,21,10,8,steel);disk(11,15,10);v.cyl(11,15,21,25,5,4,glow)}break;
 case 14:for(let x of [2,17]){bar(x,1,4);v.box(x,4,12,x+4,9,odd?15:23,col).box(x,3,14,x+4,5,odd?17:25,glow)}
 if(odd)for(let y of [4,10,16])v.box(1,y,15,21,y+2,17,edge).box(4,y,18,19,y,18,glow);
 else bar(10,7);break;
 case 15:if(odd){for(let y of [8,23])disk(11,y,8);bar(10,0)}
 else{for(let x of [2,16])for(let y of [4,16])v.box(x,y,7,x+5,y+10,12,edge).box(x,y,12,x+5,y+2,13,glow);disk(11,14,6)}break;
 case 0:for(let x of [2,12])for(let h of [6,15])v.box(x,6,h,x+8,24,h+8,steel).box(x,5,h+1,x+8,6,h+7,black).box(x+2,4,h+2,x+6,5,h+6,glow).box(x+1,13,h+8,x+7,20,h+8,col);break;
 case 1:bar(4,2);bar(16,2);v.box(10,2,11,13,21,13,glow);for(let y=8;y<23;y+=5)v.box(3,y,15,20,y+1,19,col);break;
 case 2:case 7:
 if(odd&&f===7){for(const x of [5,17]){bar(x-2,2,4);disk(x,14,5);v.box(x-2,20,7,x+2,28,21,col)}break}
 for(let y=0;y<11;y++){const x=f===7?y:Math.abs(5-y)*2;for(let a of [x,21-x])v.box(a,2+y*2,8,a+2,6+y*2,15,col).box(a,2+y*2,15,a+2,5+y*2,16,glow)}
 v.cyl(12,15,12,18,6,6,steel).cyl(12,15,19,20,3,3,glow);break;
 case 3:for(let x of [6,17])v.cyl(x,16,6,17,5,8,black).cyl(x,16,16,18,5,7,col).cyl(x,16,19,20,3,5,glow);break;
 case 4:
 if(odd){
   v.box(3,5,7,20,23,18,black).box(5,3,10,18,21,19,steel);
   for(const x of [4,16])v.box(x,1,10,x+3,22,21,col).box(x,2,21,x+2,17,22,edge);
   v.box(9,2,12,14,17,22,glow).box(8,8,23,15,12,24,edge);break
 }
 for(let x of [3,10,17])for(let k=0;k<4;k++)v.box(x+k%2,k*3+Math.abs(x-10)*1,10-k,x+3,23,12+k*2,k===0?glow:k===1?edge:col);break;
 case 5:
 if(odd){disk(11,14,10);bar(10,1);for(const x of [1,19])v.box(x,7,10,x+3,18,21,steel).box(x,8,21,x+3,15,23,glow);break}
 for(let x of [2,16]){bar(x,4,5);v.box(x,3,7,x+5,8,18,col).box(x,2,8,x+5,3,17,glow)}v.box(4,21,7,19,26,17,steel);break;
 case 6:
 if(odd){
   for(const x of [1,9,17]){
     const y=x===9?1:6;
     bar(x,y,5);v.box(x,y+2,14,x+5,18,18,col).box(x+1,y+1,17,x+4,12,19,glow);
     v.box(x,y,10,x+5,y+2,14,black).box(x+1,y,11,x+4,y,13,0xffc24b)
   }
   for(const x of [5,15])v.box(x,13,18,x+3,21,25,steel).box(x,13,24,x+3,17,26,edge);
   break
 }
 bar(8,1,7);for(let y=7;y<22;y+=4)v.box(4,y,8,19,y+1,19,col).box(6,y,20,17,y+1,21,glow);break
 }
 if(odd)v.box(9,19,13,14,24,23,black).box(10,18,19,13,20,23,glow);
 if(hot)for(const x of [1,19]){
   v.box(x,17,4,x+3,29,17,black).box(x,19,15,x+3,27,19,col);
   for(let n=0;n<5;n++)v.box(x,20+n*2,17+n,x+3,23+n*2,20+n,odd?edge:col).box(x,21+n*2,21+n,x+3,22+n*2,21+n,glow)
 }
 foundryCache.set(cache,v);return v
}
function frameShell(m,kind){
 const k=100+m*4+kind;
 if(foundryCache.has(k))return foundryCache.get(k);
 const v=new SS.Vol(20,48,24),col=[0x2148a8,0xa4341a,0xb37912,0x1a8d9a,0xa0541e,0x9c3525,0x702fa8,0x3f65b6][m],L=lamp(parseInt(rigs[m][7].slice(1),16)),D=0x101b30,M=0x495a72;
 if(kind===0){
   v.box(2,4,0,17,43,11,D).box(3,2,3,16,45,9,M).box(2,6,10,17,39,16,col);
   for(let y=5;y<44;y+=6)v.box(1,y,1,18,y+2,6,M).box(2,y,13,17,y+2,15,D);
   v.box(4,3,10,15,5,13,L).box(7,10,15,12,30,17,0xc3ced4)
 }else if(kind===1){
   for(let j=0;j<8;j++)v.box(j,5*j,4+j,17-j,10+5*j,8+j,col).box(j,5*j,8+j,3+j,8+5*j,9+j,L);
   v.box(5,12,4,14,30,12,M).box(6,27,4,13,33,11,D).box(7,32,6,12,35,10,L)
 }else{
   v.box(3,13,5,16,33,16,D).box(5,15,14,14,30,21,col);
   for(let j=0;j<5;j++)v.box(4,11-2*j,12-j*3,13,17-2*j,17-j*3,col).box(4,30+2*j,12-j*3,13,36+2*j,17-j*3,M);
   v.box(3,4,1,15,11,5,D).box(3,36,1,15,44,5,D).box(6,10,15,12,19,17,L)
 }
 foundryCache.set(k,v);return v
}
const avatar=(()=>{
 const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 const graftModels=[];
 const bracket=new SS.Vol(16,9,10).box(0,2,2,15,6,6,0x151d35)
   .box(1,3,7,14,5,7,0x8799ba).box(3,1,3,12,2,5,0x526485)
   .cyl(8,4,0,8,3,3,0x273652).cyl(8,4,9,9,2,2,0xf4b744);
 const detail=2,N=160*detail,mid=80,floor=89,pi=Math.PI,mix=(a,b,f)=>a+(b-a)*f;
 const st=new SS.Stage({w:N,h:N,canvas:document.createElement('canvas'),elev:43,cx:mid,cy:floor,sunAz:132,time:.36});
 const pool=[],chassis=[],tails=[];
 const gear=forgeModels({mechs:Object.fromEntries(frameData.map(d=>[d.id,d])),em:rgb=>Object.assign([rgb>>16&255,rgb>>8&255,rgb&255],{em:1})});
 const nozzleZ=[6,6,6,5,5,6,4,5,7,5,5,5,5,5,5,6,6,6,5,5,5,5,5,5];
 const leaves=[-1,1],bolt=SS.packC(0xfff2a2),ice=SS.packC(0x9afaff);
 const leftX=(x,s)=>Math.round(x-mid*s),topY=(y,s,over)=>Math.round(y-(mid-7-5*fusionShape(over))*s);
 // Register points in the local coordinates of their actual articulated part.
 // x is lateral from the part centre, y is measured from its front face.
 let mounts=null;
 function socket(name,n,y,h,x=0){
   if(mounts)mounts[name]={n,x:x*n.sx,y:(y-n.vol.h*.5)*n.sx,z:h*n.sz};
 }
 function assemble(m,a,pose,q,over,arm,core,t,stroke,loadout){
   const mech=chassis[m]??(chassis[m]=pilotRig(m)),yaw=pi/2-a;
   st.cam.yaw=yaw;st.roots.length=0;tails.length=0;
   const age=q<0?0:fusionTime(over),curve=(l,h)=>fusionCurve(age,l,h);
   const detach=curve(.015,.215),lock=curve(.23,.51),lift=detach*(1-lock);
   const forged=loadout?.chips?arm.filter(i=>isForge(loadout,i)):[];
   const style=loadout?.stance??[0,0,1,1,2,0,2,1][m];
   const chassisUp=forged.length>0||loadout?.stance!=null;
   const kit=age>0?overdriveParts(q,mech):[];
   const fold=curve(.19,.67),open=fusionShape(over);
   const airborne=[6,7,9,10,11,20,21,23].includes(q);
   st.cam.elev=(24+([6,7,10,12,13,14,18,19,21].includes(q)?14:5)*open)*pi/180;
   const tread=q===2||m===4;
   const sway=pose===1||pose===3?1:pose===2||pose===4?-1:0;
   const kick=over?fusionKick(over):0;
   const recoil=slot=>{
     const d=(loadout?.frame||0)-(loadout?.kick?.[slot]??-100);
     return d<=0||d>10?0:4*min(1,(11-d)/8)
   };
   const liftUp=curve(.13,.62)-curve(.91,1.16);
   const z=liftUp*9-curve(0,.135)*(1-curve(.135,.28))*3-3*kick+1.7*Math.sin(12*(age-1.16))*curve(1.16,1.24)*(1-curve(1.24,1.5));
   const dab=age>0&&over>6.53?max(0,1-Math.abs(age-.51)*17)+kick*.64:0;
   const shine=dab?[1+dab*.93,1+dab*.7,1+dab*.66]:null;

   // X = starboard, F = forward. All positions share the original voxel scale.
   function node(vol,x,f,h,r=0,p=0,b=0){
     const i=st.roots.length,n=pool[i]??(pool[i]=new SS.Node(null));
     n.vol=vol;n.tint=shine;
     n.sx=n.sz=1;
     n.at(x,-f,h).rotate(r,p,b);
     st.roots.push(n);return n
   }
   function place(id,x,f,h,r=0,p=0,b=0){
     return node(gear[id],x,f,h,r,p,b)
   }
   function limb(index,x,f,h,r=0,p=0,b=0){
     if(kit.some(p=>p.from===index))return;
     if(chassisUp&&style!==1&&(index===1||index===2))return;
     if(fold===1)return;
     const v=mech.rest[index],side=index===1?-1:1,leg=index===1||index===2;
     const step=leg?sway*side:0;
     const piece=node(mech.core[index],mix(v[0],x,fold)+(index===5?1:index===6?-1:0)*lift*8,mix(-v[1]+step*4.2,f,fold)-(index===5||index===6?recoil('main'):0),
       z+mix(v[2]+max(0,step)*3.5+(leg?0:Math.abs(sway)*.8),h,fold),mix(leg?side*.13:0,r,fold),mix(-step*.16,p,fold),b*fold);
     piece.sx=piece.sz=1-.71*curve(.37,.67);

     if(index===5||index===6)socket(index===5?'armR':'armL',piece,0,6);
   }
   // Hips rotate into a longitudinal spine. Calves swing back into the power units,
   // forearms travel alongside the pitched cabin and the pack becomes its tail.
   limb(0,0,-2,8,pi/2);
   limb(3,0,-5,tread?4:airborne?8:10,0,airborne?1.35:1.06);
   limb(4,0,-13,9,0,.37);
   limb(7,0,4,9,0,.97);
   for(let s of leaves){
     const i=s===-1?8:9;
     const v=mech.rest[i],retract=curve(.21,.53),hinge=m===0&&s===-1;
     if(retract<1&&!kit.some(p=>p.from===i)){
       const part=node(mech.core[i],mix(v[0],s*5,retract),mix(-v[1],-3,retract)-recoil('main'),
         z+mix(v[2],10,retract),mix(hinge?-.54:0,s*.9,retract),
         mix(m===2?-.08:m===5&&s<0?.14:0,.9,retract),-s*retract);
       part.sx=part.sz=1-retract*.85;
       if(retract<.64){
         if(m===0&&s>0)socket('gun',part,2,7);
         if(m===2)socket(s>0?'right':'left',part,0,11,-3*s);
         if(m===4&&s>0)socket('gun',part,0,8);
         if(m===5&&s<0)socket('gun',part,0,13);
       }
     }
   }
   for(let s of leaves){
     limb(s<0?1:2,s*(tread?12:8),-16,9,s*.13,1.43);
     limb(s<0?6:5,s*(tread?10:12),6,10,s*.15,.12,-s*1.25)
   }
   if(chassisUp&&fold<1){
     const stage=min(2,forged.length),deploy=1-fold;
     for(const s of leaves){
       const wing=style===1;
       const shell=node(frameShell(m,style),s*(wing?25:16)*deploy,wing?-14:style===2?s*sway*4:0,
         z+(wing?32:0)+(wing?Math.sin(t*6)*2:0),wing?s*(.87+.07*Math.sin(t*4)):s*.15,wing?.15:0,wing?s*.42:0);
       shell.sx=shell.sz=deploy*(stage===2?1.14:1);
       if(stage===2){
         const crown=node(frameShell(m,1),s*14,-12,z+39,.37*s,1.19,.38*s);
         const linked=loadout?.syncMode;
         if(linked!=null)crown.rotate(s*(linked?1.3:.64),linked?.58:1.15,.42*s);
         crown.sx=crown.sz=deploy*(linked==null?.68:loadout.xp>=loadout.syncGoal?1:.78)
       }
     }
   }
   if(core&&q<0)place(m*3,-21,4,16,-.6);
   // Auxiliary weapons launch from their own shoulders, then slide into the dorsal rails.
   if(loadout?.trip?.scoutGun!=null){
     const id=loadout.trip.scoutGun;
     const drone=node(forgeShape(id,isForge(loadout,id)),43+open*4,-19-recoil('aux3'),z+28+4*Math.sin(4*t+.7));
     drone.sx=drone.sz=.88;socket('aux3',drone,4,13)
   }
   for(let i=0;i<arm.length;i++){
     let s=i?1:-1,slide=curve(.23+i*.04,.51+i*.04);
     const dock=m===2?27:m===1?22:18,height=m===2?36:42;
     const id=arm[i],hot=forged.includes(id),custom=hot||id>=8;
     const size=hot?1.18:1;
     if(i===2){
       const satellite=node(forgeShape(id,hot),-44-5*open,-21-recoil('aux2'),z+32+3*Math.sin(t*4));
       satellite.sx=satellite.sz=.99;
       socket('aux2',satellite,4,13);continue
     }
     const pod=node(custom?forgeShape(id,hot):gear[24+id],s*(dock+(hot?6:0)+lift*14-slide*(dock-13)),-4-lift*9-slide*9-recoil('aux'+i),
       z+height+lift*8-slide*(height-(airborne?28:32)),s*(.13+lift*1.65),lift*.78);
     pod.sx=pod.sz=(.91-.18*slide)*size;
     if(custom){socket('aux'+i,pod,4,13);continue}
     socket('aux'+i,pod,arm[i]===4?7:0,arm[i]===4?7:arm[i]<2?7:5,arm[i]<2?2*s:0);
   }
   for(let i=0;i<(loadout?.grafts?.length||0);i++){
     const id=loadout.grafts[i],rank=loadout.ranks[id],key=id*4+rank,s=i?1:-1;
     const fitting=loadout.fitPart===id?fusionCurve(loadout.frame-loadout.fitAt,10,23):1;
     if(fitting===0)continue;
     const vol=graftModels[key]||(graftModels[key]=graftVolume(id,rank));
     node(bracket,s*(17+5*open),-6+11*open,z+26+8*open+3*sway*(1-open),s*.08);
     const pod=node(vol,s*(26+5*open+9*lift+5*(1-fitting)),-6+11*open-6*lift,
       z+26+8*open+12*lift+3*sway*(1-open),s*(.08+lift*1.32),lift*.87);
     pod.sx=pod.sz=(.86+.18*open)*fitting;
     if(mounts){
       const ports=[[[0,9,0]],[[0,9,0]],[[0,8,-5],[0,8,4],[4,10,0]],[[4,6,-4],[4,6,3],[4,12,-4],[4,12,3]]][id];
       for(let j=0;j<4;j++)socket('graft'+id+'_'+j,pod,...ports[j%ports.length])
     }
   }
   if(loadout?.proto!=null){
     const emitter=node(prototypeModel(loadout.proto,loadout.recast),0,-18-open*6,z+44+lift*8+open*7,0,.12);
     emitter.sx=emitter.sz=loadout.recast?.79:.66;
     socket('proto',emitter,3,10)
   }
   if(q<0)return;
   // Each route has a starting hinge and a specific hardpoint on the finished rig.
   for(let s of leaves){
     let x=11,y=1,h=6+sway*s*.5,rot=s*.22;
     switch(q){
      case 0:x=12;y=4;h+=1;rot=s*1.08;break;
      case 2:x=10;y=6;h+=3;rot=s*1.09;break;
      case 3:case 7:case 12:case 17:case 19:x=10;y=5;h+=5;rot=s*.4;break;
      case 4:case 11:case 16:case 18:y=-1;h+=3;rot=s*t*3;break;
      case 6:case 9:case 10:case 22:case 23:x=10;y=-4;h+=7;rot=-s*.75;break;
      case 14:case 20:case 21:x=10;h+=8;rot=-s*.1;break;
     }
     let sx=s*(x+10),sy=y+4,sh=h+8;
     // The orbit comes to rest in local space even while auto-aim is turning.
     if(q===1){
       const phi=t*1.96+.42+(s===1?0:pi)-yaw;
       sx=Math.sin(phi)*32;sy=Math.cos(phi)*32;sh=18+Math.sin(t*2.8+s)*1.2-2*Math.cos(phi+yaw);
       rot=phi+.16;

     }
     const latch=curve(s<0?.19:.255,s<0?.455:.535);
     if(latch<1){
       const tx=m===4?12:m===6?15:13,ty=airborne?-5:5;
       const arc=detach*(1-latch);
       const module=place(q,mix(sx,s*tx,latch)+sx*.72*arc+s*6*arc,mix(sy,ty,latch)+sy*.66*arc,
         z+mix(sh,18,latch)+arc*18,rot+diff(s*.44,rot)*latch+s*arc*2.3,1.2*arc,s*.92*latch);
       module.sx=module.sz=1-.5*fusionCurve(latch,.74,1);
       socket('route'+s,module,0,nozzleZ[q]);tails.push([module,rot,latch])
     }
   }
   if(q===1&&lock<1){
     let phi=t*1.96+.42+pi/2-yaw;
     const gun=place(36,Math.sin(phi)*(32+18*lift)*(1-lock),mix(Math.cos(phi)*32,-7,lock),
       z+17+lift*24+lock*6,phi+diff(0,phi)*lock,.67*lift);
     gun.sx=gun.sz=1-.54*curve(.4,.51);tails.push([gun,phi,lock])
   }
   // Rising yoke. The pilot's original helmet, pack and weapon castings
   // follow their own rails into the new build. Other shells unfold in
   // three banks, each turning about a physical pin, with a final rebound.
   if(age<=0)return;
   const run=sway?1:0,air=airborne?5+1.25*Math.sin(t*4):0;
   const braced=curve(.43,.68);
   for(const part of kit){
     const {vol,x,f,z:h,s=1,stage=0,angle=[0,0,0],hinge,from,scale=1,offset,emit,motion}=part;
     const start=[.34,.47,.69][stage]+(part.delay||0);
     const phase=part.bridge?curve(.13,.38)*(1-curve(.87,1.07)):curve(start,start+(stage===2?.38:.36));
     if(!phase&&from===undefined)continue;
     const p=[x,f,h,...angle];
     if(motion)motion(p,t,run,phase);
     if(stroke&&stroke.q===q&&t-stroke.last/60<.31)weaponStroke(q,part,p,stroke,max(0,t-stroke.last/60));
     let X,F,H,k;
     let yaw=p[3],pitch=p[4],roll=p[5];
     if(from!==undefined){
       const rest=mech.rest[from],settle=curve(.16,.69+(part.delay||0));
       const arc=Math.sin(settle*pi);
       X=mix(rest[0],p[0],settle)+s*arc*(from===7?0:9);
       F=mix(-rest[1],p[1],settle)-arc*(from===7?4:7);
       H=mix(rest[2]+(from<8?Math.abs(sway)*.8:0),p[2],settle)+arc*4;
       k=mix(1,scale,settle);
       yaw=yaw*settle+arc*s*(from===7?0:.78);
       pitch=mix(m===2&&from>7?-.08:0,pitch,settle)+arc*(from===7?.33:.69);
       roll=roll*settle+arc*s*(from===7?0:.65)
     }else{
       const arc=Math.sin(phase*pi),pivot=phase+.065*arc;
       const swing=1-phase-.052*Math.sin(phase*2*pi)*phase;
       X=mix(clamp(x*.3,-7,7),p[0],pivot);
       F=mix(clamp(f*.23,-6,6),p[1],phase);
       H=mix(17,p[2],phase)+arc*(stage===1?4:2);
       k=scale*(.28+.72*fusionCurve(phase,0,.7));
       if(hinge){yaw+=hinge[0]*swing;pitch+=hinge[1]*swing;roll+=hinge[2]*swing}
       else pitch+=swing*.68
     }
     H+=z+air*open;
     const n=node(vol,X,F,H,yaw,pitch,roll),R=n.R;
     n.sx=n.sz=k;
     // The compressed volume does not generally have its origin at its hinge.
     const dx=offset[0],dy=offset[1],dz=offset[2];
     for(let i=0;i<3;i++)n.T[i]+=k*(R[i*3]*dx+R[i*3+1]*dy+R[i*3+2]*dz);
     if(mounts&&(emit||part.outlet)&&(phase>.41||from!==undefined))for(const [name,u,v,w] of part.outlet?(emit?[emit,part.outlet]:[part.outlet]):[emit]){
       const port={n,x:(u-dx)*k,y:(-v-dy)*k,z:(w-dz)*k};
       mounts[name]=port;
       if(name==='left'||name==='right')mounts[name==='left'?'route-1':'route1']=port
     }
   }
   if(mounts){
     const a=mounts;
     if(!a.armR&&a.jackR)a.armR=a.jackR;
     if(!a.armL&&a.jackL)a.armL=a.jackL
   }
   if(mounts&&braced>.9){
     const a=mounts;
     if(q===12||q===17||q===15||q===4||q===19){
       const side=Math.floor(t*6)%2?'1':'-1';
       const tip=a['route'+side];if(tip)a.gun=tip
     }
     if(q===7&&a.gun){a['route1']=a.gun;a['route-1']=a.gun}
   }
 }
 const armorLighting={hi:[1.18,1.16,1.12],lit:[1,.99,1],mid:[.82,.84,.91],sh:[.58,.61,.72],outline:[8,14,26]};
 const tight={x:N,y:N,r:0,b:0};
 function paintBody(shadows=!settings.low){
   st.beginFrame();
   Object.assign(st.env,armorLighting);
   tight.x=tight.y=N;tight.r=tight.b=0;st.tight=tight;
   st.al.fill(0);st.idb.fill(0);st.em.fill(0);
   const yaw=st.cam.yaw;
   st.env.shDx=.15*Math.cos(yaw)-.12*Math.sin(yaw);
   st.env.shDy=-.15*Math.sin(yaw)-.12*Math.cos(yaw);
   st.zb.fill(1e5);st.col.fill(0);st.sh.fill(0);
   for(const n of st.nodes){
     const v=n.vol;if(v.dirty){v.finalize();for(let i=0;i<v.ao.length;i++)v.ao[i]=.52+.48*v.ao[i]}
     if(shadows)for(let z=0;z<v.n;z+=3)SS._.rasterSlice(st,v,z,n.Rw,n.Tw,n,1,detail);
     SS._.rasterSolid(st,v,n,detail)
   }
   st.outlinePass();
   if(shadows)for(let i=0;i<N*N;i++)if(st.sh[i]&&!st.col[i])st.col[i]=0x48150804;
 }
 // Heat bloom and hot fragments are ejected from joint locations in model space.
 function exhaust(q,over,t){
   const age=fusionTime(over),u=fusionShape(over);
   function pixel(x,y,z,rgb){
     const v=st.project(x,y,z),x0=Math.floor(v.x*detail),y0=Math.floor(v.y*detail);
     if(x0<0||x0+detail>N||y0<0||y0+detail>N)return;
     for(let j=0;j<detail;j++)for(let a=0;a<detail;a++){
       const i=x0+a+(y0+j)*N;if(v.d<st.zb[i])st.col[i]=rgb
     }
   }
   if(age>1&&[6,7,9,10,11,20,21].includes(q))for(const s of leaves)for(let j=0;j<13*u;j++){
     const h=13+(q>=6&&q<=11||q>=20?10:0);
     pixel(7*s,17+j,h+Math.sin(j+t*26),j<4?0xffeeffff:j<9?ice:0x996defff);
     if(j<6)pixel(8*s,17+j,h+1,ice)
   }
   for(const [n,angle,lock] of tails){
     let length=9+Math.sin(lock*pi)*9;
     for(let j=0;j<length;j++){
       let d=4+j,dx=-Math.cos(angle)*(1-lock)+Math.sin(angle)*lock,dy=-Math.sin(angle)*(1-lock)-Math.cos(angle)*lock;
       pixel(n.T[0]+dx*d,n.T[1]+dy*d,n.T[2]+5+lock*d*.42,j<3?bolt:0x9155abfc)
     }
   }
   if(over<6.42)return;
   for(let when of [.51,.83,1.16]){
     let progress=(age-when)/.38;
     if(progress<=0||progress>=1)continue;
     for(let i=0;i<30;i++){
       const a=i*2.4,r=(when<.6?8:19)+(12+i%8*3)*progress;
       for(let j=0;j<3;j++)pixel(Math.sin(a)*(r-j),Math.cos(a)*(r-j),(when<.6?17:3)+(10+i%5*3)*progress*(1-progress)*3-progress*5,j?0xaa348ef7:bolt)
     }
   }
 }
 // Freeze a firing pose once per volley. Never retain pooled nodes in a run or save.
 const shots=new WeakMap();
 function sockets(g){
   const prev=shots.get(g);
   if(prev&&prev.frame===g.frame&&prev.aim===g.aim&&prev.over===g.over&&prev.route===g.route&&
      prev.x===g.x&&prev.y===g.y&&prev.pose===combatPose(g)&&prev.arm===g.arm.length&&prev.beat===g.salvo?.last)return prev.points;
   const points={},scale=combatScale(g),ox=leftX(g.x,scale),oy=topY(combatY(g),scale,g.over);
   const target=g.nearest(g,267,true),range=target?clamp(dist(g,target)-(target.r||0)-24,88,234):165;
   mounts={};
   try{
     assemble(g.m,g.aim,combatPose(g),g.route,g.over,g.arm,g.level>=2,g.t,g.salvo,g);
     st.beginFrame();
     const xyz=[0,0,0];
     for(const name in mounts){
       if(!mounts[name])continue;
       const {n,x,y,z}=mounts[name];
       n.toWorld(x,y,z,xyz);
       const pos=st.project(xyz[0],xyz[1],xyz[2]);
       points[name]={x:ox+pos.x*scale,y:oy+pos.y*scale,depth:pos.d,range}
     }
   }finally{mounts=null}
   shots.set(g,{frame:g.frame,x:g.x,y:g.y,pose:combatPose(g),aim:g.aim,over:g.over,route:g.route,arm:g.arm.length,beat:g.salvo?.last,points});
   return points
 }
 function muzzle(g,a,slot){
   const p=sockets(g),delta=diff(a,g.aim),s=delta>0?-1:1;
   const side=s>0?'right':'left';
   if(slot?.[0]==='@')return p[slot.slice(1)];
   if(slot==='wingL'||slot==='wingR')return slot==='wingL'?p.left||p.armL||p.gun:p.right||p.armR||p.gun;
   if(slot==='proto')return p.proto||p.gun;
   if(slot==='aux0'||slot==='aux1'||slot==='aux2'||slot==='aux3')return p[slot]||p.armL;
   if(g.active&&g.route===7&&Math.abs(delta)<=.01&&p.gun)return p.gun;
   if(slot==='route'&&p['route'+s]&&(!g.active||[3,6,7,8,12,15,21].includes(g.route)))return p['route'+s];
   if((g.m===2||g.route===21&&g.active)&&Math.abs(delta)>.01)return p[side]||p['route'+s]||p[s>0?'armR':'armL'];
   return p.gun||p[side]||p.armR||p.left||p.right||p.armL
 }
 function upload(c,paint){
   st.img32.set(st.col);st.ctx.putImageData(st.img,0,0);
   c.save();c.imageSmoothingEnabled=false;
   if(paint&&hue[paint])c.filter='hue-rotate('+hue[paint]+'deg)';
 }
 // Centre on the visible armour, including the one-pixel keyline. Camera
 // fitting must never affect the origin or scale of a combat sprite.
 function portrait(c,m,x,y,w,h,a=1.09,paint=0,q=-1,arm=[],loadout){
   assemble(m,a,0,q,q<0?0:5,arm,false,.48,null,loadout);
   // Orthographic inspection lowers the camera so the armour does not hide
   // the face or the extended claws behind it. The fourth view stays live.
   if(q>=0&&Math.abs(Math.sin(2*a))<.001)st.cam.elev=pi/11;
   paintBody(false);
   let l=N,r=0,t=N,b=0;
   for(let i=0;i<N*N;i++)if(st.col[i]){
     const u=i%N,v=(i/N)|0;
     l=min(l,u);r=max(r,u);t=min(t,v);b=max(b,v)
   }
   const width=r-l+1,height=b-t+1,s=min(w/width,h/height);
   const dw=Math.round(width*s),dh=Math.round(height*s);
   upload(c,paint);
   c.drawImage(st.canvas,l,t,width,height,Math.round(x-dw/2),Math.round(y-dh/2),dw,dh);
   c.restore()
 }
 // The physical armour mask excludes cast shadows, sparks and exhaust.
 // Rebuild at most once per visible pose, only when a foreground object needs it.
 let scan=null,scanned=false;
 function silhouette(){
   if(scanned)return scan;
   if(!scan)scan=surface(N,N);
   const a=st.al,ink=st.img32;
   ink.fill(0);
   for(let i=N+1;i<a.length-N-1;i++)if(a[i]){
     const edge=!(a[i-1]&&a[i+1]&&a[i-N]&&a[i+N]);
     ink[i]=edge?0xfffff88b:(Math.floor(i/N)%6<2?0x90775712:0x77271706)
   }
   scan.getContext('2d').putImageData(st.img,0,0);scanned=true;
   return scan
 }
 function draw(c,m,x,y,a,pose,scale,q=-1,over=0,arm=[],paint=0,core=false,t=0,stroke=null,loadout,lean=settings.low){
   assemble(m,a,pose,q,over,arm,core,t,stroke,loadout);paintBody(!lean);exhaust(q,over,t);
   upload(c,paint);
   scanned=false;
   const sprite={art:st.canvas,x:Math.round(leftX(x,scale)),y:Math.round(topY(y,scale,over)),size:Math.round(N*scale/detail),silhouette};
   c.drawImage(sprite.art,sprite.x,sprite.y,sprite.size,sprite.size);
   c.restore();
   // Valid until the next avatar draw. Foreground cover uses this exact pose.
   return sprite
 }
 // Query the live depth buffer only after drawing the player. A muzzle on the
 // far side may light up the street but must not flash through the torso.
 function exposed(g,f){
   const s=combatScale(g),x=f.x-leftX(g.x,s),y=f.y-topY(combatY(g),s,g.over);
   for(let offset=0;offset<=4;offset+=4){
     const i=Math.floor((x+offset*Math.cos(f.a))*detail/s),j=Math.floor((y+offset*Math.sin(f.a))*detail/s);
     if(i<0||i>=N||j<0||j>=N||st.zb[i+j*N]+2>=f.depth)return true
   }
   return false
 }
 // The simulation centre is inside the torso. Sort against street props
 // using the projected ground origin of this pose, including fusion zoom.
 function groundY(g){
   const s=combatScale(g);
   return topY(combatY(g),s,g.over)+floor*s
 }
 return Object.assign(draw,{muzzle,exposed,portrait,groundY})
})();
// Keep the rules usable by the headless challenge/replay tools without a canvas.
if(typeof Run!=='undefined')Run.projectMuzzle=avatar.muzzle;


// Each model shares the same voxel pitch and axis as the articulated pilot.
function prototypeModel(i,hot=false){
 const k='laboratory/'+i+'/'+!!hot;
 if(foundryCache.has(k))return foundryCache.get(k);
 const v=new SS.Vol(22,34,23),D=0x122236,M=0x425a77,S=0xb6cbd4,T=lamp(parseInt(prototypes[i][3].slice(1),16)),edge=hot?0xf7913d:0x637c96;
 const b=(...a)=>v.box(...a),cy=(...a)=>v.cyl(...a);
 b(4,12,3,17,29,13,D);b(3,14,7,18,23,12,edge);b(6,21,12,15,26,15,S);
 if(i===0){
   for(let x of [2,15])b(x,3,5,x+4,19,12,M).box(x,4,13,x+3,15,14,edge);
   cy(10,9,7,12,6,6,0xa75d26);cy(10,9,13,15,5,5,T);cy(10,9,16,17,3,3,S)
 }else if(i===1){
   for(let x of [4,10,16]){b(x,0,8,x+1,23,9,S);b(x-2,7,6,x+3,18,14,M);b(x-1,10,15,x+2,17,16,T)}
 }else if(i===2){
   cy(10,14,5,15,10,10,0x49367c);cy(10,14,16,17,9,9,T);cy(10,14,18,19,6,6,D);cy(10,14,20,20,3,3,T)
 }else if(i===3){
   for(let x of [5,16]){cy(x,11,9,11,5,10,S);cy(x,11,12,13,4,8,T);cy(x,11,14,15,3,5,M)}
 }else if(i===4){
   for(let x of [5,15])for(let j of [9,20]){cy(x,j,7,15,5,5,0xb53425);cy(x,j,13,15,4,4,T);cy(x,j,16,17,3,3,edge)}
 }else if(i===5){
   for(let j=0;j<4;j++)b(3+j*2,10-j*3,7+j*3,18-j*2,22-j*3,10+j*3,j%2?T:0x3385a9)
 }else if(i===6){
   for(let j=0;j<6;j++)b(2+j,12-j*2,7+j*2,19-j,21-j*2,8+j*2,j%2?T:0xd19446)
 }else for(let x of [2,12]){
   b(x,4,5,x+7,25,15,0x564785);b(x+1,3,8,x+6,6,13,T);b(x+2,9,16,x+5,23,17,T)
 }
 if(hot)for(let x of [0,18])b(x,5,4,x+3,25,8,edge).box(x,6,9,x+2,13,10,T);
 foundryCache.set(k,v);return v
}
