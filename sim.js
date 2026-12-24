'use strict';
function forgeCheck(g,before){
 const i=g.arm.find(i=>isForge(g,i)&&!before.includes(i));
 if(i==null)return;
 g.forgeAt=g.frame;g.forgeId=i;g.radar=2;g.energy=min(100,g.energy+22);
 g.fx('ring',g.x,g.y,'#fff297',171,.52);g.say('超武锻成 · '+recipes[i][1],2.4)
}
function pullCluster(g,p,r,n,force){
 g.fx('ring',p.x,p.y,'#cb92ff',r,.26);
 for(const u of g.mobs)if(u.wait<=0&&u.hp>0&&dist(p,u)<r+u.r&&g.clear(p,u)){
   if(!u.boss){
     const a=angle(u,p),amount=min(force,dist(u,p)/5);
     for(let i=0;i<5;i++)g.move(u,cos(a)*amount,sin(a)*amount,u.r*.78);
     u.stun=max(.3,u.stun)
   }
   g.hit(u,n*g.atk)
 }
}
function armVolley(g,e,i,j){
 const f=g.frame,o=isForge(g,i),a=angle(g,e),s='aux'+j;
 const point=(v,d)=>({x:g.x+cos(v)*d,y:g.y+sin(v)*d});
 function shot(v,n,k='bolt',speed=355,pierce=0){
   const q=g.fire(g,v,n,k,speed,pierce,true,s);
   if(o)q.forge=i;
   return q
 }
 const ray=(p,d,w)=>g.beam(g,p,d*g.atk,w,s);
 if(i>=16)return arsenalVolley(g,e,i,s,o,a,shot,ray,point);
 switch(i){
 case 0:case 1:{
   const count=o?(i?12:6):3;
   for(let l=0;l<count;l++)shot(a+(o?TAU*l/count:(l-1)*(i?.5:.25)),o?12:9,i?'bolt':'seek',328,o?1:0);
   break
 }
 case 2:shot(a,o?58:32,'bolt',622,o?12:3);break;
 case 3:{
   ray(e,24,14);
   if(o){
     let v=e;const seen=[v];
     while(seen.length<5){
       const t=g.mobs.find(t=>!seen.includes(t)&&t.hp>0&&t.wait<=0&&dist(t,v)<162&&g.clear(v,t));
       if(!t)break;
       g.beam(v,t,21*g.atk,7,'field');seen.push(t);v=t
     }
     g.area(v,57,27*g.atk)
   }break
 }
 case 4:for(let l of [-1,1])shot(a+l*.32,o?21:12,'return',430,6);break;
 case 5:if(o)pullCluster(g,g,165,14,12);g.area(g,119,(o?40:27)*g.atk);break;
 case 6:case 7:
   g.zone(g,65,1.75,8*g.atk,'#77edfc');
   if(i===7){g.zone(g.last,62,1.2,(o?17:7)*g.atk,'#ff954b');if(o)g.guard=max(g.guard,.56)}
   else if(o)for(let k=0;k<3;k++){const p=point(a+k*TAU/3,94);if(g.clear(g,p))g.zone(p,59,1.75,9*g.atk,'#69aaff')}
   break;
 case 8:for(const d of [-.23,0,.23])shot(a+d,15,'ice',396,3);break;
 case 9:
   shot(a,14,'ice',439,1);g.area(e,o?100:70,(o?33:18)*g.atk,true);
   for(const v of g.mobs)if(v.hp>0&&!v.boss&&dist(v,e)<(o?100:70)&&g.clear(e,v)){
     v.stun=max(v.stun,.65);if(o&&!v.elite&&v.hp<v.maxhp*.4)g.hit(v,v.hp+10)
   }
   break;
 case 10:{
   const p={x:e.x,y:e.y};ray(p,o?31:20,9);pullCluster(g,point(a,50),dist(g,e)+10,12,10);
   if(o){g.beam(p,g,27*g.atk,22,'field');g.area(p,62,24*g.atk)}
   break
 }
 case 11:
   shot(a,13,'spool',400);
   if(o)g.well={x:e.x,y:e.y,end:f+76};
   else pullCluster(g,e,104,21,9);break;
 case 12:
   for(const d of o?[-.35,0,.35]:[0])ray(point(a+d,310),o?38:28,9);break;
 case 13:
   for(let d=35;d<=185;d+=50){let p=point(a,d);if(!g.clear(g,p))break;g.zone(p,38,1.2,9*g.atk,'#ff954b');
     if(o&&d===185)for(let k=-2;k<=2;k++)g.fire(p,a+.37*k,16,'fire',321,2,false,'field')
   }break;
 case 14:for(const d of o?[0,.42,2.7,3.14,3.58]:[2.8,3.48])shot(a+d,17,'return',370,6);break;
 case 15:
   for(let p of o?[g.last,...g.nodes.slice(-1)]:[g.last]){
     if(dist(g,p)>350)continue;
     g.fx('ring',p.x,p.y,'#df98ff',37,.39);
     for(let l=-1;l<=1;l++)g.fire(p,angle(p,e)+l*.31,14,o?'seek':'bolt',370,1,false,'field')
   }break
 }
}
function syncVolley(g){
 if(g.syncMode==null||g.xp<g.syncGoal||g.shots.length>98)return false;
 const e=g.nearest(g,267,true);if(!e)return false;
 g.syncGoal=g.xp+18;g.syncShots=(g.syncShots||0)+1;g.syncAt=g.frame;
 for(let j=0;j<g.arm.length;j++)armVolley(g,e,g.arm[j],j);
 g.fx('ring',g.x,g.y,'#ffed85',122,.31);
 g.say(syncArms[g.syncMode][0]+(g.arm.length>2?' · 三炮联动':' · 双炮联动'),1.35);
 return true
}
// Draw from distinct actions. Capture recent campaign picks at launch, never
// read mutable profile state when a card menu reopens after a checkpoint.
function rememberRoute(g,profile){
 if(!g.challenge&&!g.trial&&!g.practice)g.recentPlans=(profile.recentPlans||[]).slice(0,2)
}
function recordRoute(g,profile){
 if(g.arm.length&&!g.challenge&&!g.reprise&&!g.trial&&!g.practice&&!g.endless){
   const id=planIndex[g.arm[0]>>1];
   profile.recentPlans=[id,...(g.recentPlans||[]).filter(k=>k!==id)].slice(0,2)
 }
}
function mountOffers(g,lv){
 const salt=(g.seed^Math.imul(g.d+1,0x9e3779b1)^Math.imul(g.route+3,0x85ebca6b))>>>0;
 const roll=draftRoll(salt+lv*137+g.rerolled*2777);
 const draw=a=>a[Math.floor(roll()*a.length)];
 const pool=familyTips.map((_,i)=>i).filter(i=>!g.arm.some(x=>x>>1===i));
 const ready=i=>isForge(g,i*2)||isForge(g,i*2+1);
 if(!g.arm.length){
   const fixed=lv===4&&g.focusGun!=null&&!g.rerolled;
   const recent=g.rerolled?[]:g.recentPlans||[];
   const fresh=pool.filter(i=>!recent.includes(planIndex[i]));
   const a=fixed?g.focusGun>>1:draw(fresh);
   const different=i=>actionType(planIndex[i])!==actionType(planIndex[a]);
   const choices=fresh.filter(different);
   const b=draw(choices.length?choices:pool.filter(different));
   return [[a,fixed?'指定图纸':'武装前件'],[b,'武装前件']]
 }
 const mate=partnerOf(g.arm[0]);
 const rest=pool.filter(i=>i!==mate),suited=rest.filter(ready);
 const other=draw(suited.length&&!g.rerolled?suited:rest);
 if(g.rerolled)return [[other,'武装前件'],[draw(rest.filter(i=>i!==other)),'武装前件']];
 const joint=[mate,'联装图纸'],weapon=[other,ready(other)?'已有合成芯片':'武装前件'];
 return roll()<.58?[joint,weapon]:[weapon,joint]
}
function focusMount(g,i){
 if(!g.challenge&&!g.trial&&!g.practice&&Number.isInteger(i)&&addons[i]&&g.rerolls>0){
   g.focusGun=i;g.rerolls--;g.say('指定图纸 · 4 级可选 '+addons[i][1])
 }
}
function armStep(g){
 runDevices(g);refitStep(g);
 if(g.syncMode===1){
   if(g.moving){g.syncHold=0;g.movedForSync=true}
   else if(g.movedForSync&&!g.dash&&++g.syncHold>=30&&syncVolley(g))g.movedForSync=false
 }
 const p=g.well;if(!p)return;
 if(g.frame>=p.end){g.area(p,115,45*g.atk,true);g.well=null}
 else if(g.frame%14===0)pullCluster(g,p,124,5,7)
}
// A street closes in from both sides. The open axis and approach pattern
// alternate. Entry pads use a private seed so a failed placement is harmless.
function lockdown(g){
 const index=[32,77,110,153,195,223,265].indexOf(g.frame/60);
 if(index<0||g.summonAt)return;
 const rng=draftRoll(g.seed+g.d*401+g.frame),a=rng()*TAU;
 const count=16+index*3;
 let placed=0;
 for(let n=0;n<count*3&&placed<count&&g.mobs.length<71;n++){
   const v=a+(n%2)*Math.PI+(rng()-.5)*(index%2?1.3:2.25),r=186+95*rng();
   const p={x:g.x+cos(v)*r,y:g.y+sin(v)*r};
   if(!g.free(p.x,p.y,16))continue;
   g.spawn(placed%6===5?1:0,false,false,false,p);
   const e=g.mobs[g.mobs.length-1];
   e.s*=1.42;e.wait=.85+placed*.031;e.blockade=true;placed++
 }
 g.alarm=g.frame;
 // Recover an intact relay from a side lane before the wreck burns out.
 const kind=(index+g.d)%3;
 for(let j=0;j<38;j++){
   const v=a+Math.PI/2+j*2.4,d=142+j%3*21;
   const p={x:g.x+d*cos(v),y:g.y+d*sin(v)};
   if(!g.free(p.x,p.y,26)||!g.clear(g,p)||g.trip.sites.some(z=>dist(p,z)<62))continue;
   g.relay={...p,kind,end:g.frame+840};break
 }
 fieldBargain(g,index);
 g.say('两翼夹击 · 从空隙突围',2)
}
const relays=[['修理舱','修复 26 点装甲','#79ffd5'],['电磁塔','冻结周围敌群 · 充能 45','#80dfff'],['火箭架','十二发追猎弹 · 吸取晶体','#ffd164']];
function relayStep(g){
 const p=g.relay;
 if(!p)return;
 if(g.frame>=p.end||g.bossIn||g.endless){g.relay=null;return}
 if(takeBargain(g,p))return;
 if(dist(g,p)>40||!g.clear(g,p))return;
 g.relay=null;g.relayAt=g.frame;g.relays=(g.relays||0)+1;
 if(!p.kind)g.heal(26);
 if(p.kind===1){
   for(const u of g.mobs)if(!u.boss&&dist(u,p)<240&&g.clear(p,u))u.stun=max(u.stun,2.6);
   if(g.route>=0)g.energy=min(100,g.energy+45);else g.reserve=min(50,(g.reserve||0)+45)
 }
 if(p.kind===2){
   g.radar=3;
   for(let i=0;i<12;i++)g.fire(p,i*TAU/12,36,'seek',350,1,false,'field')
 }
 g.fx('ring',p.x,p.y,relays[p.kind][2],170,.5);g.say(relays[p.kind][1],1.7)
}
function draftRoll(seed){
 // Skip the correlated first samples of the LCG for nearby challenge seeds.
 const roll=seeded(seed);roll();roll();roll();return roll
}
function salvageCards(g){
 const parts=g.grafts||[],stock=g.loot[0],rng=draftRoll(stock.seed);
 const pool=[0,1,2,3].filter(id=>!parts.includes(id));
 const options=[];
 if(parts.length<2){
   for(let i=0;i<2;i++){
     const id=pool.splice(!i&&pool.includes(stock.kind)?pool.indexOf(stock.kind):Math.floor(rng()*pool.length),1)[0];
     const plan=g.blueprint?.find(k=>!parts.includes(k));
     const part=i===1&&plan!=null&&options[0][1]!==plan?plan:id;
     const [name,desc]=graftBook[part],pair=parts.length?graftPairs[pairKey(parts[0],part)]:null;
     options.push(['graft',part,name,pair?pair[1]+'。'+drives[driveKind([parts[0],part])][1]:desc+'。再装一件可解锁联动',
       (part===plan?'图纸 · ':'')+(pair?pair[0]:part===stock.kind?'原装移植':'拆解改造')])
   }
 }else{
   for(const id of parts){
     const rank=g.ranks[id];
     if(rank<3)options.push(['graft',id,graftBook[id][0]+'  '+['','Ⅱ','Ⅲ'][rank],
       rank===1?'增加一发炮弹，扩大弹幕':'单发伤害提高 60%，缩短装填时间','升级 · '+graftName(parts)])
   }
 }
 const choices=availableCircuits(g);
 while(options.length<3&&choices.length){
   const k=choices.splice(Math.floor(rng()*choices.length),1)[0];
   options.push(circuitCard(g,k))
 }
 if(options.length<3)options.push(['recycle',0,'拆解供能','修复 25 装甲，充能 35 点','立即生效']);
 if(options.length<3)options.push(['recycle',1,'重铸装甲','装甲上限和当前装甲 +8','本局强化']);
 if(options.length<3)options.push(['recycle',2,'火控配重','全武器伤害 +8%','本局强化']);
 return options
}
function circuitCard(g,id){
 const pair=g.arm.find(i=>recipes[i][0]===id);
 const both=g.arm.filter(i=>recipes[i][0]===id);
 if(both.length===2&&!isForge(g,pair))return ['circuit',id,circuits[id][0],both.map(i=>recipes[i][1]).join(' ＋ '),'一芯双进化 · 省 1 槽'+(id===7?' · 移速−15%':'')];
 if(pair!=null&&!isForge(g,pair))return ['circuit',id,circuits[id][0],recipes[pair][2],'合成 '+recipes[pair][1]+({6:' · 受伤+40%',7:' · 移速−15%',8:' · 主炮射速−20%'}[id]||'')];
 return g.chips.includes(id)?['circuit',id,circuits[id][0]+' Ⅱ',upgrades[id],'强化已装 · 不占槽']:['circuit',id,...circuits[id]]
}
function availableCircuits(g){
 return circuits.map((_,i)=>i).filter(i=>g.chips.includes(i)?!g.tuned.includes(i):g.chips.length<4)
}
function installCircuit(g,id){
 if(g.chips.includes(id)){
   g.tuned.push(id);
   if(id===4)g.fuseBlown=false;
   if(id===6)g.damage*=1.25;
   if(id===7)g.speed/=.85;
   if(id===8)g.rate/=.8;
   return
 }
 g.chips.push(id);
 if(id===6)g.damage*=1.35;
 if(id===7)g.speed*=.85;
 if(id===8)g.rate*=.8
}
function salvageMount(g,k){
 if(k[0]==='graft'){
   const id=k[1];
   if(!g.grafts.includes(id)){
     g.spare=salvageCards(g).find(c=>c[0]==='graft'&&c[1]!==id)[1];
     g.grafts.push(id);
     if(g.raid?.crate)g.raid.crate.part=g.spare;
     if(!g.reprise&&!g.challenge&&!g.endless&&!g.tape)g.firstFit=true
   }
   g.ranks[id]++;g.gunTimers[id]=0;
   g.fitAt=g.frame;g.fitPart=id;
   g.fx('ring',g.x,g.y,graftBook[id][2],115,.44)
 }else if(k[0]==='circuit')installCircuit(g,k[1]);
 else if(k[1]===0){g.heal(25);if(g.route>=0)g.energy=min(100,g.energy+35);else g.reserve=min(50,(g.reserve||0)+35)}
 else if(k[1]===1){g.maxhp+=8;g.heal(8)}
 else g.damage+=.08;
 const source=g.loot.shift();
 const name=graftName(g.grafts);
 g.say(k[0]==='graft'&&g.grafts.length===2?'联动启动 · '+name:'装配完成 · '+k[2],2);
 g.fx('recover',source.x,source.y,graftBook[source.kind][2],0,.36,{id:source.kind});
 g.choice=false
}
function graftVolley(g,enemy){
 if(!g.grafts?.length||!enemy||g.active&&!weaponOnline(g))return;
 const a=g.aim;
 if(Math.abs(diff(a,angle(g,enemy)))>.32)return;
 for(const id of g.grafts){
   if(g.frame<g.gunTimers[id]||g.shots.length>105||g.fitPart===id&&g.frame-g.fitAt<23)continue;
   const rank=g.ranks[id],count=[1,1,2,3][id]+(rank>=2?1:0);
   g.gunTimers[id]=g.frame+Math.round([136,125,114,152][id]*(rank===3?.8:1)*(g.active?.58:1)/(g.chips?.includes(8)?1.5:1));
   const type=['bolt','bolt','ice','seek'][id],damage=[16,14,10,7][id]*(rank===3?1.6:1);
   for(let j=0;j<count;j++){
     const q=g.fire(g,a+(j-(count-1)/2)*[.21,.15,.19,.34][id],damage,type,[365,511,405,329][id],id===1?2:0,false,'@graft'+id+'_'+j);
     q.graft=id
   }
 }
}
// Only the original transplanted rounds charge a pair. Children cannot recurse.
function graftImpact(g,q,e){
 const id=q.graft,at={x:q.x,y:q.y};
 const blast=(p,r,n,color)=>{
   g.fx('ring',p.x,p.y,color,r,.28);
   for(const u of g.mobs)if(u.hp>0&&u.wait<=0&&dist(u,p)<r+u.r&&g.clear(p,u))g.hit(u,n*g.atk)
 };
 const jump=(start,count,dmg,kind)=>{
   let p=start;const seen=[e.id];
   for(let j=0;j<count;j++){
     let target=null,range=135;
     for(const u of g.mobs){
       if(u.hp<=0||u.wait>0||seen.includes(u.id))continue;
       const d=dist(p,u);if(d<range&&g.clear(p,u)){target=u;range=d}
     }
     if(!target)break;
     const u=target;seen.push(u.id);
     g.fx('arc',p.x,p.y,kind===1?'#ffb04a':'#80fcff',0,.28,{ex:u.x,ey:u.y});
     g.hit(u,dmg*g.atk);
     if(kind===1)blast(u,49,12,'#ff905e');
     if(kind===6)u.stun=max(u.stun,.85);
     p=u
   }
 };
 if(q.child!=null){
   if(q.child===3)blast(at,44,11,'#ff914b');
   if(q.child===7)jump(at,2,12,7);
   if(q.child===11)e.slow=1.4;
   return
 }
 if(id===0)blast(at,51,10,'#ff9052');
 if(id===1)jump(at,1,10,0);
 if(g.grafts.length!==2)return;
 g.links=(g.links||0)+1;
 if(!q.ram&&(g.links<(g.active?2:4)||g.frame<(g.linkReady||0)))return;
 const key=pairKey(...g.grafts);
 g.links=0;g.linkReady=g.frame+(g.active?29:54);g.linkAt=g.frame;g.linkCount=(g.linkCount||0)+1;
 g.fx('ring',q.x,q.y,'#fff3a2',71,.31);
 if(e.boss)g.hit(e,38*g.atk);
 if(key===1||key===6){
   if(key===1)blast(at,49,12,'#ff905e');else e.stun=max(e.stun,.85);
   jump(at,key===1?3:5,18,key);return
 }
 if(key===2)for(const u of g.mobs)if(dist(at,u)<84&&g.clear(at,u))u.stun=max(u.stun,.82);
 const n=key===2?8:key===3?4:key===7?3:6;
 const targets=key===2?[]:g.mobs.filter(u=>u!==e&&u.hp>0&&u.wait<=0&&dist(at,u)<220&&g.clear(at,u));
 for(let j=0;j<n&&g.shots.length<120;j++){
   const s=g.fire(at,q.a+TAU*j/n,13,key===2?'ice':'seek',295,0,false,'field');
   s.child=key;s.seen.push(e.id);
   if(targets.length)s.lock=targets[j%targets.length].id
 }
}
function warningCovers(w,p){
 const d=dist(w,p);
 if(w.k==='spot')return d<w.r+8;
 if(w.k==='ring')return Math.abs(d-w.r)<24;
 if(w.k==='out')return d>w.r;
 return lineDist(p,w,{x:w.ex,y:w.ey})<w.r+8&&
   (w.reason!=='敌方火力'||p.clear(w,p))
}
// A single bounded checkpoint, with no effects or nested previous checkpoint.
function takeFork(g){
 if(g.spare==null||!g.grafts.length||g.grafts.includes(g.spare)||g.practice||g.challenge||g.endless||g.reprise)return;
 const old=g.grafts.slice(),alt=old.slice();
 alt[alt.length-1]=g.spare;
 const state=g.snapshot(true);
 g.tape={state,old,alt,from:g.frame,base:null,picks:[]}
}
function forkScore(g,state){
 return {kills:g.kills-state.kills,hits:g.hits-state.hits,links:(g.linkCount||0)-(state.linkCount||0),
   frames:g.frame-state.frame,alive:g.hp>0,gear:g.grafts.slice(),raid:!!g.raid?.won}
}
function exchangePart(g){
 if(!g.grafts.length||g.spare==null||g.grafts.includes(g.spare))return;
 const slot=g.grafts.length-1,old=g.grafts[slot],part=g.spare;
 g.grafts[slot]=part;g.spare=old;g.ranks[part]=g.ranks[old];g.ranks[old]=0;g.motion=null;
 g.gunTimers[part]=g.reprise?g.gunTimers[old]:0;
 g.fitPart=part;
 if(!g.reprise){
   g.fitAt=g.frame;g.shiftAt=g.frame;
   g.links=0;g.linkReady=g.frame;g.linkAt=-99
 }
 g.fx('ring',g.x,g.y,graftBook[part][2],100,.38);
 g.say('换装完成 · '+graftName(g.grafts),1.8)
}
function spawnCrate(g){
 if(!g.grafts.length||g.spare==null||g.reprise||g.exchanges)return;
 const dir=draftRoll(g.seed+g.frame*31)()*TAU;
 for(let n=0;n<48;n++){
   const a=dir+n*2.4,r=n<28?122:89,x=g.x+r*cos(a),y=g.y+r*sin(a);
   if(!g.free(x,y,19)||!g.clear(g,{x,y}))continue;
   let ok=true;
   for(let i=1;i<16;i++)if(!g.free(g.x+(x-g.x)*i/16,g.y+(y-g.y)*i/16,15)){ok=false;break}
   if(!ok)continue;
   g.raid.crate={x,y,part:g.spare};
   return
 }
}
function aimedAtCrate(g,d){
 const p=g.raid?.crate;
 if(!p||dist(g,p)<20||!g.clear(g,p))return false;
 const alignment=u=>((u.x-g.x)*d.x+(u.y-g.y)*d.y)/max(.1,dist(g,u));
 const aim=alignment(p);
 // A glancing hit while fleeing or lining up a core must not spend a weapon.
 return aim>=.956&&!g.mobs.some(e=>e.core&&e.hp>0&&e.wait<=0&&dist(g,e)<153&&alignment(e)>=aim&&g.clear(g,e))
}
function takeCrate(g,old){
 const p=g.raid?.crate;
 if(!p||!g.dash.toCrate||lineDist(p,old,g)>29||!g.clear(g,p))return;
 delete g.raid.crate;
 g.raid.swap=g.frame;g.exchanges=(g.exchanges||0)+1;
 g.fx('recover',p.x,p.y,graftBook[p.part][2],0,.36,{id:p.part});
 exchangePart(g);
 // Spend the one field exchange on a breach. The first impact is armed
 // even if the nearest group hasn't landed yet.
 g.links=4;g.dashReady=g.frame+30;
 g.invulnerableUntil=g.frame+36;
 if(g.grafts.length===2){
   const enemy=g.nearest(g,220,true);
   if(enemy&&g.clear(g,enemy))graftImpact(g,{x:enemy.x,y:enemy.y,a:angle(g,enemy),ram:true},enemy)
 }
}
function canReprise(g){return !!(g?.tape?.base&&!g.challenge&&!g.endless&&!g.reprise&&!g.trial)}
function replayLoadout(tape){
 return tape.base.gear[tape.old.length-1]===tape.old[tape.old.length-1]?tape.alt:tape.old
}
function kitEffect(parts){
 return parts.length===2?graftPairs[pairKey(...parts)][1]:graftBook[parts[0]][1]
}
function forkRun(parent,loadout){
 const tape=parent.tape,g=Run.revive(JSON.parse(JSON.stringify(tape.state)));
 g.id=parent.id+'-test';g.reprise={parent:parent.snapshot(),from:tape.from,picks:(tape.picks||[]).slice()};
 if(loadout[loadout.length-1]!==g.grafts[g.grafts.length-1])exchangePart(g);
 g.say('复战 · '+graftName(g.grafts),1.5);
 return g
}
// Three control styles, derived entirely from the two grafts. Only real
// displacement charges them. Never count a warp or pushing into a wall.
function driveKind(parts){
 if(parts.length!==2)return -1;
 const k=pairKey(...parts);
 return k===1||k===2?0:k===3||k===7?1:2
}
const drives=[
 ['折返斩','冲刺后刀光沿原路回斩','#ffb569'],
 ['蜂巢阵地','移位后松手半秒，架设炮台','#ffda68'],
 ['冰轨','推满移动铺冰轨，冻住追兵','#79e3ff']
];
function driveHint(g){
 const i=driveKind(g.grafts);if(i<0)return '';
 const s=g.motion;
 if(i===0)return g.dashWait?'折返斩 · 等待冲刺':'冲刺 · 折返斩';
 if(i===1)return s?.turret?'炮台开火':s?.ready?'松手架炮':'移动蓄炮';
 return '推满铺冰轨'
}
function motionStep(g,u,x,y){
 const kind=driveKind(g.grafts);
 if(kind<0||g.practice)return;
 const f=g.frame,key=pairKey(...g.grafts);
 if(!g.motion||g.motion.key!==key)g.motion={key,run:0,wait:0,ice:[]};
 const s=g.motion,moved=dist(g,{x,y});
 const trigger=()=>{
   g.motionAt=f;g.motionCount=(g.motionCount||0)+1;
   if(!g.driveUses)g.driveUses=[0,0,0];
   g.driveUses[kind]++
 };
 if(kind===0){
   if(g.dashStart===f)s.cut={x,y};
   if(s.cut&&!g.dash&&!s.echo){
     if(dist(s.cut,g)>25)s.echo={x:g.x,y:g.y,to:s.cut,at:f+24};
     s.cut=null
   }
   if(s.echo&&f>=s.echo.at){
     const a=s.echo,b=a.to;s.echo=null;
     g.beam(a,b,73*g.atk,28,'field');
     g.fx('arc',a.x,a.y,'#ffac41',0,.26,{ex:b.x,ey:b.y});
     for(const e of g.mobs)if(!e.boss&&e.hp>0&&e.wait<=0&&lineDist(e,a,b)<e.r+28&&g.clear(a,e))e.stun=max(e.stun,.7);
     trigger()
   }
   return
 }
 if(kind===1){
   if(moved<18&&!g.trip.job?.ride)s.run+=moved;
   if(s.run>=82)s.ready=true;
   if(s.turret&&s.turret.end<=f)s.turret=null;
   if(s.ready&&!s.turret&&!g.moving&&!g.trip.job?.ride){
     if(++s.wait>=30){
       s.turret={x:g.x,y:g.y,end:f+270,next:f};s.run=0;s.ready=false;s.wait=0;
       trigger();g.fx('ring',g.x,g.y,'#ffd66b',68,.34)
     }
   }else s.wait=0;
   const p=s.turret;
   if(p&&f>=p.next){
     const e=g.nearest(p,246,true);
     if(e&&g.shots.length<110){
         p.next=f+60;p.fire=f;
       for(const a of [-.2,.2]){
         const q=g.fire(p,angle(p,e)+a,16,'seek',327,0,false,'field');
         q.lock=e.id;q.child=key;
         q.launch={dx:a<0?-12:8,dy:-13,span:60}
       }
     }
   }
   return
 }
 if(!g.dash&&len(u.x,u.y)>.8&&moved<8&&!g.trip.job?.ride)s.run+=moved;
 if(s.run>=86&&s.ice.length<5){
   s.run=0;s.ice.push({x:g.x,y:g.y,end:f+180});trigger()
 }
 while(s.ice.length&&s.ice[0].end<=f)s.ice.shift();
 if(f%24===0&&s.ice.length)for(const e of g.mobs){
   if(e.hp<=0||e.wait>0||!s.ice.some(p=>dist(p,e)<e.r+48&&g.clear(p,e)))continue;
   g.hit(e,12*g.atk);
   if(!e.boss){e.slow=1.3;if(!e.frostUntil||f>=e.frostUntil){e.stun=max(e.stun,.7);e.frostUntil=f+125}}
 }
}
function strikeAt(g,p){
 g.fx('beam',p.x-40,p.y-390,'#97ffed',11,.28,{ex:p.x,ey:p.y});
 g.fx('ring',p.x,p.y,'#90ffeb',90,.36);
 for(const e of g.mobs)if(e.hp>0&&dist(e,p)<83+e.r&&g.clear(p,e))g.hit(e,76*g.atk);
 g.airShots=(g.airShots||0)+1;g.airAt=g.frame
}
function signalSite(g){
 return g.uplink&&!g.uplink.done&&g.frame<g.uplink.end?g.trip.sites[g.uplink.site]:null
}
function signalStep(g){
 const f=g.frame;
 if(f===3900&&!g.uplink){
   const boxes=g.trip.sites.filter(p=>p.k==='box'&&!p.done);
   const pool=boxes.length?boxes:g.trip.sites.filter(p=>p.k==='cache'||p.k==='work');
   const p=pool.sort((a,b)=>Math.abs(dist(a,g)-420)-Math.abs(dist(b,g)-420))[0];
   if(!p)return;
   p.known=true;g.uplink={site:g.trip.sites.indexOf(p),end:f+1800,charge:0};
   g.say('金箱限时接通 · 呼叫空袭，终局拆一炮',3)
 }
 const s=g.uplink,p=signalSite(g);
 if(p&&dist(p,g)<=68&&g.clear(p,g)&&!g.trip.job?.ride){
   if(!s.charge||s.charge===75)g.warn('spot',g,g,45,1.18,12,0,'信号追击');
   if(++s.charge>=144){
     s.done=f;s.next=f;
     g.say('空袭已接通 · 04:42 支援拆炮',3);g.radar=2;
     g.fx('ring',p.x,p.y,'#ffd367',128,.5)
   }
 }
 if(s?.done&&f>=s.next){
   const target=g.boss?.wait<=0?g.boss:g.nearest(g,300);
   if(target){s.next=f+600;strikeAt(g,{x:target.x,y:target.y})}
 }
}
function gunPad(g,n){
 const dir=draftRoll(g.seed+4219+n*97)()*TAU;
 for(let i=0;i<72;i++){
   const a=dir+i*2.4,r=i<28?145:i<56?112:85,p={x:g.x+cos(a)*r,y:g.y+sin(a)*r};
   if(!g.free(p.x,p.y,22)||!g.clear(g,p)||g.trip.sites.some(z=>dist(z,p)<55))continue;
   if(traceRoute(g,p).length<5)return p
 }
 const p=g.trip.sites.filter(z=>z.k==='box'||z.k==='cache').sort((a,b)=>dist(g,a)-dist(g,b))[0];
 return p?{x:p.x,y:p.y}:null
}
function siegeStep(g){
 const f=g.frame;
 if(f===15300&&!g.summonAt&&!g.bossIn){
   g.siege={down:0,auto:0,hold:0,next:f+240,end:17490};
   g.say('敌炮上线 · 进黄圈诱导，再撤离',3)
 }
 const s=g.siege;
 if(!s)return;
 if(g.bossIn){
   const b=g.boss;
   if(!b)return;
   if(!s.entry){
     s.entry=f;s.next=f+228;
     b.hp-=Math.floor(b.maxhp*.08*s.down);
     if(s.down===2&&g.route>=0){g.energy=100;g.radar=2}
     if(!s.auto&&g.uplink?.done&&s.down===2){
       b.hp-=Math.floor(b.maxhp*.04);g.say('空袭追加破甲 · 首领损甲 20%',2)
     }
   }
   if(s.down<2&&f>=s.next&&f<s.entry+720&&!g.warnings.length){
     g.warn('spot',g,g,48,1.65,9,0,'残余炮火');s.next=f+416+s.down*128
   }
   return
 }
 if(g.summonAt||f>=s.end){
   s.pad=null;s.lock=0;return
 }
 if(s.pad&&!s.lock&&!s.auto&&g.uplink?.done&&f>=16920&&f+90<s.end){
   s.lock=f+90;s.auto=1;
   g.say('空袭接管 · 远离红圈',1.5);
   g.warn('spot',s.pad,s.pad,79,1.5,12,0,'炮台殉爆')
 }
 if(s.lock){
   if(f<s.lock)return;
   const p=s.pad;
   s.down++;s.last=f;s.wreck=p;s.hold=0;s.pad=null;s.lock=0;s.next=f+238;
   if(s.auto&&!s.assisted){s.assisted=true;strikeAt(g,p)}
   g.fx('ring',p.x,p.y,'#ffab42',119,.37);g.spark(p,'#ff892f',95);
   for(const e of g.mobs)if(dist(p,e)<145&&g.clear(p,e))g.hit(e,170*g.atk);
   if(s.down===2){
     g.summonAt=f+300;
     g.say('双炮熄火 · 满能迎战　5 秒后接敌',3)
   }else g.say('引爆成功 · 首领损甲 8%',2.5);
   return
 }
 if(f+90>=s.end){s.pad=null;return}
 if(!s.pad){
   if(f-s.last<90||s.down&&f<16320)return;
   s.pad=gunPad(g,s.down);
   if(!s.pad)return
 }
 if(dist(g,s.pad)<=48&&g.clear(s.pad,g)&&!g.trip.job?.ride){
   if(++s.hold>=27&&f+90<s.end){
     s.lock=f+90;g.warn('spot',s.pad,s.pad,79,1.5,22,0,'炮台殉爆');
     g.say('已锁定 · 冲出红圈',1.5)
   }
 }else s.hold=0;
 if(!s.lock&&f>=s.next){
   g.warn('spot',g,g,51,1.55,10,0,'封锁炮击');s.next=f+402
 }
}
function frontStep(g){
 if(g.endless||g.practice)return;
 signalStep(g);siegeStep(g)
 if(g.uplink&&!g.uplink.done&&g.trip.chip>=0&&g.frame>=g.uplink.end&&!g.bossIn&&!g.summonAt&&g.frame<15300){
   g.uplink.done=g.frame;g.uplink.next=g.frame;g.uplink.vault=true;
   g.say('密库接管信号 · 获得空袭支援',3)
 }
}
function frontScore(g){
 return [g.ultimate!=null?refitSupers[g.ultimate][0]+' ×'+(g.superCount||0):'',g.reactions?'汽爆 '+g.reactions:'',g.motionCount?'战技 '+g.motionCount:'',g.uplink?.done?'空袭 '+(g.airShots||0):'',g.siege?'拆炮 '+g.siege.down+'/2':''].filter(Boolean).join('　')
}
class Run {
 constructor(d,m,seed,challenge,trait){
 let rig=rigs[m];
 Object.assign(this,{d,m,seed,challenge,trait:challenge?-1:trait,code:makeCode(d,m,seed),id:Date.now()+'-'+seed,
 t:0,frame:0,endless:false,start:0,seq:seed,round:0,next:1,depth:districts[d][3],mobs:[],shots:[],warnings:[],zones:[],gems:[],effects:[],trail:[],counter:0,spawnLeft:0,
 x:0,y:0,dir:-1.57,aim:1.12,walk:0,hp:rig[2],maxhp:rig[2],hurt:0,level:1,xp:0,damage:1,speed:rig[3]*D,rate:1,extra:0,
 route:-1,energy:0,over:0,overCount:0,arm:[],half:-1,rerolls:!challenge&&trait===0?2:1,rerolled:0,
 kills:0,hits:0,mod:false,found:false,task:0,repair:false,burst:0,cycle:0,main:0,skill:0,aux:0,hitCount:0,modTimer:0,patches:0,charge:0,
 walls:buildMap(d,seed),radar:0,eliteTime:42,note:'拖动移动 · 自动开火',noteT:4,reason:'',bossIn:false,bossDown:false,heat:0});
 this.initSalvage();
 const r=seeded(seed+59),sx=r()<.5?1:-1,sy=r()<.5?1:-1,s=220+(d%3)*15;
 this.work={x:sx*s,y:sy*s};this.cache={x:-sx*s*2,y:sy*s};this.nodes=[];this.hazards=[];this.path=0;this.last={x:0,y:0};makeExpedition(this);
 }
 initSalvage(){
   this.grafts=[];this.ranks=[0,0,0,0];this.loot=[];this.chips=[];this.tuned=[];this.chargeKills=0;this.gunTimers=[0,0,0,0]
 }
 roll(){this.seq=(Math.imul(this.seq,1664525)+1013904223)>>>0;return this.seq/4294967296}
 say(note,t=2.3){this.note=note;this.noteT=t}
 fx(kind,x,y,c,r,t=.26,q={}){
 if(this.effects.length<(['impact','pop','ring'].includes(kind)&&!q.heavy?123:150))this.effects.push({kind,x,y,c,r,t,max:t,...q})
 }
 spark(p,c,r=25){this.fx('pop',p.x,p.y,c,r,.32)}
 get canSummon(){
   return !this.reprise&&!this.challenge&&!this.practice&&!this.trial&&!this.endless&&!this.bossIn&&!this.bossDown&&
     !this.summonAt&&this.trip.chip>=0&&this.frame>=10800&&this.frame<17400
 }
 summon(){
   if(!this.canSummon)return false;
   this.summonAt=this.frame+5*60;
   this.say('收到信号 · 首领 5 秒后抵达',3);
   return true
 }
 get boss(){return this.mobs.find(e=>e.boss)}
 get active(){return this.over>0}
 get kit(){return this.route<0?rigs[this.m][1]:routes[this.route][0]}
 get time(){return this.endless?this.t-this.start:this.t}
 get req(){return this.level<15?thresholds[this.level]:[552,742,958,1174][this.patches]}
 get color(){return this.active?'#ffd563':rigs[this.m][7]}
 get atk(){return this.damage*(this.active?1.7:1)*(this.frame<this.trip?.hunt?.hot?1.35:1)}
 snapshot(light=false){return JSON.parse(JSON.stringify({...this,tape:light?undefined:this.tape,walls:null,effects:[]}))}
 static revive(o){
 const layout=o.trip?.ver>=2?(d,s)=>buildMap(d,s,o.trip.ver):buildMapLegacy;
 const g=Object.assign(Object.create(Run.prototype),o,{walls:layout(o.d,o.seed),effects:[]});
 if(!g.trip)makeExpedition(g,true);
 if(!g.grafts)g.initSalvage();
 if(!g.tuned){g.tuned=[];g.chargeKills=0}
 if(g.d===11&&g.trip.job?.bridges)openSluices(g);
 restoreTerrain(g);
 if(!g.joint&&g.arm?.length>=2)mountJoint(g);
 return g
 }
 cards(){
 if(this.choice==='refit')return refitCards(this);
 if(this.choice==='salvage')return salvageCards(this);
 if(this.choice==='vault'){
   const list=expeditionGear.map(([name,desc],i)=>['vault',i,name,desc,'本局有效']);
   if(this.trip.job)list.push(['local',3,...districtKits[this.d],'街区专属 · 合体追加发动']);
   return list
 }
 let lv=this.level+1;
 if(lv===2)return protoCards(this);
 if(lv===7||lv===11)return linkCards(this,lv);
 if(lv===3)return [0,1,2].map(i=>{let id=this.m*3+i,r=routes[id];return ['evo',id,r[0],r[2],rigs[this.m][1]+' ＋ '+r[1]]});
 if(lv===12)return endMods.map(([name,desc],i)=>['stance',i,i?name:finishers[this.m][0],i?desc:finishers[this.m][1],['重装履带','高速翼架','蛛行底盘'][i]+' · 永久改型']);
 let rng=draftRoll(this.seed+lv*317+this.rerolled*1013+this.route*41),list=[];
 const draw=a=>a.splice(Math.floor(rng()*a.length),1)[0];
 if(this.half>=0){
 let a=addons.map((_,i)=>i).filter(i=>i>>1===this.half&&!this.arm.includes(i));
 for(let j of a)list.push(['add',j,addons[j][0],isForge(this,j)?recipes[j][2]:addons[j][3]+' · 配'+circuits[recipes[j][0]][0],(isForge(this,j)?'合成 ':'可进化 ')+recipes[j][1]]);
 }else if(this.arm.length<(lv>=8?2:1)){
 for(const [i,tag] of mountOffers(this,lv))
   list.push(['half',i,addons[i*2][1],addons[i*2][0]+' 或 '+addons[i*2+1][0],tag])
 }
 let pool=[['火力校准','全武器伤害 +10%'],['极速装填','主武器射速 +10%'],['装甲扩容','装甲上限 +10，补充 10 点'],['灵巧步态','移动速度 +6%'],['高效储能','过载充能速度 +10%'],['紧急焊补','立即回复 35 点装甲']].map((a,i)=>['boost',i,...a,'强化']).filter(v=>v[1]!==5||this.hp<this.maxhp);
 if(list.length===0){
   const options=availableCircuits(this);
   const need=this.arm.map(i=>recipes[i][0]).filter(i=>!this.chips.includes(i)&&options.includes(i));
   if(need.length&&!this.rerolled){list.push(circuitCard(this,need[0]));options.splice(options.indexOf(need[0]),1)}
   while(list.length<2&&options.length){
     const id=draw(options);list.push(circuitCard(this,id))
   }
 }
 if(lv===15&&!this.rerolled&&this.arm.length===2&&this.arm.every(i=>isForge(this,i))){
   return [list[0]||draw(pool),...syncArms.map(([name,desc,tag],i)=>['sync',i,name,desc,tag+' · 每18经验装填'])]
 }
 while(list.length<3)list.push(draw(pool));
 return list
 }
 get pendingDraft(){
   if(this.level<15&&this.xp>=this.req)return true;
   if(this.level===15&&this.patches<3&&this.xp>=this.req)return 'refit';
   return false
 }
 draftStep(){
   if(this.choice||this.result||this.active||this.dash||this.trip.job?.ride||this.frame<(this.draftAfter||0))return;
   if(this.vaultReady&&this.trip.keys===2&&this.trip.chip===-1){this.choice='vault';return}
   const ready=this.pendingDraft;
   if(this.loot.length&&(!ready||!this.lastScrap))this.choice='salvage';
   else if(ready)this.choice=ready
 }
 choose(i){
 if(!this.choice||!Number.isInteger(i))return;
 let card=this.cards()[i],before=this.arm.filter(i=>isForge(this,i));
 if(!card)return;
 this.draftAfter=this.frame+240;
 this.lastScrap=this.choice==='salvage';
 if(this.tape&&!this.tape.base)this.tape.picks.push([this.choice,card[0],card[1]]);
 if(this.choice==='refit'&&card){
   const id=card[1];
   if(!this.patches){this.half=-1;this.arm.push(id);this.integrated=id;mountJoint(this);forgeCheck(this,before)}
   if(this.patches===1){this.payload=id;this.repairGoal=this.xp+30}
   if(this.patches===2){this.ultimate=id;this.superNext=this.frame}
   this.patches++;this.choice=false;this.heal(6);this.say('改装完成 · '+card[2]);return
 }
 if(this.choice==='salvage'){if(card){salvageMount(this,card);forgeCheck(this,before)}return}
 if(card&&this.choice==='vault'&&this.trip.chip===-1&&this.trip.keys===2){
   const p=this.trip.sites.find(v=>v.k==='vault');
   this.vaultReady=false;this.trip.chip=i;
   if(i===3)this.trip.power={count:0,over:this.overCount,base:this.kills,cool:0,travel:0,flare:-2};
   this.trip.cool=i===2?12:0;if(i===2)this.heal(18);
   p.done=true;if(this.trip.job?.cargo){this.rerolls++;this.trip.job.cargo=false;}this.trip.pin=-1;this.choice=false;
   this.fx('ring',p.x,p.y,'#dc87ff',120,.6);this.say((this.d===2&&this.trip.job?'交货 · 重选 +1　':'芯片装入 · ')+card[2]);return
 }
 if(!card||this.xp<this.req||this.level>=15)return;
 let [k,n,title]=card;this.level++;
 if(k==='sync'){this.syncMode=n;this.syncGoal=this.xp;this.syncHold=0;this.movedForSync=false}
 if(k==='stance'){this.stance=n;this.heat=.6;if(n===1)this.speed*=1.18;this.fx('ring',this.x,this.y,this.color,147,.45)}
 if(k==='link'){(this.runes??=[]).push(n);this.linkMeter=8}
 if(k==='proto'){this.proto=n;n=i;k='core'}
 if(k==='core'){this.calibration=n;if(n===0)this.speed*=1.05;if(n===1){this.maxhp+=8;this.hp+=8}if(n===2)this.rate+=.065}
 if(k==='evo'){this.route=n;this.energy=min(100,50+(this.reserve||0));this.reserve=0;this.fx('ring',this.x,this.y,this.color,170,.68);this.heat=.64}
 if(k==='half'){this.half=n;this.aux=0}
 if(k==='add'){this.arm.push(n);this.half=-1;mountJoint(this)}
 if(k==='circuit')installCircuit(this,n);
 if(k==='boost'){if(n!==5){this.perks??=[0,0,0,0,0];this.perks[n]++}
 if(n===0)this.damage+=.1;if(n===1)this.rate+=.1;if(n===2){this.maxhp+=10;this.hp+=10}
 if(n===3)this.speed*=1.06;if(n===4)this.extra+=.1;if(n===5)this.heal(35)
 }
 this.rerolled=0;this.say((k==='evo'?'整机进化  /  ':'已安装  /  ')+title);this.choice=false;forgeCheck(this,before)
 }
 heal(n){this.hp=min(this.maxhp,this.hp+n)}
 free(x,y,r=12){return Math.abs(x)<LIMIT-r&&Math.abs(y)<LIMIT-r&&!this.walls.some(w=>collision(x,y,r,w))}
 clear(a,b){return !this.walls.some(w=>segment(a,b,w))}
 move(o,dx,dy,r){
 let x=clamp(o.x+dx,-LIMIT+r,LIMIT-r),y=clamp(o.y+dy,-LIMIT+r,LIMIT-r);
 if(this.free(x,o.y,r))o.x=x;
 if(this.free(o.x,y,r))o.y=y
 }
 damageMe(n,reason){
 if(this.practice||this.hurt>0||this.frame<this.invulnerableUntil||this.hp<=0||this.bossDown&&!this.endless)return;
 if(this.frame<this.braceUntil){
   this.braceUntil=0;this.braceHit=this.frame;this.hurt=.42;bankBreaker(this);
   this.absorbed=(this.absorbed||0)+Math.ceil(n);this.reprisals=(this.reprisals||0)+1;
   this.energy=min(100,this.energy+14);
   this.fx('ring',this.x,this.y,'#fff29e',88,.27);
   return
 }
 if(this.trip.hunt?.shield){this.trip.hunt.shield--;this.hurt=.75;this.fx('ring',this.x,this.y,'#b7fbff',96,.32);this.say('棱镜护盾 · 剩余 '+this.trip.hunt.shield+' 层');return}
 if(this.chips.includes(6))n*=1.4;
 this.hurt=.75;this.hits++;if(this.payload===3)pullCluster(this,this,135,40,-9);this.hp=max(0,this.hp-Math.ceil(n*(this.trip.job?.cargo ? .75 : 1)*(.79+.028*this.depth)*(this.active?.75:1)*(this.endless?1+min(.6,this.round*.06):1)));
 this.reason=reason;this.fx('ring',this.x,this.y,'#ff6450',48,.25);
 if(!this.fuseBlown&&this.chips.includes(4)&&this.hp>0&&this.hp<=this.maxhp*.5){
   const value=this.tuned.includes(4)?40:20;
   this.fuseBlown=true;this.heal(value);this.say('熔断保险 · 装甲 +'+value);
   this.fx('ring',this.x,this.y,'#79ffbb',138,.38);
   for(const e of this.mobs)if(!e.boss&&dist(this,e)<138&&this.clear(this,e)){
     e.stun=max(e.stun,.75);const dir=angle(this,e);
     for(let i=0;i<10;i++)this.move(e,cos(dir)*4,sin(dir)*4,e.r*.78)
   }
 }
 if(this.trait===2&&!this.repair&&this.hp>0&&this.hp<this.maxhp*.25){this.heal(10);this.repair=true;this.say('应急焊补 +10')}
 }
 spawn(type,elite=false,boss=false,init=false,at=null){
 let p,a,z;
 if(at){p=at;a=angle(this,p)}
 else for(let k=0;k<45;k++){
 a=this.roll()*TAU;z=init?120+this.roll()*60:boss?145:245+this.roll()*75;
 p={x:this.x+cos(a)*z,y:this.y+sin(a)*z};
 if(this.free(p.x,p.y,boss?32:15)&&(!boss||this.clear(this,p)))break;
 if(k===44)return false
 }
 let hp=boss?7700+410*this.depth:[22,63,34,48,52,30,28,38,45,90][type]*(1+.07*this.depth)*(elite?4:1)*(this.endless?1.25**min(20,this.round):1);
 if(!this.endless&&!this.practice&&!elite&&!boss)hp*=1+min(.56,this.t*.002);
 let e={...p,id:++this.counter,hp,maxhp:hp,boss,elite,type,r:boss?30:elite?18:11,s:boss?39:[39,27,50,45,34,47,41,32,37,26][type]*(1+this.depth*.025),a:a+Math.PI,cd:1.6+this.roll()*1.8,flash:0,wait:init?0:boss?1.25:.6,slow:0,stage:0,weak:0,stun:0};
 if(!this.endless&&!this.practice&&!boss)e.s*=1.08+min(.27,this.t*.001);
 if(boss){e.cd=.58;e.band=0;e.s=48+this.depth}
 this.mobs.push(e);return true
 }
 // A short release and a second, firm stroke trigger one committed dash.
 // The UI supplies the release frame only for a real lift, never a pause.
 get dashWait(){return max(0,(this.dashReady||0)-this.frame)}
 drive(input){
   const speed=len(input.x,input.y);
   if(!this.dash&&this.dashWait===0&&input.released>(this.dashStart||0)&&this.frame-input.released<=24&&
      this.frame>input.released&&speed>=.77&&!this.trip.job?.ride){
     this.dash={x:input.x/speed,y:input.y/speed,left:11,seen:[]};
     if(this.raid?.crate)this.dash.toCrate=aimedAtCrate(this,this.dash);
   this.dashStart=this.frame;this.dashReady=this.frame+(this.chips.includes(7)?120:this.trip.ruins?.[1].done?148:270);
   if(this.chips.includes(1))this.area(this,this.tuned.includes(1)?108:72,25*this.atk);
     this.invulnerableUntil=this.frame+15;this.dashes=(this.dashes||0)+1;
     this.fx('ring',this.x,this.y,'#83ffe7',45,.22)
   }
   const d=this.dash;if(!d)return false;
   const old={x:this.x,y:this.y};this.dir=bearing(d.y,d.x);
   // Sweep in short increments. A closed door stops the dash, with no
   // diagonal slide through a corner, even during a long render frame.
   for(let k=0;k<4;k++){
     const x=this.x+d.x*2.5,y=this.y+d.y*2.5;
     if(!this.free(x,y,14)){d.left=0;break}
     this.x=x;this.y=y
   }
   this.moving=true;
   takeCrate(this,old);
   const length=dist(old,this);
   this.walk+=length*.065;recordDistance(this,this.x-old.x,this.y-old.y);
   this.fx('drive',old.x,old.y,this.active?'#ffcd54':'#56efff',0,.24,{a:this.dir});
   for(const e of this.mobs){
     if(e.hp<=0||e.wait>0||d.seen.includes(e.id)||lineDist(e,old,this)>e.r+21||!this.clear(this,e))continue;
     d.seen.push(e.id);
     if(e.donor!=null&&this.warnings.some(w=>w.hunter===e.id)){
       this.warnings=this.warnings.filter(w=>w.hunter!==e.id);e.cd=4;this.energy=min(100,this.energy+12);this.say('截断火控 · 能量 +12')
     }
     if(e.boss)shatter(this,e);
     if(e.role){
       if(intercept(this,e.id)){e.jump=0;this.energy=min(100,this.energy+8);this.say('打断 · 能量 +8')}
       if(e.role===3)for(const u of this.mobs)if(u.ward===e.id)u.wardEnd=0
     }
     if(e.core)e.rammed=true;
     if(e.raid)e.ramFrame=this.frame;
     this.hit(e,e.core?e.hp+1:((e.boss?55:38)+this.level*2)*this.atk);
     if(!e.boss)e.stun=max(e.stun,.56)
   }
   if(--d.left<=0){
     if(this.joint)this.joint.land=this.frame;
     if(this.chips.includes(1))this.area(this,this.tuned.includes(1)?108:72,25*this.atk);
     if(this.chips.includes(5)){
       const count=this.tuned.includes(5)?8:4;
       for(let i=0;i<count;i++)this.fire(this,this.dir+i*TAU/count,14,'seek',336,0,false,'field')
     }
     if(this.runes?.length)this.linkMeter=min(8,this.linkMeter+4);
     if(this.syncMode===0)syncVolley(this);
     if(this.stance===1)for(let i=0;i<9;i++)this.fire(this,i*TAU/9,26,'ice',310,3,false,'field');
     this.fx('ring',this.x,this.y,'#8fffe5',52,.23);
     this.dash=null
   }
   return true
 }
 // The carrier enters along a clear street, with escorts in a fan behind
 // it. A failed placement is retried later; it never spawns inside cover.
 convoy(cap){
   if(this.mobs.length>=cap-2||this.arc||this.trip.job?.ride||this.mobs.some(e=>e.core))return false;
   const rng=seeded(this.seed+this.frame*53+this.d*129),phase=rng()*TAU;
   for(let i=0;i<32;i++){
     const a=phase+2.4*i,u=cos(a),v=sin(a),r=146+rng()*31;
     const p={x:this.x+u*r,y:this.y+v*r};
     if(!this.free(p.x,p.y,21)||!this.clear(this,p))continue;
     let lane=true;
     for(let k=8;k<r;k+=8)if(!this.free(this.x+u*k,this.y+v*k,14)){lane=false;break}
     if(!lane)continue;
     this.spawn(0,false,false,false,p);
     const e=this.mobs[this.mobs.length-1],hp=65+this.level*9+this.depth*3;
     Object.assign(e,{core:true,r:16,wait:.85,hp,maxhp:hp,s:36});
     const count=this.level<4?3:this.level<9?5:7;
     for(let j=0;j<count&&this.mobs.length<cap;j++){
       const side=j%2?-1:1,row=j>>1,lateral=j===count-1?0:side*(35+row*6);
       const back=j===count-1?55:12+row*37;
       const q={x:p.x+u*back-v*lateral,y:p.y+v*back+u*lateral};
       if(!this.free(q.x,q.y,15)||!this.clear(p,q))continue;
       this.spawn(j===4?2:0,false,false,false,q);
       this.mobs[this.mobs.length-1].wait=.85
     }
     this.convoys=(this.convoys||0)+1;
     if(!this.endless&&!this.practice&&!this.summonAt&&this.t>84&&!this.warnings.length&&this.d!==11&&this.d!==9){
       // The battery fires along the street. Its shot is committed even if
       // the carrier is destroyed by ordinary fire. A ram reverses the shot.
       const bearing=this.moving?this.dir:a,dx=cos(bearing),dy=sin(bearing);
       const radius=this.depth<3?42:48;
       const u={x:this.x-196*dx,y:this.y-196*dy},v={x:this.x+252*dx,y:this.y+252*dy};
       this.warn('ray',u,v,radius,1.78,this.depth<3?13:16,0,'车队轨道炮');
       const w=this.warnings[this.warnings.length-1];
       w.carrier=e.id;e.battery=true;
       this.say('车队轨道炮 · 横移或冲撞金芯',1.9)
     }
     if(this.convoys===1)this.say('撞碎金色爆芯 · 连锁放电并重置冲刺',3.1);
     return true
   }
   return false
 }
 ignite(e){
   const boost=!!e.rammed,n=boost?24:9;
   if(this.route<0)this.reserve=min(50,(this.reserve||0)+n);
   else this.energy=min(100,this.energy+n);
   if(boost){
     if(e.escort&&this.boss){
       const chief=this.boss;shatter(this,chief);chief.weak=max(chief.weak,2.4);chief.stun=1;chief.lunge=null;
       this.hit(chief,Math.round(chief.maxhp*.055))
     }
     if(e.battery){
       const index=this.warnings.findIndex(w=>w.carrier===e.id);
       if(index>=0){
         const w=this.warnings.splice(index,1)[0];
         this.reflections=(this.reflections||0)+1;this.reflectAt=this.frame;bankBreaker(this);
         const end={x:w.ex,y:w.ey};
         this.fx('reversal',w.x,w.y,'#60ffda',w.r,.42,{ex:end.x,ey:end.y,heavy:true});
         for(const target of this.mobs)if(target.hp>0&&lineDist(target,w,end)<target.r+w.r)this.hit(target,46*this.atk,false,this.dir,'beam')
       }
     }
     this.jamUntil=this.frame+780;if(this.joint){this.joint.cool=0;this.joint.prime=true}
     this.dashReady=this.frame;this.rams=(this.rams||0)+1;this.radar=1.1;
     if(this.grafts.length===2)graftImpact(this,{x:e.x,y:e.y,a:this.dir,ram:true},e)
   }
   this.arc={x:e.x,y:e.y,left:boost?9:4,seen:[],next:this.frame,boost};
   this.coreFrame=this.frame;
   this.fx('ring',e.x,e.y,'#ffd264',boost?130:74,.38);
   this.say(this.reflectAt===this.frame?'反夺轨道炮 · 车队火线反转':boost?this.grafts.length===2?'爆芯强制联动 · '+graftName(this.grafts):'爆芯撞破 · 重置冲刺 · 干扰追击 13 秒':'爆芯放电 · 能量 +9',1.4)
 }
 arcStep(){
   const arc=this.arc;if(!arc||this.frame<arc.next)return;
   let best=null,limit=arc.boost?145:102;
   for(const e of this.mobs){
     if(e.hp<=0||e.wait>0||e.core||arc.seen.includes(e.id))continue;
     const r=dist(arc,e);
     if(r<limit&&this.clear(arc,e)){best=e;limit=r}
   }
   if(!best){this.arc=null;return}
   this.fx('arc',arc.x,arc.y,'#ffd576',0,.29,{ex:best.x,ey:best.y});
   arc.x=best.x;arc.y=best.y;arc.next=this.frame+4;arc.seen.push(best.id);
   this.hit(best,(arc.boost?76:36)*this.atk);
   if(!best.boss)best.stun=max(best.stun,.46);
   this.chainFrame=this.frame;this.chainHits=arc.seen.length;
   this.longest=max(this.longest||0,this.chainHits);
   if(--arc.left===0)this.arc=null
 }
 streetRaid(){
   // Telegraph each group on the existing entry pads and leave a moving
   // escape lane. A wave can be thinner in narrow streets.
   if(this.summonAt||this.endless||this.bossIn){this.raid=null;return}
   if(this.frame===120*60||this.frame===238*60){
     const late=this.frame>150*60;
     this.raid={start:this.frame,late,marks:0,goal:late?21:14,wave:0,spawned:0};
     spawnCrate(this);
     this.say('街口围攻 · 冲刺击破算两台',2.6)
   }
   const raid=this.raid;if(!raid)return;
   const elapsed=this.frame-raid.start;
   if(elapsed>=900){
     if(!raid.won)this.say('围攻结束 · '+raid.marks+' / '+raid.goal,1.6);
     this.raid=null;return
   }
   if(raid.wave>=5||elapsed<raid.wave*140)return;
   const rng=draftRoll(this.seed+raid.start+raid.wave*10971),base=rng()*TAU;
   const count=raid.late?8:6;
   for(let j=0;j<count&&this.mobs.length<72;j++){
     const start=base+TAU*j/(count+1);
     for(let k=0;k<16;k++){
       const angle=start+(k<4?k*.22:k*2.4),r=148+68*rng();
       const p={x:this.x+r*cos(angle),y:this.y+r*sin(angle)};
       if(!this.free(p.x,p.y,15)||!this.clear(this,p)||this.mobs.some(e=>dist(p,e)<26))continue;
       const heavy=j===0||raid.late&&j===4;
       this.spawn(heavy?1:5,false,false,false,p);
       const e=this.mobs[this.mobs.length-1];e.wait=.95;e.raid=raid.start;e.s*=1.38;
       e.hp=e.maxhp=Math.ceil(e.hp*(raid.late?1.7:1.32));raid.spawned++;break
     }
   }
   raid.wave++;
   if(raid.wave===5){
     raid.goal=min(raid.goal,max(1,raid.spawned-1));
     this.raidPoint(null)
   }
 }
 raidPoint(e){
   const r=this.raid;
   if(!r||r.won||e&&r.start!==e.raid)return;
   if(e)r.marks+=e.ramFrame===this.frame?2:1;
   if(r.marks<r.goal)return;
   r.won=true;r.finish=this.frame;this.radar=2.2;
   if(this.over>.74){this.extendTicks=(this.extendTicks||0)+120;this.say('围攻突破 · 合体延长 2 秒')}
   else if(this.route>=0){this.energy=100;this.say('围攻突破 · 过载已充满')}
   else{this.reserve=50;this.say('围攻突破 · 进化储备已满')}
   this.fx('ring',this.x,this.y,'#ffcb60',148,.45)
 }
 wave(){
 if(this.practice){if(this.t>=this.next){if(this.mobs.length<24)this.spawn(this.counter%5===0?2:0,false,false,true);this.next=this.t+.35}return}
 this.streetRaid();if(!this.endless)lockdown(this);
 if(!this.endless&&this.frame===10800&&this.canSummon)this.say('密库已开启 · 可在街区图呼叫首领',3.6);
 if(!this.endless&&!this.summonAt&&this.frame===17400)this.say('首领临近  /  '+districts[this.d][1],4);
 if(!this.endless&&this.frame>=(this.summonAt||18000)){
 if(!this.bossIn&&this.spawn(0,true,true)){this.bossIn=true;this.say(districts[this.d][8],4);this.mobs=this.mobs.filter(e=>e.boss||dist(e,this)<130).slice(-9);this.next=this.t+15}
 const chief=this.boss;
 if(chief&&chief.hp>0&&chief.hp<=chief.maxhp*(.7-(this.escorts||0)*.3)&&(this.escorts||0)<2&&!chief.lunge&&this.warnings.length<2){
   this.escorts=(this.escorts||0)+1;breachPack(this,true)
 }
 if(this.bossIn&&this.t>=this.next){for(let n=0;n<5&&this.mobs.length<12;n++)this.spawn(n===0?1:0);this.next+=10}
 return
 }
 if(this.t>=290&&!this.endless)return;
 waveRush(this);
 // The front cuts across the current street. Make room for a lateral dodge.
 if(!this.endless&&!this.trip.job?.ride&&this.t>99&&this.frame%1620===681&&!this.warnings.length&&!this.summonAt){
   // A working battery locks down the current travel lane. Jamming it keeps
   // the older offset pattern. Never turn the ray after a warning appears.
   const jammed=this.frame<(this.jamUntil||0);
   const a=this.dir+(jammed?((this.frame/1620|0)%2?-.28:.28):0),dx=cos(a),dy=sin(a);
   this.warn('ray',{x:this.x-dx*230,y:this.y-dy*230},{x:this.x+dx*250,y:this.y+dy*250},jammed?27:35,1.48,13,0,'封锁扫射');
   this.say('侧移躲开 · 封锁扫射',1.28)
 }
 let w=this.endless?7:[30,60,90,150,210,260,290].findIndex(t=>t>this.t);
 const cap=[16,24,32,42,48,56,64,80][w];
 if(this.time>=(this.nextConvoy??8)&&!this.summonAt){
   const placed=this.convoy(cap);
   this.nextConvoy=this.time+(placed?(this.endless?18:28-min(9,w*2)):2)
 }
 if(this.t>42&&this.frame%(this.depth<3?435:468)===0&&!this.endless&&this.warnings.length<2&&
    !this.mobs.some(v=>v.donor!=null&&v.hp>0&&dist(v,this)<200)&&
    (!this.warnings.length||!this.moving)){
   const p={x:this.x,y:this.y};
   const late=this.depth>=3,early=this.d===1||this.d===3;
   const scrambled=this.frame<(this.jamUntil||0);
   const hard=this.depth>=3&&this.d!==11;
   const lead=hard&&!scrambled&&!(this.d===9&&this.frame%936===0)&&this.moving&&this.t>88&&!(this.uplink?.done&&this.frame%936===0);
   if(lead){
     const turn=(this.frame/468|0)%2?.34:-.34,a=this.dir+turn;
     const u={x:p.x+cos(a)*94,y:p.y+sin(a)*94};
     this.warn('spot',u,u,58,1.72,11,0,'封街空袭')
   }
   this.warn('spot',p,p,early?62:lead?58:66,early?1.6:1.53,this.moving?(early?9:this.d===11?7:10):10,0,'封街空袭');
   if(this.t>100&&this.moving&&!late&&!scrambled&&(!early||this.frame%870===0)){
     const a=this.dir+(this.d%2?.25:-.25),u={x:this.x+cos(a)*121,y:this.y+sin(a)*121};
     this.warn('spot',u,u,50,1.56,10,.16,'封街空袭')
   }
 }
 if(this.t>=this.next){
 let rate=[1.05,1.48,1.95,2.3,2.85,3.22,3.7,min(5,3+this.round*.3)][w];
 if(this.mobs.length<cap){
 let type=w===0||this.roll()<(w<2?.69:.55)?0:w===1?1:1+Math.floor(this.roll()*min(9,w+this.depth+1));
 if(this.spawn(type,false,false,this.t<12)&&this.frame>=(this.deployAt||1440)&&
    this.mobs.filter(u=>u.role&&u.hp>0).length<3)deployRole(this,this.mobs[this.mobs.length-1])
 }
 this.next=this.t+1/rate;
 }
 if(this.t>=this.eliteTime){
   let placed=false;
   if(this.mobs.length<(this.endless?80:64)&&this.mobs.filter(e=>e.elite).length<3){
     const kind=Math.floor(draftRoll((this.seed^0x16a4)+this.d*853+this.frame*139)()*4);
     const phase=this.roll()*TAU;
     for(let i=0;i<32;i++){
       const a=phase+2.4*i,r=206-(i%4)*16;
       const p={x:this.x+r*cos(a),y:this.y+r*sin(a)};
       if(!this.free(p.x,p.y,20)||!this.clear(this,p))continue;
       this.spawn([6,3,9,2][kind],true,false,false,p);
       const hunter=this.mobs[this.mobs.length-1];
       hunter.donor=kind;hunter.maxhp=hunter.hp=150+this.level*16+this.depth*8;
       hunter.wait=1;placed=true;
       this.say('猎装精英 · 击破可拆取'+graftBook[kind][0],2.4);
       break
     }
   }
   this.eliteTime=this.t+(placed?(this.endless?45:58):2)
 }
 }
 hit(e,n,proc=false,direction,material='bolt'){
 if(!e||e.hp<=0||e.wait>0)return;
 if(this.chips.includes(3)&&((e.needle=(e.needle||0)+1)%(this.tuned.includes(3)?4:6)===0)){
   n+=42;this.fx('ring',e.x,e.y,'#fff2af',28,.19)
 }
 if(e.type===1&&!e.boss&&Math.abs(diff(angle(e,this),e.a))<.65)n*=.85;
 if(this.frame<e.wardEnd)n*=.52;
 if(e.boss&&e.plate>0&&e.castEnd>this.frame){
   const block=min(e.plate,n*.46);n-=block;e.plate-=block
 }
 if(e.boss&&e.weak>0)n*=1.25;
 if(e.boss&&this.trip.hunt?.found===3)n*=1.18;
 if(this.payload===5&&proc){
   this.lockCount=e.id===this.lockId?this.lockCount+1:1;this.lockId=e.id;
   if(this.lockCount%8===0){n+=52;material='hammer'}
 }
 e.hp-=max(1,Math.round(n));impact(this,e,n,direction??angle(this,e),material);e.flash=.09;this.charge=.45;
 if(this.runes?.length&&(proc||e.hp<=0))this.linkMeter=min(8,this.linkMeter+1);
 if(proc){this.hitCount++;if(this.mod)this.proc(e)}
 if(e.hp>0)return;
 if(e.role){
   intercept(this,e.id);
   if(e.role===3)for(const u of this.mobs)if(u.ward===e.id)u.wardEnd=0
 }
 if(e.legend)this.trip.ruins[2].claimed=true;
 if(e.guardSite!=null)e.claimed=true;
 this.killWindow=(this.killWindow||[]).filter(f=>this.frame-f<60);this.killWindow.push(this.frame);
 if(this.killWindow.length>=8&&this.frame>=(this.countUntil||0)){
   this.frenzyAt=this.frame;this.countUntil=this.frame+104;this.volleyPeak=this.killWindow.length
 }
 if(this.frame-this.frenzyAt<=59)this.volleyPeak=max(this.volleyPeak,this.killWindow.length);
 this.kills++;if(this.kills%96===0&&!this.endless)this.heal(4);if(this.payload===0&&this.kills%12===0)splitRounds(this,e,10,'bolt',17);
 if(e.hive&&e.hiveUntil>=this.frame)postShot(this,'turret',e,1,0,e.hive===2);
 if(e.boss){this.bossDown=true;return}
 if(e.raid)this.raidPoint(e);
 if(e.donor!=null&&this.loot.length<3)this.loot.push({kind:e.donor,x:e.x,y:e.y,seed:(this.seed+e.id*71771+this.d*8387)>>>0});
 if(this.chips.includes(0)&&this.kills%(this.tuned.includes(0)?5:8)===0&&this.shots.length<104)
   for(let i=0;i<8;i++)this.fire(e,i*TAU/8,11,'bolt',387,0,false,'field');
 if(this.chips.includes(9)&&!this.active&&this.route>=0&&++this.chargeKills%10===0)this.energy=min(100,this.energy+(this.tuned.includes(9)?9:5));
 if(this.chips.includes(2)&&weaponOnline(this)&&this.extendLeft>0&&++this.extendKills%(this.tuned.includes(2)?4:6)===0){
   this.extendLeft--;this.extendTicks+=30;this.fx('ring',this.x,this.y,'#ffde77',78,.27)
 }
 if(e.core)this.ignite(e);
 if(e.pack)return;
 if(e.type===6&&this.warnings.length<3)this.warn('spot',e,e,42,.95,10);
 if(this.mod&&this.d===8)this.zone(e,59,3,2,'#b5f68a');
 let value=e.elite?12:[1,4,7,9].includes(e.type)?2:1;
 if(this.gems.length>=100){let g=this.gems.reduce((a,b)=>dist(e,a)<dist(e,b)?a:b);g.v+=value}
 else this.gems.push({x:e.x,y:e.y,v:value,pull:false});
 if(e.elite){this.radar=3;this.heal(9)}
 }
 proc(e){
 if(this.modTimer>0)return;
 const id=this.d;
 if(id===0){this.beam(this,e,7,7);this.modTimer=.5}
 if(id===1&&this.hitCount%5===0)this.zone(e,44,2,6,'#ff954b');
 if(id===2){for(let f of this.mobs)if(!f.boss&&f!==e&&dist(f,e)<93){this.move(f,(e.x-f.x)*.42,(e.y-f.y)*.42,10);this.modTimer=2;break}}
 if(id===3){let f=this.mobs.find(v=>v!==e&&dist(v,e)<140);if(f){this.beam(e,f,30,7);this.modTimer=4}}
 if(id===4&&this.hitCount%4===0)for(let s of [-1,1])this.fire(e,this.aim+s*.46,12,'bolt',320,0,false);
 if(id===6&&this.hitCount%6===0)this.fire(this,this.aim,20,'return',435,5,false);
 if(id===7&&this.hitCount%3===0)this.area(e,85,4,true);
 if(id===9){this.fire(this.last,this.aim,26,'bolt',365,1,false);this.modTimer=4}
 }
 area(p,r,n,slow=false){
 for(let e of this.mobs)if(e.hp>0&&dist(e,p)<r+e.r){if(slow)e.rime=this.frame+130;this.hit(e,n,false,angle(p,e),slow?'ice':'blast');if(slow&&!e.boss)e.slow=1.9}
 this.fx('ring',p.x,p.y,slow?'#85ecff':this.color,r,.22)
 }
 // Only the player owns weapon sockets. Chain hits, mines and distant emitters
 // keep the exact source point supplied by the simulation.
 muzzle(a,slot,k){
   const port=Run.projectMuzzle?.(this,a,slot);
   (this.kick??={})[slot]=this.frame;
   if(slot==='main'||this.fireAt!==this.frame){this.fireAt=this.frame;this.fireTone=k}
   if(port&&!port.lit){
     port.lit=true;
     const color=slot?.startsWith('@graft')?graftBook[Number(slot[6])][2]:k==='form'?weaponColor[this.route]:k==='fire'||k==='seek'?'#ff9b3d':k==='ice'?'#c1efff':this.color;
     this.fx('muzzle',port.x,port.y,color,0,.072,{a,depth:port.depth,slot})
   }
   return port
 }
 beam(p,q,n,r=10,slot='main'){
 const wire=this.d===6&&!!this.trip.power&&r===13;
 const mounted=(p===this&&!wire&&slot!=='field')||slot==='wingL'||slot==='wingR';
 const origin=mounted?this.muzzle(angle(p,q),slot,'beam')||p:p;
 if(this.runes?.length&&mounted)this.linkMeter=min(8,this.linkMeter+1);
 this.fx('beam',origin.x,origin.y,this.color,r,.17,{ex:q.x,ey:q.y,wire});
 for(let e of this.mobs)if(lineDist(e,p,q)<e.r+r&&this.clear(p,e))this.hit(e,n,false,angle(p,q),'beam')
 }
 zone(p,r,t,n,c){if(this.zones.length<28)this.zones.push({x:p.x,y:p.y,r,t,n,c,cd:0})}
 fire(p,a,n,k='bolt',v=430,pierce=0,proc=true,slot='main'){
 // Collision stays on the street plane. A raised shoulder or an extended barrel
 // must never let a round skip a nearby enemy or cross a wall at birth.
 const m=p===this?16:0;
 const shot={x:p.x+m*cos(a),y:p.y+m*sin(a),a,n:n*this.atk,k,v,t:0,pierce:pierce+(this.mod&&this.d===5?1:0),seen:[],proc};
 const mounted=(p===this&&slot!=='field')||slot==='wingL'||slot==='wingR';
 const port=mounted?this.muzzle(a,slot,k):null;
 if(port){
   const dx=port.x-shot.x,dy=port.y-shot.y;
   // Converge onto the hit lane by distance, independently of the rendering FPS.
   // A long barrel always leaves enough forward travel for its first tracer.
   shot.launch={dx,dy,span:max(port.range,dx*cos(a)+dy*sin(a)+64,len(dx,dy)*1.65)}
 }
 this.shots.push(shot);return shot
 }
 nearest(p,range,visible=false){
 let best=null;
 for(let e of this.mobs){if(e.hp<=0||e.wait>0)continue;let r=dist(e,p);if(r<range&&(!visible||this.clear(p,e))){range=r;best=e}}
 return best
 }
 attack(e){
 const a=this.aim,m=this.m,q=this.route,o=this.active,b=rigs[m],n=b[4],a1=this.atk;
 if(weaponOnline(this))formVolley(this,e);
 else if(e){
 if(this.main<=0&&Math.abs(diff(a,angle(this,e)))<.16){
 this.main=b[5]/this.rate;this.burst=.09;
 const final=this.stance===0;
 if(m===0){
   if(final)for(let side of [-1,1])this.fire(this,a+side*.23,n,'return',396,4);
   else this.fire(this,a,n,q<0?'bolt':'return',390,q<0?0:1)
 }
 if(final&&m===1)for(const sign of [-1,1])this.fire(this,a+sign*.34,n*.72,'fire',338,3);
 if(final&&m===2)for(let i of [-3,-2,2,3])this.fire(this,a+i*.38,n*.74,'seek',337,0);
 if(final&&m===3){
   const seen=[e];let prev=e;
   for(let j=0;j<4;j++){
     const v=this.mobs.find(v=>v.hp>0&&v.wait<=0&&!seen.includes(v)&&dist(v,prev)<125&&this.clear(prev,v));
     if(!v)break;
     this.beam(prev,v,n*a1,7,'field');prev=v;seen.push(v)
   }
 }
 if(final&&m===4)for(let i of [-1,1])this.fire(this,a+i*.5,n*.7,'return',408,4);
 if(final&&m===5)for(let i of [1,2,3]){let p={x:this.x+cos(a)*64*i,y:this.y+sin(a)*64*i};if(this.clear(this,p))this.area(p,46,n*a1*.55)}
 if(final&&m===6)this.beam(this.last,e,n*a1,15,'field');
 if(final&&m===7)for(let i of [-1,1])this.fire(this,a+i*.32,n,'ice',410,3).flake=true;
 if(m===1){this.fire(this,a,n,'fire',310,3);if(q===3)this.zone(this,38,1.2,4,'#ff7829')}
 if(m===2)for(let i of [-1,1])this.fire(this,a+i*.25,n*1.21,'seek',322,q===7?3:1);
 if(m===3){this.beam(this,e,n*a1);if(q===9){let f=this.mobs.find(t=>t!==e&&dist(e,t)<100&&this.clear(e,t));if(f)this.beam(e,f,n*a1)}}
 if(m===4)this.fire(this,a,n,'return',407,6);
 if(m===5){if(dist(e,this)<115)this.area(this,110,n*a1);else this.fire(this,a,n*.78,'hammer',270,2)}
 if(m===6)this.fire(this,a,n*1.18,'spool',387,3);
 if(m===7)for(let i=-1;i<=1;i++)this.fire(this,a+i*.085,n*1.22,'ice',417,q===21?4:0)
 }
 const rr=o?136:90;
 // Leave the primary gun independent. A contact pulse only spends its
 // cooldown on a target it can actually hit, including that target's radius.
 const local=q===1||q===5||q===10||q===11||q===16||q===23;
 const reach=rr+(q===16?26:q===23?33:0);
 if(this.level>=2&&this.skill<=0&&(!local||dist(this,e)<reach+e.r||
   this.mobs.some(u=>u.hp>0&&u.wait<=0&&dist(this,u)<reach+u.r&&this.clear(this,u)))){
 this.skill=(o?.58:.95);let n=(q<0?10:27)*a1;

 switch(q){
 case 0:this.fire(this,a,16,'return',400,6);if(o)this.area(this,66,n);break;
 case 1:this.area(this,rr,n);break;
 case 2:this.beam(this,e,n);this.guard=.64;break;
 case 3:this.fire(this,a-.22,16,'fire',390,5,true,'route');this.fire(this,a+.22,16,'fire',390,5,true,'route');break;
 case 4:this.zone(this,55,2,7*a1,'#ff7733');this.fire(this,a,18,'return',370,4);break;
 case 5:this.area(this,rr,n*1.7,true);break;
 case 6:for(let i of [-1,1])this.fire(this,a+i,14,'seek',350,1,true,'route');break;
 case 7:this.fire(this,a,32,'bolt',591,6);break;
 case 8:for(let i=-1;i<=1;i++)this.fire(this,a+i*.24,13,'seek',282);break;
 case 9:this.beam(this,e,n);break;
 case 10:this.area(this,rr,1.55*n);this.zone(this,40,1,5*a1,'#57deee');break;
 case 11:this.area(this,rr,n,true);this.guard=.4;break;
 case 12:for(let i of [-1,1])this.fire(this,a+i*.18,12,'return',470,5,true,'route');break;
 case 13:this.fire(this,a,this.moving?36:27,'bolt',660,9);break;
 case 14:this.beam(this.last,e,n,16);break;
 case 15:this.fire(this,a,31,'hammer',285,5);break;
 case 16:this.area(this,rr+26,n,true);break;
 case 17:this.area(e,65,n*1.25);break;
 case 18:this.beam(this.last,this,n);this.beam(this.last,e,n);break;
 case 19:for(let i of [-1,1])this.beam({x:this.x+cos(a+1.57)*52*i,y:this.y+sin(a+1.57)*52*i},e,n*.60,10,i>0?'wingL':'wingR');break;
 case 20:this.beam(this.last,e,n);this.area(this.last,50,n);break;
 case 21:this.fire(this,a,34,'ice',640,8);break;
 case 22:this.fire(this.last,angle(this.last,e),30,'ice',412,4);break;
 case 23:this.area(this,rr+33,n,true);this.fire(this,a,11,'ice',383,4);break;
 default:this.fire(this,a,8,m===0?'return':'bolt',310,1)
 }
 }
 }
 if(e){
 this.armClock??=[0,0];
 for(let j=0;j<this.arm.length;j++){
   if(this.frame<(this.armClock[j]||0)||this.shots.length>112)continue;
   const id=this.arm[j];
   this.armClock[j]=this.frame+Math.round([83,63,53,70,73,68,88,95,58,81,79,99,69,98,65,74,72,93,68,97,74,85,112,66,96,91,94,112,123,106,96,84][id]*(o?.68:1)/(this.chips.includes(8)?1.5:1));
   armVolley(this,e,id,j)
 }
 if(this.aux>0)return;
 this.aux=.92;
 // A single live component demonstrates the weapon family. Replacing it
 // with the completed module removes the provisional fire mode.
 if(this.half>=8)this.fire(this,a,10,['hammer','bolt','spool','return','seek','ice','fire','seek'][this.half-8],378,1);
 if(this.half===0)this.fire(this,a,9,'seek',328);
 if(this.half===1)this.fire(this,a,10,'bolt',536,1);
 if(this.half===2)this.fire(this,a,7,'return',417,2);
 if(this.half===4)this.fire(this,a,11,'ice',328,1);
 if(this.half===5)this.beam(this,e,11*a1,6);
 if(this.half===6)this.fire(this,a,12,'fire',352,2);
 if(this.half===7)this.fire(this,a+Math.PI,10,'return',397,3);
 if(this.half===3)this.zone(this,44,1.3,4*a1,'#77edfc')
 }
 }

