'use strict';
const rigs=[
['铁卫','回旋盾',120,3.5,12,.30,'双盾折返','#57e5ff'],
['灶王','炉芯',132,3.2,10,.25,'近身喷火','#ff9950'],
['蜂箱','蜂巢匣',96,3.7,18,.90,'追猎导弹','#ffdf64'],
['疾风','风翼',88,4.3,8,.2,'电弧掠袭','#77efff'],
['换轨工','回钻',116,3.4,24,.80,'回旋钻头','#ffc08d'],
['重锤','震锤',156,2.9,48,1.10,'近距震地','#ffa643'],
['梭娘','织梭',102,3.6,20,.5,'织线切割','#e599ff'],
['夜鹭','冰羽',104,3.9,8,.6,'霜冻扇射','#acebff']];
const routes=[ [
  "冲锋堡垒",
  "推进器",
  "双盾锁肩，交替飞出。横移切回程",
  "四足落地，双盾合铲。沿摇杆方向破阵，松手刹停"
 ],
 [
  "环绕盾阵",
  "浮游炮",
  "盾片绕身，贴着群边走，让外圈切过敌人",
  "双盾锁肩，浮游炮归背，四足钢狮向外扇射"
 ],
 [
  "折返城墙",
  "折镜",
  "前臂展开反射面，转身留下短暂挡板",
  "三面盾折成楔形，迎面挡普通弹并向侧翼反射"
 ],
 [
  "火龙灶",
  "喷嘴",
  "袖口分叉，转弯留下交叠火带",
  "双臂扣成龙首，沿行进弧线持续喷焰"
 ],
 [
  "熔炉轮",
  "轮毂",
  "腰部转炉蓄热，绕圈甩出炭轮",
  "腿部折叠成双轮，连续碾过旧火带引爆余烬"
 ],
 [
  "百味锅",
  "压阀",
  "背锅喷汽，短停后下一步震开贴身怪",
  "肩盖闭合成压力炉，交替向内吸附、向外喷发"
 ],
 [
  "雨燕母舰",
  "翼梁",
  "肩部展开，两翼绕过近敌夹击标记目标",
  "翼梁接背舱，左右弹舱交替覆盖远端"
 ],
 [
  "蜂王针",
  "钻头",
  "背匣变长，拉开距离让穿刺弹连穿多个目标",
  "尾针锁到胸前，钻弹贯穿后分裂回追"
 ],
 [
  "巡街蜂群",
  "中继器",
  "双侧小机在经过的路口停留射击",
  "子机归巢拼成旋转炮架，自动扫向最密扇区"
 ],
 [
  "雷隼",
  "电容",
  "翼尖放电，掠过相邻目标形成连锁",
  "双翼收拢再张开，横切时两端拖出平行电弧"
 ],
 [
  "剃刀燕",
  "刃环",
  "短翼变刀，斜穿敌群边缘造成侧击",
  "翼刃前掠，沿弯道留下延迟合拢的刃痕"
 ],
 [
  "逆风眼",
  "涡扇",
  "背翼反推，转弯时在外侧推出风墙",
  "双扇围腰，拉开中心安全区并磨伤外圈"
 ],
 [
  "双轨钻车",
  "分流器",
  "钻头分成两轨，跑动让回程交叉",
  "腿组锁成履带，双钻前伸，交替收放"
 ],
 [
  "穿山锥",
  "飞轮",
  "同向移动给长钻加速，转折后钻头追上主机",
  "头胸合成锥壳，在正面形成窄而长的贯穿区"
 ],
 [
  "道岔长蛇",
  "牵引索",
  "轨钉标出上一个弯，钻头沿折线回收",
  "脊背延伸成链钻，重走最近轨迹清理追兵"
 ],
 [
  "地裂重城",
  "活塞",
  "肩锤随步幅交替撞地，短停触发一次重击",
  "四桩伸出，沿地面裂纹逐段向前轰击"
 ],
 [
  "铜钟卫士",
  "共鸣腔",
  "胸腔变钟，震退后追到外圈补第二击",
  "护甲围成大钟，每次钟响扩大震荡半径"
 ],
 [
  "陨星拳",
  "推进器",
  "肘部加速，贴近目标打出锥形冲击",
  "双锤拼成长臂，自动砸向最近威胁，脚底不强制位移"
 ],
 [
  "天罗织机",
  "线轴",
  "背部展开织架，最新三枚线桩相连",
  "织架扣入双臂，三角网收拢到主机后重新展开"
 ],
 [
  "断线剪",
  "刃环",
  "两臂变剪，折返让两条刃线交叉",
  "线桩回扣肩部，前方巨剪沿交点合拢"
 ],
 [
  "引雷风筝",
  "电容",
  "梭尾连接雷线，拉开距离延长放电带",
  "高架升起，沿历史折线依次落雷"
 ],
 [
  "霜翼长枪",
  "枪管",
  "前翼收束成枪，顺直街远射并留下寒径",
  "双翼成为炮轨，连续放出可穿透的长冰枪"
 ],
 [
  "镜湖舞者",
  "折镜",
  "双腿展开冰刃，左右变向在旧位置留下冰像",
  "冰像列成镜阵，延迟重复主机上一次攻击"
 ],
 [
  "暴雪白鹭",
  "涡扇",
  "羽片沿外弧回旋，减慢靠近的敌群",
  "两翼合成雪眼，绕目标走可让风暴边缘持续命中"
 ]
];
const formNames=['破门战犀','四足钢狮','反击重坦','赤焰飞龙','灼轮战车','沸腾要塞','蜂巢空母','长针突击机','蜂群炮台','闪电战隼','前掠刀锋','双涡截击机','双轨掘进车','穿山重钻','链节地龙','震地桩机','轰鸣重钟','铁拳巨兽','六足织蛛','剪刃猎蛛','引雷飞梭','冰脊狙击机','霜羽白鹭','极夜雪轮'];
const districts=[
// district, chief, required, depth, key color, ground, interaction, modification, warning
['旧城巷','彩楼醒狮',[],0,'#ffab50','#283549','机修铺','电弧线圈','横移躲扑击，撞停后攻击弱点'],
['铁厂区','铸山龟',[0],1,'#ff7040','#422f36','磁选门','熔芯','沿熔浪的缺口穿过'],
['货港','龙门铁螯',[0],1,'#33e5e6','#173848','卸货区','吊索扣','纵向退出合钳，留意吊箱'],
['信号塔','天线飞碟',[1],2,'#ad99ff','#252347','消波环','折波板','绕行避开旋转扫描线'],
['晶脉矿坑','折光晶后',[2],2,'#ee88f6','#3c284a','矿车站','晶棱','进入棱镜之间的空隙'],
['风蚀戈壁','砂海螺王',[3,4],3,'#ffc770','#614637','风车站','砂轮','引向岩壁，躲开补踏再反击'],
['茶山索道镇','云岭茶鹤',[5],4,'#97eb88','#284440','茶筐栈','归羽','从羽阵的间隙转向'],
['峡湾船厂城','破冰霜鳐',[5],4,'#80daff','#1c3952','焊台','冷凝阀','避开交错的冰裂纹'],
['巨蕈林谷','千伞菌巢',[6],5,'#e595f0','#3e3052','菌舱','孢子囊','绕开慢弹，离开孢子圈'],
['冻湖驿站','冻湖镜鲸',[7],5,'#b0faff','#365369','巡救亭','镜冰','横穿光束，别回到原位'],
['天穹发射场','轨道闸门巨像',[8,9],6,'#ffb057','#292f43','检修台','级间点火','进出双环，躲开横扫'],
['海底封锁城','吞潮灯鲛',[10],7,'#60ffce','#0d2d45','水闸','深潮脉冲','向内避开外圈，再撤出灯芯']];
const addons=[
['追猎弹巢','导弹舱','锁定器','齐射追踪导弹'],['散射弹巢','导弹舱','分流器','分裂扇形弹幕'],
['跟随炮','浮游炮','锁定器','肩炮狙击弱点'],['双极炮','浮游炮','电容','电弧连锁追兵'],
['双刃轮','切轮','分流器','两枚回旋刃'],['索链轮','切轮','牵引索','旋切近身目标'],
['脉冲雷','布雷器','电容','沿途爆破减速'],['连环雷','布雷器','牵引索','连续布下双雷']];
addons.push(
 ['白霜叉','冷凝管','分叉阀','分叉冰矛贯穿减速'],
 ['冰棺','冷凝管','压缩阀','冻结目标周围一圈'],
 ['反物质钩','磁轨','牵引索','拉近远敌并震晕'],
 ['磁暴井','磁轨','电容','聚拢一群敌人'],
 ['日冕枪','日光镜','聚焦镜','射出穿透热束'],
 ['熔岩犁','日光镜','散热鳍','在前方铺设火带'],
 ['残影镖','相位翼','折返片','向身后投出回旋镖'],
 ['影分身','相位翼','记忆体','上一处脚印同步射击']
);
// [matching chip, new casting, replacement behavior]
const recipes=[
 [5,'万蜂归巢','六枚蜂弹分猎，命中追击最近目标'],
 [0,'碎星风暴','全向齐射十二枚贯穿弹'],
 [3,'贯日重轨','一线贯穿，命中爆开破甲弹片'],
 [9,'雷神导网','电流串联五敌，末端引爆'],
 [7,'血月双环','双向回旋，返回时沿途爆裂'],
 [1,'巨锚绞盘','牵引周围敌人后向外震击'],
 [2,'寒潮矩阵','冰雷沿三个方向扩散冻结'],
 [4,'堡垒雷区','脚下连爆，炸出短时火力护盾'],
 [0,'极地霰炮','冰矛命中后再裂出冰刺'],
 [3,'零度葬钟','冻结群体，处决低血量杂兵'],
 [1,'猎龙钩','钩飞小怪，沿牵引线反复切割'],
 [9,'黑洞引擎','持续吸附，坍缩爆炸'],
 [8,'三棱烈阳','三道贯穿热束交叉扫射'],
 [6,'火山喷口','熔岩带末端喷出扇形焰浪'],
 [7,'时空回刃','前后连掷，错位回旋收割'],
 [5,'幽灵编队','两处残影从侧翼发射追踪弹']
];
const familyTips=['追踪导弹','穿甲弹','回旋刃','近身雷','寒冰矛','磁力束','热射线','身后飞镖'];
const isForge=(g,i)=>g.integrated===i||g.trip?.scoutGun===i&&g.trip.ruins?.[2].done||!!g.chips?.includes(recipes[i]?.[0]);
const partName=(g,i)=>isForge(g,i)?recipes[i][1]:addons[i][0];
const finishers=[
 ['盾墙齐出','两面巨盾交叉折返'],['火龙吐息','近距离三股火焰穿透'],['蜂王锁杀','一轮六枚追踪导弹'],['雷霆折跃','连电沿敌群跳跃四次'],
 ['三轴掘进','三钻分路穿刺再折返'],['余震锻锤','重击沿敌阵传播三段'],['剪影双梭','从上一落脚点反向织线'],['暴雪翎','五羽贯穿，命中溅冰']
];
const endMods=[['全弹解放','主机专属攻击'],['天翔翼架','移动提速 18%，冲刺终点发射冰羽'],['猎蛛足架','踏出震波，周期性击退近敌']];
const syncArms=[
 ['破阵齐射','冲刺结束，双超武同时加射一轮','冲刺触发'],
 ['伏击阵列','移动后停稳半秒，双超武同时加射一轮','停步触发']
];
function craftPreview(g,k,id){
 if(k==='add'&&isForge(g,id))return id;
 if(k==='circuit'&&!g.chips.includes(id))return g.arm.find(i=>recipes[i][0]===id)
}
function kitList(g){
 const rows=[],add=(type,id,name,desc)=>rows.push([type,id,name,desc]);
 add('core',g.calibration??0,rigs[g.m][0]+' · '+rigs[g.m][1],rigs[g.m][6]+(g.calibration==null?'':' · '+['轻量','重甲','快装'][g.calibration]));
 if(tandemTip(g))add('add',g.arm[0],'联装 · '+(tandemInfo(g)?.[2]||'搭档图纸'),tandemTip(g));
 if(g.proto!=null){const r=prototypes[g.proto];add('proto',g.proto,r[0]+(g.recast?' · 改铸':''),r[1]+'。'+(g.recast?'已改铸':'冲撞金色工场改铸')+' · '+r[2])}
 if(g.runes?.length)add('link',g.runes[0],linkInfo(g)[0],linkInfo(g)[1]+'。已发动 '+(g.linkProcs||0)+' 次');
 if(g.route>=0)add('evo',g.route,routes[g.route][0],routes[g.route][2]+'。'+routes[g.route][3]);
 if(g.trip.hunt?.found)for(let i=0;i<g.trip.hunt.found;i++){const h=g.trip.hunt;add('vault',i,searchLoot[i][0],i===0?'火力 +35% · 剩余 '+max(0,Math.ceil((h.hot-g.frame)/60))+' 秒':i===1?'护盾剩余 '+h.shield+' 层':searchLoot[i][1])}
 if(g.trip.scoutGun!=null){
   const id=g.trip.scoutGun;add(isForge(g,id)?'forged':'add',id,'军械库 · '+partName(g,id),isForge(g,id)?recipes[id][2]:addons[id][3])
 }
 if(g.trip.ruins?.[1].done)add('circuit',7,'驿站 · 冰轨','冲刺后沿途减速敌人，普通冲刺冷却缩短至 2.5 秒');
 if(g.payload!=null)add('payload',g.payload,...refitKits[g.payload]);
 if(g.ultimate!=null)add('ultimate',g.ultimate,refitSupers[g.ultimate][0],refitSupers[g.ultimate][1]+' · 每15秒');
 if(g.syncMode!=null)add('sync',g.syncMode,syncArms[g.syncMode][0],syncArms[g.syncMode][1]+'。每 18 经验装填一次。已发动 '+(g.syncShots||0)+' 次');
 if(g.stance!=null)add('stance',g.stance,g.stance===0?finishers[g.m][0]:endMods[g.stance][0],g.stance===0?finishers[g.m][1]:endMods[g.stance][1]);
 if(g.half>=0)add('half',g.half,addons[g.half*2][1]+' · 前件',familyTips[g.half]+' → '+addons[g.half*2][0]+' / '+addons[g.half*2+1][0]);
 for(const i of g.arm){
   const [c,name,desc]=recipes[i],a=addons[i][0],b=circuits[c][0];
   add(isForge(g,i)?'forged':'add',i,partName(g,i),isForge(g,i)?a+' ＋ '+b+' · '+desc:addons[i][3]+'。配 '+b+' → '+name)
 }
 for(const i of g.grafts)add('graft',i,graftBook[i][0]+' '+['','Ⅰ','Ⅱ','Ⅲ'][g.ranks[i]],graftBook[i][1]);
 if(g.grafts.length===2)add('graft',g.grafts[1],graftName(g.grafts),kitEffect(g.grafts)+'。'+drives[driveKind(g.grafts)][1]);
 for(const i of g.chips)add('circuit',i,chipLabel(g,i),circuits[i][1]+(g.tuned.includes(i)?'。'+upgrades[i]:''));
 for(const [i,n] of (g.perks||[]).entries())if(n)add('boost',i,['火力校准','极速装填','装甲扩容','灵巧步态','高效储能'][i]+' ×'+n,'本局强化');
 if(g.trait>=0)add('perk',g.trait,...traits[g.trait].filter(x=>typeof x==='string'));
 if(g.mod)add('boost',0,districts[g.d][7],mods[g.d]);
 if(g.trip.chip>=0)add('vault',min(2,g.trip.chip),...(g.trip.chip===3?districtKits[g.d]:expeditionGear[g.trip.chip]));
 if(g.uplink?.done)add('boost',4,'空袭信标','每 10 秒空袭 · 已发动 '+(g.airShots||0)+' 次');
 if(g.trip.sites.some(p=>p.k==='guard'&&p.done))add('boost',0,'守卫仓','全武器伤害 +10%');
 return rows
}
const mods=['飞弹与主机之间出现切割电弧','每五次命中留下一团火','牵引附近的小怪','弹体弹向第二个目标','每四次命中分裂光束','弹体额外贯穿一个目标','定期射出回旋羽刃','冰霜命中扩散减速','击杀留下减速区','从之前的脚印发射副弹','过载结束向外震击','过载时发出三束浪刃'];
const traits=[['备用方案',30,'每局多一次重选'],['磁吸校准',30,'经验吸附范围 +10%'],['应急焊补',45,'首次低于 25% 装甲时修复 10 点']];
const coatings=['原厂','醒狮','菌谷','霜湖','星轨','深海','暮紫','焰霞'];
const hue=[0,155,265,330,85,308,52,179];
const thresholds=[0,6,16,32,52,76,104,136,172,212,256,304,356,412,472];
// Salvaged guns share an ID between the carrier, draft, hardpoint and projectile.
const graftBook=[
 ['赤炉炮','榴弹在命中处爆炸','#ff9952','赤炉'],
 ['雷叉','电矛贯穿三体，跳向邻敌','#6ff3ff','雷叉'],
 ['霜棘','双发冰锥减速敌群','#96baff','霜棘'],
 ['蜂巢','三枚微型导弹自动追敌','#ffda62','蜂巢']
];
const graftPairs={
  1:['雷火引爆','闪电跳过三敌，每跳引爆'],
  2:['冰壳碎裂','冻结一圈敌人，射出八片碎冰'],
  3:['蜂群轰炸','分裂出四枚追踪燃烧弹'],
  6:['极寒电网','电流在五敌间传递并冻结'],
  7:['雷暴蜂群','三枚追踪弹各自放出闪电'],
 11:['冰蜂围猎','发射六枚自动追敌的冰刺']
};
const pairKey=(i,j)=>min(i,j)*4+max(i,j);
function graftName(parts){
 if(!parts?.length)return '';
 return parts.length===1?graftBook[parts[0]][0]:graftPairs[pairKey(...parts)][0]
}
function fittedLabel(g){
 if(!g.grafts?.length)return '';
 const names=g.grafts.map(i=>graftBook[i][3]+['','Ⅰ','Ⅱ','Ⅲ'][g.ranks[i]]).join(' + ');
 return names+(g.grafts.length===2?' · '+graftName(g.grafts):'')
}
const circuits=[
 ['碎星弹匣','每击破 8 敌，从残骸射出一圈弹片','击杀触发'],
 ['冲锋布雷','每次冲刺在起点与终点各引爆一次','冲刺触发'],
 ['续燃协议','合体每击破 6 敌延长 0.5 秒，上限 3 秒','过载续航'],
 ['破甲针','同一敌人每受 6 次命中，追加 42 点伤害','集中火力'],
 ['熔断保险','装甲首次跌破一半，震退近敌并修复 20 点','濒危自救'],
 ['追猎矩阵','冲刺结束后，向周围敌人发射四枚导弹','冲刺触发'],
 ['薄壁反应堆','全武器伤害 +35%，受到伤害 +40%','危险改装'],
 ['超频传动','移速降低 15%，冲刺冷却缩至 2 秒','危险改装'],
 ['双倍供弹','副武器和移植炮射速 +50%，主武器射速降低 20%','危险改装'],
 ['收割电容','常态每击破 10 敌，过载充能 +5','击杀触发']
];
const upgrades=['改为每击破 5 敌，炸出一圈弹片','起点与终点的爆破半径增加 50%','改为每击破 4 敌延长 0.5 秒','改为每 4 次命中追加 42 点伤害','重新上膛，触发时修复 40 点装甲','冲刺结束发射八枚导弹','保留易伤，额外提高 25% 全武器伤害','恢复因超频损失的移动速度','恢复因供弹损失的主武器射速','常态每击破 10 敌，过载充能 +9'];
function chipLabel(g,id){return circuits[id][0]+(g.tuned?.includes(id)?'Ⅱ':'')}
// Combat arithmetic uses the same operations in the browser, WeChat and Node.
// Reduce to [-pi/4, pi/4] before evaluating the even/odd power series.
function unitWave(a,phase){
 const q=Math.round(a*(2/Math.PI)),x=(a-q*1.5707963267948966)-q*6.123233995736766e-17;
 const n=(q+phase)&3,t=x*x;
 const v=n&1
   ?1-t*(1/2-t*(1/24-t*(1/720-t*(1/40320-t*(1/3628800-t*(1/479001600-t*(1/87178291200-t/20922789888000)))))))
   :x*(1-t*(1/6-t*(1/120-t*(1/5040-t*(1/362880-t*(1/39916800-t*(1/6227020800-t*(1/1307674368000-t/355687428096000))))))));
 return n>=2?-v:v
}
function bearing(y,x){
 const a=Math.abs(x),b=Math.abs(y);
 if(!b)return x<0?Math.PI:0;
 if(!a)return y<0?-Math.PI/2:Math.PI/2;
 // Two half angles bound the series argument by tan(pi/16).
 let z=b>a?a/b:b/a;
 z/=1+Math.sqrt(1+z*z);z/=1+Math.sqrt(1+z*z);
 const t=z*z;
 let h=4*z*(1-t*(1/3-t*(1/5-t*(1/7-t*(1/9-t*(1/11-t*(1/13-t*(1/15-t*(1/17-t*(1/19-t*(1/21-t/23)))))))))));
 if(b>a)h=Math.PI/2-h;
 if(x<0)h=Math.PI-h;
 return y<0?-h:h
}
const TAU=Math.PI*2, min=Math.min,max=Math.max,cos=a=>unitWave(a,1),sin=a=>unitWave(a,0),rand=Math.random,clamp=(n,l,h)=>min(h,max(n,l)),len=(x,y)=>Math.sqrt(x*x+y*y),dist=(a,b)=>len(a.x-b.x,a.y-b.y),angle=(a,b)=>bearing(b.y-a.y,b.x-a.x),diff=(a,b)=>bearing(sin(a-b),cos(a-b)),pad=x=>String(x).padStart(2,'0'),clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60)),nice=t=>clock(t)+'.'+pad(Math.floor(t*100+.001)%100);
const D=34, LIMIT=1020;
function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function makeCode(d,m,seed){return 'A'+d.toString(16).toUpperCase()+m+'-'+seed.toString(36).toUpperCase().padStart(7,'0')}
function parseCode(s){let v=/^A([0-9AB])([0-7])-([A-Z0-9]{7})$/.exec(s.trim().toUpperCase());if(v&&parseInt(v[3],36)<4294967296)return [parseInt(v[1],16),+v[2],parseInt(v[3],36)]}
const R=1/60;
function buildMapLegacy(d,seed){
 const walls=[],rng=seeded(seed+777),size=220+(d%3)*15;
 for(let i=-4;i<=3;i++)for(let j=-4;j<=3;j++){
  const x=(i+.5)*size,y=(j+.5)*size;
  if(rng()<.19||Math.abs(x)>940||Math.abs(y)>940)continue;
  const w=68+rng()*42,h=55+rng()*43;
  walls.push({x:x-w/2,y:y-h/2,w,h,id:Math.floor(rng()*8)})
 }
 return walls
}
function collision(x,y,r,w){return (x-clamp(x,w.x,w.x+w.w))**2+(y-clamp(y,w.y,w.y+w.h))**2<r*r}
function lineDist(o,p,q){const x=q.x-p.x,y=q.y-p.y,f=clamp(((o.x-p.x)*x+(o.y-p.y)*y)/(x*x+y*y||1),0,1);return len(o.x-p.x-f*x,o.y-p.y-f*y)}
function segment(p,q,w){
 let l=0,h=1;
 for(let k of ['x','y']){let a=w[k],b=a+(k==='x'?w.w:w.h),v=q[k]-p[k]; if(!v){if(p[k]<a||p[k]>b)return false;continue}
 let t=(a-p[k])/v,u=(b-p[k])/v;l=max(l,min(t,u));h=min(h,max(t,u));if(l>h)return false}
 return true
}



