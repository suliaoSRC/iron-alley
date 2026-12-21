'use strict';
// v4 fields. Authored in world units. The short axis of a crossing always
// leaves room to steer the slowest (and the largest-looking) chassis.
// Exclusive vault chip per district. All use the simulation clock and the same
// target rules on every device. A mechanical lock forces a bonus activation.
const districtKits=[
 ['灯火游龙','每击破 10 台，放出六枚追踪灯弹'],
 ['钢水履带','每移动 9 米，留下持续灼烧的铁水'],
 ['龙门绞盘','每 5 秒拉拢敌群，再用吊钩重砸'],
 ['巡天雷扫','每 6 秒扫射一圈，贯穿沿途目标'],
 ['裂晶地刺','每 5 秒沿敌人方向依次引爆三簇晶柱'],
 ['风暴矛阵','每移动 12 米，沿前进方向射出穿甲矛'],
 ['索道电网','沿足迹架设电网，每秒通电两次'],
 ['破冰僚舰','僚舰随行，每 2 秒发射双枚追踪弹'],
 ['孢子寄生','每击破 7 台，长出减速毒蕈并修复 2 点'],
 ['冰镜分身','每 5 秒留下冰像，延迟发射八枚冰刺'],
 ['轨道弹幕','每 9 秒发射八枚导弹，合体时翻倍'],
 ['潮汐引擎','每 4 秒交替吸引和推开敌群，造成震击']
];
function chipName(d,k){return k===3?districtKits[d][0]:expeditionGear[k]?.[0]||''}
function shipOffset(g){return {x:g.x+94*cos(g.t*1.6),y:g.y+88*sin(g.t*1.6)-6}}
function recordDistance(g,dx,dy){
 const a=g.trip.power;
 if(a&&(g.d===1||g.d===5))a.travel+=len(dx,dy)
}
function surge(g,k){
 const a=g.trip.power;
 a.flare=g.t;a.count++;a.lastPulse=k;
}
function districtWeapon(g,dt){
 const a=g.trip.power;if(!a||g.trip.job.ride)return;
 const d=g.d,o=g.active,lock=a.over!==g.overCount&&o&&g.over<=7.06;
 const fresh=lock||a.react;
 if(lock)a.over=g.overCount;
 const energy=g.atk;
 const burst=(p,n,v,type,center=0,fan=TAU/n)=>{
   for(let i=0;i<n;i++)g.fire(p,center+(i-(n-1)*.5)*fan,v,type,type==='bolt'?530:350,type==='bolt'?6:2,false,'field')
 };
 const pull=(p,range,f)=>{
   for(const e of g.mobs)if(!e.boss&&e.wait<=0&&e.hp>0&&dist(p,e)<range){
     // Use short collision-tested steps so a pull never tunnels through a pier.
     const dx=(p.x-e.x)*f/10,dy=(p.y-e.y)*f/10;
     for(let i=0;i<10;i++)g.move(e,dx,dy,10)
   }
 };
 if(a.sequence){
   const s=a.sequence,elapsed=g.t-s.start;
   if(d===3){
     const turns=min(32,Math.floor(elapsed*20));
     while(s.step<turns){
       const th=s.dir+TAU*(++s.step)/32;
       g.beam(g,{x:g.x+cos(th)*195,y:g.y+sin(th)*195},13*energy,9,'field')
     }
     if(s.step>=32)a.sequence=null
   }
   if(d===4&&elapsed>=.26*s.step){
     const r=59+72*s.step,q={x:s.x+cos(s.dir)*r,y:s.y+sin(s.dir)*r};
     g.fx('crystal',q.x,q.y,'#ff84fd',65,.49);g.area(q,69,46*energy);
     if(++s.step===3)a.sequence=null
   }
   if(d===9&&elapsed>=1.24){burst(s,8,22,'ice');g.area(s,78,38*energy,true);a.sequence=null}
 }
 a.cool=max(0,a.cool-dt);
 if(a.cool>0&&!fresh)return;
 const cooldown=[0,0,5,6,5,0,.5,2,0,5,9,4][d];
 const interval=d===0?10:d===8?7:0;
 const distance=d===1?90:d===5?120:0;
 const first=a.count===0;
 if(!fresh&&!first){
   if(interval&&g.kills-a.base<interval)return;
   if(distance&&a.travel<distance)return;
 }
 const e=g.nearest(g,279,true);
 const dir=e?angle(g,e):g.aim;
 if(!fresh&&!e&&![1,5,6,8].includes(d))return;
 if(d===6&&!fresh&&g.nodes.length===0)return;
 const pos=e||{x:g.x+cos(dir)*88,y:g.y+sin(dir)*88};
 switch(d){
 case 0:burst(g,6,17,'lantern',dir,.65);break;
 case 1:g.zone(g,fresh?103:56,fresh?4:2.7,11*energy,'#ff823b');break;
 case 2:
   g.fx('hook',pos.x,pos.y,'#ffbb65',103,.58);
   pull(pos,142,.65);g.area(pos,89,53*energy);break;
 case 3:case 4:case 9:
   a.sequence={x:g.x,y:g.y,start:g.t,step:0,dir};break;
 case 5:burst(g,fresh?7:3,22,'bolt',g.dir,.19);break;
 case 6:{
   const route=[...g.nodes,g];
   for(let i=1;i<route.length;i++)g.beam(route[i-1],route[i],16*energy,13);
   if(fresh||o)g.beam(g,pos,22*energy,13);break
 }
 case 7:{
   const p=shipOffset(g);
   burst(g.free(p.x,p.y,4)?p:g,fresh?6:2,16,'seek',angle(p,pos),.25);break
 }
 case 8:g.zone(pos,72,3,9*energy,'#ba8ffe');g.heal(2);break;
 case 10:burst(g,fresh?16:8,15,'seek',dir);break;
 case 11:{
   const inward=a.count%2===0;
   pull(g,178,inward?.51:-.6);
   g.area(g,183,40*energy,true);g.fx('tide',g.x,g.y,'#5ffde8',180,.54,{inward});break
 }
 }
 if(!fresh||first){a.base=g.kills;a.travel=0;a.cool=cooldown}
 surge(g,lock?'lock':a.react?'counter':'auto');a.react=false
}