 warn(k,p,q,r,time,n,delay=0,reason='敌方火力'){
 // The same end point drives the dotted warning, impact beam and hit test.
 // Boss patterns deliberately project over the whole arena.
 if(k==='ray'&&reason==='敌方火力'&&!this.clear(p,q)){
   const at=t=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
   let lo=0,hi=1;
   for(let i=0;i<11;i++){
     const mid=(lo+hi)*.5;
     if(this.clear(p,at(mid)))lo=mid;else hi=mid
   }
   q=at(lo)
 }
 this.warnings.push({k,x:p.x,y:p.y,ex:q.x,ey:q.y,r,t:time+delay,max:time,n,reason})
 }
 // Leaving the last 21 ticks of a telegraph via a real stick movement
 // arms a counter. Resolve it only after all simultaneous hits are known.
 watchDodge(w,time,inside){
   if(time>.35)return;
   if(inside){w.close=true;w.dodge=false}
   else if(w.close&&this.moving){w.dodge=true;w.close=false}
 }
 counterStrike(){
   if(this.hurt>0||this.hp<=0||this.trip.job?.ride||this.t<(this.lastDodge??-2)+1)return;
   if(this.payload===7)this.armClock=[];this.lastDodge=this.t;this.dodges=(this.dodges||0)+1;
   const p=this.trip.power;
   if(this.dodges%3===0)this.heal(5);
   if(p)p.react=true;
   else{
     const e=this.nearest(this,295,true),a=e?angle(this,e):this.aim;
     for(let i of [-1,0,1])this.fire(this,a+i*.36,17,'seek',410,2,false)
   }
   this.fx('ring',this.x,this.y,'#76fff1',99,.31);this.say((this.dodges%3===0?'闪避修复 +5 · ':'极限闪避 · ')+(p?districtKits[this.d][0]:'反击齐射'),1.15)
 }
 // One swept capsule drives both the telegraph and the hit. Keep its endpoints
 // in the checkpoint so a reload during wind-up cannot retarget the player.
 planLunge(e,a){
   const total=.38*438,vx=cos(a),vy=sin(a);
   let length=0;
   for(let i=1;i<=84;i++){
     const s=total*i/84;
     if(!this.free(e.x+vx*s,e.y+vy*s,24))break;
     length=s
   }
   e.lunge={x:e.x,y:e.y,ex:e.x+vx*length,ey:e.y+vy*length,length,
    r:e.r+11,wind:1.1,travel:0,hit:false};
   e.face=a;e.stun=2.2
 }
 advanceLunge(e,dt){
   const q=e.lunge;
   e.a=e.face;
   if(q.wind>0){
     this.watchDodge(q,q.wind,lineDist(this,e,{x:q.ex,y:q.ey})<q.r);
     q.wind=max(0,q.wind-dt);return
   }
   const prev={x:e.x,y:e.y};
   q.travel=min(q.length,q.travel+438*dt);
   const f=q.length?q.travel/q.length:1;
   e.x=q.x+(q.ex-q.x)*f;e.y=q.y+(q.ey-q.y)*f;
   if(!q.hit&&lineDist(this,prev,e)<q.r&&this.clear(e,this)){
     q.hit=true;this.damageMe(20,districts[this.d][1])
   }
   if(f===1){
     e.lunge=null;e.stun=.86;e.weak=1.8;
     if(!q.hit&&q.dodge)this.pendingCounter=true;
     this.fx('ring',e.x,e.y,'#ffb65d',53,.25);this.spark(e,'#ff9c49',48)
   }
 }
 chief(e){
 let d=this.d,b=e.hp/e.maxhp<.5,j=e.stage++,a=angle(e,this),p={x:this.x,y:this.y},reason=districts[d][1];
 if(d===9){const mirror=liveMirror(this,e);if(mirror){p={x:mirror.x,y:mirror.y};a=angle(e,p)}}
 const dot=(q,r,t=1.14,delay=0)=>this.warn('spot',q,q,r,t,21,delay,reason);
 const ray=(x,y,a,w=24,t=1.1,l=0)=>this.warn('ray',{x,y},{x:x+cos(a)*510,y:y+sin(a)*510},w,t,20,l,reason);
 const arc=(r,t,z)=>this.warn('ring',e,e,r,t,18,z,reason);
 const fan=(n,delta,z=0)=>{for(let i=0;i<n;i++)ray(e.x,e.y,a+(i-(n-1)/2)*delta,13,1.25,z)};
 e.weak=0;e.stun=1.38;e.cd=b?2.98:3.65;
 const band=e.hp<=e.maxhp*.32?2:e.hp<=e.maxhp*.68?1:0;
 if(band>(e.band||0)||j%2===1){e.band=band;signature(this,e,p,a);return}
 e.band=band;
 if(d===0||d===5){this.planLunge(e,a);if(b||d===5)dot(p,70,1.12,.88)}
 if(d===1){for(let i=-2;i<=2;i++)if(i!==((j%2)?1:-1))ray(p.x+i*74,p.y-230,Math.PI/2,19,1.48);if(b)dot(p,46,1.16,1.18)}
 if(d===2){ray(p.x-260,p.y,0,31);if(b)dot(p,74,1.14,.9)}
 if(d===3)for(let i=-1;i<=2;i++)ray(e.x,e.y,a+i*.58*(j%2?-1:1),15,1.07,(i+1)*.48);
 if(d===4){fan(3,.82);if(b)ray(p.x-220,p.y,0,22,1.05,1)}
 if(d===6){fan(3,.7);dot(p,47,1.05,1)}
 if(d===7){for(let i of [-1,1])ray(p.x+i*155,p.y-155,Math.PI/2+i*Math.PI/4,19,1.22);if(b)arc(137,1.2,1)}
 if(d===8){for(let i=0;i<5;i++){let q={x:p.x+sin(i*1.92)*95,y:p.y+sin(i*2.61)*111};dot(q,36,1.4,i*.21)}}
 if(d===9){ray(e.x,e.y,a,18);for(let i of [-1,1])ray(e.x,e.y,a+i*.48,15,1,.65);if(b)dot(p,54,1.1,1.05)}
 if(d===10){arc(132,1.25,0);arc(69,1.24,.95);if(b)ray(p.x-260,p.y,0,16,1.1,1.6)}
 if(d===11){this.warn('out',e,e,154,2.45,19,0,reason);dot(e,100,1.6,2.42);if(e.hp/e.maxhp<.3)arc(151,1.4,3.12);e.cd=5.32;e.stun=4.35}
 }
 tickMobs(dt){
 let a=this.mobs,grid=new Map();
 for(let e of a){
 if(e.hp<=0)continue;
 e.wait-=dt;if(e.wait>0)continue;
 let range=dist(e,this),h=angle(e,this);
 e.a=h;e.flash-=dt;e.slow-=dt;e.weak-=dt;e.stun-=dt;e.cd-=dt;
 let v=e.s*(this.t<90?.76:1)*dt*(e.slow>0?.46:1);
 if(!e.lunge&&e.stun<=0&&range>(e.boss?117:14)+e.r){
 let x=e.x,y=e.y;
 if(e.way){
   const arrived=dist(e,e.way)<3||(e.way.ttl-=dt)<=0;
   if(range<38||(arrived||(this.frame+e.id)%15===0)&&this.clear(e,this))e.way=null;
   else if(arrived)e.way=turnCorner(this,e)
 }
 let heading=e.way?angle(e,e.way):h;
 if(e.role&&!e.way&&range<194&&this.clear(e,this)){
   if(e.role===1||e.role===5)heading+=range<128?Math.PI:1.43*(e.id%2?1:-1);
   if(e.role===4||e.role===6)heading+=(e.id%2?1:-1)*(range<92?2.05:1.16)
 }
 this.move(e,cos(heading)*v,sin(heading)*v,e.r*.78);
 if(len(e.x-x,e.y-y)<v*.38){
   if(!e.boss&&e.guardSite==null&&!(e.pathDelay>0)){
     e.way=turnCorner(this,e);e.pathDelay=.46
   }
   const k=e.way?angle(e,e.way):h+(e.id%2?1.14:-1.14);
   this.move(e,cos(k)*v,sin(k)*v,e.r*.78)
 }
 if(e.pathDelay>0)e.pathDelay-=dt
 }
 if(e.boss){
 if(e.castEnd&&this.frame>=e.castEnd){e.castEnd=0;e.plate=0;e.weak=.78}
 if(!e.lunge&&!e.castEnd&&e.stun<=0&&e.hp/e.maxhp<=(e.band?e.band===1?.32:-1:.68))e.cd=min(e.cd,.18);
 if(e.lunge)this.advanceLunge(e,dt);
 else if(!e.castEnd&&(range>362||e.cd< -1.35&&!this.clear(e,this)||range>274&&e.cd< -1)){
 for(let k=0;k<16;k++){let x=this.x+cos(k*.4)*135,y=this.y+sin(k*.4)*135;if(this.free(x,y,32)&&this.clear(this,{x,y})){Object.assign(e,{x,y,wait:1,cd:1.5});break}}
 }else if(e.cd<=0&&e.stun<=0&&!e.castEnd&&range<274&&this.clear(e,this)&&!this.warnings.some(w=>w.reason===districts[this.d][1]))this.chief(e);
 if(e.rush>0){e.rush-=dt;if(e.rush<=0){e.dash=.38;e.weak=2}}
 if(e.dash>0){e.dash-=dt;this.move(e,cos(e.face)*dt*438,sin(e.face)*dt*438,25)}
 if(!e.lunge&&this.d!==0&&this.d!==5&&e.stun<=0&&e.cd>1)e.weak=max(e.weak,.15);
 }else{
 if(range>560){if(e.role)intercept(this,e.id);e.hp=0;continue}
 if(e.role)squadAct(this,e,h,range);
 else if(e.donor!=null){if(e.cd<=0&&e.stun<=0&&range<200&&this.warnings.length<2&&this.clear(e,this))hunterAttack(this,e)}
 else if(e.cd<=0&&range<155&&e.stun<=0&&e.type>1&&e.type!==6&&this.warnings.length<2&&this.clear(e,this)){
 e.cd=3+this.roll()*2;
 const aim=liveMirror(this,e)||this;
 if(e.type===2)this.warn('spot',aim,aim,38,1.2,12);
 else if(e.type===9)this.warn('ring',e,e,clamp(range,63,130),1.39,9);
 else if(e.type===4){
   for(const s of [-1,1]){
     const b=angle(e,aim)+s*.54;
     this.warn('ray',e,{x:e.x+cos(b)*202,y:e.y+sin(b)*202},7,1.27,8)
   }
 }else if(e.type===7)this.warn('spot',e,e,63,1.14,9);
 else if(e.type===8){let q=a.find(u=>u.hp>0&&u.hp<u.maxhp&&!u.boss);if(q)q.hp=min(q.maxhp,q.hp+10)}
 else this.warn('ray',e,{x:aim.x+cos(angle(e,aim))*42,y:aim.y+sin(angle(e,aim))*42},9,1.15,10)
 }
 let gx=Math.floor(e.x/38),gy=Math.floor(e.y/38),key=gx+gy*1000;
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){let items=grid.get(key+dx+dy*1000);if(items)for(let u of items){let d=dist(u,e)||.1;let s=min(.85,(e.r+u.r-d)*.4);if(s>0)this.move(e,s*(e.x-u.x)/d,s*(e.y-u.y)/d,8)}}
 if(!grid.has(key))grid.set(key,[]);grid.get(key).push(e)
 }
 if(!e.jump&&!e.lunge&&dist(e,this)<e.r+11&&e.hp>0){
 if(this.active&&this.route===0&&!e.boss)this.hit(e,200);
 else{this.damageMe(e.boss?15:e.elite?10:5,e.boss?districts[this.d][1]:'近身碰撞');if(!e.boss)this.move(e,-cos(h)*13,-sin(h)*13,8)}
 }
 }
 for(let w of this.warnings){
 w.t-=dt;
 if(w.t<=.35)this.watchDodge(w,w.t,warningCovers(w,this));
 if(w.t>0)continue;
 let to={x:w.ex,y:w.ey};
 if(warningCovers(w,this)){
 if(!(this.guard>0&&w.reason==='敌方火力'))this.damageMe(w.n,w.reason)
 }else if(w.dodge)this.pendingCounter=true;
 this.fx(w.k==='ray'?'beam':'ring',w.x,w.y,'#ff624e',w.r,.23,to.x===undefined?{}:{ex:to.x,ey:to.y})
 }
 this.warnings=this.warnings.filter(w=>w.t>0);
 if(this.pendingCounter){this.pendingCounter=false;this.counterStrike()}
 }
 tickShots(dt){
 for(let q of this.shots){
 q.t+=dt;if(q.hops!=null&&q.t>1.5)this.area(q,43,10*this.atk);
 if(q.t>1.5||q.k==='fire'&&q.t>.55){q.dead=true;continue}
 if(q.k==='seek'||q.k==='lantern'){const e=(q.lock!=null&&this.mobs.find(o=>o.hp>0&&o.id===q.lock))||this.nearest(q,285);if(e)q.a+=clamp(diff(angle(q,e),q.a),-.117,.117)}
 if(q.k==='return'&&q.t>(q.form===4?.56:q.form===12?.48:.39)){
 if(!q.back){if(q.duet===45)splitRounds(this,q,3,'seek',12);q.back=true;q.seen=[];q.n*=.85}
 q.a=angle(q,this);if(dist(this,q)<15)q.dead=true
 }
 q.x+=cos(q.a)*q.v*dt;q.y+=sin(q.a)*q.v*dt;
 if(!this.free(q.x,q.y,3)){
 if(q.hops!=null&&railHit(this,q,dt))continue;
 q.dead=true;this.spark(q,this.color,10);continue}
 if(q.back&&q.duet===15&&this.frame%8===0)this.zone(q,30,.74,5*this.atk,'#ff954b');
 if(q.back&&q.duet===35&&this.frame%7===0)this.beam(q,this,7*this.atk,7,'field');
 if(q.form===7&&q.k==='bolt'&&q.t>.44)splitSting(this,q);
 for(let e of this.mobs)if(e.hp>0&&e.wait<=0&&Math.abs(q.x-e.x)<e.r+9&&dist(q,e)<e.r+8&&!q.seen.includes(e.id)){
 if(q.rehit){if(q.rehit[e.id]>this.frame)continue;q.rehit[e.id]=this.frame+9}
 this.hit(e,q.n,q.proc,q.a,q.k);
 if(q.nail)knock(this,e,q.a,q.nail===2?13:9,q.nail===2);
 if(q.magnet)postShot(this,'mag',e,49,q.a,q.magnet===2,{target:e.id});
 if(q.k==='ice')e.rime=this.frame+130;
 if(q.back&&q.k==='return'&&this.m===0)knock(this,e,q.a,2);
 if(q.k==='fire')steamHit(this,e);
 if(q.duet!=null||q.saw||q.candle||q.back&&e.rime)linkImpact(this,q,e);
 q.seen.push(e.id);if(q.k==='ice')e.slow=1.1;
 if(q.graft!=null||q.child!=null)graftImpact(this,q,e);
 if(q.flake){this.area(e,43,13*this.atk,true);q.flake=false}
 if(q.forge===4&&q.back)this.area(e,44,12*this.atk);
 if(q.forge===0||q.forge===8||q.forge===2){
   const id=q.forge;q.forge=null;
   const next=this.mobs.find(v=>v!==e&&v.hp>0&&v.wait<=0&&dist(v,e)<184&&this.clear(e,v));
   if(id===0&&next)this.fire(e,angle(e,next),13,'seek',370,0,false,'field');
   if(id!==0)for(let j=0;j<6&&this.shots.length<122;j++)this.fire(e,q.a+TAU*j/6,12,id===8?'ice':'bolt',333,1,false,'field')
 }
 if(q.form!=null){
   if(q.form===7&&q.k==='bolt')splitSting(this,q);
   if(q.form===2)for(let o of this.mobs)if(o.hp>0&&dist(q,o)<62+o.r&&this.clear(q,o))this.hit(o,q.n*.38);
   if(q.seen.length<3)this.fx('strike',q.x,q.y,weaponColor[q.form],q.form===2?64:q.form===21?37:21,.24,{q:q.form,style:'impact',i:0,s:q.hand,ex:q.x,ey:q.y});
 }else if(q.k==='hammer')this.area(q,48,q.n*.5);
 if(q.pierce--<=0){q.dead=true;break}
 }
 }
 this.shots=this.shots.filter(q=>!q.dead);
 for(let z of this.zones){z.t-=dt;z.cd-=dt;if(z.cd<=0){if(isFlame(z))for(const e of this.mobs)if(dist(e,z)<z.r+e.r)steamHit(this,e);this.area(z,z.r,z.n,!isFlame(z));z.cd=.45}}
 this.zones=this.zones.filter(z=>z.t>0)
 }
 gather(dt){
 for(let g of this.gems){
 const d=dist(g,this);if(d<86*(this.trip.chip===1?1.75:1)*(this.trait===1?1.1:1)||this.radar>0)g.pull=true;
 if(g.pull){let f=min(1,410*dt/(d||1));g.x+=(this.x-g.x)*f;g.y+=(this.y-g.y)*f}
 if(d<19){this.xp+=g.v;g.taken=true}
 }
 this.gems=this.gems.filter(g=>!g.taken);
 if(this.level<3&&this.t>=16&&this.frame%240===0)this.radar=1.5;
 if(this.t>46&&this.frame%1500===0)this.radar=2;
 if(!this.found&&dist(this,this.cache)<44){this.found=true;this.heal(18);this.energy=min(100,this.energy+15);this.radar=2;this.say('隐藏补给 · 装甲与能量恢复')}
 if(!this.mod&&this.t>=110&&dist(this,this.work)<52){
 this.task+=dt;
 if(this.task>=3){this.mod=true;this.spark(this,'#74ffbd',104);this.say('改装 · '+districts[this.d][7]+'  '+mods[this.d],4)}
 }
 }
 enterEndless(){
 this.siege=null;this.uplink=null;
 this.nextConvoy=8;this.summonAt=0;this.breakers=0;this.arc=this.dash=null;this.dashReady=this.invulnerableUntil=0;
 this.endless=true;this.start=this.t+5;this.over=0;this.energy=50;this.hp=max(this.maxhp*.5,this.hp);this.mobs=[];this.shots=[];this.effects=[];this.zones=[];this.warnings=[];this.next=this.start;this.eliteTime=this.start+40;this.choice=false;this.result='';this.say('无尽防线  /  5 秒后接敌',5)
 }
 step(input){
 if(this.result||this.choice)return;
 if(this.firstFit||(!this.summonAt&&!this.bossIn&&(this.frame===7199||this.frame===14279))){
   delete this.firstFit;takeFork(this)
 }
 const dt=R;this.frame++;this.t=this.frame*dt;this.guard=(this.guard||0)-dt;
 for(let k of ['noteT','main','skill','aux','hurt','burst','heat','radar','charge','modTimer'])this[k]-=dt;
 for(let f of this.effects)f.t-=dt;this.effects=this.effects.filter(f=>f.t>0);
 if(this.endless){
 let t=this.time;
 if(t>=120*(this.round+1)){this.round++;this.heal(24);this.radar=3;this.say('无尽防线 · 第 '+(this.round+1)+' 轮  装甲 +24')}
 if(t>0&&t%120>80&&this.frame%285===0)this.warn('spot',this,this,61,1.4,18)
 }
 if(!this.endless||this.time>=0)this.wave();
 if(this.active&&Math.abs(this.over-7.55)<.008)this.area(this,106,22*this.atk);
 const priorX=this.x,priorY=this.y;
 this.moving=len(input.x,input.y)>.06;
 if(this.trip.job?.ride){this.dash=null;rideCable(this,dt)}else if(!this.drive(input)&&this.moving){
 this.dir=bearing(input.y,input.x);let v=dt*this.speed*outingSpeed(this)*streetSpeed(this,input)*(this.active&&this.route===0?1.55:1);
 const skate=this.trip.job&&this.d===9&&this.trip.job.index===1&&this.trip.keys<2&&input.x>.25;
 const px=this.x,py=this.y;
 this.move(this,input.x*v,skate?clamp(-this.y*.08,-v*.4,v*.4):input.y*v,14);recordDistance(this,this.x-px,this.y-py);this.walk+=v*.065;
 if(dist(this,this.last)>84){
 this.nodes.push(this.last);if(this.nodes.length>3)this.nodes.shift();
 this.last={x:this.x,y:this.y};
 if(this.m===6&&this.route>=0)for(let i=1;i<this.nodes.length;i++)this.beam(this.nodes[i-1],this.nodes[i],7*this.atk)
 }
 }
 if(this.frame===6600&&!this.mod)this.say('街坊求援　沿绿色标记前往'+districts[this.d][6],4);
 if(this.frame===1)this.spawn(0,false,false,true);
 if(!this.practice)useTerrain(this,dt);
 motionStep(this,input,priorX,priorY);frontStep(this);
 if(this.joint)jointStep(this,priorX,priorY);
 if(this.stance===2&&this.frame%133===0)pullCluster(this,this,135,32,-9);
 relayStep(this);armStep(this);this.arcStep();this.tickMobs(dt);
 if(this.breakers&&this.bossIn)fireBreaker(this);
 if(this.braceHit===this.frame){
   const enemy=this.nearest(this,310,true);
   if(enemy)this.beam(this,enemy,85*this.atk,13,'aux1');
   this.area(this,105,36*this.atk,true)
 }
 const e=this.nearest(this,267,true);
 if(this.active){
 if(this.extendTicks>0&&this.over<=1.25&&this.over>.72)this.extendTicks--;
 else this.over=this.over<=dt+1e-9?0:this.over-dt;
 if(!this.active&&this.mod&&this.d===10)this.area(this,168,135)
 }else if(e&&this.route>=0){
 this.energy=min(100,this.energy+(2+(this.charge>0?.5:0))*dt*(1+this.extra));
 if(this.energy>=100&&(this.overCount>0||dist(this,e)<=178)){
 if(this.trip.chip===1)this.area(this,163,105,true);
 if(this.overCount%2===0&&!this.bossIn&&!this.summonAt&&!this.practice&&!this.raid?.crate&&this.warnings.length<2)breachPack(this);
 this.energy=0;this.over=8;this.overCount++;this.say('过载合体  /  '+this.kit);this.heat=.61;
 this.extendTicks=0;this.extendKills=0;this.extendLeft=6;
 this.fx('ring',this.x,this.y,'#fff6aa',195,.6);
 if(this.mod&&this.d===11)for(let i=0;i<3;i++)this.fire(this,this.dir+i*2.094,95,'bolt',510,12,true,'field');
 }
 }
 this.aim+=clamp(diff(e?angle(this,e):this.moving?this.dir:1.12,this.aim),-.22,.22);
 if(!weaponOnline(this))this.salvo=null;
 if(e||this.salvo)this.attack(e);
 protoStep(this);linkStep(this);
 graftVolley(this,e);
 if(this.trip.power?.rentalUntil<=this.frame)delete this.trip.power;
 if(this.trip.power)districtWeapon(this,dt);
 this.tickShots(dt);this.gather(dt);
 if(!this.practice&&(!this.bossDown||this.endless))discover(this,dt);
 this.mobs=this.mobs.filter(e=>e.hp>0);
 if(this.bossDown&&!this.endless)this.result='win';
 else if(this.hp<=0)this.result=this.endless?'survived':'dead'
 else this.draftStep()
 if(this.reprise&&this.choice&&!this.result&&this.frame-this.reprise.from<900){
   const q=this.reprise.picks,j=q.findIndex(p=>p[0]===this.choice);
   const pick=j>=0?q.splice(j,1)[0]:null;
   const idx=pick?this.cards().findIndex(c=>c[0]===pick[1]&&c[1]===pick[2]):-1;
   if(idx<0)this.reprise.auto=(this.reprise.auto||0)+1;
   this.choose(max(0,idx))
 }
 if(this.tape&&!this.tape.base&&(this.frame-this.tape.from>=900||this.result)){
   this.tape.base=forkScore(this,this.tape.state)
 }
 if(this.reprise&&(this.frame-this.reprise.from>=900||this.result)){
   this.choice=false;this.result='replayed'
 }
 }
}