// Prototype hardpoint and two linked modules. All identifiers are save stable.
const prototypes=[
 ['巷战弹珠','钢球撞墙弹射，第三次撞击爆破','撞墙迸出两枚飞刺','#ffbe60'],
 ['缝城钉枪','走动布钉，绕回首钉收网，超时逐段放电','收网后留下高压雷区','#6bffdd'],
 ['吞星炉','吸拢前方敌群，延时坍缩爆破','坍缩后向外推出冲击波','#d999ff'],
 ['镜面回旋锯','掷出双锯，移动可改变回收轨迹','回程锯命中时溅射冰刺','#8deaff'],
 ['巡游灯笼','每隔数秒向侧后方发射两盏追猎灯','灯弹落点埋下火种','#ff865d'],
 ['冰脊列车','向前依次升起五段冰墙，切断追兵','冰脊末端向两侧分叉','#71caff'],
 ['折光棱镜','射中首敌，折向最近两名敌人','折射终点碎成环形弹幕','#ffe89a'],
 ['留影炮台','连续移动留下残像，停步令残像齐射','残像改用追踪弹并增至三座','#bcafff']
];
const localPrototype=[0,2,1,6,6,3,4,1,2,5,7,3];
const links=[
 ['霜印','冻住目标周围的追兵','#7bedff'],
 ['热熔','留下持续燃烧的熔池','#ff8657'],
 ['引力','将敌群拉向同一点','#d294ff'],
 ['电弧','跳向近处三名敌人','#78ffce'],
 ['蜂群','分裂三发追踪蜂弹','#ffd075'],
 ['刃环','刀刃穿过目标飞回机体','#f8afd4']
];
const duets={
 1:['冰火沸腾','先冻结，再点燃脚下并炸开冰壳'],
 2:['冰川陷阱','聚拢敌群，冰封后向外炸出冰锥'],
 3:['超导雷暴','电弧跳过五敌，每次跳跃冰封附近敌人'],
 4:['霜蜂围猎','追踪蜂弹命中后展开冰区'],
 5:['碎冰返航','回旋刃返程击中霜印会炸出冰锥'],
 12:['熔核坍缩','吸入附近火池和地雷，转为一次大爆炸'],
 13:['电焊火花','沿连锁电弧逐个点燃敌人脚下'],
 14:['萤火蜂巢','追踪蜂命中时留下短时火池'],
 15:['赤轮车辙','回旋刃飞回途中铺出两道火带'],
 23:['磁暴牵引','电弧沿途把敌群拉向每个跳点'],
 24:['蜂群黑洞','蜂弹落地拉拢追兵，形成小型引力井'],
 25:['锯齿风眼','先聚怪，再从风眼飞出四枚折返锯'],
 34:['带电蜂群','蜂弹命中后放电到相邻敌人'],
 35:['双刃电缆','双刃折返并与机体连成切割电网'],
 45:['归巢母舰','锯刃开始折返时放出追踪子机']
};
const duetKey=(i,j)=>min(i,j)*10+max(i,j);
function linkInfo(g){
 const a=g.runes||[];
 return a.length===2?duets[duetKey(...a)]:links[a[0]]
}
function protoCards(g){
 const pinned=localPrototype[g.d],a=prototypes.map((_,i)=>i).filter(i=>i!==pinned);
 const rand=draftRoll(g.seed+71*g.d+37*g.m);
 return [pinned,...[0,1].map(()=>a.splice(Math.floor(rand()*a.length),1)[0])].map((id,i)=>
 ['proto',id,prototypes[id][0],prototypes[id][1],['本区推荐 · 移速 +5%','重装 · 装甲 +8','快装 · 主炮间隔 −6%'][i]])
}
function linkCards(g,lv){
 const first=g.runes?.[0],pool=links.map((_,i)=>i).filter(i=>i!==first);
 const rnd=draftRoll(g.seed+g.m*77+lv*373+g.rerolled*883+(g.proto||0)*143);
 return [0,1,2].map(()=>{
   const i=pool.splice(Math.floor(rnd()*pool.length),1)[0],a=links[i],v=first==null?a:duets[duetKey(first,i)];
   return ['link',i,v[0],v[1],first==null?'命中蓄能 · 冲刺加速':links[first][0]+' ＋ '+a[0]+' · 双重共鸣']
 })
}
function nextAssembly(g){
 if(g.level===15)return g.patches<3?'再拿 '+max(0,g.req-g.xp)+' 经验 · '+refitTitles[g.patches]:'决战指令 · '+(refitSupers[g.ultimate]?.[0]||'改造完毕');
 const n=g.arm.filter(i=>isForge(g,i)).length,need=g.arm.filter(i=>!isForge(g,i));
 if(need.length&&g.chips.length===4)return '芯片已满 · 保留现有组合，升级已装芯片';
 if(need.length){
   const a=need[0],c=recipes[a][0];
   return '找 '+circuits[c][0]+' → '+(need.length>1&&recipes[need[1]][0]===c?'一芯双进化':recipes[a][1])
 }
 if(g.half>=0)return '下次组装 · '+[0,1].map(n=>addons[2*g.half+n][0]).join(' / ');
 if(g.level<2)return '2 级选择实验武器 · 首件独立挂载';
 if(g.level<3)return '3 级选择机体进化';
 if(!n)return '4 级起选择武器前件';
 if(n<2)return '8 级起装第二门副武器';
 if(g.level<12)return '12 级更换底盘 · 15 级可选双炮联动';
 if(g.level<15)return '15 级可选破阵齐射或伏击阵列';
 return g.syncMode!=null?syncArms[g.syncMode][0]+' · '+(g.xp>=g.syncGoal?'已装填':'还差 '+(g.syncGoal-g.xp)+' 经验'):'双超武就绪 · 可继续探索街区'
}