function districtWalls(d,seed){
 const walls=[],rng=seeded(seed+1298104+d*42109);
 const range=n=>Math.round((rng()-.5)*n*2);
 const add=(x,y,w,h,kind)=>walls.push({x:Math.round(x-w/2),y:Math.round(y-h/2),w,h,kind,id:Math.floor(rng()*12)});
 const pit=(x,y,w,h)=>add(x,y,w,h,5);
 const block=(x,y,k=0,w=94,h=76)=>add(x,y,w,h,k);
 const scatter=(count,kinds,avoid=()=>false)=>{
   for(let i=0;i<250&&count>0;i++){
     const x=range(914),y=range(918),k=kinds[i%kinds.length],a=70+range(15);
     if(len(x,y)<315||avoid(x,y)||walls.some(w=>collision(x,y,137,w)))continue;
     block(x,y,k,a,Math.round(a*.8));count--
   }
 };
 const loop=(x,y,r,n,types,w,h,skip=[],tilt=0)=>{
   for(let i=0;i<n;i++)if(!skip.includes(i)){
     const a=tilt+i*TAU/n;
     block(x+cos(a)*r,y+sin(a)*r,types[i%types.length],w,h)
   }
 };
 switch(d){
 case 0:{ // courtyard rows, gaps in the covered bazaar, plaza around a tall gate
   block(-101,-119,0,135,97);block(97,-148,1,102,68);
   for(let x of [-147,155])for(let y of [61,145,229])block(x+range(5),y,y===145?2:4,76,58);
   for(let x of [-659,619])for(let y of [-604,30,624]){
     let s=x<0?-1:1;
     y+=range(44);
     for(let j of [-1,0,1])block(x+j*120,y-156,j===0?0:4,111,89);
     for(let j of [0,1])block(x+s*141,y-35+104*j,j?2:4,84,85);
     block(x-s*60,y+138,1,130,71);block(x+s*78,y+138,3,86,58);
   }
   for(let y of [-815,-461,520,836])for(let s of [-1,1])block(s*(122+range(30)),y+range(24),rng()<.5?2:4,126,96);
   scatter(5,[2,3]);break
 }
 case 1:{ // iron: tapping troughs, furnace batteries, two express conveyors
   for(let [i,y] of [-748,-346,106,612].entries()){
     const gap=[-330,410,-41,270][i]+range(29);
     for(let [x,e] of [[-994,gap-86],[gap+86,991]])pit((x+e)/2,y,e-x,70);
     for(let x of [-820,-540,-247,170,466,778]){
       if(Math.abs(x-gap)<142||rng()<.16)continue;
       block(x,y-144,i%2?2:0,132,106)
     }
   }
   block(-146,-92,0,118,112);block(135,248,2,107,87);
   scatter(9,[2,3]);break
 }
 case 2:{ // east-facing comb of deep water berths
   for(let [i,y] of [-829,-444,-100,328,729].entries()){
     const left=[-412,-818,54,-609,-230][i]+(i===2?0:range(93));
     pit((1020+left)/2,y,1020-left,i===2?209:171);
     for(let x=left+120;x<930;x+=200+range(32)){
       if(i===2&&x<250)continue;
       block(x,y+152,rng()<.3?0:2,124,64)
     }
   }
   block(-112,-154,0,116,94);block(-193,128,2,147,62);
   block(139,159,1,83,80);
   scatter(15,[2,2,3,0],(x,y)=>x>0);break
 }
 case 3:{ // receiving dish and broken circular ramparts
   for(let [r,n,m,p] of [[320,12,2,.03],[600,20,1,.15],[875,27,3,0]]){
     let holes=[];for(let i=0;i<n;i++)if((i+m)%4===0||rng()<.14)holes.push(i);
     loop(0,-120,r,n,[0,2,2,1],r>500?118:94,82,holes,p)
   }break
 }
 case 4:{ // staggered split seams of ore
   for(let s of [-1,1])for(let i=0;i<18;i++){
     if([3,7,11,15].includes(i))continue;
     const x=s*(166+Math.abs(9-i)*52)+Math.round(39*sin(i*1.6));
     pit(x,-943+111*i,135+range(30),116);
     if(i%2===1)block(x+s*140,-948+i*111,0,85,70)
   }
   block(15,-201,2,122,87);block(-35,209,0,94,99);
   scatter(16,[0,2,3,1]);break
 }
 case 5:{ // wind-cut mesas, an open diagonal race line through the dunes
   for(let [x,y] of [[-233,-89],[231,290],[-630,306],[380,-600],[-491,-718],[780,-181],[-254,831],[825,778]]){
     let w=118+range(25);
     for(let i=-2;i<=2;i++)pit(x+i*36,y+66*i,w+46-28*Math.abs(i),69);
     block(x+40,y-147,0,78,59)
   }
   block(149,-120,0,91,71);
   scatter(10,[2,0],(x,y)=>Math.abs(x+y)<220);break
 }
 case 6:{ // staggered tea terraces, walkways between contour walls
   for(let i=-3;i<=3;i++){
     let y=i*289-85,gap=[-505,225,-125,75,-251,346,-404][i+3]+range(24);
     for(let x=-930;x<=936;x+=122){
       const yy=y+Math.round(sin(x*.005+i)*43);
       if(Math.abs(x-gap)<99||len(x,yy)<118||Math.abs(x-(gap>0?-652:675))<83)continue;
       block(x,yy,6,116,51)
     }
   }
   block(-118,85,0,111,83);block(153,-196,2,89,71);
   scatter(12,[0,1,2],(x,y)=>Math.abs(x+y)<130);break
 }
 case 7:{ // drydocks, a north-south escort channel and two steel bridges
   for(let [y,h] of [[-900,240],[-17,1240],[910,220]])pit(-184,y,252,h);
   for(let s of [-1,1]){
     let x=s===1?574:-730;
     for(let y of [-525,108,718]){
       pit(x,y,191,365);block(x,y,7,128,279);
       block(x+146,y+range(80),0,82,91)
     }
   }
   block(152,-172,0,108,97);block(187,198,2,110,75);
   scatter(8,[0,1,2],(x,y)=>x>-414&&x<98);break
 }
 case 8:{ // spore glades
   for(let [j,[x,y]] of [[-161,-144],[582,-592],[-705,-594],[614,419],[-586,550],[30,781]].entries()){
     let a=j?range(90)*.013:0;
     block(x,y,0,122,114);
     loop(x,y,198,8,[3,0,2,0],81,75,[j?2:1,j?6:2,7],a)
   }
   block(127,76,3,90,75);scatter(9,[0,3]);break
 }
 case 9:{ // long frozen raceway inside two broken ice shelves
   for(let s of [-1,1])for(let i=-6;i<=6;i++){
     if(i===1||i===-3||i===5)continue;
     let x=i*156,y=s*(209+Math.round(60*sin(i*1.14))+(Math.abs(i)>2?87:0));
     pit(x,y,159,62+range(31));
     if((i+1)%3===0)block(x,y+s*121,1,96,83)
   }
   block(132,-148,0,98,70);
   scatter(20,[2,0,1],(x,y)=>Math.abs(y)<348);break
 }
 case 10:{ // runway through three offset launch gantries, hangars on both sides
   for(let x of [-406,412])for(let y of [-726,-120,551]){
     for(let s of [-1,1])pit(x+s*117,y,49,331);
     block(x,y,0,129,141);
     block(x,y+202,2,97,68)
   }
   for(let x of [-831,828])for(let i=0;i<9;i++){
     if(rng()<.18)continue;
     block(x+range(31),-887+i*222,i%3===1?3:4,150,101)
   }
   block(-148,-127,0,108,100);block(154,-213,2,84,77);break
 }
 case 11:{ // pressure baffles around the central reactor
   for(let [j,n] of [167,419,710].entries()){
     for(let i=0;i<4;i++){
       const a=(i+j)*Math.PI/2,dx=Math.round(cos(a)),dy=Math.round(sin(a));
       const gap=91+range(17),span=2*(n-gap),b=gap*(j===1?-1:1);
       pit(dx*n-dy*b,dy*n+dx*b,dx?55:span,dy?55:span);
       block(dx*(n+111)+dy*64,dy*(n+111)-dx*64,i%2===0?0:3,83,82)
     }
   }
   scatter(12,[0,2,3],(x,y)=>max(Math.abs(x),Math.abs(y))<754);break
 }
 }
 return walls.filter(w=>w.y+w.h>-LIMIT&&w.y<LIMIT).sort((a,b)=>(a.y+a.h)-(b.y+b.h))
}