// Only the fully latched frame uses the form's weapon. Beat offsets are 60 Hz
// simulation ticks, independent of graphics quality, preview rate and device.
const weaponBook=[
 ['破城角','双盾推开，犀角贯穿正面并顶退小怪',37,[0,9]],
 ['狮吼齐射','狮口震开近敌，背炮扇射封锁前方',42,[0,9]],
 ['壁垒重炮','架盾开炮，穿甲炮弹撞击后爆炸',55,[0]],
 ['龙息横扫','张颚左右扫火，连烧多排目标',42,[0,5,10,15,20,25,30]],
 ['熔轮夹击','双轮交错甩出火轮，碾过旧火带引爆',43,[0,10]],
 ['沸压泄放','先吸附近敌，再掀盖喷汽震退',56,[0,17]],
 ['蜂群起降','左右甲板交替弹射四架追击机',50,[0,6,12,18]],
 ['蜂刺裂变','钻针贯穿，命中或到达射程后分裂回追',43,[0]],
 ['巢炮扫射','五座炮舱依次横扫，外侧导弹回追',43,[0,4,8,12,16]],
 ['振翼连雷','双翼尖交替放电，在近邻间跳跃',32,[0,9]],
 ['剪空双刃','前掠双翼切出交叉刃痕，再向内合击',39,[0,11]],
 ['逆旋双涡','双涡扇交错推出风墙，减速并吹退近敌',42,[0,10]],
 ['绞轨回钻','左右钻头交替突刺，沿双轨折返',44,[0,12]],
 ['穿山螺旋','主钻前冲，螺旋钻压连续穿透同一直线',40,[0,7,14]],
 ['地龙摆尾','车首咬合，尾钻沿走过的折线逐节震地',51,[0,9,16,23]],
 ['四桩地裂','四根液压桩依次砸落，裂隙向前推进',52,[0,7,14,21]],
 ['洪钟三叠','钟摆敲出三道渐远音浪，末波击退',59,[0,13,26]],
 ['陨铁连拳','左右铁拳轮流出击，重拳在目标处爆震',47,[0,15]],
 ['六足结网','双线轴织出三角网，再收线束缚目标',48,[0,15]],
 ['断丝巨剪','剪尖张开锁住目标，交叉闭合切断敌阵',40,[0,10]],
 ['天梭引雷','桅尖引雷，沿旧脚印跳跃后劈向目标',53,[0,9,18,27]],
 ['极寒双轨','双轨错峰射出贯通冰枪，沿线减速',42,[0,9]],
 ['霜羽镜阵','两翼甩出冰羽，冰像延迟复射',52,[0,15]],
 ['六芒雪暴','六片旋羽依次抛出冰晶，风暴冻结近敌',52,[0,4,8,12,16,20]]
];
const weaponColor=['#72e5ff','#ffda63','#8beaff','#ff8c34','#ffad47','#ffe4bc','#baff66','#ffce48','#f9e34d','#65ebff','#9cfaff','#75d1ff','#f8bb58','#ffe19a','#ffae55','#ffa349','#ffdb61','#ff8554','#63f2ce','#ff83db','#d2a0ff','#8df5ff','#bbdfff','#8beaff'];
function weaponOnline(g){return g.route>=0&&g.over<=6.84&&g.over>.72}
function formVolley(g,e){
 const q=g.route,book=weaponBook[q],beats=book[3];
 let v=g.salvo;
 if(!v||v.q!==q||g.frame>=v.until){
   if(!e||Math.abs(diff(g.aim,angle(g,e)))>.17)return;
   const duration=max(beats[beats.length-1]+8,Math.round(book[2]/g.rate));
   v=g.salvo={q,start:g.frame,until:g.frame+duration,i:0,side:g.cycle++%2?1:-1,
      path:[...g.nodes,g.last].reverse().map(p=>({x:p.x,y:p.y}))};
   g.skill=.24;g.main=.18
 }
 if(v.i>=beats.length||g.frame-v.start<beats[v.i])return;
 const i=v.i++,s=(i%2?-1:1)*v.side,a=g.aim,col=weaponColor[q],atk=g.atk;
 v.last=g.frame;v.hand=s;g.burst=.09;
 const L='left',R='right',gun='gun',arm=s<0?L:R,leg='route'+s;
 const ahead=(r,off=0)=>({x:g.x+cos(a+off)*r,y:g.y+sin(a+off)*r});
 const target=e||ahead(215),range=min(255,dist(g,target));
 const trail=j=>v.path[min(j,v.path.length-1)]||g;
 const port=name=>g.muzzle(a,'@'+name,'form')||g;
 function fx(p,b,kind,r=14,t=.29){
   g.fx('strike',p.x,p.y,col,r,t,{q,i,s,style:kind,ex:b.x,ey:b.y})
 }
 function push(o,d,slow){
   if(o.boss||o.hp<=0)return;
   if(slow)o.slow=max(o.slow||0,slow);
   const theta=angle(g,o);
   for(let n=0;n<Math.abs(d);n+=4)g.move(o,cos(theta)*Math.sign(d)*4,sin(theta)*Math.sign(d)*4,10)
 }
 function shock(p,r,n,force=0,slow=0){
   for(const o of g.mobs)if(o.hp>0&&o.wait<=0&&dist(o,p)<r+o.r&&g.clear(p,o)){
     g.hit(o,n*atk);push(o,force,slow)
   }
 }
 function blast(name,n,k='bolt',offset=0,speed=475,pierce=2,src=g){
   const b=g.fire(src,(src===g?a:angle(src,target))+offset,n,k,speed,pierce,true,'@'+name);
   b.form=q;b.hand=s;return b
 }
 // Weapon coordinates are projected only for drawing. Trace on the street
 // plane so roofs cannot be bypassed by a barrel sticking out of the chassis.
 function trace(origin,b,n,r,style,from=g,slow=0){
   let end=b;
   if(!g.clear(from,b)){
     const sep=dist(from,b),u=angle(from,b);let t=0;
     for(;t+5<sep&&g.free(from.x+(t+5)*cos(u),from.y+(t+5)*sin(u),2);t+=5){}
     end={x:from.x+t*cos(u),y:from.y+t*sin(u)}
   }
   fx(origin,end,style,r);
   for(const o of g.mobs)if(o.hp>0&&o.wait<=0&&lineDist(o,from,end)<r+o.r&&g.clear(from,o)){
     g.hit(o,n*atk);if(slow)push(o,0,slow)
   }
   return end
 }
 const d=clamp(range,94,224);
 switch(q){
 case 0:{
   const p=port(gun),end=trace(p,ahead(i?254:165),i?38:30,i?16:33,'ram');
   if(!i){shock(g,91,15,16);fx(p,end,'wedge',38)}
   break
 }
 case 1:if(!i){fx(port('mouth'),ahead(161),'roar',138,.37);shock(g,140,33,16,.45)}
   else for(let j=-3;j<=3;j++)blast(gun,j?12:38,'bolt',j*.235,484,3);break;
 case 2:g.guard=.67;blast(gun,72,'hammer',0,560,1);fx(port(gun),ahead(150),'gas',21);break;
 case 3:blast(gun,10,'fire',.37*cube(sin((i-3)*.53))*v.side,487,6);break;
 case 4:{
   for(const z of g.zones)if(isFlame(z)&&z.t>.1&&dist(z,g)<76){shock(z,76,14);fx(z,z,'cinder',76);z.t=.02}
   blast(arm,26,'return',s*.065,471,4);if(!i)g.zone(g,50,1.5,7*atk,'#ff7733');break
 }
 case 5:if(!i){
    fx(port('vent'),g,'vacuum',156,.31);shock(g,161,16,-36,.65);blast(gun,38,'fire',0,509,5)
   }else{fx(port('vent'),g,'steam',155,.44);shock(g,155,69,32,1.1)}
   break;
 case 6:{const b=blast(leg,22,'seek',-s*(i<2?.49:1.08),422,1);
   if(i<2&&e)b.lock=e.id;break}
 case 7:blast(gun,57,'bolt',0,548,7);break;
 case 8:blast('rack'+i,i===2?23:14,'seek',(i-2)*.48,362,1);break;
 case 9:{
   trace(port(arm),target,25,10,'arc');
   const other=g.mobs.find(o=>o!==e&&o.wait<=0&&o.hp>0&&dist(o,target)<138&&g.clear(target,o));
   if(other)trace(target,other,13,6,'arc',target);
   break
 }
 case 10:{
   for(const dir of [-1,1]){
     const tip=port(dir<0?L:R),cut=ahead(d+31,dir*(i?-.22:.23));
     trace(tip,cut,i?14:10,24,'slice')
   }
   if(i){shock(target,64,20);fx(target,target,'cross',56)}
   break
 }
 case 11:{
   const end=ahead(d+25);
   trace(port(arm),end,23,36,'vortex',g,1.1);
   if(i){shock(g,132,26,22,.8);g.guard=.34}
   break
 }
 case 12:blast(leg,25,'return',s*.062,536,6);break;
 case 13:trace(port(gun),ahead(273),g.moving?30:26,15,'auger');break;
 case 14:{
   if(!i){trace(port(gun),target,43,19,'bite');v.tail={x:g.x,y:g.y};break}
   const p=trail(i-1),from=v.tail;
   trace(i===1?port('tail'):from,p,15,24,'rail',from);
   shock(p,63,9);v.tail=p;break
 }
 case 15:{
   const p=ahead((i+1)*max(30,d/4));
   const end=trace(port(i<2?leg:'back'+s),p,16,20,'crack');
   shock(end,49,18,0,.4);fx(end,end,'shard',42);break
 }
 case 16:{
   const r=90+i*84;
   fx(port('bell'),g,'chime',r,.39);shock(g,r,27,i===2?21:0,.6);break
 }
 case 17:{
   const p=trace(port(leg),target,i?32:24,20,'fist');
   fx(p,p,'punch',i?75:52);shock(p,i?75:52,i?24:14);
   break
 }
 case 18:{
   if(!i)v.web=ahead(d);
   const t=v.web;
   for(const j of [-1,1]){
     const p=ahead(d*.58,j*.64);
     trace(port(j<0?L:R),i?t:p,10,13,'thread',g,.9);
     trace(p,t,9,12,'thread',p,1)
   }
   fx(t,t,'web',i?52:74,.38);shock(t,i?52:74,18,0,1.2);break
 }
 case 19:for(const j of [-1,1]){
    const tip=port(j<0?L:R);
    trace(tip,ahead(d+24,j*(i?-.16:.2)),i?23:11,21,'shear')
   }
   if(i){shock(target,52,16);fx(target,target,'cross',50)}
   break;
 case 20:{
   const p=i===3?target:trail(2-i);
   const start=i?v.link:g;
   trace(i?start:port('mast'),p,i===3?32:8,11,'arc',start);
   fx(p,p,'bolt',58);shock(p,59,i===3?25:9,0,.55);v.link={x:p.x,y:p.y};break
 }
 case 21:blast(arm,39,'ice',0,706,10);break;
 case 22:if(!i){
    v.mirror={x:g.last.x,y:g.last.y};
    for(const j of [-1,1])blast(j<0?L:R,19,'ice',j*.07,487,4);
    fx(v.mirror,v.mirror,'mirror',28,.46)
   }else for(let j=-1;j<=1;j++)blast('',14,'ice',j*.125,512,4,v.mirror);
   break;
 case 23:blast('flake'+i,11,'ice',(i%3-1)*.12,414,3);
   if(i===0||i===5){fx(g,g,'blizzard',150,.46);shock(g,150,16,0,1.45)}
   break
 }
}
function splitSting(g,b){
 if(b.split)return;
 b.split=true;
 for(const s of [-1,1]){
   const x=g.fire(b,b.a+s*1.85,16,'seek',354,1,false);
   x.form=7;x.hand=s;x.split=true
 }
 g.fx('strike',b.x,b.y,weaponColor[7],36,.22,{q:7,style:'shard',i:0,s:1,ex:b.x,ey:b.y})
}

