'use strict';
// Cast fittings shared by the menu buttons and the battle instruments.
// All pixels are painted in local coordinates and sampled without smoothing.
const hardware=new Map();
function fitting(id){
 if(hardware.has(id))return hardware.get(id);
 const cv=surface(18,18),c=cv.getContext('2d');
 const K='#071326',D='#3c5876',M='#7f9cbc',W='#dbf4ff',H='#ffffff',A='#ffb43c',Y='#ffe187',O='#994728',T='#46ead9',B='#15869b',R='#ff6a47';
 const box=(x,y,w,h,clr)=>rect(c,x,y,w,h,clr);
 const tile=(x,y,w,h,f,top=W,side=D)=>{
   box(x-1,y-1,w+2,h+2,K);box(x,y,w,h,side);box(x,y,w-1,h-1,f);box(x,y,w-1,1,top)
 };
 if(id==='map'){
   tile(1,4,5,11,A,Y,O);tile(6,5,6,11,W,H,M);tile(12,3,5,11,A,Y,O);
   box(3,9,2,2,K);box(5,10,3,2,K);box(8,8,2,3,K);
   tile(9,2,6,5,R,'#ffb888',O);box(11,4,2,2,W);box(11,7,2,2,R)
 }else if(id==='gear'){
   tile(3,5,12,9,M,W,D);tile(5,2,8,10,W,H,M);
   box(4,7,10,4,K);box(6,8,6,2,T);
   tile(6,11,6,5,M,W,D);box(8,12,2,3,K);
   for(let i=0;i<4;i++){box(1+i,2+i,3,2,A);box(14-i,2+i,3,2,A)}
 }else if(id==='book'){
   tile(2,2,14,14,B,T,D);tile(6,2,10,12,M,W,D);box(3,3,2,10,'#206b85');
   box(4,14,10,2,W);box(8,5,6,2,K);box(8,9,4,1,K);box(11,13,3,4,A)
 }else if(id==='flag'){
   for(let s of [-1,1]){
     for(let i=0;i<12;i++)box(8+s*(i-6),i+2,2,3,i>8?O:W);
     for(let i=0;i<7;i++)box(8+s*(i-6)+s,i+2,2,2,s===1?A:T);
     for(let i=0;i<5;i++)box(8+s*(5-i),10+i,2,2,A)
   }
 }else if(id==='rank'){
   tile(1,3,16,6,A,Y,O);box(3,5,12,2,K);
   tile(4,2,10,8,A,Y,O);box(5,3,2,5,Y);box(6,9,6,2,A);
   box(8,11,2,3,Y);tile(4,14,10,3,A,Y,O)
 }else if(id==='setting'){
   for(let i=0;i<3;i++){box(1,3+i*5,16,2,M);tile([5,10,3][i],2+i*5,5,4,i===1?A:W,H,D)}
 }else if(id==='back'||id==='next'){
   if(id==='back'){c.translate(18,0);c.scale(-1,1)}
   for(let x of (id==='next'?[1,9]:[7])){
     for(let k=-6;k<=6;k++)box(x+5-(Math.abs(k)*.85|0),8+k,3,2,id==='next'?K:W)
   }
   if(id==='back')box(2,7,12,4,W)
 }else if(id==='sound'||id==='mute'){
   tile(1,6,5,7,M,W,D);for(let i=0;i<5;i++)box(5+i,6-i,1,7+2*i,W);
   if(id==='sound'){box(11,6,2,7,T);box(14,4,2,11,B);box(15,6,2,7,T)}
   else for(let i=0;i<6;i++){box(i+11,i+6,2,2,R);box(16-i,i+6,2,2,R)}
 }else if(id==='pause'){
   tile(3,3,5,12,W,H,M);tile(11,3,5,12,W,H,M)
 }else if(id==='skull'){
   tile(2,4,14,9,M,W,D);box(4,3,10,2,W);box(4,7,10,4,K);
   box(5,8,3,2,R);box(10,8,3,2,R);box(6,12,6,3,W);box(8,13,2,2,M)
 }else if(id==='health'){
   tile(2,2,14,11,B,T,D);box(4,12,10,2,B);box(6,14,6,2,B);
   box(8,4,2,8,H);box(5,7,8,2,H)
 }else if(id==='token'){
   tile(1,4,16,10,A,Y,O);box(4,6,1,6,O);box(8,7,6,3,K);box(10,6,2,5,K)
 }else if(id==='bolt'){
   for(let i=0;i<7;i++){box(8-(i>>1),i+2,5,1,Y);box(8-(i>>1),i+9,5-(i>>1),1,A)}
   box(4,8,10,2,A)
 }
 hardware.set(id,cv);return cv
}
function icon(n){
 const cv=fitting(n);cv.url??=cv.toDataURL();
 return '<img alt="" aria-hidden="true" class="sprite glyph-'+n+'" src="'+cv.url+'">'
}
function shotDiagram(c,type){
 const ink=tacticInk[type];
 panelCut(c,16,132,148,34,'#07101ff2');
 const rail=(x,y,a,b)=>stitches(c,x,y,a,b,4,ink);
 const point=(x,y)=>{rect(c,x-5,y-5,10,10,'#dce9ff');rect(c,x-2,y-2,5,5,'#536783')};
 const arrow=(x,y,s=1)=>{rail(x-7*s,y-6,x,y);rail(x-7*s,y+6,x,y)};
 if(type==='area'){
   point(90,149);
   for(let i=0;i<22;i++){
     const a=i*TAU/22;rect(c,87+Math.round(40*cos(a)),146+Math.round(11*sin(a)),5,5,ink)
   }
 }else if(type==='guard'){
   for(let s of [-1,1]){rail(97,149,85,149+s*12);rail(140,149+s*3,109,149+s*3)}
   arrow(114,149,-1);point(67,149)
 }else if(type==='fan'){
   point(47,149);for(let v of [-1,0,1]){rail(55,149,124,149+v*10);rect(c,129,146+v*10,10,6,ink)}
 }else if(type==='seek'||type==='trail'){
   const pts=[[45,155],[75,141],[104,155],[135,141]];
   for(let j=1;j<4;j++)rail(...pts[j-1],...pts[j]);
   for(const [x,y] of pts)point(x,y)
 }else if(type==='return'){
   rail(42,141,132,141);rail(132,141,132,156);rail(132,156,45,156);
   arrow(109,141);arrow(46,156,-1)
 }else{
   point(66,149);point(90,149);point(114,149);rail(36,149,139,149);arrow(139,149)
 }
}
function panelCut(c,x,y,w,h,clr){
 rect(c,x+5,y,w-10,2,clr);rect(c,x+2,y+2,w-4,3,clr);
 rect(c,x,y+5,w,h-10,clr);rect(c,x+2,y+h-5,w-4,3,clr);rect(c,x+5,y+h-2,w-10,2,clr)
}
function trim(c,x,y,w,h,ink='#12253c',edge='#53738c'){
 panelCut(c,x,y+3,w,h,'#020a17');panelCut(c,x,y,w,h,edge);
 panelCut(c,x+1,y+1,w-2,h-2,ink);
 rect(c,x+6,y+1,w-12,1,'#ffffff21');rect(c,x+5,y+h-3,w-10,2,'#020a177d')
}
function meter(c,x,y,w,h,n,color,segments=12){
 rect(c,x-2,y-2,w+4,h+4,'#435975');rect(c,x-2,y-2,w+4,h+3,'#040d1d');
 rect(c,x,y,w,h,'#1e3348');
 const len=Math.round(w*clamp(n,0,1));
 if(len){
   rect(c,x,y,len,h,color);rect(c,x,y,len,2,'#ffffff71');
   if(h>5)rect(c,x,y+h-2,len,2,'#04152842');
   rect(c,x+len-1,y,1,h,'#f5faff7c')
 }
 for(let i=1;i<segments;i++)rect(c,x+Math.round(w*i/segments),y,2,h,'#041221ac')
}
// A machined octagonal thumb well. Fade the training cue once steering starts.
function steering(c,g,W,H,stick,danger){
 if(!stick&&(g.t>5.5||g.walk>1))return;
 const j=stick||{x:W*.5,y:H*.787,dx:0,dy:0};
 c.save();c.translate(Math.round(j.x),Math.round(j.y));
 c.globalAlpha=danger?.26:stick?.83:.58*clamp(5.5-g.t,0,1);
 const seat=cachedArt('joystick',()=>{
   const v=surface(50,50),p=v.getContext('2d');
   for(let i=-21;i<=21;i++){
     let z=min(21,30-Math.abs(i));
     rect(p,25-z,25+i,2*z,1,'#050f1d');
     if(Math.abs(i)<20)rect(p,27-z,25+i,2*z-4,1,i<0?'#758da4':'#334864');
     if(Math.abs(i)<18)rect(p,29-z,25+i,2*z-8,1,'#112138');
     if(Math.abs(i)<16)rect(p,31-z,25+i,2*z-12,1,'#20354a')
   }
   p.translate(25,25);
   for(let i=0;i<4;i++){
     rect(p,-3,-21,6,2,'#83f5f5');rect(p,-1,-16,2,2,'#8db4c9');
     p.rotate(Math.PI/2)
   }
   return v
 });
 c.imageSmoothingEnabled=false;c.drawImage(seat,-50,-50,100,100);
 const x=Math.round(j.dx),y=Math.round(j.dy);
 if(stick)stitches(c,0,0,x,y,9,'#081722');
 c.translate(x,y);
 trim(c,-18,-17,36,35,stick?'#316681':'#35516b',stick?'#65fbef':'#adcee6');
 panelCut(c,-14,-14,28,27,'#142a43');
 for(let k=-1;k<=1;k++)rect(c,-8,k*5-2,16,3,k===0?'#89ecfc':'#4a7088');
 c.restore()
}
// Keep the action cue aligned with jointStep. Reading a target here never reserves it.
function jointWait(g){
 if(g.trip.job?.ride)return '下车后发动';
 if(g.dash)return '冲刺中';
 if(g.active&&!weaponOnline(g))return '变形中';
 if(g.shots.length>100||g.devices?.length>44)return '弹幕冷却';
 const id=g.joint.id;
 if(actionType(id)===2&&g.dashWait)return '冲刺冷却';
 if(actionType(id)===1&&!g.nearest(g,267,true))return '靠近敌群';
 return ''
}
function instruments(c,g,W,H,top){
 const red=g.hp/g.maxhp<=.28;
 c.imageSmoothingEnabled=false;
 const title=g.endless?'无尽 '+(g.round+1)+' 轮':g.practice?'试射 · '+districts[g.d][0]:g.trial?'试驾 · '+districts[g.d][0]:g.challenge?'同局挑战':pad(g.d+1)+'  '+districts[g.d][0];
 trim(c,9,top+6,372,65,'#0b192bf5');
 rect(c,16,top+13,4,15,'#f8af44');
 label(c,title,26,top+26,title.length>8?12:14,'#ffe09a','left');
 c.drawImage(fitting('skull'),275,top+9,21,21);
 label(c,'击破 '+g.kills,369,top+26,14,'#e7f4ff','right');
 panelCut(c,146,top+2,98,35,'#44597c');panelCut(c,148,top+3,94,31,'#061021');
 rect(c,163,top+2,64,2,g.practice?'#83fdec':'#ffbb54');
 label(c,clock(g.practice?max(0,Math.ceil(20-g.time)):max(g.time,0)),195,top+26,22,'#f5fbff');
 c.drawImage(fitting('health'),16,top+33,21,21);
 const hp=red?'#ff7159':'#44e4b1';
 meter(c,43,top+39,238,10,g.hp/g.maxhp,hp,14);
 label(c,Math.ceil(g.hp)+' / '+g.maxhp,369,top+49,14,red?'#ff9974':'#d4fff1','right');
 const refitting=g.level===15&&g.patches<3;
 const queued=!g.choice&&(g.vaultReady||g.pendingDraft||g.loot.length);
 label(c,queued?'待装':refitting?'改'+(g.patches+1):g.syncMode!=null?(g.syncMode?'伏击':'破阵'):'LV.'+g.level,18,top+64,11,queued?'#ffdd70':'#8bd0ff','left');
 meter(c,61,top+58,307,5,refitting?clamp(1-(g.req-g.xp)/[80,190,216][g.patches],0,1):g.syncMode!=null?clamp(1-(g.syncGoal-g.xp)/18,0,1):g.level===15?1:(g.xp-thresholds[g.level-1])/(g.req-thresholds[g.level-1]),queued||g.syncMode!=null&&g.xp>=g.syncGoal?'#ffdc61':'#58b4ff',0);
 if(g.hurt>.3&&!g.trip.job?.ride){
   const a=.8*(g.hurt-.3);
   for(let j=0;j<3;j++){c.strokeStyle='rgba(255,68,27,'+a/(j+1)+')';c.lineWidth=9+j*9;c.strokeRect(0,0,W,H)}
 }
}
function battleLine(c,g,str,y,danger=false,accent='#ffca6a',urgent=false){
 const size=str.length>23?11:str.length>18?12:14;
 c.font='700 '+size+'px "Microsoft YaHei","PingFang SC",sans-serif';
 const half=Math.min(180,Math.max(64,Math.ceil(c.measureText(str).width/2)+15));
 const ink=urgent?'#fff899':danger?'#ffe7c3':accent;
 trim(c,195-half,y-17,half*2,26,danger?'#a4271cf7':'#091629ed',danger?'#ff7256':'#364e64');
 for(let s of [-1,1]){
   rect(c,195+s*(half-6),y-11,s*3,14,ink);
   if(urgent)for(let j=0;j<3;j++)rect(c,195+s*(half+4+j*5),y-10,s*3,12,j===2?'#ff9762':ink)
 }
 if(c.measureText(str).width>2*half-17){
   c.fillStyle=ink;c.textAlign='center';c.fillText(str,195,y+1,2*half-17)
 }else label(c,str,195,y+1,size,ink)
}
function lowerDeck(c,g,W,H,stick,danger){
 const bottom=Math.round(H-safeBottom()-9),col=g.active?'#ffbd4e':g.color;
 steering(c,g,W,H,stick,danger);
 const y=bottom-57;
 trim(c,9,y,372,57,'#0b192bf2',g.active?'#de9842':'#49627e');
 const remaining=g.over+(g.extendTicks||0)/60;
 const heat=g.active?min(1,remaining/8):g.energy/100;
 const power=g.route<0?g.reserve?'进化储备  +'+g.reserve:'收集经验 · 升级进化':g.active?'合体  '+remaining.toFixed(1)+' 秒':g.energy>=100?'已充满 · 接敌合体':'过载  '+Math.floor(g.energy)+'%';
 const name=g.active?formNames[g.route]:g.level<2?rigs[g.m][0]:g.kit;
 c.drawImage(fitting('bolt'),17,y+6,22,22);
 label(c,name,43,y+23,16,'#f0f9ff','left');
 label(c,power,369,y+23,14,col,'right');
 meter(c,22,y+33,346,12,g.route<0?(g.reserve||0)/100:heat,col,16);
 const wait=g.dashWait,ink=wait?'#9bafc7':'#76ffdd';
 const primed=!wait&&!g.dash&&input.released>0&&g.frame-input.released<=24&&input.released>(g.dashStart||0);
 for(let j=0;j<2;j++)for(let i=-4;i<=4;i++)rect(c,149+7*j-Math.abs(i),y+14+i,3,2,ink);
 label(c,wait?'冲刺 '+(wait/60).toFixed(1):g.dash?'突进中':primed?'再推冲刺':'冲刺就绪',166,y+22,12,ink,'left');
 let marks=0,ruins=0;
 for(const spot of g.trip.sites)if(spot.done)marks++;
 if(g.trip.ruins)for(const spot of g.trip.ruins)if(spot.done)ruins++;
 const found=g.trip.hunt?.found||0;
 const info=g.practice?'武装发动 '+g.trip.power.count+' 次':found?'秘藏  '+found+'/3':ruins?'遗迹  '+ruins+'/3':'设施  '+marks+'/'+g.trip.sites.length;
 const extra=[...g.arm.map(i=>partName(g,i)),...(g.half>=0?[addons[g.half*2][1]+' · 待组装']:[])].join(' · ');
 const linked=g.grafts?.length>0,flash=linked&&g.frame-g.linkAt<28;
 const width=linked?270:extra?270:108;
 panelCut(c,195-width/2,y-23,width,22,'#071525de');
 const joint=g.joint,plan=joint&&tandemPlans[joint.id];
 if(plan&&g.frame-g.braceHit<44){
   label(c,'迎击 · 已挡伤',74,y-7,13,'#86ffe3','left');
   label(c,g.bankAt===g.braceHit?'破甲弹 +1':'反击充能',316,y-7,12,'#fff397','right');return
 }
 if(plan&&g.frame-g.comboAt<76){
   label(c,plan[2]+'  ×'+g.comboCount,74,y-7,13,plan[5],'left');
   label(c,g.clutchAt===g.comboAt?'双炮追射':g.braceUntil>g.frame?'迎击盾 ×1':plan[3],316,y-7,12,'#fff9c8','right');
   meter(c,73,y-4,243,2,1-(g.frame-g.comboAt)/76,plan[5],0);
   return
 }
 if(plan&&joint.cool<=g.frame&&(!flash||riskPlan(joint.id))&&(!linked||riskPlan(joint.id)||g.frame%240<146)){
   const run=joint.id===0||joint.id===3,stop=joint.id===1||joint.id===4;
   const u=run?joint.charge/180:stop?joint.charge/64:joint.id===7?(g.kills-joint.last)/8:1;
   label(c,plan[2],74,y-7,12,plan[5],'left');
   const wait=!joint.prime&&riskPlan(joint.id)&&u>=1?jointWait(g):'';
   const hint=joint.prime?'接敌首发':wait||(stop&&u>=1?(joint.hold?'保持停顿':'松手 0.3 秒'):actionType(joint.id)===2?'松手再推':plan[3]);
   label(c,hint,316,y-7,12,u>=1&&!wait?'#fff699':'#b7daf1','right');
   meter(c,146,y-13,94,5,min(1,u),plan[5],6);return
 }
 if(linked){
   for(let j=0;j<g.grafts.length;j++){
     const id=g.grafts[j],x=75+j*25;
     drawFit(c,graftArt(id),x,y-14,21,17);
     for(let n=0;n<g.ranks[id];n++)rect(c,x-7+n*5,y-5,4,2,graftBook[id][2])
   }
   const pair=g.grafts.length===2;
   label(c,graftName(g.grafts)+(pair?' ×'+(g.linkCount||0):' · 待联动'),pair?117:92,y-7,12,flash?'#fff6a5':'#82ead8','left');
   if(pair)meter(c,117,y-4,86,2,flash?1:min(1,(g.links||0)/(g.active?2:4)),flash?'#ffe78b':'#76ffef',g.active?2:4)
 }else if(extra)label(c,extra,69,y-7,11,'#c2dff7','left');
 const hint=driveHint(g);
 if(hint){
   const i=driveKind(g.grafts),ink=drives[i][2];
   label(c,hint,320,y-7,12,ink,'right');
   if(i>0&&g.motion)meter(c,229,y-4,91,2,min(1,i===2?g.motion.run/86:g.motion.ready?1:g.motion.run/82),ink,6)
 }else label(c,info,extra||linked?320:195,y-7,12,'#c4e6f9',extra||linked?'right':'center')
}