// Reward conditions and terrain are tied to the same district ID.
// The common chip choice is kept separate from level-ups.
const outings=[
 ['巡灯夜市','穿过三条灯巷，按顺序点亮灯笼','花灯'],
 ['磁选回收','借输送带吸走三堆废铁','铁料'],
 ['认领船货','找对货柜编号，送货到码头','货柜'],
 ['环塔校频','沿天线光环绕行四分之三圈','定向天线'],
 ['共振采矿','靠近矿脉开钻，过载能瞬间破岩','晶簇'],
 ['逐风竞速','依次穿过三座风门，限时 20 秒','风门'],
 ['云端缆车','松手登车，乘索道越过茶垄','索道站'],
 ['破冰护航','沿东岸跟随破冰船，离远就会停船','护航船'],
 ['萤火授粉','碰触三朵绕着母蕈飞行的孢子','母蕈'],
 ['冰面冲刺','从起点向右连续滑行，途中别松手','冰道'],
 ['火箭点火','在发射圈内击破 6 个敌人充能','点火台'],
 ['联动水闸','踩阀会翻转自身和相邻闸灯，点亮全部','水闸']
];
const tasksAt=[
 [[-206,-233],[531,84],[-346,557],[150,728]],
 [[290,-192],[-405,-554],[-593,404],[133,494]],
 [[-361,182],[642,151],[-388,-648],[-710,719]],
 [[0,-120],[0,-854]],
 [[-53,327],[590,-419],[-681,-372],[41,-786]],
 [[131,116],[479,-174],[791,-583],[626,-811]],
 [[75,131],[545,-710]],
 [[20,-180],[202,666]],
 [[139,-196],[-263,434]],
 [[-260,0],[620,0],[841,-194]],
 [[0,182],[14,-671]],
 [[-240,127],[259,252],[181,-312],[-579,-574]]
];
function districtTrip(g){
 const {d,seed}=g,r=seeded(seed+509927+d*7241);
 const sites=[],t=g.trip={ver:4,sites,keys:0,chip:-1,scan:Array(16).fill(0),pin:-1,warp:0,cool:0,alert:false,
    job:{stage:0,qty:0,mask:d===11?[1,4,5,2][(Math.imul(seed^seed>>>12,2654435761)>>>30)]:0,timer:0,serial:Math.floor(r()*3),index:0}};
 // Flood the actual collision grid from the spawn, then sample only reachable
 // positions. Drawing the chart and choosing a reward do not consume combat RNG.
 const n=101,{solid,queue}=footways(g),open=new Uint8Array(n*n),points=[];
 let l=0,h=1;queue[0]=5100;open[5100]=1;
 while(l<h){
   const i=queue[l++],x=(i%n-50)*20,y=(Math.floor(i/n)-50)*20;
   if(Math.abs(x)<=900&&Math.abs(y)<=900&&len(x,y)>=116&&g.free(x,y,39))points.push({x,y});
   for(let j of [i+1,i-1,i+n,i-n])if(j>=0&&j<n*n&&!open[j]&&!solid[j]&&Math.abs(j%n-i%n)<=1){
     open[j]=1;queue[h++]=j
   }
 }
 function place(k,x,y,known=false,space=218){
   let best=null,score=Infinity;
   for(let pass=0;!best&&pass<3;pass++)for(let p of points){
     let error=(x-p.x)**2+(y-p.y)**2;
     if(k==='box')error+=r()*85000;
     if(error>=score)continue;
     if(d===7&&k!=='job'&&p.y>-420&&p.y<606&&Math.abs(p.x-20)<170)continue;
     if(d===9&&k!=='job'&&Math.abs(p.y)<146&&p.x>-415&&p.x<711)continue;
     if(d===8&&k==='job'&&!g.free(p.x,p.y,108))continue;
     if(d===3&&k!=='job'&&len(p.x,p.y+120)<258)continue;
     if(d===8&&k!=='job'&&dist(p,sites[0])<282)continue;
     if(sites.some(s=>dist(s,p)<space-pass*37))continue;
     best=p;score=error
   }
   if(!best)throw Error('No reachable site in district '+d);
   const p={x:best.x,y:best.y,k,known,done:false,progress:0};sites.push(p);return p
 }
 const jitter=a=>(r()-.5)*a*2;
 const a=tasksAt[d],count=t.job.count=a.length-1;
 for(let i=0;i<=count;i++){
   let [x,y]=a[i],v=i===count?171:[0,1,2,4,5,6,11].includes(d)?86:0;
   const p=place(i===count?'vault':'job',x+jitter(v),y+jitter(v),i<count&&(i===0||![0,5,9].includes(d)));
   if(i<count)p.order=i
 }
 // Cargo numbers change together with the manifest, not with the combat rolls.
 if(d===2)t.job.index=t.job.serial;
 const [boxes,guard,gates]=[[3,1,0],[2,1,0],[4,1,1],[2,0,1],[2,1,1],[2,0,0],[3,0,0],[2,1,1],[3,0,1],[2,1,0],[2,1,1],[1,1,1]][d];
 const corner=()=>r()>.5?1:-1;
 const outer=()=>corner()*(508+r()*349);
 place('relic',outer(),outer());
 const work=place('work',jitter(680),jitter(605));
 const cache=place('cache',outer(),jitter(669));
 g.work={x:work.x,y:work.y};g.cache={x:cache.x,y:cache.y};
 if(guard)place('guard',jitter(546),outer(),true);
 if(gates){const x=outer(),y=outer();place('gate',x,y);place('gate',-x,-y)}
 for(let i=0;i<boxes;i++){
   // Sample separate stash zones around local cover; the first is within a
   // few seconds' walk, in a random direction. No hardcoded starter chest.
   const th=r()*TAU,z=i?430+r()*517:199+154*r();
   place('box',z*cos(th),z*sin(th),!i)
 }
 place('drop',jitter(728),jitter(717));
 buildTerrain(g,points);
 reveal(g);return t
}
// A dispatch number and a switch puzzle are choices. Do not reveal their
// solution through the default guide, the scout path, or a highlighted prop.
function inspectJob(g){
 const t=g.trip;
 return !!t.job&&t.keys!==2&&(g.d===2||g.d===11)&&!t.job.hint
}
function guideJob(g){
 return inspectJob(g)?null:aimJob(g)
}
function followBoat(g){
 const a=g.trip.sites[0];
 return Math.abs(g.x-a.x)<=67&&Math.abs(g.y-a.y)<=118&&g.clear(g,a)
}
// Each bridge opens in the middle of a long baffle. Replace the array so
// the pathfinder's wall-indexed cache cannot keep pre-unlock obstacles.
function openSluices(g){
 const cuts=[];
 g.walls=g.walls.flatMap(w=>{
   if(w.kind!==5||max(w.w,w.h)<500)return [w];
   const axis=w.w>w.h?'x':'y',size=axis==='x'?'w':'h';
   const n=Math.floor((w[size]-166)/2);
   cuts.push({...w,[axis]:w[axis]+n,[size]:166});
   return [{...w,[size]:n},{...w,[axis]:w[axis]+n+166,[size]:w[size]-n-166}]
 });
 g.trip.job.bridges=cuts
}
function jobName(g,p){
 const d=g.d,i=p.order;
 if(d===2)return ['蓝柜 17','橙柜 36','绿柜 58'][i];
 if(d===9)return i===0?'滑行起点':'冰道终点';
 if(d===11)return '阀门 '+['甲','乙','丙'][i]+((g.trip.job.mask>>i)&1?' · 亮':' · 暗');
 return outings[d][2]+(g.trip.job.count>1?' '+(i+1):'')
}
function aimJob(g){
 const t=g.trip,j=t.job;
 if(!j||t.chip>=0)return null;
 if(t.keys===2)return t.sites[j.count];
 if(g.d===11){
   // Solve all eight switch states, taking the shortest remaining sequence.
   let ix=-1,best=4;
   for(let k=1;k<8;k++){
     let m=j.mask,start=-1,cnt=0;
     for(let b=0;b<3;b++)if(k>>b&1){m^=[3,7,6][b];cnt++;if(start===-1)start=b}
     if(m===7&&cnt<best){best=cnt;ix=start}
   }
   return t.sites[ix]
 }
 if([1,4].includes(g.d))return t.sites.slice(0,j.count).filter(p=>!p.done).sort((a,b)=>dist(g,a)-dist(g,b))[0];
 return t.sites[j.index]
}
function jobHint(g){
 const t=g.trip,j=t.job;
 if(t.chip>=0)return '已取得 '+chipName(g.d,t.chip);
 if(t.keys===2&&g.d===2)return '拖货中 · 减伤 25% · 到港重选 +1';
 if(t.keys===2&&g.d===11)return '水闸已开 · 走栈桥去密库';
 if(t.keys===2)return ['灯市全亮','铁料已齐','拖货到卸货点','校频成功','矿脉已采完','风门挑战成功','索道已到站','破冰船已靠岸','母蕈已开花','滑行成功','火箭升空','深海闸门已开启'][g.d]+' · 领取芯片';
 switch(g.d){
 case 0:return '按顺序点灯 · 下一盏 '+(j.index+1)+'/3';
 case 1:return '靠近 10 米吸收铁料　'+j.stage+'/3';
 case 2:return '提单 '+jobName(g,t.sites[j.serial])+' · '+(j.hint?'已导航':'开图选柜');
 case 3:return '沿光环绕行　'+Math.round(Math.abs(j.qty)*180/Math.PI)+'° / 270°';
 case 4:return '近身钻矿 '+j.stage+'/3 · 过载瞬间破岩';
 case 5:return j.index?'穿过风门 '+(j.index+1)+'/3 · '+Math.ceil(j.timer)+' 秒':'穿风门起跑 · 20 秒内连过三门';
 case 6:return j.ride?'正在翻越茶山':'到索道站松手 1 秒登车';
 case 7:return (followBoat(g)?'护航中':j.qty?'船已停 · 回到东岸':'沿东岸护航')+'　'+Math.round(j.qty*100)+'%';
 case 8:return '接触环绕母蕈的孢子　'+j.stage+'/3';
 case 9:return j.index?'继续向右 · 停顿过久会重置':'到冰道起点，再持续向右滑行';
 case 10:return '在发射圈内击破敌人　'+j.stage+'/6';
 case 11:return [0,1,2].map(i=>'甲乙丙'[i]+(j.mask>>i&1?'亮':'暗')).join(' ')+' · '+(j.hint?'踩'+'甲乙丙'[aimJob(g).order]:'全部点亮');
 }
}
function outingSpeed(g){
 if(!g.trip.job)return 1;
 if(g.trip.job.cargo)return .9;
 if(g.d===5&&g.t-g.trip.job.unlockedAt<15)return 1.25;
 if(g.d===1&&!g.trip.terrain&&[-543,-80,367,845].some(y=>Math.abs(g.y-y)<46))return 1.42;
 if(g.d===5&&g.trip.job.timer>0)return 1.45;
 if(g.d===9&&Math.abs(g.y)<76)return g.trip.job.index===1?1.78:1.24;
 return 1
}
function jobUnlock(g,p){
 const t=g.trip,j=t.job;
 t.keys=2;j.timer=0;j.unlockedAt=g.t;
 if(g.d===11)openSluices(g);
 if(g.d===3){g.radar=6;for(let v of t.sites)if(v.k!=='drop')v.known=true}
 if(g.d===10)g.area(p,300,215,true);
 for(let s of t.sites)if(s.k==='job'){s.done=true;s.known=true;s.progress=1}
 const v=t.sites[j.count];v.known=true;
 if(t.pin!==-2&&(t.pin===-1||t.sites[t.pin]?.k==='job'))t.pin=j.count;
 g.spark(p,'#ffda74',119);g.fx('ring',p.x,p.y,'#9efced',160,.7);
 g.say(({2:'挂接货柜 · 移速 −10%　减伤 25%',3:'全区扫描 · 已标记隐藏物资',5:'顺风 15 秒 · 移速 +25%',7:'护航完成 · 装甲 +18',10:'升空冲击 · 震荡周围敌人',11:'水闸联通 · 八座栈桥已升起'})[g.d]||jobHint(g),3)
}
function sporePoint(g,i){
 const p=g.trip.sites[0],a=g.t*.81+i*TAU/3;
 return {x:p.x+cos(a)*79,y:p.y+sin(a)*79}
}
function rideCable(g,dt){
 const t=g.trip,j=t.job,a=t.sites[0],b=t.sites[1];
 j.ride=min(1,j.ride+dt/2.4);
 const f=j.ride*j.ride*(3-2*j.ride);
 g.x=a.x+(b.x-a.x)*f;g.y=a.y+(b.y-a.y)*f;
 g.hurt=1;g.last={x:g.x,y:g.y};
 if(j.ride===1){j.ride=0;jobUnlock(g,b);reveal(g)}
}
function districtAction(g,dt){
 const t=g.trip,j=t.job,s=t.sites;
 if(t.keys===2)return;
 const d=g.d,a=s[0],p=aimJob(g),near=(q,r)=>dist(g,q)<=r&&g.clear(g,q);
 const retarget=()=>{
    if(inspectJob(g)){if(t.pin>=0&&s[t.pin]?.k==='job')t.pin=-1;return}
    const q=aimJob(g);q.known=true;
    if(t.pin>=0&&s[t.pin]?.k==='job')t.pin=s.indexOf(q);
    g.say(jobHint(g),2)
 };
 const pass=q=>{
    g.spark(q,'#83ffdb',72);q.done=true;q.progress=1;j.stage++;
    if(j.stage===j.count){jobUnlock(g,q);return}
    if(d===0||d===5)j.index++;
    retarget()
 };
 const restart=()=>{
   j.index=0;j.stage=0;j.timer=0;
   for(let q of s.slice(0,j.count)){q.done=false;q.progress=0}
   retarget();g.say('挑战重置 · 可返回起点重试')
 };
 switch(d){
 case 0:
   if(near(p,47)){g.radar=1.8;g.energy=min(100,g.energy+7);pass(p)}break;
 case 1:
   for(const q of s.slice(0,3))if(!q.done&&near(q,100)){
     g.fx('beam',q.x,q.y,'#ffbb64',6,.18,{ex:g.x,ey:g.y});g.heal(4);pass(q)
   }break;
 case 2:
   for(const q of s.slice(0,3))if(!q.done&&near(q,43)){
      if(q.order===j.serial){j.cargo=true;jobUnlock(g,q)}
      else {q.done=true;g.xp+=2;retarget();g.say('备用货柜 · 经验 +2　需要'+jobName(g,p))}
   }break;
 case 3:{
   const r=dist(g,a),th=angle(a,g);
   if(r>=64&&r<=172){
     if(j.angle!=null&&Math.abs(diff(th,j.angle))<.17)j.qty+=diff(th,j.angle);
     j.angle=th;a.progress=Math.abs(j.qty)/(1.5*Math.PI);
     if(a.progress>=1)jobUnlock(g,a)
   }else j.angle=null;
   break
 }
 case 4:
   for(const q of s.slice(0,3))if(!q.done&&near(q,57)){
      q.progress+=g.active?1:dt*.62;
      if(g.frame%9===0)g.spark(q,'#ffc6ff',36);
      if(q.progress>=1){g.area(q,119,155);g.xp+=2;pass(q)}
   }break;
 case 5:
   if(j.index&&(j.timer-=dt)<=0){restart();break}
   if(near(p,55)){if(!j.index)j.timer=20;pass(p)}break;
 case 6:
   if(j.ride)break;
   a.progress=near(a,48)&&!g.moving?a.progress+dt:0;
   if(a.progress>=1){j.ride=.00001;g.nodes=[];g.say('索道启动 · 翻越茶山')}
   break;
 case 7:
   if(followBoat(g)){
     j.qty=min(1,j.qty+dt/10);a.y=-180+Math.round(640*j.qty);a.progress=j.qty;
     if(j.qty>=1){g.heal(18);jobUnlock(g,a)}
   }break;
 case 8:
   for(let i=0;i<3;i++)if(!(j.mask>>i&1)&&near(sporePoint(g,i),39)){
     j.mask|=1<<i;j.stage++;g.heal(6);g.spark(g,'#ffb9fc',71);a.progress=j.stage/3;
     if(j.stage===3)jobUnlock(g,a);else g.say(jobHint(g))
   }break;
 case 9:
   if(!j.index){
     if(near(a,49)&&g.moving&&cos(g.dir)>.55){j.index=1;a.done=true;retarget()}
   }else if(near(s[1],66))jobUnlock(g,s[1]);
   else if(!g.moving){
     j.brake=(j.brake||0)+dt;if(j.brake>.85){j.brake=0;restart()}
   }else if(cos(g.dir)<.25||Math.abs(g.y)>76||g.x>s[1].x+65)restart();
   else j.brake=0;
   break;
 case 10:
   if(dist(g,a)<146&&j.kills!=null&&g.kills>j.kills){
     j.stage=min(6,j.stage+g.kills-j.kills);a.progress=j.stage/6;g.spark(a,'#ff9439',63);
     if(j.stage>=6)jobUnlock(g,a)
   }
   j.kills=g.kills;break;
 case 11:
   for(const q of s.slice(0,3)){
     if(dist(g,q)>53)q.pressed=false;
     if(!q.pressed&&near(q,42)){
       q.pressed=true;j.mask^=[3,7,6][q.order];g.spark(q,'#62ffe1',89);
       if(j.mask===7)jobUnlock(g,q);else retarget()
     }
   }break
 }
}