// Extra hardpoint. All transient objects are plain data for checkpoints.
function splitRounds(g,p,count,kind,n,rot=0){
 for(let j=0;j<count&&g.shots.length<112;j++)g.fire(p,rot+j*TAU/count,n,kind,316,0,false,'field')
}
function jumps(g,from,n,ex,fn){
 const seen=new Set();let p=from;
 for(let i=0;i<n;i++){
   let d=i===0&&from===g?268:148,u;
   for(const m of g.mobs){
     if(m.hp<=0||m.wait>0||seen.has(m.id))continue;
     const r=dist(m,p);if(r<d&&g.clear(p,m)){d=r;u=m}
   }
   if(!u)break;
   seen.add(u.id);
   const o=p===g?g.muzzle(angle(g,u),'proto','beam')||g:p;
   g.fx('arc',o.x,o.y,'#8dfade',0,.26,{ex:u.x,ey:u.y});g.hit(u,ex*g.atk);if(fn)fn(u);p=u
 }
 return p
}
function rime(g,p,r){
 g.fx('ring',p.x,p.y,'#86edff',r,.27);
 for(const e of g.mobs)if(e.hp>0&&e.wait<=0&&dist(e,p)<r+e.r&&g.clear(p,e)){
   e.rime=g.frame+130;if(!e.boss){e.stun=max(e.stun,.63);e.slow=1.55}
   g.hit(e,9*g.atk)
 }
}
function linkStep(g){
 if(!g.runes?.length||g.linkMeter<8||g.frame<(g.nextLink||0)||g.shots.length>=99)return;
 const e=g.nearest(g,244,true);if(!e)return;
 const p={x:e.x,y:e.y},a=angle(g,e),[u,v]=g.runes,id=v==null?100+u:duetKey(u,v);
 g.linkMeter=0;g.nextLink=g.frame+96;g.linkAtMod=g.frame;g.linkProcs=(g.linkProcs||0)+1;
 const flame=o=>g.zone(o,49,1.45,7*g.atk,'#ff954b');
 const fan=(k,n)=>{for(let j=0;j<n;j++){
   let q=g.fire(k==='seek'?p:g,a+(j-(n-1)/2)*.62,12,k,365,k==='seek'?0:5,false,k==='seek'?'field':'proto');q.duet=id
 }};
 g.fx('ring',p.x,p.y,links[u][2],54,.3);
 switch(id){
   case 100:rime(g,p,75);break;
   case 101:flame(p);break;
   case 102:pullCluster(g,p,112,11,9);break;
   case 103:jumps(g,p,3,14);break;
   case 104:fan('seek',3);break;
   case 105:fan('return',2);break;
   case 1:rime(g,p,90);flame(p);g.area(p,72,15*g.atk);break;
   case 2:pullCluster(g,p,123,9,15);rime(g,p,82);splitRounds(g,p,7,'ice',12);break;
   case 3:jumps(g,p,5,12,o=>rime(g,o,48));break;
   case 4:case 14:case 24:case 34:fan('seek',4);break;
   case 5:rime(g,p,104);fan('return',3);break;
   case 12:{
     flame(p);let n=0;
     for(const z of g.zones)if(isFlame(z)&&z.t>0&&dist(p,z)<150&&g.clear(p,z)&&n<3){n++;z.t=0;z.cd=1;g.fx('arc',z.x,z.y,'#ffaa42',0,.22,{ex:p.x,ey:p.y})}
     pullCluster(g,p,129,8,15);g.area(p,63+n*16,(14+12*n)*g.atk);break
   }
   case 13:jumps(g,p,4,10,flame);break;
   case 15:case 35:case 45:fan('return',2);break;
   case 23:jumps(g,p,4,14,o=>pullCluster(g,o,80,6,7));break;
   case 25:pullCluster(g,p,116,11,13);splitRounds(g,p,4,'return',14);break
 }
}
function linkImpact(g,q,e){
 if(q.back&&e.rime>=g.frame&&g.runes?.includes(0)&&g.runes.includes(5)){
   e.rime=0;splitRounds(g,e,6,'ice',12)
 }
 if(q.duet===4)rime(g,e,53);
 if(q.duet===14||q.candle)g.zone(e,48,1.1,6*g.atk,'#ff954b');
 if(q.duet===24)pullCluster(g,e,96,12,9);
 if(q.duet===34)jumps(g,e,2,13);
 if(q.saw&&q.back&&!q.split){q.split=true;splitRounds(g,e,5,'ice',10)}
}
function railHit(g,q,dt){
 const vx=cos(q.a)*q.v*dt,vy=sin(q.a)*q.v*dt;
 q.x-=vx;q.y-=vy;
 if(!g.free(q.x,q.y,3)||++q.hops>=3){g.area(q,59,18*g.atk);return false}
 const side=!g.free(q.x+vx,q.y,3),top=!g.free(q.x,q.y+vy,3);
 q.a=side&&!top?Math.PI-q.a:top&&!side?-q.a:q.a+Math.PI;
 if(g.runes?.length)g.linkMeter=min(8,g.linkMeter+3);
 if(q.forge===20)for(const s of [-1,1])g.fire(q,q.a+s*.42,13,'return',371,3,false,'field');
 q.n*=1.18;q.seen=[];g.fx('ring',q.x,q.y,'#ffcc73',30,.18);
 if(g.recast)splitRounds(g,q,2,'bolt',11,q.a+.44);
 return true
}
function sew(g){
 const a=g.pins??=[],f=g.frame,p={x:g.x,y:g.y,at:f},last=a[a.length-1];
 if(last&&!g.clear(last,p)){a.length=0;return}
 if(!last||(a.length<5&&dist(p,last)>77&&g.moving)){a.push(p);g.fx('ring',p.x,p.y,'#6bffdd',23,.23)}
 const closed=a.length>=3&&dist(p,a[0])<45&&g.clear(a[a.length-1],a[0]);
 if(!closed&&f-a[0].at<350)return;
 for(let j=1;j<a.length+(closed?1:0);j++)g.beam(a[j-1],a[j%a.length],19*g.atk,9,'field');
 if(closed){
   if(g.well&&dist(g,g.well)<205)g.well.end=g.frame;
   if(g.runes?.length)g.linkMeter=8;
   for(let m of g.mobs){
     let inside=false;
     for(let i=0,j=a.length-1;i<a.length;j=i++){
       const l=a[i],r=a[j];
       if((l.y>m.y)!==(r.y>m.y)&&m.x<(r.x-l.x)*(m.y-l.y)/(r.y-l.y)+l.x)inside=!inside
     }
     if(inside)g.hit(m,61*g.atk)
   }
   if(g.recast)for(const o of a)g.zone(o,51,1.8,8*g.atk,'#6bffdd');
   g.say('缝城收网 · '+a.length+' 钉',1.3);g.sewn=(g.sewn||0)+1
 }
 a.length=0
}
function protoStep(g){
 if(g.proto==null)return;
 const id=g.proto,f=g.frame,h=g.recast;
 if(id===1){sew(g);return}
 if(g.furnace){
   const p=g.furnace;
   if(f>=p.end){g.area(p,83,27*g.atk);if(h)pullCluster(g,p,133,18,-11);g.furnace=null}
   else if(f%15===0)pullCluster(g,p,109,3,7)
 }
 if(g.ridge&&f>=g.ridge.tick){
   const r=g.ridge,x=r.x+cos(r.a)*41,y=r.y+sin(r.a)*41,p={x,y};
   if(!g.clear(r,p)||!g.free(x,y,4))g.ridge=null;
   else{
     g.area(p,37,12*g.atk,true);g.fx('ring',x,y,'#8eeaff',33,.25);
     r.x=x;r.y=y;r.tick=f+6;
     if(++r.i===5){
       if(h)for(const side of [-1,1])g.fire(p,r.a+side*1.57,19,'ice',383,4,true,'field');
       g.ridge=null
     }
   }
 }
 if(id===7&&g.moving){
   const a=g.echoes??=[];
   if(!a.length||dist(g,a[a.length-1])>76)a.push({x:g.x,y:g.y});
   if(a.length>(h?3:2))a.shift()
 }
 if(f<(g.protoDue||0)||g.shots.length>104)return;
 const e=g.nearest(g,269,true);if(!e)return;
 const a=angle(g,e),from=(b,n,k,s,t)=>g.fire(g,b,n,k,s,t,true,'proto');
 if(id===7){
   if(g.moving||!g.echoes?.length)return;
   for(const p of g.echoes){
     const t=g.nearest(p,284,true);if(!t)continue;
     for(let i=-1;i<=1;i++)g.fire(p,angle(p,t)+i*.27,16,h?'seek':'bolt',388,1,false,'field')
   }
   if(g.runes?.length)g.linkMeter=min(8,g.linkMeter+g.echoes.length*2);
   g.echoes=[]
 }
 g.protoDue=f+[73,0,157,109,119,149,114,68][id];
 if(id===0){const q=from(a,14,'pinball',456,6);q.hops=0;q.rehit={}}
 if(id===2){g.furnace={x:e.x,y:e.y,end:f+62};const port=g.muzzle(a,'proto','beam')||g;g.fx('arc',port.x,port.y,'#b690ff',0,.3,{ex:e.x,ey:e.y})}
 if(id===3)for(const s of [-1,1])from(a+s*.46,12,'return',421,6).saw=h;
 if(id===4)for(const s of [-1,1])from(a+s*2.3,18,'lantern',316,0).candle=h;
 if(id===5)g.ridge={x:g.x,y:g.y,a,tick:f+1,i:0};
 if(id===6){const t=jumps(g,g,3,14);if(h&&t!==g)splitRounds(g,t,7,'bolt',11)}
}

