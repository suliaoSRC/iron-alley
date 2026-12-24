'use strict';
// Generation deliberately has its own RNG. Visiting the map or drawing scenery
// must never consume a combat roll. All main boulevards stay open for pathing.
const landmarks=['灯市牌楼','铸钢高炉','鲸港吊机','天线阵列','紫晶母岩','荒漠风电','山间茶亭','破冰船坞','巨伞菌群','蓝冰浮岛','升空塔架','深海反应堆'];
const terrainType=['night','iron','pier','tower','crystal','sand','tea','dock','fungi','ice','orbital','sea'];
function cityGrid(d,seed){
 const r=seeded(seed+67*d+7313);
 function road(){
   let a=[0];
   for(let i=1;i<=4;i++){
     const da=i===4?0:Math.round((r()-.5)*33),db=i===4?0:Math.round((r()-.5)*33);
     a.unshift(-232*i+da);a.push(232*i+db)
   }
   return a
 }
 return {x:road(),y:road()}
}
function buildMap(d,seed,ver=4){
 if(ver===4)return districtWalls(d,seed);
 const grid=cityGrid(d,seed),r=seeded(seed+d*1357+17591),walls=[];
 const outback=[4,5,6,8,9].includes(d),industrial=[1,2,7,10].includes(d);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const a=grid.x[i],b=grid.y[j],ww=grid.x[i+1]-a,hh=grid.y[j+1]-b;
   const center=(i===3||i===4)&&(j===3||j===4),zone=(i<4?0:1)+(j<4?0:2);
   if(ver===3&&!center){
     // Horizontal quays, vertical fissures and diagonal open squares change
     // the route structure. The clear crossings are at the road intersections.
     const vertical=[0,1,4,6,8,10].includes(d);
     const axis=vertical?i:j,row=vertical?j:i;
     const first=(seed%2)?2:5,second=7-first;
     if(axis===first || axis===second&&row%3===d%3){
        const gap=(row+d)%3===1?68:31,margin=[0,6,8].includes(d)?60:42;
        const x=a+(vertical?margin:gap),y=b+(vertical?gap:margin);
        walls.push({x,y,w:ww-2*(x-a),h:hh-2*(y-b),kind:5,id:row,vertical,zone});continue
     }
     if(((i+(seed%2?j:7-j)+d)%8===3)&&!center)continue
   }
   const avenue=((i*3+j+d)%5===0);
   if(!center&&r()<(avenue?.44:outback?.24:.12))continue;
   let kind=center?[0,2,1,3][zone]:Math.floor(r()*5);
   let w=min(ww-106,kind===2?66:kind===3?78:89+Math.floor(r()*47)),h=min(hh-110,kind===3?51:63+Math.floor(r()*37));
   if(!center&&industrial&&i%3===1)h=hh-101;
   if(!center&&outback&&j%3===1)w*=.71;
   const x=a+49+r()*(ww-98-w),y=b+53+r()*(hh-106-h);
   const add=(x,y,w,h,k)=>walls.push({x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),id:Math.floor(r()*12),kind:k,zone});
   if(!center&&w>97&&r()<.24){
     add(x,y,w*.58,h,kind);add(x+w*.58,y+h*.44,w*.42,h*.56,2);
   }else add(x,y,w,h,kind)
 }
 return walls
}
const expeditionGear=[
 ['天罚信标','每 5 秒轰击附近敌群，造成 72 点范围伤害'],
 ['磁暴线圈','吸附距离增加 75%，每次过载震击周围敌人'],
 ['再生蜂巢','每 12 秒修复 7 点装甲，立即修复 18 点']
];
const siteTypes={
 hunt:['搜索区','追踪机械蝶','#ffe975'],armory:['军械库','夺取外挂','#ffbf51'],depot:['驿站','获取冲刺冰轨','#62ffe0'],legend:['遗迹','解锁核心','#e2a4ff'],
 device:['街区机关','使用街区机关','#ffbd65'],
 job:['街区行动','完成行动，开启密库','#67ffe0'],
 relic:['街区藏品','触碰收藏 · 战役首次发现奖励 5 张工坊券','#ffe08a'],
 box:['物资箱','经验 +3，重选 +1','#ffc760'],
 radio:['信标','停留 1 秒点亮，集齐两座开启密库','#72e5ff'],
 vault:['密库','开启后挑选一枚专属芯片','#e7a1ff'],
 gate:['跃迁台','松手停留 1 秒，传送至另一座跃迁台','#80baff'],
 guard:['守卫仓','击破守卫，获得本局伤害 +10% 和经验 +5','#ff9c6b'],
 cache:['急救站','修复 18 点装甲，过载能量 +15','#73ffba'],
 work:['改装点','战斗 110 秒后可改装','#6dfac2'],
 drop:['空投','修复 20 点装甲，充能 +35，重选 +1','#ffda6f']
};
function makeExpedition(g,legacy=false){
 if(!legacy)return districtTrip(g);
 const grid=cityGrid(g.d,g.seed),r=seeded(g.seed+8081+g.d*281),sites=[];
 const sx=r()<.5?1:-1,sy=r()<.5?1:-1;
 const point=(i,j)=>({x:grid.x[4+i],y:grid.y[4+j]});
 function add(k,coord,known=false){
   let p=coord;
   if(!g.free(p.x,p.y,32)||sites.some(a=>dist(p,a)<110)){
     let best=Infinity;
     for(const x of grid.x)for(const y of grid.y){
       const q={x,y},d=dist(q,coord);
       if(d<best&&g.free(x,y,32)&&len(x,y)>125&&!sites.some(a=>dist(q,a)<110)){best=d;p=q}
     }
   }
   const s={k,x:p.x,y:p.y,known,done:false,progress:0};sites.push(s);return s
 }
 const zone={ver:legacy?1:3,sites,keys:0,chip:-1,scan:Array(16).fill(0),pin:-1,warp:0,cool:0,alert:false};
 if(legacy){
    add('work',g.work,g.t>=110).done=g.mod;add('cache',g.cache).done=g.found;
 }
 add('box',{x:sx*18,y:-163},true);
 add('radio',point(-sx,0),true);
 add('radio',point(sx*(r()<.5?2:3),sy*2));
 add('vault',point(-sx*(r()<.5?2:3),-sy*3));
 add('guard',point(sx,sy),true);
 add('gate',point(0,2));add('gate',point(-sx*2,-sy*2));
 add('box',point(2*sx,-sy));add('box',point(-sx*2,sy*2));
 add('drop',point(sx*3,-sy*2));
 if(!legacy){
   const work=add('work',point(-sx,sy)),cache=add('cache',point(-sx*3,sy));
   g.work={x:work.x,y:work.y};g.cache={x:cache.x,y:cache.y}
 }
 // A single keepsake sits off the regular objective route, by an outer crossing.
 const candidates=[];
 for(let i of [-3,-2,2,3])for(let j of [-3,-2,2,3]){
   const pos=point(i,j);
   if(g.free(pos.x,pos.y,37)&&sites.every(p=>dist(p,pos)>186))candidates.push(pos)
 }
 if(candidates.length)add('relic',candidates[Math.floor(r()*candidates.length)]);
 g.trip=zone;reveal(g);return zone
}
function reveal(g){
 const a=g.trip,s=16,x=Math.floor((g.x+LIMIT)/127.5),y=Math.floor((g.y+LIMIT)/127.5);
 for(let j=max(0,y-2);j<=min(s-1,y+2);j++)for(let i=max(0,x-2);i<=min(s-1,x+2);i++)
   if((i-x)**2+(j-y)**2<=5)a.scan[j]=(a.scan[j]||0)|(1<<i);
 for(const p of a.sites){
   if(p.k==='drop'&&g.t<150)continue;
   if(dist(p,g)<(p.k==='relic'?195:312))p.known=true
 }
}
function siteName(g,p){if(p.k==='hunt')return p.name; if(p.slot!=null)return siteTypes[p.k][0]+' · '+p.name;return p.k==='device'?p.name+' '+p.serial:p.k==='job'?jobName(g,p): p.k==='relic'?landmarks[g.d]+'模型':p.k==='work'?districts[g.d][6]:p.k==='vault'?districts[g.d][0]+'密库':siteTypes[p.k][0]}
function siteTip(g,p){
 if(p.slot!=null||p.k==='hunt')return ruinTip(g,p);
 if(p&&p===signalSite(g))return '金圈累计 2.4 秒 · 空袭支援，04:42 自动拆一炮';
 if(p.k==='device')return streetRules[g.d][1]+' · '+(streetLock(g,p)||([3,9,10].includes(g.d)?'经过触发':'靠近松手'))
 const t=g.trip;
 if(t.job&&p.k==='job'&&!p.done){
   if(g.d===11)return '踏入翻转'+['甲乙','甲乙丙','乙丙'][p.order]+' · 三盏全亮开启栈桥';
   if(g.d===2)return '提货单 '+jobName(g,t.sites[t.job.serial])+' · 送至卸货区';
   return jobHint(g)+' · 解锁芯片'
 }
 if(t.job?.cargo&&p.k==='vault')return '送达领重选 +1，再选一枚芯片';
 if(t.job&&p.k==='vault'&&t.keys<2)return jobHint(g);
 if(p.k==='gate'&&p.done)return siteTypes.gate[1];
 if(p.done)return '已完成探索';
 if(p.k==='relic'&&g.challenge)return '挑战模式 · 仅记录本局探索';
 if(p.k==='work')return (g.t<110?'还需 '+Math.ceil(110-g.t)+' 秒开放':'停留 3 秒')+' · '+mods[g.d];
 if(p.k==='radio')return '停留 1 秒点亮 · 信标 '+t.keys+'/2';
 if(p.k==='vault')return t.keys<2?'先点亮两座信标 · '+t.keys+'/2':siteTypes.vault[1];
 if(p.k==='guard'&&p.clear)return '靠近领取 · 本局伤害 +10%，经验 +5';
 if(p.k==='guard'&&p.enemy)return '击破橙色守卫，返回领取奖励';
 return siteTypes[p.k][1]
}
// Navigation never alters Run or its random stream. The grid is retained only
// while a particular wall layout is in use, and omitted from checkpoints.
const routesByField=new WeakMap();
function footways(g){
 let item=routesByField.get(g.walls);if(item)return item;
 const n=101,W=n*n,solid=new Uint8Array(W),margin=16;
 const wide=g.walls.map(w=>({x:w.x-margin,y:w.y-margin,w:w.w+2*margin,h:w.h+2*margin}));
 for(const w of wide){
   for(let j=max(0,Math.ceil(w.y/20)+50);j<=min(100,Math.floor((w.y+w.h)/20)+50);j++)
     for(let i=max(0,Math.ceil(w.x/20)+50);i<=min(100,Math.floor((w.x+w.w)/20)+50);i++)solid[j*n+i]=1
 }
 item={solid,wide,steps:new Int16Array(W),queue:new Int16Array(W)};
 routesByField.set(g.walls,item);return item
}
function fillWalkSteps(f,end){
 const {solid,queue,steps}=f,n=101;
 if(f.end!==end){
   f.end=end;steps.fill(-1);steps[end]=0;
   let l=0,r=1;queue[0]=end;
   while(l<r){
     const x=queue[l++];
     for(const k of [x-n,x+n,x-1,x+1]){
       if(k<0||k>=solid.length||solid[k]||steps[k]!==-1||Math.abs(k%n-x%n)>1)continue;
       steps[k]=steps[x]+1;queue[r++]=k
     }
   }
 }
}
// Share a reverse distance map across enemies, independent of the player's
// breadcrumb destination. A new wall array also invalidates this cache.
function turnCorner(g,e){
 const f=footways(g);
 const path=f.pursuit||(f.pursuit={solid:f.solid,queue:f.queue,steps:new Int16Array(f.solid.length)});
 const index=p=>(Math.round(p.y/20)+50)*101+Math.round(p.x/20)+50;
 const cell=index(e),r=e.r*.78;
 fillWalkSteps(path,index(g));
 let best=Infinity,way=null;
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const k=cell+101*j+i,steps=path.steps[k];
   if(!(steps>=0)||path.solid[k])continue;
   const x=(k%101-50)*20,y=(Math.floor(k/101)-50)*20,dx=x-e.x,dy=y-e.y;
   const distance=len(dx,dy),cost=steps*20+distance*.45;
   if(cost>=best||distance>62||distance<13)continue;
   let ok=true;
   const n=Math.ceil(distance/7);
   for(let l=1;l<=n;l++)if(!g.free(e.x+dx*l/n,e.y+dy*l/n,r)){ok=false;break}
   if(ok){way={x,y,ttl:2.25};best=cost}
 }
 return way
}
function traceRoute(g,p){
 const f=footways(g),{wide,steps}=f,n=101;
 const at=u=>({x:(u%n-50)*20,y:(Math.floor(u/n)-50)*20});
 const index=o=>(Math.round(o.y/20)+50)*n+Math.round(o.x/20)+50;
 const clear=(a,b)=>!wide.some(w=>segment(a,b,w));
 const start={x:g.x,y:g.y};
 if(clear(start,p))return [p];
 const end=index(p);
 fillWalkSteps(f,end);
 let u=index(start);
 // Recover from contact with a corner without pointing through a wall.
 if(steps[u]<0){
   let best=Infinity;
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     const k=index(start)+i+n*j;
     if(!(steps[k]>=0))continue;
     const a=at(k),d=dist(a,start);
     if(d>=best||d>49)continue;
     let ok=true;
     for(let t=.1;t<=1;t+=.1)if(!g.free(g.x+t*(a.x-g.x),g.y+t*(a.y-g.y),13)){ok=false;break}
     if(ok){best=d;u=k}
   }
 }
 if(steps[u]<0)return [p];
 const cells=[at(u)];
 while(u!==end){
   let h=-1,best=Infinity;
   for(let v of [u-n,u+n,u-1,u+1]){
     if(steps[v]!==steps[u]-1||Math.abs(v%n-u%n)>1)continue;
     const d=dist(at(v),p);if(d<best){best=d;h=v}
   }
   if(h<0)return [p];
   u=h;cells.push(at(u))
 }
 cells.push(p);
 const route=[];let a=start;
 for(let i=0;i<cells.length;){
   let j=cells.length-1;
   while(j>i&&!clear(a,cells[j]))j--;
   a=cells[j];route.push(a);i=j+1
 }
 return route
}
function routeMetres(g,p){
 let a=g,total=0;
 for(const b of traceRoute(g,p)){total+=dist(a,b);a=b}
 return Math.ceil(total/10)
}
function breadcrumbRoute(g,p){
 const f=footways(g);
 if(f.target!==p||g.frame-f.frame>=12||g.frame<f.frame||dist(g,f.start)>35){
   f.route=traceRoute(g,p);f.target=p;f.frame=g.frame;f.start={x:g.x,y:g.y}
 }
 return f.route
}