// One pair shares a mount. Recipe IDs stay stable for existing saves.
const arsenalII=[
 ['撞城钉','液压桩架','重锤','把目标打向墙壁，撞墙爆震',3,'拆楼机','击飞沿途撞伤敌群，撞墙碎甲爆裂'],
 ['蜂巢磁雷','液压桩架','磁簇','黏附磁雷，冲刺可提前引爆',1,'连锁殉爆','磁雷爆开再散射六枚穿片'],
 ['虎口霰炮','转膛框','阔口','近射五发，贴身弹丸加伤',8,'焚风扇','九发扇射，近身铺火'],
 ['三拍手枪','转膛框','连发','三次点射分别寻找新目标',5,'蜂王点名','五次追踪，末发引爆锁定点'],
 ['切墙轮','棘轮臂','轮刃','锯盘遇墙折返再切割',0,'分裂滚刀','每次撞墙沿反射方向甩出双刀'],
 ['拖网枪','棘轮臂','锚爪','拉回目标，绳索割伤沿线敌人',6,'收网绞盘','拖拽整群，靠近机体时压碎'],
 ['巡轨锯','离心机','环锯','锯盘绕身扫过两圈',7,'双星磨盘','两把对旋锯盘交替收缩扩张'],
 ['聚光镜','离心机','透镜','短暂停步可把细光束聚成重炮',4,'日珥棱镜','停步重炮在目标处分叉折射'],
 ['废铁抛射器','回收炉','压块','击杀蓄废铁，越多砸得越猛',9,'流星熔炉','消耗废铁后沿落点铺出熔池'],
 ['窃频器','回收炉','天线','干扰敌方预警，冲刺穿入可反击',5,'叛变电台','接管预警并向敌群发射追踪弹'],
 ['地层鼓','震源桩','鼓膜','震波由近及远依次击打三圈',2,'逆震潮','外圈折返再向内扫两圈'],
 ['雷花弹','震源桩','弹仓','在敌人周围布三枚感应雷',1,'雪崩雷场','五枚感应雷起爆后铺设冻区'],
 ['架线器','市电匣','电极','落下电极，移动拉出带电绊线',7,'三相输电','再连接前一根电极组成三角电网'],
 ['焊墙车','市电匣','焊枪','横向火墙持续向前推移',2,'钢水闸门','两壁相向合拢，留下一道火线'],
 ['寄生工蜂','黑匣翼','机蜂','给敌人打标，击杀后残骸自动开炮',0,'蜂房孵化器','残骸炮每轮发出三枚追踪弹'],
 ['延迟快门','黑匣翼','计时器','标记落点，延迟再炸一次',6,'时差囚笼','拉回逃离落点的敌人，追加第二次爆炸']
];
for(const r of arsenalII){addons.push(r.slice(0,4));recipes.push(r.slice(4))}
familyTips.push('液压冲击','近战速射','锯轮锚爪','绕身切割','回收反击','震波阵地','移动封锁','击杀接力');
const refitKits=[
 ['弹壳回收','每击破 12 台，从残骸向外射出钢针'],
 ['疾行雪橇','冲刺起点和终点留下冰风暴'],
 ['驻停电枢','站稳半秒后每秒电击最近两敌'],
 ['盾裂反应','受伤后释放冲击波并推开敌群'],
 ['超载布雷','合体期间移动时沿路埋雷'],
 ['狙击校正','连续命中同一目标 8 次追加穿甲爆破'],
 ['焊接无人机','每拾取 30 经验治疗 4 点并发射飞弹'],
 ['借力打力','完美闪避后副炮全部立即装填']
];
const refitSupers=[
 ['天坠','向附近精英优先投下三轮重击'],
 ['闪刃','从机体向外扫射十二道穿透刃'],
 ['磁暴','吸附附近敌人，再冻结震碎'],
 ['环城','六座炮台向中心连射封街'],
 ['霜径','沿行进方向铺满冻结地雷'],
 ['追命','连续点杀八个目标，末击爆破'],
 ['天幕','接管敌方预警，补盾并发射旋弹'],
 ['审判','火墙十字推进，夹击前方目标']
];