// Bonus attackers have no shards, do not advance the gameplay random stream
// and are never placed behind a wall between the player and their entry point.
function breachPack(g,boss=false){
 const roll=draftRoll(g.seed+g.frame+3703),seq=g.seq,cap=boss?5:16,base=roll()*TAU;
 let made=0;
 for(let i=0;i<cap*4&&made<cap&&g.mobs.length<(boss?19:64);i++){
   const a=base+(i%2)*Math.PI+(roll()-.5)*1.97,r=133+roll()*116;
   const p={x:g.x+r*cos(a),y:g.y+r*sin(a)};
   if(!g.free(p.x,p.y,15)||!g.clear(g,p))continue;
   g.spawn(0,false,false,false,p);
   const e=g.mobs[g.mobs.length-1];
   e.hp=e.maxhp=boss?43:13;e.wait=.38+made*.032;e.s*=1.4;e.pack=true;
   if(boss&&!made){e.core=true;e.escort=true;e.hp=e.maxhp=104}
   made++
 }
 g.seq=seq;
 if(boss&&made)g.say('冲撞金芯 · 反炸首领',2.2)
}
function fieldBargain(g,index){
 if(!g.relay||g.proto==null||g.recast||![1,4,5].includes(index))return;
 const p=g.relay,dir=angle(g,p);
 for(let j=0;j<40;j++){
   const a=dir+Math.PI+sin(j*2.4)*1.5,r=127+(j%4)*13;
   const x=g.x+cos(a)*r,y=g.y+sin(a)*r;
   if(!g.free(x,y,23)||!g.clear(g,{x,y})||g.trip.sites.some(t=>dist(t,{x,y})<92))continue;
   p.forge={x,y};return
 }
}
function takeBargain(g,p){
 const v=p.forge;
 if(!v||(!g.dash&&!(g.frame-g.dashStart<=13))||dist(g,v)>44||!g.clear(g,v))return false;
 if(g.trip.job&&!g.trip.power)g.trip.power={rentalUntil:g.frame+720,count:0,over:g.overCount,base:g.kills,cool:0,travel:0,flare:-2};
 else if(g.trip.power)g.trip.power.react=true;
 g.relay=null;g.recast=true;g.temperAt=g.frame;g.fx('ring',v.x,v.y,'#ffba52',165,.54);
 g.say('改铸 · '+prototypes[g.proto][2],3.3);breachPack(g);
 return true
}