function guideTurn(g,route,target){
 // A nearby bend can still guard the next segment. Only skip it once
 // the hull clears the corner, even when the target is already visible.
 let i=0;
 while(i+1<route.length&&dist(g,route[i])<=21){
   if(dist(g,route[i])>3&&footways(g).wide.some(w=>segment(g,route[i+1],w)))break;
   i++
 }
 return route[i]||target
}
function fieldTarget(g){
 const t=g.trip,p=t.pin<0?null:surveyPoints(g)[t.pin];
 if(p&&(!p.done||p.k==='gate'))return p;
 if(g.boss||g.endless||t.pin===-2)return null;
 const uplink=signalSite(g);if(uplink)return uplink;
 const take=k=>t.sites.find(v=>v.k===k&&v.known&&!v.done);
 return (g.t>=150&&g.t<170&&take('drop'))||(g.t>=110&&!g.mod&&take('work'))||
   (g.hp/g.maxhp<.42&&take('cache'))||(t.keys===2&&take('vault'))||
   (inspectJob(g)?null:guideJob(g)||(t.keys===0&&take('box'))||take('radio')||take('guard')||take('drop')||take('box'))
}
function discover(g,dt){
 const t=g.trip;
 if(!(g.frame%9))reveal(g);
 if(t.job)districtAction(g,dt);
 ruinStep(g);
 if(t.job?.ride)return;
 t.warp=max(0,t.warp-dt);
 if(t.exit!=null&&dist(g,t.sites[t.exit])>52)t.exit=null;
 if(g.t>=150&&!t.alert&&!g.endless){
   t.alert=true;t.sites.find(p=>p.k==='drop').known=true;g.say('空投着陆 · 打开街区图可定位')
 }
 if(t.chip>=0){
   t.cool-=dt;
   if(t.chip===0&&t.cool<=0){
     const enemy=g.nearest(g,360);
     if(enemy){t.cool=5;g.area(enemy,92,72);g.fx('beam',enemy.x-45,enemy.y-420,'#f3bcff',12,.36,{ex:enemy.x,ey:enemy.y})}
   }
   if(t.chip===2&&t.cool<=0){g.heal(7);t.cool=12;g.spark(g,'#74ffb9',22)}
 }
 for(let i=0;i<t.sites.length;i++){
   const p=t.sites[i],k=p.k;
   if(k==='job')continue;
   if(k==='work'){p.known||=g.t>=110;p.done=g.mod;if(p.done&&t.pin===i)t.pin=-1;continue}
   if(k==='cache'){p.done=g.found;if(p.done&&t.pin===i)t.pin=-1;continue}
   if((p.done&&k!=='gate')||(k==='drop'&&g.t<150))continue;
   const d=dist(g,p);
   if(k==='guard'&&p.enemy){
     let u=g.mobs.find(e=>e.id===p.enemy);
     if(!u){p.enemy=0}
     else if(u.hp<=0&&u.claimed){p.clear=true;p.enemy=0}
     else if(u.hp<=0){p.enemy=0}
   }
   if(d>145){if(k==='gate')p.progress=0;continue}
   p.known=true;
   const finish=(msg,col=siteTypes[k][2])=>{
     p.done=true;p.progress=1;if(t.pin===i)t.pin=-1;
     g.say(msg,2.5);g.spark(p,col,73);g.fx('ring',p.x,p.y,col,102,.55)
   };
   if(k==='guard'&&!p.clear){
     if(!p.enemy&&d<122&&!g.boss){
       if(g.spawn(1+g.d%5,true,false,true)){
         const u=g.mobs.at(-1);
         Object.assign(u,{x:p.x,y:p.y,wait:.65,guardSite:i,hp:130+g.depth*22,maxhp:130+g.depth*22});
         p.enemy=u.id;g.say('守卫出动 · 击破后返回仓库')
       }
     }
     continue
   }
   if(k==='gate'){
     const other=t.sites.find(v=>v.k==='gate'&&v!==p);other.known=true;
     if(t.warp>0||t.exit===i||d>41||g.moving){p.progress=0;continue}
     if((p.progress+=dt)>=1){
       Object.assign(g,{x:other.x,y:other.y,hurt:max(.55,g.hurt),last:{x:other.x,y:other.y}});
       p.done=other.done=true;p.progress=0;t.warp=2.8;t.exit=t.sites.indexOf(other);t.pin=-1;
       g.spark(g,'#87aaff',110);g.say('跃迁完成 · 已抵达另一端');reveal(g);
       return
     }
     continue
   }
   if(d>(k==='radio'?53:39))continue;
   if(k==='relic'){t.souvenir=true;finish('发现藏品 · '+landmarks[g.d]+'模型')}
   if(k==='box'){g.xp+=3;g.rerolls++;finish('物资箱 · 经验 +3　重选 +1')}
   if(k==='drop'){g.heal(20);g.energy=min(100,g.energy+35);g.rerolls++;finish('空投 · 装甲 +20　充能 +35　重选 +1')}
   if(k==='guard'){g.damage+=.1;g.xp+=5;finish('夺取守卫仓 · 伤害 +10%　经验 +5')}
   if(k==='radio'&&(p.progress+=dt)>=1){
      t.keys++;
      for(let v of t.sites)if(v.k==='vault'||v.k==='radio'||v.k==='cache')v.known=true;
      finish(t.keys===2?'密库已开启 · 前往领取专属芯片':'信标 1/2 · 已标出另一座信标与密库');
      if(t.pin===-1)t.pin=t.sites.findIndex(v=>!v.done&&v.k===(t.keys===2?'vault':'radio'))
   }
   if(k==='vault'&&t.keys===2&&t.chip<0&&!g.choice){
     g.vaultReady=true;g.draftStep();return
   }
 }
}