const cityMemories=[
 '停电的那一晚，九盏灯照着人群穿过后巷。最后一盏，挂在撤离队尾的机甲上。',
 '炉底封着一枚手印。最后一班工人把护甲熔成了渡桥。',
 '船舱里还压着旧船票。收件地址是海面下的一座城。',
 '天线一直在接收同一段电波。信号传来的方向，是茶山。',
 '矿工在晶体里藏了一个八音盒，凿开石壁，整座矿场都听见了。',
 '风车倒转三圈，沙子下面露出一条早已消失的铁道。',
 '茶楼老板每天给山下发一次报平安的电波，哪怕从未收到回音。',
 '引航员烧光最后一桶油之前，把灯塔改接到了机甲电池上。',
 '母树的光沿菌丝传到城里。那些停电后仍亮着的路灯，原来是花。',
 '方舟里的种子还在休眠。温度一升高，雪地就会冒出第一片叶子。',
 '飞船的坐标没有指向星空。它要去接回海底的幸存者。',
 '水母的触须下，数千盏窗灯依次亮起。回程的船票终于有了用处。'
];
function memoryLabel(d){
 const n=profile.ruinBook?.[d]||0;
 return lostPlaces[d][0]+(n?' · 秘藏 '+(n-1)+'/3':' · 未收复')
}