// Optional street interactions use the reachable placement pool, separate
// from loot and missions. Only immutable, seed-derived cuts are persisted.
const streetRules=[
 ['卷帘近道','松手开东西卷帘，第二道须先点一盏灯'],
 ['熔沟架桥','顺传送带快跑，每份铁料可铺一座桥'],
 ['跨港吊渡','在吊钩下松手越过水道，落地震退追兵'],
 ['逆转电波','踩中继台改变扫频方向，电波扫停敌人'],
 ['定向爆破','两枚雷管，选择炸穿哪两段晶壁'],
 ['风脊冲阵','风机旁松手换向，顺风冲撞敌群'],
 ['茶垄绞盘','松手吊走茶垄，把追兵引入切割线'],
 ['破冰浮桥','船过桥位后，选一处松手放下浮桥'],
 ['共生菌床','取一枚孢子，选减速菌阵或弹射蕈'],
 ['镜冰诱饵','踩侧湾冰台留下冰像，引开敌方瞄准'],
 ['弹射跑道','沿跑道连过两盏灯，呼叫空袭'],
 ['反应堆潮汐','松手启动吸排泵，开闸后过桥可震敌']
];
function buildTerrain(g,points){
 const d=g.d,t=g.trip,F=t.terrain={items:[],opened:0};
 const wall=(x,y,kind)=>g.walls.find(w=>w.kind===kind&&x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h);
 function pad(x,y,name,more={},ok=()=>true){
   let best=null,score=Infinity;
   for(const p of points){
     const n=(p.x-x)**2+(p.y-y)**2;
     if(n>=score||!ok(p)||t.sites.some(b=>dist(b,p)<75)||F.items.some(b=>dist(b,p)<88))continue;
     best=p;score=n
   }
   if(!best)return;
   const a={x:best.x,y:best.y,name,...more};F.items.push(a);return a
 }
 function gate(w,x,y,name,axis,span,sign){
   if(!w)return;
   const cut={...w};
   if(span){
     const h=axis==='y',key=h?'x':'y',sz=h?'w':'h';
     cut[key]=clamp((h?x:y)-span/2,w[key]+4,w[key]+w[sz]-span-4);
     cut[sz]=span
   }
   const cx=cut.x+cut.w/2,cy=cut.y+cut.h/2;
   const a=axis==='x'?sign*(cut.w/2+51):0,b=axis==='y'?sign*(cut.h/2+51):0;
   const side=p=>(p.x-cx)*a+(p.y-cy)*b>0;
   pad(cx+a,cy+b,name,{axis,cut},side)
 }
 switch(d){
 case 0:for(const s of [-1,1])gate(wall(s*150,145,2),0,0,(s===1?'东':'西')+'卷帘','x',0,-s);break;
 case 1:for(const [x,y] of [[-389,-346],[450,106],[-573,612]])gate(wall(x,y,5),x,y,'搭桥','y',118,y>0?-1:1);break;
 case 2:for(const [x,y] of [[465,328],[-260,-444]]){
   const a=pad(x,y-145,'吊渡 ↓',{},p=>p.y<y-110&&p.y>y-220);
   const b=pad(x,y+159,'吊渡 ↑',{},p=>p.y>y+110&&p.y<y+225);
   if(a&&b){a.to={x:b.x,y:b.y};b.to={x:a.x,y:a.y}}
 }break;
 case 3:for(const s of [-1,1])pad(s*440,-120,s>0?'顺扫':'逆扫',{sign:s});F.phi=0;F.turn=1;break;
 case 4:for(const s of [-1,1])for(let j of [8,12]){
   const x=s*(166+Math.abs(9-j)*52)+Math.round(39*sin(j*1.6)),y=-943+111*j;
   gate(wall(x,y,5),x,y,'爆破','x',0,-s)
 }break;
 case 5:for(const k of [-195,590])pad(k,228-k,'换向风机',{},p=>Math.abs(p.x+p.y-228)<64);break;
 case 6:for(const [x,y,s] of [[412,-46,1],[-442,166,-1],[168,-359,1]]){
   const w=g.walls.find(w=>w.kind===6&&Math.abs(w.x+w.w/2-x)<74&&Math.abs(w.y+w.h/2-y)<73);
   gate(w,x,y,'绞盘','y',0,s)
 }break;
 case 7:for(const y of [0,380])gate(wall(-184,y,5),0,y,'浮桥','x',122,1);break;
 case 8:pad(-140,220,'缓行菌',{type:'slow'});pad(80,220,'弹射蕈',{type:'jump'});break;
 case 9:for(const s of [-1,1])for(const x of [-468,780])pad(x,192*s,'镜冰',{sign:s},p=>p.y*s>=120);break
 case 10:for(const y of [320,-336,678])for(const sign of [-1,1]){
    const n=[218,176,252,135,98,269].find(x=>t.sites.every(p=>dist({x:x*sign,y},p)>=75));
    if(n)F.items.push({x:sign*n,y,name:'引航灯',sign})
   }break;
 case 11:for(const sign of [-1,1])pad(sign*338,sign*188,sign<0?'吸水泵':'排水泵',{sign});break
 }
 F.items.forEach((a,i)=>Object.assign(a,{k:'device',known:true,serial:i+1,done:false}))
}
function surveyPoints(g){
 return g.trip.terrain?g.trip.sites.concat(g.trip.terrain.items):g.trip.sites
}
function removeSection(g,c){
 // A gate removes just its own obstacle. On long troughs split the wall at
 // the two edges of the bridge; never delete a neighbour sharing its corner.
 const out=[];
 for(const w of g.walls){
   if(c.kind!==w.kind||c.id!==w.id||c.x<w.x||c.y<w.y||c.x+c.w>w.x+w.w||c.y+c.h>w.y+w.h){out.push(w);continue}
   const key=w.w===c.w?'y':'x',sz=key==='y'?'h':'w';
   const before=c[key]-w[key],after=w[sz]-before-c[sz];
   if(before>0)out.push({...w,[sz]:before});
   if(after>0)out.push({...w,[key]:c[key]+c[sz],[sz]:after})
 }
 g.walls=out
}
function restoreTerrain(g){
 for(const a of g.trip.terrain?.items||[])if(a.open&&a.cut)removeSection(g,a.cut)
}
function streetLock(g,a){
 const t=g.trip,j=t.job,F=t.terrain;
 if(a.open)return '已通行';
 if(g.d===5&&t.job.timer>0)return '赛道顺风';
 if(a.grown&&a.type==='slow')return '菌阵生效';
 if(a.cool>g.t)return Math.ceil(a.cool-g.t)+' 秒';
 if(g.d===0&&F.opened&&!j.stage)return '先点亮花灯';
 if(g.d===1&&F.opened>=j.stage)return '先吸取铁料';
 if(g.d===4&&F.opened>=2)return '雷管用尽';
 if(g.d===7){
   if(F.opened)return '已另选桥位';
   if(t.sites[0].y<a.cut.y+a.cut.h/2)return '等待船通过'
 }
 if(g.d===8){
   if(F.crop)return F.crop===a.type?'':'已选另一菌种';
   if(!j.stage)return '先采孢子'
 }
 return ''
}
const belts=[-543,-80,367,845];
const gust=g=>g.trip.job.timer>0?1:g.trip.terrain?.windUntil>g.t?g.trip.terrain.wind:Math.floor(g.t/9)%2===0?1:-1;
const liveMirror=(g,o)=>{
 const p=g.trip.terrain?.decoy;
 return p&&p.until>g.t&&dist(o,p)<352&&g.clear(o,p)?p:null
};
function streetSpeed(g,u){
 const F=g.trip.terrain;
 if(!F||g.practice)return 1;
 switch(g.d){
 case 1:{const k=belts.findIndex(y=>Math.abs(g.y-y)<40);if(k>=0)return 1+max(0,(k%2?-1:1)*u.x)*.6;break}
 case 5:if(Math.abs(g.x+g.y-228)<73&&gust(g)*(u.x-u.y)>.86)return 1.58;break;
 case 10:if(Math.abs(g.x)<295&&[320,-336,678].some(y=>Math.abs(g.y-y)<42)&&Math.abs(u.x)>.73)return 2.08;break;
 case 11:for(const b of g.trip.job.bridges||[]){
    if(g.x>b.x-69&&g.x<b.x+b.w+69&&g.y>b.y-69&&g.y<b.y+b.h+69&&Math.abs(b.w>b.h?u.y:u.x)>.62)return 1.72
   }
 }
 return 1
}
function wakeStreet(g,p,r,n,stun=0){
 for(const e of g.mobs)if(e.hp>0&&e.wait<=0&&dist(e,p)<r+e.r&&g.clear(p,e)){
   g.hit(e,n);
   if(!e.boss&&stun){
     e.stun=max(e.stun||0,stun);
     const a=angle(p,e);
     for(let k=0;k<5;k++)g.move(e,cos(a)*4,sin(a)*4,10)
   }
 }
 g.fx('ring',p.x,p.y,'#8dffed',r,.32)
}
function useTerrain(g,dt){
 const t=g.trip,F=t.terrain,d=g.d;
 if(!F||t.job.ride)return;
 const on=g.moving&&streetSpeed(g,{x:cos(g.dir),y:sin(g.dir)})>1;
 if((d===5||d===11)&&on&&!(F.pulse>g.t)&&g.nearest(g,d===5?72:88,true)){
   wakeStreet(g,g,d===5?76:95,d===5?26:34,.45);F.pulse=g.t+.64
 }
 if(d===1){
   const drift=(o,k)=>g.move(o,(k%2?-1:1)*dt*64,0,6);
   for(const e of g.mobs)if(!e.boss&&e.wait<=0){
     const k=belts.findIndex(y=>Math.abs(e.y-y)<37);if(k>=0)drift(e,k)
   }
   for(const e of g.gems)if(!e.pull){
     const k=belts.findIndex(y=>Math.abs(e.y-y)<37);if(k>=0)drift(e,k)
   }
 }
 if(d===3){
   F.phi+=dt*F.turn*(F.fast>g.t?2.4:.72);
   for(const e of g.mobs)if(e.hp>0&&e.wait<=0&&!(e.swept>g.t)&&len(e.x,e.y+120)<565&&Math.abs(diff(Math.atan2(e.y+120,e.x),F.phi))<.09){
     e.swept=g.t+2;if(!e.boss)e.stun=.74;g.hit(e,18);g.spark(e,'#71edff',17)
   }
 }
 if(d===11&&F.pump?.until>g.t){
   const p=F.pump;
   for(const e of g.mobs)if(!e.boss&&e.hp>0&&e.wait<=0&&dist(p,e)<205&&g.clear(p,e)){
     const a=angle(p,e);g.move(e,cos(a)*p.sign*dt*146,sin(a)*p.sign*dt*146,10);
     if(g.frame%27===0)g.hit(e,12)
   }
 }
 if(d===10&&F.strike&&g.t>=F.strike.time){
   const p=F.strike;wakeStreet(g,p,114,116,.81);
   g.fx('beam',p.x-23,p.y-398,'#ffda6b',13,.28,{ex:p.x,ey:p.y});F.strike=null
 }
 F.near=-1;
 for(const [i,a] of F.items.entries()){
   const distance=dist(g,a);
   if(d===6&&a.open&&!(a.next>g.t)){
     const w=a.cut,p={x:w.x+w.w/2,y:w.y+w.h/2};
     if(g.mobs.some(e=>!e.boss&&e.hp>0&&dist(e,p)<56)){wakeStreet(g,p,65,38,.42);a.next=g.t+2}
   }
   if(d===8&&a.grown&&a.type==='slow')for(const e of g.mobs)if(!e.boss&&dist(e,a)<176)e.slow=.9;
   if(a.open||distance>88||!g.clear(g,a)){a.time=0;continue}
   const lock=streetLock(g,a),auto=d===3||d===9||d===10;
   F.near=i;
   if(lock||distance>39||(!auto&&g.moving)){a.time=0;continue}
   a.time=(a.time||0)+dt;
   if(!auto&&a.time<.38)continue;
   a.time=0;
   if(t.pin===t.sites.length+i)t.pin=-1;
   if(a.cut){
     removeSection(g,a.cut);a.done=a.open=true;F.opened++;
     if(d===4)wakeStreet(g,a,96,35,.65);
     g.say(a.name+'已开通'+(d===4?' · 剩余雷管 '+(2-F.opened):''));g.spark(a,'#f6ce65',48)
   }else if(d===2&&a.to&&g.free(a.to.x,a.to.y,16)){
     for(const b of F.items)b.cool=g.t+7;
     g.fx('beam',g.x,g.y,'#ffbf54',6,.29,{ex:a.to.x,ey:a.to.y});
     g.x=a.to.x;g.y=a.to.y;g.last={x:g.x,y:g.y};g.nodes=[];
     wakeStreet(g,g,108,38,.7);g.say('吊渡落地 · 震退敌群');reveal(g);
   }else if(d===3){
     F.turn=a.sign;F.fast=g.t+6;a.cool=g.t+9;g.say(a.name+'加速 · 电波震慑 6 秒')
   }else if(d===5){
     F.wind=-gust(g);F.windUntil=g.t+12;
     for(const p of F.items)p.cool=g.t+4;
     g.say('风机倒转 · '+(F.wind===1?'东北':'西南')+'顺风 12 秒');wakeStreet(g,g,129,32,.42)
   }else if(d===10){
     if(F.start&&F.start.y===a.y&&F.start.sign!==a.sign&&F.start.until>g.t){
       const e=g.nearest(g,360,true)||g;
       F.strike={x:e.x,y:e.y,time:g.t+.48};F.start=null;
       for(const p of F.items)if(p.y===a.y)p.cool=g.t+10;
       g.say('引导完成 · 空袭已锁定')
     }else if(g.moving&&cos(g.dir)*a.sign<-.43){
       F.start={sign:a.sign,y:a.y,until:g.t+3.5};a.cool=g.t+1;
       g.say('横穿跑道 · 3.5 秒内抵达对侧')
     }
   }else if(d===11){
     F.pump={x:a.x,y:a.y,sign:a.sign,until:g.t+7};a.cool=g.t+13;
     g.say(a.name+'启动 · 引敌进入水流')
   }else if(d===8){
     if(!F.crop){
       F.crop=a.type;a.grown=true;g.say(a.name+'已生长');g.spark(a,'#a2ff83',88)
     }
     if(a.type==='jump'){
       F.jump=g.t+2;g.say('弹射就绪 · 推动摇杆越障');a.cool=g.t+6
     }else a.cool=g.t+9999
   }else if(d===9){
     F.decoy={x:a.x,y:a.y,until:g.t+6};a.cool=g.t+13;g.say('冰像诱敌 · 6 秒')
   }
 }
 if(d===8&&F.jump>g.t&&g.moving){
   for(let i=234;i>=96;i-=6){
     const x=g.x+cos(g.dir)*i,y=g.y+sin(g.dir)*i;
     if(!g.free(x,y,24))continue;
     g.fx('beam',g.x,g.y,'#b1fe89',9,.24,{ex:x,ey:y});g.x=x;g.y=y;F.jump=0;g.spark(g,'#8affa6',48);break
   }
 }
}
function streetTip(g){
 const F=g.trip.terrain;
 if(!F||g.practice)return '';
 const a=F.items[F.near];
 if(a&&!a.open){
   if(a.grown&&a.type==='slow')return '菌床生效 · 附近敌群减速';
   const lock=streetLock(g,a);
   if(lock&&!a.cool)return a.name+' · '+lock;
   if(!lock&&![3,9,10].includes(g.d))return a.name+' · 靠近松手 '+(a.time?Math.ceil(a.time/.38*100)+'%':'启动')
 }
 if(g.t>5&&g.t<9&&!g.boss)return streetRules[g.d][1];
 return ''
}