// Position snapshots only. Delayed attacks survive JSON checkpoints without closures.
function postShot(g,kind,p,delay,a=0,hot=false,extra={}){
 const tasks=g.devices??=[];
 if(tasks.length<52)tasks.push({kind,x:p.x,y:p.y,due:g.frame+delay,a,hot,...extra})
}
function knock(g,e,a,steps,chain=false){
 if(e.boss||e.wait>0)return;
 const x=cos(a)*5,y=sin(a)*5,seen=new Set();
 for(let j=0;j<steps;j++){
   const oldX=e.x,oldY=e.y;
   g.move(e,x,y,e.r*.78);
   if(chain)for(const v of g.mobs)if(v!==e&&v.hp>0&&!seen.has(v)&&dist(v,e)<e.r+v.r+4){
     seen.add(v);g.hit(v,24*g.atk,false,a,'hammer')
   }
   if(dist(e,{x:oldX,y:oldY})<3){
     if(steps>=5)g.area(e,chain?81:54,(chain?39:24)*g.atk);
     break
   }
 }
}
function arsenalVolley(g,e,i,s,o,a,shot,ray,point){
 const d=dist(g,e),f=g.frame,cast=(k,p,t,z={})=>postShot(g,k,p,t,a,o,{s,...z});
 switch(i){
 case 16:shot(a,32,'hammer',496).nail=o?2:1;break;
 case 17:shot(a,9,'seek',345).magnet=o?2:1;break;
 case 18:
   for(let j=o?-4:-2;j<=(o?4:2);j++)shot(a+j*.16,d<83?11:7,'bolt',422).t=.93;
   if(o)g.zone(point(a,min(d,60)),48,1,9*g.atk,'#ff954b');break;
 case 19:
   shot(a,13);for(let j=1;j<(o?5:3);j++)cast('burst',e,7*j,{last:j===4,avoid:e.id});break;
 case 20:Object.assign(shot(a,19,'spool',390,12),{hops:0,rehit:{}});break;
 case 21:
   ray(e,17,6);
   if(o){pullCluster(g,point(a,min(d,32)),d+26,10,12);g.area(g,82,27*g.atk)}
   else knock(g,e,a+Math.PI,min(9,Math.floor(d/6)));break;
 case 22:
   cast('saw',g,0,{dir:1});if(o)cast('saw',g,0,{dir:-1});break;
 case 23:{
   const charged=g.braced>=25;ray(point(a,288),charged?55:19,charged?18:6);
   if(charged&&o)for(const b of [-.66,.66])g.beam(e,{x:e.x+cos(a+b)*160,y:e.y+sin(a+b)*160},35*g.atk,14,'field');break
 }
 case 24:{
   const ammo=min(6,g.kills-(g.smelter||0));g.smelter=g.kills;ray(e,12,4);
   g.area(e,44+ammo*6,(12+ammo*6)*g.atk);
   if(o&&ammo)g.zone(e,55+ammo*3,1.58,9*g.atk,'#ff7733');break
 }
 case 25:ray(e,18,6);g.hack=f+68;break;
 case 26:for(let j=0;j<(o?5:3);j++)cast('pulse',g,j*9,{radius:[48,96,144,96,48][j]});break;
 case 27:
   for(let j=0,n=o?5:3;j<n;j++){
     const p={x:e.x+cos(a+TAU*j/n)*41,y:e.y+sin(a+TAU*j/n)*41};
     if(g.clear(e,p))cast('mine',p,0)
   }break;
 case 28:
   ray(e,18,6);cast('fence',e,2,{prev:o?g.pole:null});g.pole={x:e.x,y:e.y};break;
 case 29:cast('wall',g,0);if(o)postShot(g,'wall',point(a,206),0,a+Math.PI,true);break;
 case 30:e.hive=o?2:1;e.hiveUntil=f+180;shot(a,27,'seek',485);break;
 case 31:ray(e,14,5);cast('echo',e,24,{target:e.id});if(o)cast('echo',e,50,{target:e.id});break
 }
}
function runDevices(g){
 const f=g.frame;
 g.braced=g.moving?0:(g.braced||0)+1;
 if(g.hack>=f&&g.warnings.length){
   for(const w of g.warnings)if(w.t>0&&w.reason==='敌方火力'&&warningCovers(w,g)){
     const hot=isForge(g,25);
     if(!w.jammed){w.jammed=true;w.t+=.22;w.n*=.6}
     if(g.dash||hot&&w.t<.22){
       w.seized=true;g.hack=0;g.area(w,61,26*g.atk);splitRounds(g,g,hot?7:3,'seek',15);
       g.say('窃频成功 · 反向锁定',1);break
     }
   }
   g.warnings=g.warnings.filter(w=>!w.seized)
 }
 if(!g.devices?.length)return;
 const current=g.devices;g.devices=[];
 for(const p of current){
   const {kind:k,a,hot:o}=p;
   const age=f-p.due;
   if(k==='mag'){const v=g.mobs.find(v=>v.id===p.target&&v.hp>0);if(v){p.x=v.x;p.y=v.y}}
   if(age<0&&!(k==='mag'&&g.dash)){
     if(k==='echo'&&age===-20)g.fx('ring',p.x,p.y,'#da9ffa',70,.38);
     g.devices.push(p);continue
   }
   const offset=(b,d)=>({x:p.x+cos(b)*d,y:p.y+sin(b)*d});
   const wire=(u,v,n,w=7)=>{if(dist(u,v)<351&&g.clear(u,v))g.beam(u,v,n*g.atk,w,'field')};
   let keep=false;
   switch(k){
   case 'burst':{
     const v=g.mobs.find(t=>t.hp>0&&t.wait<=0&&t.id!==p.avoid&&dist(g,t)<220&&g.clear(g,t))||g.nearest(g,267,true);
     if(v){g.fire(g,angle(g,v),14,o?'seek':'bolt',432,0,true,p.s);if(p.last)g.area(v,48,18*g.atk)}break
   }
   case 'mag':g.area(p,68,36*g.atk);if(o)splitRounds(g,p,6,'bolt',13);break;
   case 'saw':{
     const b=a+p.dir*age*TAU/36,r=o?72+30*sin(age*.17):74;
     p.x=g.x+cos(b)*r;p.y=g.y+sin(b)*r;
     if(age%3===0&&g.clear(g,p))g.area(p,24,11*g.atk);
     keep=age<71;break
   }
   case 'pulse':
     g.fx('ring',p.x,p.y,'#ffcc74',p.radius,.21);
     for(const e of g.mobs)if(Math.abs(dist(p,e)-p.radius)<32+e.r)g.hit(e,21*g.atk,false,angle(p,e),'hammer');break;
   case 'mine':
     if(age>128||age>=6&&g.nearest(p,50,true)){
       g.area(p,54,19*g.atk,o);if(o)g.zone(p,47,1.1,5*g.atk,'#77edfc')
     }else keep=true;break;
   case 'fence':
     if(age%13===0){
       wire(p,g,10);if(p.prev){wire(p.prev,g,8);wire(p,p.prev,8)}
     }keep=age<91;break;
   case 'wall':
     if(age%6===0){
       const u=offset(a,age*3.5),x=sin(a)*58,y=-cos(a)*58;
       if(!g.clear(p,u))break;
       wire({x:u.x-x,y:u.y-y},{x:u.x+x,y:u.y+y},10,11);
       if(o&&age%24===0)g.zone(u,36,.86,6*g.atk,'#ff954b')
     }keep=age<60;break;
   case 'turret':
     if(age%20===0){
       const v=g.nearest(p,228,true);
       if(v)for(const j of o?[-.42,0,.42]:[0])g.fire(p,angle(p,v)+j,13,o?'seek':'bolt',398,1,false,'field')
     }keep=age<59;break;
   case 'echo':{
     const v=g.mobs.find(e=>e.id===p.target&&e.hp>0);
     if(o&&v&&dist(v,p)<167&&g.clear(v,p))knock(g,v,angle(v,p),min(14,Math.floor(dist(p,v)/5)));
     g.area(p,72,32*g.atk);break
   }
   case 'boil':
     g.zone(p,70,1.1,8*g.atk,'#ff954b');
     g.fx('ring',p.x,p.y,'#ffaf66',68,.33);break;
   case 'drop':g.area(p,89,52*g.atk);break
   }
   if(keep&&g.devices.length<52)g.devices.push(p)
 }
}