// Each matched frame has two final weapons per side. The input drives the joint attack.
const tandemPlans=[
 [0,15,'蜂群接力','跑动追击','标记首敌，蜂弹追击，击破留炮台','#ffd56b'],
 [1,14,'交错电门','跑后急停','双肩放电，移动拉出三角电网','#74deff'],
 [2,5,'磁暴绞盘','冲刺收刀','拉拢敌群，双锯贴身对旋','#db9bff'],
 [3,13,'断层雷道','跑动布雷','震波从脚印追至脚下，沿途埋雷','#ffbe69'],
 [4,6,'冰汽爆破','跑后急停','定点封冻，延迟点火引爆冰壳','#8befff'],
 [7,9,'镜巷夹击','冲刺换位','原地留下残影，前后夹射','#96ddff'],
 [8,10,'碎城弹仓','冲刺破墙','双重撞钉，撞墙溅射回旋锯盘','#ff985f'],
 [11,12,'熔炉星环','击破蓄能','熔渣化锯绕身，向外迸射火星','#ffba68']
];
const planIndex=familyTips.map((_,i)=>tandemPlans.findIndex(p=>p[0]===i||p[1]===i));
const actionTypes=[0,1,2,0,1,2,2,3];
function actionType(id){return actionTypes[id]}
const jointModes=[
 ['蜂巢 · 标记击破留炮台','弹雨 · 扇射后定点轰炸'],
 ['电网 · 旧脚印拉三角网','推墙 · 横向电墙向前扫'],
 ['双锯 · 吸附后贴身旋切','磁轨 · 吸附后贯穿齐射'],
 ['雷径 · 脚印依次埋雷','雷堡 · 脚下三雷封路'],
 ['冰爆 · 冻结后引燃冰壳','冰棱 · 扇形冰刺贯穿'],
 ['镜像 · 留影炮台夹攻','回射 · 残影发射追踪弹'],
 ['破壁 · 锯盘撞墙反弹','冲锤 · 撞钉后震波追击'],
 ['星环 · 旋锯向外喷火','熔井 · 引力井持续聚敌']
];
function offerText(g,k,id,desc,plan){
 if(k==='half'){
   if(!g.arm.length)return halfTip(id);
   if(plan)return desc+' · '+plan[4];
   return '可组装'+desc
 }
 if(k==='add'&&plan)return jointModes[planIndex[id>>1]][id&1]+'。'+desc;
 return desc
}
function jointMode(g){return jointModes[planIndex[g.arm[0]>>1]][g.arm[1]&1]}
function riskPlan(i){return actionType(i)===1||actionType(i)===2}
function approachTip(i){
 return ['跑动蓄能','跑后松手 0.3 秒','松手再推冲刺','击破 8 敌'][actionType(i)]
}
function halfTip(i){
 const id=planIndex[i],p=tandemPlans[id];
 return p[2]+' · '+approachTip(id)+'，搭配'+addons[partnerOf(i*2)*2][1]
}
function partnerOf(id){
 const family=id>>1,p=tandemPlans[planIndex[family]];
 return p[0]===family?p[1]:p[0]
}
function tandemPreview(g,k,id){
 if(g.arm.length!==1||k!=='add'&&k!=='half')return;
 if(partnerOf(g.arm[0])===(k==='half'?id:id>>1))return tandemPlans[planIndex[g.arm[0]>>1]]
}
function tandemInfo(g){
 if(g.joint)return tandemPlans[g.joint.id];
 if(g.arm.length>=2&&partnerOf(g.arm[0])===(g.arm[1]>>1))return tandemPlans[planIndex[g.arm[0]>>1]]
}
function tandemHint(g){
 const p=tandemInfo(g);
 if(!p)return '';
 return p[2]+' · '+p[3]+'　'+(g.comboCount||0)+' 次'
}
function tandemTip(g){
 const p=tandemInfo(g);
 if(p){
   const i=planIndex[g.arm[0]>>1];
   return tandemHint(g)+'。'+jointMode(g)+'。'+approachTip(i)+(riskPlan(i)?'，挡伤反击并存破甲弹。贴敌或迎预警时双炮追射':'')
 }
 if(g.arm.length!==1||g.half>=0||g.level>=15)return '';
 const a=g.arm[0],t=tandemPlans[planIndex[a>>1]];
 return '第二门选 '+addons[partnerOf(a)*2][1]+' → '+t[2]+' · '+t[3]
}


function planGoal(r,records){
 const start=r.arm.length?planIndex[r.arm[0]>>1]:(r.d+r.m)%tandemPlans.length;
 for(let offset=0;offset<tandemPlans.length;offset++){
   const id=(start+offset)%tandemPlans.length;
   if((records?.[id]||0)<3)return id
 }
 return (start+1)%tandemPlans.length
}
function planRoute(id){
 const [a,b]=tandemPlans[id];
 return addons[2*a][1]+' ＋ '+addons[2*b][1]
}
function planRecord(book,id){
 const n=book?.[id]||0;
 return n>=3?'已掌握 · 最高 '+n+' 次':'主动触发 '+n+'/3'
}