const refitTitles=['加装独立炮台','改写触发条件','装载决战指令'];
function refitCards(g){
 const j=g.patches,roll=draftRoll(g.seed+5187+211*j+g.route),pick=a=>a[Math.floor(roll()*a.length)];
 if(j===0){
   let a=addons.map((_,i)=>i).filter(i=>!g.arm.includes(i));
   const cards=[];
   for(let k=0;k<3;k++){
     const pool=a.filter(i=>k===0?isForge(g,i):k===1?i>=16:true);
     const i=pick(pool.length?pool:a);a=a.filter(u=>u!==i);
     cards.push(['add',i,recipes[i][1],recipes[i][2],addons[i][0]+' · 自带专用芯片'])
   }return cards
 }
 const t=j===1?refitKits:refitSupers,ids=t.map((_,i)=>i);
 return [0,1,2].map(()=>{
   const id=pick(ids);ids.splice(ids.indexOf(id),1);
   return [j===1?'payload':'ultimate',id,...t[id],j===1?'本局持续触发':'立即启动 · 每 15 秒再发动']
 })
}
function refitStep(g){
 const f=g.frame;
 switch(g.payload){
 case 1:if(g.dash&&(f===g.dashStart||g.dash.left===1))g.zone(g,68,1.5,14*g.atk,'#77edfc');break;
 case 2:if(g.braced>=30&&g.braced%60===30)jumps(g,g,2,26);break;
 case 4:if(g.active&&g.moving&&f%19===0)postShot(g,'mine',g,0);break;
 case 6:if(g.xp>=g.repairGoal){g.repairGoal=g.xp+30;g.heal(4);splitRounds(g,g,6,'seek',12)}break
 }
 if(g.ultimate==null||f<g.superNext)return;
 const e=g.mobs.find(u=>u.elite&&u.hp>0&&u.wait<=0&&dist(u,g)<288)||g.nearest(g,282,true);
 if(!e)return;
 g.superNext=f+900;g.superCount=(g.superCount||0)+1;g.superAt=f;
 const a=angle(g,e);
 g.say('决战 · '+refitSupers[g.ultimate][0],1.1);
 switch(g.ultimate){
 case 0:for(const t of [0,14,29])postShot(g,'drop',e,t);break;
 case 1:for(let i=0;i<12;i++)g.fire(g,a+i*TAU/12,49,'return',495,8,false,'field');break;
 case 2:pullCluster(g,g,208,28,19);g.area(g,136,71*g.atk,true);break;
 case 3:for(let j=0;j<6;j++)postShot(g,'turret',{x:g.x+cos(a+j*TAU/6)*112,y:g.y+sin(a+j*TAU/6)*112},0);break;
 case 4:for(let j=-2;j<6;j++)postShot(g,'mine',{x:g.x+cos(g.dir)*j*37,y:g.y+sin(g.dir)*j*37},0,0,true);break;
 case 5:for(let j=0;j<8;j++)postShot(g,'burst',g,j*6,a,true,{s:'main',last:j===7});break;
 case 6:g.guard=2;g.warnings=g.warnings.filter(w=>w.reason!=='敌方火力');splitRounds(g,g,14,'return',22);break;
 case 7:for(let j=0;j<4;j++){const b=a+j*TAU/4;postShot(g,'wall',{x:e.x-cos(b)*105,y:e.y-sin(b)*105},0,b,true)}break
 }
}
function hunterAttack(g,e){
 const h=angle(e,g),v=g.dir,at=(b,d)=>({x:g.x+cos(b)*d,y:g.y+sin(b)*d}),start=g.warnings.length;
 e.cd=4;
 switch(e.donor){
 case 0:{const p=at(v,g.moving?57:0);g.warn('spot',p,p,60,1.12,14);break}
 case 1:g.warn('ray',e,at(h,92),18,.96,14);break;
 case 2:for(const s of [-1,1])g.warn('ray',at(h+s*.69,-108),at(h+s*.69,108),9,1.25,11);break;
 case 3:for(let j=0;j<3;j++){const p=at(v,44*j);g.warn('spot',p,p,34,1,10,.25*j)}break
 }
 for(let i=start;i<g.warnings.length;i++)g.warnings[i].hunter=e.id
}
function waveRush(g){
 if(g.endless||g.bossIn||g.summonAt)return;
 const t=g.frame;
 if(t%180)return;
 const index=[90,165,225].findIndex(s=>t>=s*60&&t<s*60+960);if(index<0)return;
 const side=(t/180)%2?1:-1,b=g.dir+side*1.24;
 for(let i=0;i<9+index*2&&g.mobs.length<78;i++){
   const r=186+(i%3)*24,a=b+(i%5-2)*.23;
   if(g.free(g.x+cos(a)*r,g.y+sin(a)*r,16)&&g.spawn(i===0?1:i===1?[2,3,9][index]:i%4?0:5,false,false,false,{x:g.x+cos(a)*r,y:g.y+sin(a)*r})){
     const u=g.mobs[g.mobs.length-1];u.wait=.57+i*.035;if(i>1)u.hp=u.maxhp=Math.ceil(u.hp*.55)
   }
 }
}


function isFlame(z){return z.c==='#ff954b'||z.c==='#ff7733'}
function steamHit(g,e){
 if(e.hp<=0||e.wait>0||!(e.rime>=g.frame))return;
 e.rime=0;g.reactions=(g.reactions||0)+1;
 const bonus=g.runes?.includes(0)&&g.runes.includes(1);
 g.fx('ring',e.x,e.y,'#e8ffff',54,.28);
 g.area(e,bonus?84:46,(bonus?26:12)*g.atk)
}
function impact(g,e,n,a,k){
 const f=g.frame,dead=e.hp<=0,heavy=n>=35||k==='hammer'||dead&&(e.elite||e.core);
 const cold=k==='ice'||e.rime>=f;
 const ink=cold?'#76efff':k==='beam'?'#a2aaff':k==='return'?'#a9ffce':k==='fire'?'#ff713a':'#ffbc50';
 if(g.impactAt!==f||heavy){g.impactAt=f;g.impactTone=cold?'ice':heavy?'heavy':k}
 if(dead)g.breakAt=f;
 if(!dead&&e.recoilAt>f-5&&!heavy)return;
 e.recoilAt=f;e.recoilA=a;e.recoilPower=e.boss?1:heavy?5:3;
 if(!dead&&!e.boss&&heavy)e.stun=max(e.stun,.05);
 if(heavy&&f>=(g.kickAt??-12)+10){g.kickAt=f;g.kickAngle=a}
 const digits=(heavy||e.elite)&&f>=(g.floatAt??-12)+9;
 if(digits)g.floatAt=f;
 g.fx('impact',e.x,e.y,ink,heavy?33:18,digits?.44:dead?.29:.17,{a,k,heavy,dead,damage:digits?Math.round(n):0,unit:e.boss?-1:e.type})
}


// No timers outside the simulation. A checkpoint includes the landing, anchors and charge.
// Only an actual interception earns a shell. Spend it on a visible, live boss.
function bankBreaker(g){
 if(g.endless||g.practice||g.bossIn||g.breakers>=3)return;
 g.breakers=(g.breakers||0)+1;g.bankAt=g.frame
}
function fireBreaker(g){
 if(g.endless||g.bossDown||g.hp<=0||g.frame<g.breakerNext)return;
 const b=g.boss;
 if(!b||b.hp<=0||b.wait>0||dist(g,b)>307||!g.clear(g,b))return;
 const a=angle(g,b),slot=g.arm.length>=2?'aux'+(g.breakers%2):'main';
 const p=g.muzzle(a,slot,'beam')||g;
 g.breakers--;g.breakerAt=g.frame;g.breakerNext=g.frame+30;
 g.breakerShots=(g.breakerShots||0)+1;
 g.fx('beam',p.x,p.y,'#ffcb53',15,.2,{ex:b.x,ey:b.y});
 g.fx('ring',b.x,b.y,'#ffcb53',69,.26);
 g.hit(b,b.maxhp*.04,false,a,'hammer')
}
function brace(g,frames){
 g.braces=(g.braces||0)+1;g.braceUntil=g.frame+frames;
 g.fx('ring',g.x,g.y,'#5affd7',55,.22)
}
function cube(x){return x*x*x}
function mountJoint(g){
 if(g.joint||g.arm.length<2||!tandemInfo(g))return;
 g.joint={id:planIndex[g.arm[0]>>1],x:g.x,y:g.y,charge:0,hold:0,last:g.kills,cool:0,prime:true,land:-1};
 g.comboCount=0
}
function jointStep(g,px,py){
 const s=g.joint,f=g.frame,i=s.id;
 s.charge=min(220,s.charge+len(px-g.x,py-g.y));
 s.hold=g.moving?0:s.hold+1;
 if(g.dashStart===f){s.x=px;s.y=py}
 const stop=i===1||i===4,slam=i===2||i===5||i===6;
 // One charge per cycle. Interrupting a stop never refreshes the shield.
 if(stop&&!s.prime&&!s.spent&&s.charge>=64&&s.hold===6&&s.cool<=f+12&&!g.trip.job?.ride){
   s.spent=true;brace(g,64)
 }
 if(f<s.cool||g.dash||g.active&&!weaponOnline(g)||g.shots.length>100||g.devices?.length>44)return;
 const cast=s.prime||(i===0||i===3?s.charge>=180:i===1||i===4?s.charge>=64&&s.hold>=18:i===7?g.kills-s.last>=8:f-s.land<=85&&s.land>=0);
 if(!cast)return;
 const e=g.nearest(g,i===2?172:267,true);
 if(!e)return;
 const committed=!s.prime&&(stop||slam&&f-s.land<=24);
 if(committed&&slam)brace(g,54);
 const close=committed&&(dist(g,e)<=91+e.r||f-g.braceHit<=18||
   g.warnings.some(w=>w.t>0&&w.t<=.82&&warningCovers(w,g)));
 if(close){
   g.clutchAt=f;g.clutches=(g.clutches||0)+1;
   g.fx('ring',g.x,g.y,'#ffc758',109,.3)
 }
 const alt=g.arm[1]&1;
 s.spent=false;
 const plan=tandemPlans[i],a=angle(g,e),old=dist(g,s)<280&&g.clear(g,s)?{x:s.x,y:s.y}:{x:g.x,y:g.y};
 const shoot=(j,b,k,n,v=384,p=0)=>g.fire(g,b,n,k,v,p,false,'aux'+j);
 const hit=(j,p,n)=>g.beam(g,p,n*g.atk,8,'aux'+j);
 switch(i){
 case 0:
   if(alt){
     for(let j=-3;j<=3;j++)shoot(j&1,a+j*.23,'bolt',15,502,2);
     postShot(g,'drop',e,13,a);break
   }
   e.hive=2;e.hiveUntil=f+120;
   for(let j=0;j<6;j++)shoot(j%2,a+(j-2.5)*.29,'seek',12);
   postShot(g,'echo',e,32,a,false,{target:e.id});break;
 case 1:
   hit(0,e,14);hit(1,old,9);
   if(alt)postShot(g,'wall',g,1,a,true);
   else postShot(g,'fence',e,1,a,true,{prev:old});break;
 case 2:
   pullCluster(g,g,175,9,17);
   if(alt)for(let j=-2;j<=2;j++)shoot(j&1,a+j*.24,'bolt',28,644,5);
   else for(const dir of [-1,1])postShot(g,'saw',g,1,a,true,{dir});break;
 case 3:
   for(let j=0;j<3;j++){
     const p={x:old.x+(g.x-old.x)*j/2,y:old.y+(g.y-old.y)*j/2};
     if(alt){
       const theta=a+(j-1)*2.094;
       p.x=g.x+cos(theta)*54;p.y=g.y+sin(theta)*54;
       if(!g.clear(g,p)){p.x=g.x;p.y=g.y}
     }
     postShot(g,'pulse',p,1+j*8,a,false,{radius:48+j*19});
     postShot(g,'mine',p,8+j*8,a,true)
   }break;
 case 4:
   if(alt){
     rime(g,g,76);
     for(let j=-3;j<=3;j++)shoot(j&1,a+j*.29,'ice',19,461,4);
     break
   }
   hit(g.arm[0]>>1===4?0:1,e,8);rime(g,e,85);
   postShot(g,'boil',e,22,a);
   g.fx('ring',e.x,e.y,'#76e6ff',82,.35);break;
 case 5:
   if(alt)for(let j=-2;j<=2;j++)g.fire(old,angle(old,e)+j*.39,18,'seek',331,1,false,'field');
   else postShot(g,'turret',old,1,a,true);
   for(let j=-2;j<=2;j++)shoot(j&1,a+j*.21,'return',16,415,3);
   g.fx('ring',old.x,old.y,plan[5],48,.45);break;
 case 6:
   for(const j of [0,1]){
     shoot(j,a+(j?1:-1)*.07,'hammer',29,496,1).nail=2;
     if(alt)postShot(g,'pulse',e,8+j*12,a,false,{radius:40+j*42});
     else Object.assign(shoot(j,a+(j?1:-1)*.52,'spool',15,410,8),{hops:0,rehit:{}})
   }break;
 case 7:
   if(alt){
     g.well={x:e.x,y:e.y,end:f+82};g.zone(e,91,1.45,12*g.atk,'#ff8856');
     pullCluster(g,e,135,18,14);break
   }
   postShot(g,'saw',g,1,a,true,{dir:1});
   for(let j=0;j<10;j++)shoot(j%2,a+j*TAU/10,'fire',15,355,1);
   g.zone(g,71,1.2,9*g.atk,'#ff7733');break
 }
 if(close&&g.shots.length<=102){
   for(let j=0;j<2;j++){
     const target=g.nearest(g,294,true);
     if(target)armVolley(g,target,g.arm[j],j)
   }
 }
 if(!s.prime)g.manualCombos=(g.manualCombos||0)+1;
 s.prime=false;s.x=g.x;s.y=g.y;s.hold=0;s.charge=0;s.last=g.kills;s.land=-1;
 s.cool=f+(g.active?148:274);g.comboCount++;g.comboAt=f;
 g.fx('ring',g.x,g.y,plan[5],72,.3)
}


// Street detachments use their own deterministic rotation. They replace a wave slot.
const squads=['','穿街狙手','扑猎螳','棱盾卫','布雷蛛','巢母车','翼刃蜂'];
const enemyBrief=['','在远处架炮，预判走位后锁线。','扑向前方落点，着陆后短暂停顿。','给附近友军减伤，冲撞或击破可解除。','沿你的行进方向依次投下两枚雷。','后撤并释放两台快速追兵。','侧绕开火，两条射线有时间差。'];
const tells=['','绕墙截断狙击','横移让开扑落点','冲撞破除群盾','别沿原路折返','先拆巢母车','横穿双翼弹道'];
function deployRole(g,e){
 const i=g.deployed||0;
 g.deployed=i+1;g.deployAt=g.frame+max(690,1080-g.depth*19-Math.floor(g.t));
 const k=e.role=1+(i*5+g.d+(g.seed%6))%6;
 e.type=0;e.r=k===5||k===3?15:12;
 e.hp=e.maxhp=Math.round([0,87,106,158,91,136,81][k]*(1+.048*g.depth+min(.71,g.t/320))*(g.endless?1+.15*g.round:1));
 e.cd=.45;e.s=[0,55,86,46,67,52,91][k];
}
function intercept(g,id){
 let n=0;
 for(const w of g.warnings)if(w.owner===id&&w.t>0){w.t=0;n++}
 if(n)g.warnings=g.warnings.filter(w=>w.t>0);
 return n
}
function squadAct(g,e,h,d){
 const k=e.role,f=g.frame;
 if(e.jump>0){
   if(!g.warnings.some(w=>w.owner===e.id)){e.jump=0;return}
   e.x+=(e.tx-e.x)/e.jump;e.y+=(e.ty-e.y)/e.jump;
   if(--e.jump===0){e.way=null;e.stun=.74;g.fx('ring',e.x,e.y,'#ffad66',51,.25)}
   return
 }
 if(e.stun>0||e.cd>0||g.warnings.length>=2||d>248||!g.clear(e,g))return;
 e.cd=k===5?7:4.6;
 const p=liveMirror(g,e)||g,move=p===g&&g.moving?g.dir:h,at=(o,a,r)=>({x:o.x+r*cos(a),y:o.y+r*sin(a)});
 const first=g.warnings.length,spot=(q,r,t,z=0)=>g.warn('spot',q,q,r,t,9,z);
 if(k===1){
   const q=at(p,move,44);
   g.warn('ray',e,at(e,angle(e,q),352),12,1.3,11);e.stun=1.38
 }else if(k===2){
   let q=at(p,move,36);
   if(!g.free(q.x,q.y,13)||!g.clear(e,q))q={x:p.x,y:p.y};
   if(!g.free(q.x,q.y,13)||!g.clear(e,q))return;
   spot(q,47,1.12);e.tx=q.x;e.ty=q.y;e.jump=67;e.stun=1.18
 }else if(k===3){
   e.guardEnd=f+154;g.fx('ring',e.x,e.y,'#64deff',111,.3);
   for(const u of g.mobs)if(!u.boss&&u.hp>0&&dist(u,e)<111&&g.clear(e,u)){u.ward=e.id;u.wardEnd=e.guardEnd}
 }else if(k===4){
   spot(p,37,1.2);spot(at(p,move,81),38,1.2,.36)
 }else if(k===5){
   for(const s of [-1,1]){
     const q=at(e,h+s*1.05,34);
     if(g.mobs.length<52&&g.free(q.x,q.y,14)&&dist(q,g)>58){
       const seq=g.seq;
       if(g.spawn(5,false,false,false,q)){
         let drone=g.mobs[g.mobs.length-1];drone.hp=drone.maxhp=19;drone.s=106;drone.pack=true
       }
       g.seq=seq
     }
   }
   g.fx('ring',e.x,e.y,'#b0ff75',58,.3)
 }else{
   for(const s of [-1,1])g.warn('ray',e,at(e,h+s*.31,317),10,1.13,8,s>0?.36:0)
 }
 for(let i=first;i<g.warnings.length;i++)g.warnings[i].owner=e.id;
 e.tell=f;g.specials=(g.specials||0)+1;
 if(!g.noteT&&!g.bossIn&&f>=(g.squadHint||0)){g.squadHint=f+750;g.say(squads[k]+' · '+tells[k],1.65)}
}
const orders=[
 ['狮吼踏阵','贴近狮身，再离开脚下'],
 ['熔炉倒灌','跟着冷却带横移'],
 ['双钳合港','出钳后离开吊箱'],
 ['断频十字','先走斜角，再换象限'],
 ['晶簇折返','走出花心，别原路返回'],
 ['钻地砂葬','顺着砂痕往侧面走'],
 ['归羽剪','穿过羽缝，再往内走'],
 ['冰峡开裂','贴着裂缝并行'],
 ['孢囊连生','绕出孢子花心'],
 ['镜海追光','让开原位和前方残影'],
 ['三级点火','向内穿过扩张环'],
 ['吞潮闭锁','先靠近，再离开内圈']
];
function shatter(g,e){
 if(!e.castEnd||g.frame>=e.castEnd)return false;
 intercept(g,e.id);e.castEnd=0;e.plate=0;e.weak=2.1;e.stun=1.18;e.cd=2.65;
 g.cuts=(g.cuts||0)+1;g.energy=min(100,g.energy+15);
 g.fx('ring',e.x,e.y,'#75fff5',94,.35);g.spark(e,'#ffe681',60);
 g.say('截断蓄力 · 弱点暴露',1.8);return true
}
// All footprints lock when the boss commits. Delayed waves never chase a dash.
function signature(g,e,p,a){
 const d=g.d,i=e.band||0,f=g.frame,hot=i===2,reason=districts[d][1],first=g.warnings.length;
 const at=(u,b,r)=>({x:u.x+r*cos(b),y:u.y+r*sin(b)});
 const blast=(k,u,v,r,t,z)=>g.warn(k,u,v,r,t,(hot?21:18)+(d>7?1:0),z,reason);
 const dot=(u,r,z=0)=>blast('spot',u,u,r,1.13,z);
 const ring=(r,z=0)=>blast('ring',e,e,r,1.16,z);
 const cut=(u,b,r,z=0)=>blast('ray',at(u,b,-235),at(u,b,235),r,1.24,z);
 const sense=e.stage%4<2?1:-1,side=a+Math.PI/2;
 const path=g.moving?g.dir:a;
 switch(d){
 case 0:ring(clamp(dist(e,p),85,165));dot(e,63,.88);break;
 case 1:for(let n=-1;n<=1;n++)cut({x:p.x+sense*n*74,y:p.y},Math.PI/2,24,(n+1)*.48);break;
 case 2:for(let s of [-1,1])cut(at(p,side,s*65),a,21);dot(p,66,.8);break;
 case 3:for(let n=0;n<4;n++)cut(p,a+n*.785,11,Math.floor(n/2)*.92+(n%2)*.46);break;
 case 4:dot(p,50);for(let n=0;n<3;n++)dot(at(p,a+n*TAU/3,92),46,.78);break;
 case 5:for(let n=0;n<4;n++)dot(at(p,path,(3-n)*43),42,n*.39);break;
 case 6:for(let s of [-1,1])cut(at(p,side,s*52),a-s*.48,14);ring(clamp(dist(e,p),90,188),.86);break;
 case 7:for(let n=0;n<3;n++)cut(at(p,path,n*66),path+Math.PI/2,17,n*.52);break;
 case 8:for(let n=0;n<4;n++)dot(at(p,a+n*Math.PI/2,76),43,n*.17);dot(p,47,1.2);break;
 case 9:cut(p,a,20);cut(at(p,path,86),side,19,.5);dot(p,62,1.15);break;
 case 10:for(let n=0;n<3;n++)ring(64+n*67,n*.6);break;
 case 11:blast('out',e,e,145,1.92,0);ring(119,1.43);dot(e,76,2.26);break
 }
 if(hot&&d!==11)dot(at(p,path,48),52,1.97);
 let life=0;
 for(let n=first;n<g.warnings.length;n++){
   const w=g.warnings[n];w.owner=e.id;life=max(life,w.t)
 }
 e.castEnd=f+Math.ceil(life*60);e.castAt=f;
 e.cd=life+(hot?.68:1.12);e.stun=life;
 e.plate=Math.round(e.maxhp*(hot?.125:.095));e.plateMax=e.plate;
 g.say(orders[d][1],1.8)
}

