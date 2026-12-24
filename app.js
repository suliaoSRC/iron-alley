'use strict';
const $=id=>document.getElementById(id),page=$('screen'),stage=$('stage'),render=new Renderer(stage),KEY='alley.fusion.1',CK=KEY+'.run';
let game=null,mode='load',stick=null,input={x:0,y:0},keys=new Set,stashed=null,saveOK=true,soundCtx,lastSound=0,toastID,chosen=0,code='',record=null;
const initProfile={clear:[],mech:0,zone:0,cash:0,paints:[0],paint:0,traits:[],trait:-1,book:[],gear:[],mods:[],keeps:[],ruinBook:{},log:[],lastID:'',last:null,settings:{sound:true,music:true,shake:true,low:false}};
function read(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{saveOK=false;return null}}
const profile=Object.assign({},initProfile,read(KEY)||read(KEY+'.prev')||{}),settings=profile.settings;
function toast(t){$('toast').textContent=t;$('toast').style.display='block';clearTimeout(toastID);toastID=setTimeout(()=>$('toast').style.display='none',2300)}
function storeLocal(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));saveOK=true}catch{if(saveOK)toast('本机存储不可用，进度暂存在内存');saveOK=false}}
function save(){storeLocal(KEY+'.prev',read(KEY));storeLocal(KEY,profile)}
function autoSave(){
 if(!game||game.challenge||game.result)return;
 stashed=game.snapshot();storeLocal(CK,stashed)
}
function drop(){stashed=null;storeLocal(CK,null)}
function resetInput(){stick=null;keys.clear();input.x=input.y=input.released=0}
function releaseStick(){
 const ready=mode==='play'&&game&&!game.dash&&!game.dashWait&&len(input.x,input.y)>.36;
 resetInput();if(ready)input.released=game.frame
}
let topPx=0,botPx=0;
function insets(){let el=document.createElement('div');el.style.cssText='position:absolute;visibility:hidden;padding-top:var(--top);padding-bottom:var(--bottom)';$('app').appendChild(el);let style=getComputedStyle(el);topPx=parseFloat(style.paddingTop)*390/stage.clientWidth||0;botPx=parseFloat(style.paddingBottom)*390/stage.clientWidth||0;el.remove()}
function safeTop(){return topPx}
function safeBottom(){return botPx}
function wake(){if(!settings.sound)return;try{soundCtx??=new (window.AudioContext||window.webkitAudioContext)();if(soundCtx.state!=='running')soundCtx.resume()}catch{}}
function tone(hz=600,end=300,t=.075,vol=.035,type='sine',delay=0){
 if(!soundCtx||!settings.sound||document.hidden||(soundCtx.state==='suspended'&&!soundCtx.startRendering))return;
 let a=soundCtx,o=a.createOscillator(),v=a.createGain(),s=a.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(hz,s);o.frequency.exponentialRampToValueAtTime(end,s+t);
 v.gain.setValueAtTime(vol,s);v.gain.exponentialRampToValueAtTime(.0001,s+t);
 o.connect(v);v.connect(a.destination);o.start(s);o.stop(s+t+.01)
}
let beatFrame=-1;
function music(g){
 if(!settings.music||!settings.sound||!soundCtx)return;
 const n=Math.floor(g.frame/(g.bossIn&&!g.endless?12:15));if(n===beatFrame)return;beatFrame=n;
 const seq=[0,7,3,12,0,10,7,3,5,12,10,7,-2,5,3,7],f=110*2**((seq[n%16]+[0,0,-2,3][(n>>4)%4])/12);
 if(n%4===0)tone(100,37,.17,.07,'sine');
 if(n%2===0)tone(f*.5,f*.5,.38,.035,'triangle');
 if(n%4===3||g.active)tone(f*2,f*2,.25,.021,'sine');
 if(n%4===2)tone(1230,480,.05,.007,'square')
}
function chime(win=true){[0,1,2,3].forEach(i=>tone((win?330:230)*[1,1.26,1.5,2][win?i:3-i],win?750:110,.36,.06,'triangle',.09*i))}
const btn=(a,t,cl='',attr='')=>`<button class="${cl}" data-do="${a}" ${attr}>${t}</button>`;
const round=(a,n,lab)=>btn(a,icon(n),'round','aria-label="'+lab+'"');
function show(m,html){
 if(m!=='play'&&gameRAF){cancelAnimationFrame(gameRAF);gameRAF=0}
 mode=m;resetInput();$('pause').hidden=m!=='play';$('atlas').hidden=$('zoneTop').hidden=m!=='play'||!!game?.practice||!!game?.reprise;page.innerHTML=html;page.scrollTop=0
}
function sheet(name,html,foot='',back='home'){
 show('menu',`<section class="sheet"><header>${round(back,'back','返回')}<h2>${name}</h2><span class="tag right gold">${icon('token')} ${profile.cash} 券</span></header><div class="scroll">${html}</div>${foot}</section>`)
}
function dialog(m,html){show(m,`<section class="overlay ${m==='pick'?'offers':''}"><div class="dialog stack ${m==='pause'?'paused':['replay','result'].includes(m)?'recap':''}">${html}</div></section>`)}
function own(i){return i===0||profile.clear.includes(i)}
function openZone(i){return !districts[i][2].length||districts[i][2].some(k=>profile.clear.includes(k))}
function reward(i){return i===0?'醒狮涂装':i<8?'新机 · '+rigs[i][0]:coatings[i-6]+'涂装'}
const nav=[['map','战役'],['gear','机库'],['book','图鉴'],['flag','挑战'],['rank','排行']];
let mapReturn=null;
function home(){
 mapReturn=null;
 game=null;const d=profile.zone,m=profile.mech;
 show('home',`<div class="hero"><canvas class="keyart" aria-hidden="true"></canvas><div class="row full"><div class="brand"><i></i>IRON ALLEY</div><span class="right"></span>${round('sound',settings.sound?'sound':'mute','声音')+round('options','setting','设置')}</div>
 <div class="logo"><strong>铁巷</strong><b>合体突围</b></div>
 <div class="bottom">
 ${btn('map',`<img src="${modelImg(m,-1,1.18,profile.paint)}"><span><small class="mint">战役　${pad(profile.clear.length)} / 12</small><b>${pad(d+1)}　${districts[d][0]}</b></span><span class="right sub">${rigs[m][0]}　${icon('map')}</span>`,'mission row full')}
 ${btn(stashed?'resumeSaved':'start',(stashed?'继续战斗':'立即出击')+icon('next'),'primary deploy full')}
 <div class="nav">${nav.map(([k,t])=>btn(k,icon(k)+t)).join('')}</div></div></div>`)
 paintHome()
}
function paintHome(){
 const cv=page.querySelector('.keyart');if(!cv)return;
 const w=cv.clientWidth,h=cv.clientHeight,ratio=min(2,devicePixelRatio||1);
 if(!w||!h)return;
 cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);
 const c=cv.getContext('2d');c.scale(cv.width/w,cv.height/h);
 coverArt(c,w,h,page.querySelector('.logo').getBoundingClientRect().bottom-cv.getBoundingClientRect().top)
}
function duoGuide(g){
 const active=g?.runes||[];
 const pairs=Object.entries(duets).map(([k,v])=>{
   const a=Math.floor(k/10),b=k%10;
   return {a,b,v,n:Number(active.includes(a))+Number(active.includes(b))}
 }).sort((a,b)=>b.n-a.n);
 return '<div class="banner"><b>7 级安装 · 11 级合成</b><p>命中和击破蓄能，冲刺补半条。附近有目标时，蓄满自动发动。已持有的组合排在前面。</p></div>'+pairs.map(({a,b,v,n})=>
   '<div class="panel catalog"><img src="'+itemPreview('link',b)+'"><div><small style="color:'+links[a][2]+'">'+links[a][0]+' ＋ '+links[b][0]+(n===2?' · 已合成':n?' · 已有一件':'')+'</small><br><strong>'+v[0]+'</strong><p>'+v[1]+'</p></div></div>').join('')
}
function inventory(saved=false,tab=0){
 const g=saved?Run.revive(JSON.parse(JSON.stringify(stashed))):game;
 const rows=kitList(g),back=saved?'options':'backPause',act=saved?'savedKit':'kit';
 const imageFor=(k,i)=>'<img alt="" src="'+itemPreview(k,i,g.m,g.challenge?0:profile.paint)+'">';
 function cell(k,i,name,sub,cls=''){
   return '<div class="slot '+cls+'">'+imageFor(k,i)+'<div><b>'+name+'</b><small>'+sub+'</small></div></div>'
 }
 function gun(j){
   const i=g.arm[j];
   if(i==null)return '<div class="forgeRow vacant">'+(j===g.arm.length&&g.half>=0?cell('half',g.half,addons[2*g.half][1],'组装 '+addons[g.half*2][0]+' / '+addons[g.half*2+1][0]):'<span>＋　副炮位 '+(j+1)+'　·　'+(j?8:4)+' 级起可装配</span>')+'</div>';
   const [ch,n]=recipes[i],ok=isForge(g,i);
   return '<div class="forgeRow '+(ok?'made':'')+'">'+cell('add',i,addons[i][0],'副武器')+'<i>+</i>'+cell('circuit',ch,circuits[ch][0],g.integrated===i?'专用内置':ok?'已装':'缺少芯片',ok?'':'missing')+'<i>›</i>'+cell('forged',i,n,ok?'已进化':'待锻造',ok?'':'future')+'</div>'
 }
 let top='<div class="loadIndex"><b>'+rigs[g.m][0]+' · LV.'+g.level+'</b><small>伤害 ×'+g.damage.toFixed(2)+'　主炮射速 ×'+g.rate.toFixed(2)+'</small></div>';
 const rune=linkInfo(g);
 let main='<div class="fitting">'+cell(g.route>=0?'evo':'core',g.route>=0?g.route:0,g.route>=0?routes[g.route][0]:rigs[g.m][1],g.stance==null?'主机 · '+rigs[g.m][1]:g.stance?endMods[g.stance][0]:finishers[g.m][0])+cell(g.proto!=null?'proto':'core',g.proto??0,prototypes[g.proto]?.[0]||'实验武器',g.recast?'已改铸':g.proto!=null?'实验挂载':'2 级解锁')+'</div>';
 main+='<div class="nextPart">'+nextAssembly(g)+'</div>'+gun(0)+gun(1)+(g.arm.length>2?gun(2):'');
 if(tandemTip(g))main+='<div class="nextPart duetInfo">'+tandemTip(g)+'</div>';
 main+='<div class="rackline">芯片　'+g.chips.length+'/4<small>同名可强化　·　Ⅱ 级封顶</small></div><div class="chips">'+[0,1,2,3].map(j=>{
   const id=g.chips[j];return id==null?'<div class="empty">＋<small>空槽</small></div>':cell('circuit',id,circuits[id][0],g.tuned.includes(id)?'Ⅱ 强化':'Ⅰ')
 }).join('')+'</div>';
 main+='<div class="linkRow">'+(rune?'<b>'+g.runes.map(k=>links[k][0]).join(' ＋ ')+(g.runes.length>1?' → '+rune[0]:' · 11 级再选一枚')+'</b><p>'+rune[1]+'　已触发 '+(g.linkProcs||0)+' 次</p>':'7 级和 11 级安装共鸣模块')+'</div>';
 if(g.grafts.length)main+='<div class="fitting">'+g.grafts.map(id=>cell('graft',id,graftBook[id][0]+' '+['','Ⅰ','Ⅱ','Ⅲ'][g.ranks[id]],'精英移植')).join('')+'</div>';
 if(g.grafts.length===2)main+='<p>'+graftName(g.grafts)+' · '+drives[driveKind(g.grafts)][1]+'</p>';
 if(g.trip.power?.rentalUntil)main+='<p class="gold">'+districtKits[g.d][0]+' · 试用剩余 '+Math.ceil((g.trip.power.rentalUntil-g.frame)/60)+' 秒</p>';
 if(g.trip.chip>=0||g.mod)main+='<p class="gold">'+[g.trip.chip>=0?chipName(g.d,g.trip.chip):'',g.mod?districts[g.d][7]:''].filter(Boolean).join('　·　')+'</p>';
 const full=tab===1?rows.map(([k,i,name,desc])=>'<div class="panel catalog">'+imageFor(k,i)+'<div><strong class="'+(k==='forged'?'gold':'mint')+'">'+(k==='forged'?'超武 · ':'')+name+'</strong><p>'+desc+'</p></div></div>').join(''):'';
 const guide=tab===2?recipes.map(([ch,name,desc],i)=>'<div class="panel catalog">'+imageFor('forged',i)+'<div><strong class="'+(isForge(g,i)&&g.arm.includes(i)?'gold':'mint')+'">'+name+'</strong><p>'+addons[i][0]+' ＋ '+circuits[ch][0]+'</p><p>'+desc+'</p></div></div>').join(''):'';
 sheet('武器与道具','<div class="kitSheet">'+top+'<div class="tabs">'+['装配总览','道具详情','超武配方','双重共鸣'].map((n,j)=>btn(act+':'+j,n,j===tab?'selected':'')).join('')+'</div>'+(tab===1?full:tab===2?guide:tab===3?duoGuide(g):main)+'</div>',btn(saved?'resumeSaved':'play','继续战斗','primary'),back)
}
function options(){
 sheet('作战设置',`<div class="stack">
 ${stashed?btn('savedKit','查看上次战斗 · 武器与道具','primary'):btn('book:1','武器与道具 · 合成图鉴')}
 ${[['sound','声音总开关'],['music','战斗音乐'],['shake','命中震屏'],['low','节能画质']].map(([id,title])=>btn('toggle:'+id,title+'<span class="right mint">'+(settings[id]?'开':'关')+'</span>','row')).join('')}
 <div class="panel stack"><h3>操作说明</h3><p>按住屏幕拖动机甲，松手停下。自动瞄准和射击，靠近晶体升级。桌面也可用方向键或 WASD。</p><p><b class="mint">破阵冲刺</b>　移动中松手，0.4 秒内向目标方向推满摇杆。冲刺时短暂无敌，能穿过敌群，遇墙停下。方向键松开再按也能冲刺。</p><p><b class="gold">爆芯车队</b>　击毁金色爆芯会连锁放电。用冲刺撞碎它，能量 +24，立即重置冲刺，最多连击 9 个目标。进化前攒的能量会在进化时注入。</p><p>首次拿核心，再选一件搭档完成整机进化。两件武装配对可继续加装。交战充能，满能自动过载。</p><p>点左上街区名或左下地图开图。战役开启密库且满 3 分钟后，可在图中提前呼叫首领。薄荷色标记指向本区行动，完成后可去密库挑选芯片。绿色改装点在 110 秒后开放。</p><p>红色警告两侧亮起黄灯时，在最后 0.35 秒内移出危险范围，可以触发反击。装有街区武装时会额外发动一次。</p><p>首领在 5 分钟左右登场。计时超过 6 分钟仍能继续战斗，击破后收复街区。</p></div>
 <div class="panel stack"><h3>精英武装</h3><p>击败带武器标记的精英，拆下武器或改造零件。本局最多移植两件，同名武器可以重铸至三级。</p><p>凑齐两件后，移植炮每命中 4 次触发联动，合体期间只需 2 次。冲刺撞破爆芯能立即发动联动。</p><p>改装芯片只有四槽。选同名芯片可以再次强化，橙红色改装会带来代价。</p></div>
 <div class="panel stack"><h3>移植战技</h3><p>赤炉配雷叉或霜棘，冲刺后沿原路回斩。蜂巢配赤炉或雷叉，移动蓄满再松手半秒架炮。霜棘配雷叉或蜂巢，推满摇杆铺冰轨。</p><h3>空袭信标</h3><p>01:05 起，30 秒内在金圈累计停留 2.4 秒，边走边躲追击。接通后每 10 秒呼叫空袭。错过可在 04:15 前开启密库补领。</p><h3>拆炮攻坚</h3><p>04:15 起进黄圈诱导半秒，锁定后马上离开红圈。每拆一炮扣首领 8% 装甲。04:32 起可拆第二炮。空袭在 04:42 帮拆一炮，已全拆则追加 4% 破甲。两炮全拆后满能提前迎战。残炮会支援首领。</p></div>
 <div class="panel stack"><h3>围攻换炮</h3><p>02:00 和 03:58 围攻时，冲刺撞蓝箱可将最后一门移植炮换成当时放弃的武器，保留等级。每局一次，也可以不换。</p><p>战役结算后可换炮复战 15 秒，自动沿用选卡，缺少原选项时取首项。复战不影响战绩，喜欢的搭配可带图纸重开。</p></div>
 <p>${saveOK?'进度保存在当前浏览器。清理站点数据会移除存档。':'本机存储不可用。请保持网页开启。'}</p></div>`)
}
const portraits=[];
function portrait(i){
 if(!portraits[i]){const cv=surface(112,112),c=cv.getContext('2d');vox(c,'bosses',i,56,59,1.2,0,1.08);portraits[i]=cv.toDataURL()}
 return portraits[i]
}
function map(i=profile.zone,scroll=null){
 mapReturn=null;chosen=i;
 const d=districts[i],allowed=openZone(i),done=profile.clear.includes(i);
 const buttons=routeXY.map(([x,y],k)=>btn('zone:'+k,'','landing','aria-label="'+districts[k][0]+'" style="left:'+x/3.5+'%;top:'+((y+4)/6.02)+'%"')).join('');
 const board='<div class="archipelago"><canvas width="700" height="1204"></canvas>'+buttons+'</div>';
 const tip=allowed?(done?'已收复 · 可重访':'首通 · '+reward(i)):'先收复 '+d[2].map(n=>districts[n][0]).join(' 或 ');
 sheet('战役航图　'+profile.clear.length+'/12',board,
 '<div class="landingCard" style="--coast:'+d[4]+'"><img src="'+portrait(i)+'"><b>'+pad(i+1)+'　'+d[0]+'</b>　<small>'+tip+'</small><p>'+outings[i][0]+' · '+streetRules[i][0]+'　首领 '+d[1]+'</p><p class="mint">实验 '+prototypes[localPrototype[i]][0]+'　密库 '+districtKits[i][0]+'<br>'+memoryLabel(i)+'　外挂 '+addons[lostPlaces[i][3]][0]+'</p></div><div class="row">'+btn('zoneGear:'+i,'换机')+btn('scout:'+i,'勘察','mint')+btn('deploy:'+i,allowed?'出击 · '+rigs[profile.mech][0]:'尚未开放','primary grow',allowed?'':'disabled')+'</div>');
 const el=page.querySelector('.archipelago'),c=el.firstChild.getContext('2d');
 c.scale(2,2);cityAtlas(c,i);
 const box=el.closest('.scroll');
 box.scrollTop=scroll??(el.offsetHeight*routeXY[i][1]/602-box.clientHeight/2)
}
function leaveGarage(){
 if(mapReturn)map(mapReturn.d,mapReturn.scroll);else home()
}
function garage(n=profile.mech){
 chosen=n;let r=rigs[n];
 sheet('机库 · '+rigs.filter((_,i)=>own(i)).length+'/8',`<div class="grid hangar">${rigs.map((a,i)=>btn('mech:'+i,`<div class="row between"><b>${a[0]}</b><small>${own(i)?(i===profile.mech?'出战中':'可用'):'未解锁'}</small></div><img src="${modelImg(i,-1,1.32,profile.paint)}"><p>${a[6]}</p>`,'card '+(i===n?'selected':''))).join('')}</div>`,`<div class="banner riginfo">${btn("views:"+n*4,"三视图","mint")}<b>${r[0]}　<span class="mint">${r[1]}</span></b><p>装甲 ${r[2]}　速度 ${r[3]}　${own(n)?'首发自动武器':'收复'+districts[n][0]+'解锁'}</p><p>${routes.slice(3*n,3*n+3).map(q=>q[0]).join(' / ')}</p></div><div class="row">${btn('workshop','工坊')+btn('preview:'+(n*3+(n===0?1:0)),'合体演示','mint')+btn('equip:'+n,own(n)?'选用 '+r[0]:'解锁条件','primary grow')}</div>`,mapReturn?'backToZone':'home');
 page.querySelector('.selected')?.scrollIntoView({block:'nearest'})
}
function rigViews(m,v,q=-1){
 const r=rigs[m],fused=q>=0,idx=fused?q:m,total=fused?24:8;
 const action=fused?'form:':'views:',nav=i=>action+((idx+i+total)%total*4+v);
 const title=fused?formNames[q]:r[0],preview='preview:'+(fused?q:3*m);
 show('views',`<section class="sheet showroom">
   <header>${round('mech:'+m,'back','返回机库')}<h2>${fused?"合体":"机体"}三视图</h2><small class="right">${pad(idx+1)} / ${pad(total)}</small></header>
   <div class="row between">${round(nav(-1),'back','上一台')}<center><small class="mint">${fused?r[0]:r[1]}　 /　${fused?routes[q][0]:r[6]}</small><h1>${title}</h1></center>${round(nav(1),'next','下一台')}</div>
   <div class="bay"><canvas id="rigView" width="720" height="720" aria-label="${title+rigFaces[v]}视图"></canvas></div>
   <div class="row routes inspection">${rigFaces.map((name,i)=>btn(action+(4*idx+i),'<canvas width="150" height="108"></canvas>'+name,v===i?'selected':'')).join('')}</div>
   <div class="row">${btn('mech:'+m,'返回机库')+btn(preview,'观看合体演示','primary grow')}</div>
 </section>`);
 const c=$('rigView').getContext('2d');
 c.scale(2,2);inspection(c,m,v,profile.paint,q);
 page.querySelectorAll('.inspection canvas').forEach((cv,i)=>avatar.portrait(cv.getContext('2d'),m,75,54,140,102,rigAngles[i],profile.paint,q))
}
// A read-only rig viewer. There is no Run here, so viewing an unowned form never
// touches the player's checkpoint, inventory, unlocks or battle seed.
function showcase(q,slow=false){
 const m=Math.floor(q/3),name=rigs[m][0],prev=(q+21)%24,next=(q+3)%24;
 show('showcase',`<section class="sheet showroom">
   <header>${round('mech:'+m,'back','返回机库')}<h2>合体演示</h2><small class="right">机体　${pad(m+1)} / 08</small></header>
   <div class="row between">${round('preview:'+prev,'back','上一台')}<center><small class="mint">${name}　 /　${routes[q][0]}</small><h1>${formNames[q]}</h1></center>${round('preview:'+next,'next','下一台')}</div>
   <div class="bay"><canvas id="assembly" width="720" height="720" aria-label="${name}合体动画"></canvas><b id="beat"></b></div>
   <div class="row routes">${[0,1,2].map(i=>btn('preview:'+(3*m+i),routes[3*m+i][0],i===q%3?'selected':'')).join('')}</div>
   <div class="banner"><b class="gold">${rigs[m][1]}　+　${routes[q][1]}</b><p>${weaponBook[q][0]} · ${weaponBook[q][1]}</p></div>
   <div class="row routes">${btn("form:"+(4*q),"三视图","mint")+btn((slow?'preview:':'slow:')+q,slow?'恢复原速':'半速慢放')+btn((slow?'slow:':'preview:')+q,'重播合体','primary grow')}</div>
 </section>`);
 const cv=$('assembly'),c=cv.getContext('2d'),caption=$('beat');
 let started=performance.now(),old=-2;
 const demo=rangeDemo(q);
 function tick(now){
   if(!cv.isConnected)return;
   const rate=slow?.5:1,dt=(now-started)*.001*rate,age=dt-1.12;
   const elapsed=age<0?-1:age>6.75?age+.67:age;
   const over=elapsed>=0&&elapsed<8?8-elapsed:0,t=45.58+dt;
   if(age>8.48){started=now;old=-2;requestAnimationFrame(tick);return}
   if(elapsed>=0)fusionAudio(max(old,elapsed-.14),elapsed,q);
   old=elapsed;
   const firing=age>=3.34&&age<6.52,phase=firing?weaponBook[q][0]:fusionCaption(elapsed);
   if(caption.textContent!==phase)caption.textContent=phase;
   const power=fusionShape(over),jolt=settings.shake?fusionKick(over)*6:0;
   c.save();c.scale(2,2);
   rect(c,0,0,360,360,'#0a1625');glow(c,180,176,220,'#395775f0');
   for(let i=-6;i<=6;i++){
     line(c,180+i*36,0,180+i*53,360,'#b6ccf515',1);
     line(c,0,190+i*26,360,190+i*26,'#b6ccf515',1)
   }
   for(const side of [-1,1]){
     let x=175+side*158;
     rect(c,x,0,10,360,'#081522');rect(c,x+3,0,4,360,'#42586d');
     for(let y=14;y<355;y+=70){
       rect(c,x-3,y,16,32,'#122435');rect(c,x+2,y+4,6,24,power>.5?'#ffba4b':'#6ccee0');
       glow(c,x+5,y+16,21,power>.5?'#ff8d3c99':'#42ddff77')
     }
   }
   const turn=fusionCurve(age,1.43,3.34);
   const a=1.02+turn*TAU;
   glow(c,180,180,105+power*58,power>.5?'#ffc84e7d':'#56ceff55');
   if(firing){c.save();c.translate(180,174);firingBay(c,demo,q,age);c.restore()}
   else avatar(c,m,180+sin(t*83)*jolt,displayY(q,power)+cos(t*76)*jolt,a,0,displayScale(q,power)+.14*fusionKick(over),q,over,[],profile.paint,true,t);
   coupling(c,180,displayY(q,power),over,1.28,q);
   c.restore();
   requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
function workshop(){
 sheet('工坊',`<div class="stack"><h3>辅助模块 · 最多启用一项</h3>${traits.map(([x,p,t],i)=>btn('trait:'+i,`<img alt="" src="${itemPreview('perk',i)}"><span>${x}<span class="sub">${t}</span></span><b class="right gold">${profile.trait===i?'已启用':profile.traits.includes(i)?'装备':p+' 券'}</b>`,'pick '+(profile.trait===i?'selected':''))).join('')}
 <h3>机甲涂装</h3><div class="grid">${coatings.map((x,i)=>btn('paint:'+i,`<img src="${modelImg(profile.mech,-1,1.1,i)}"><b>${x}</b><span class="sub">${profile.paints.includes(i)?(profile.paint===i?'使用中':'可用'):i>=6?'60 券':'通关 '+districts[i===1?0:i+6][0]}</span>`,'card '+(profile.paint===i?'selected':''))).join('')}</div></div>`,'','gear')
}
function trade(type,n){
 let main=type==='trait',list=main?profile.traits:profile.paints;
 if(!list.includes(n)){
 if(!main&&n<6)return toast('收复对应街区解锁');
 let price=main?traits[n][1]:60;if(profile.cash<price)return toast('工坊券不足，出击赚取更多');
 profile.cash-=price;list.push(n)
 }
 profile[type]=main&&profile[type]===n?-1:n;
 save();workshop()
}
function recordRuin(g){
 if(g.challenge||g.reprise||g.trial||g.practice||g.endless||!g.trip.ruins?.[2].done)return;
 const pages=profile.ruinBook??={},stage=1+(g.trip.hunt?.found||0);
 if((pages[g.d]||0)>=stage)return;
 pages[g.d]=stage;save();autoSave()
}
function book(view=0){
 if(view===6){
   const best=profile.tandems||{},total=tandemPlans.filter((_,i)=>best[i]>=3).length;
   const cards=tandemPlans.map(([a,b,name,trigger,desc,col],i)=>'<div class="panel pairPlan"><div><img alt="" src="'+itemPreview('half',a)+'"><img alt="" src="'+itemPreview('half',b)+'"></div><div><b style="color:'+col+'">'+name+'</b><small>　'+planRecord(best,i)+'</small><p>'+planRoute(i)+'</p><p>'+trigger+' · '+desc+'</p><p>'+jointModes[i].join('<br>')+'</p>'+btn('focus:'+(a*2),profile.focusGun===a*2?'取消指定':'指定前件 · '+addons[a*2][1])+'</div></div>').join('');
   return sheet('联装手册　'+total+'/8','<div class="stack"><div class="banner">一局主动发动 3 次即掌握。自动首发和撞芯赠送不计入。指定前件每局消耗 1 次重选，4 级选前件，8 级起找搭档。</div>'+cards+'</div>','','book:1')
 }
 if(view===5){
   const done=Object.keys(profile.ruinBook||{}).length;
   const cards=lostPlaces.map((a,i)=>{
     const found=profile.ruinBook?.[i],id=a[3];
     const tip=found?cityMemories[i]:'寻找'+a[1]+'和'+a[2]+'。'+recipes[id][2]+'。';
     return '<div class="panel catalog"><img alt="" src="'+ruinArt(i,6).toDataURL()+'"><div><small>'+pad(i+1)+' / '+districts[i][0]+'</small><p class="gold">'+memoryLabel(i)+'</p><p>'+tip+'</p><p class="mint">'+addons[id][0]+' → '+recipes[id][1]+'</p>'+btn('zone:'+i,'查看街区')+'</div></div>'
   }).join('');
   return sheet('遗迹手册　'+done+'/12','<div class="stack"><div class="banner">沿金线与青线修复设施，挑战紫色遗迹守卫。追踪机械蝶，寻找三份秘藏。</div>'+cards+'</div>','','book:3')
 }
 if(view===4){
   const lab=prototypes.map(([name,base,hot],i)=>'<div class="panel catalog"><img src="'+itemPreview('proto',i)+'"><div><b>'+name+'</b><p>'+base+'</p><p class="gold">改铸 · '+hot+'</p></div></div>').join('');
   return sheet('实验武器与共鸣','<div class="stack"><div class="banner">2 级三选一 · 额外挂载<p>夹击时，走进补给区或冲刺撞击金色工场。改铸会引来追兵，未装备街区武装时可借用 12 秒。</p></div>'+lab+duoGuide()+'</div>','','book:1')
 }
 const list=view===0?routes:view===1?addons:districts,got=[profile.book,profile.gear,profile.mods,profile.keeps][view];
 const items=list.map((r,i)=>{
   const name=view===2?r[7]:view===3?landmarks[i]:r[0];
   const src=view===3?townProp(i,0).toDataURL():view===2?placeArt('work').toDataURL():itemPreview(view===0?'evo':'add',i,Math.floor(i/3));
   const text=view===0?rigs[Math.floor(i/3)][1]+' ＋ '+r[1]:view===1?r[1]+' ＋ '+r[2]:view===2?r[0]+' · '+r[6]:r[0];
   const desc=view===0?r[2]+'。'+weaponBook[i][0]+' · '+weaponBook[i][1]:view===1?r[3]+'。配 '+circuits[recipes[i][0]][0]+' → '+recipes[i][1]+' · '+recipes[i][2]:view===2?mods[i]:got.includes(i)?'已收入机库陈列架':'探索远处的街口，寻找发光模型';
   return `<div class="panel catalog"><img alt="" src="${src}"><div><div class="row"><strong class="${got.includes(i)?'gold':''}">${name}</strong><small class="right">${got.includes(i)?'已发现':'未发现'}</small></div><p class="mint">${text}</p><p>${desc}</p>${view===1?btn('focus:'+i,profile.focusGun===i?'✓ 已指定 · 取消':'指定这门副炮',profile.focusGun===i?'selected':''):''}</div></div>`
 }).join('');
 sheet('收藏图鉴　'+got.length+'/'+list.length,'<div class="stack">'+(view===3?btn('book:5','遗迹手册 · '+Object.keys(profile.ruinBook||{}).length+'/12　　查看秘藏','gold'):view===1?'<div class="banner">指定一门副炮<p>普通新局消耗 1 次重选，4 级必出该前件。下一次升级选对应武器，直到取消前每局生效。</p></div>'+btn('book:6','联装手册 · '+Object.values(profile.tandems||{}).filter(n=>n>=3).length+'/8','gold')+btn('book:4','实验武器 8 件　·　双重共鸣 15 组','mint'):'')+items+'</div>','<div class="tabs">'+['进化','武装','改装','藏品'].map((s,i)=>btn('book:'+i,s,i===view?'selected':'')).join('')+'</div>')
}
function challenge(s=''){
 let args=parseCode(s),d=args?args[0]:profile.zone;
 sheet('同局挑战',`<div class="stack"><div class="banner"><small>STANDARD　/　统一配置</small><h2>${districts[d][0]} · ${rigs[args?args[1]:profile.mech][0]}</h2><p>同样的地图和敌潮，同样的零件机会。借用指定机甲，不消耗主线进度，不发首通奖励。</p></div>
 <h3>朋友的挑战码</h3><div class="row"><input aria-label="挑战码" id="code" maxlength="11" placeholder="A00-0000001" autocomplete="off" spellcheck="false">${btn('use','确认')}</div>
 ${args?btn('challengeStart','开始同局挑战','primary'):btn('new','以当前配置创建挑战','primary')}
 <p>可使用战绩卡上的短码。不同玩家各自出击，成绩保存在本机，无需同时在线。</p>
 ${args?btn('copy','复制挑战邀请'):''}
 ${btn('rank:1','查看挑战纪录')}</div>`);
 $('code').value=s;code=s
}
function rank(v=0){
 const list=profile.log.filter(x=>x.mode===v);
 const ids=[...new Set(list.map(x=>v===1?x.code:x.d))];
 let html=ids.map(id=>{
 let group=list.filter(x=>(v===1?x.code:x.d)===id).sort(sortRecord);
 return `<h3>${districts[group[0].d][0]}　<small>${v===1?id:'本机最佳'}</small></h3>`+group.slice(0,10).map((r,i)=>btn('history:'+profile.log.indexOf(r),`<b class="gold">${pad(i+1)}</b><span class="grow">${rigs[r.m][0]} · ${r.route>=0?routes[r.route][0]:'基础'}<span class="sub">${v===2?'无尽':r.win?'收复':'阵亡'}　击破 ${r.kills}</span></span><span>${nice(r.t)}</span>`,'pick')).join('')
 }).join('');
 sheet('本机纪录','<div class="stack">'+(html||'<div class="banner">还没有纪录<p>完成一次战斗，就能在这里查看战绩卡。</p></div>')+'</div>',`<div class="tabs">${['战役','同局挑战','无尽'].map((s,i)=>btn('rank:'+i,s,i===v?'selected':'')).join('')}</div>`)
}
function sortRecord(a,b){
 if(a.mode===2)return b.t-a.t||b.kills-a.kills;
 return Number(b.win)-Number(a.win)||(a.win?(a.t-b.t||b.hp-a.hp||a.hits-b.hits):(a.remain-b.remain||b.t-a.t))
}

let pending=null;
function start(d=profile.zone,m=profile.mech,s=Math.floor(rand()*4294967296),ch=false,focus=profile.focusGun){
 if(!ch&&(!openZone(d)||!own(m)))return;
 if(stashed&&!ch){pending=[d,m,s,ch,focus];dialog('menu',`<h2>上次战斗还未结束</h2><p>${districts[stashed.d][0]}　${clock(stashed.t)}　${rigs[stashed.m][0]}</p>${btn('resumeSaved','继续之前的战斗','primary')+btn('overwrite','放弃上局，重新出击')+btn('home','返回')}`);return}
 game=new Run(d,m,s,ch,profile.trait);rememberRoute(game,profile);focusMount(game,focus);
 if(!ch){profile.zone=d;profile.mech=m;save();autoSave()}
 render.reset(game);play()
}
function play(){
 wake();show('play','');prev=performance.now();acc=0;paintDue=prev;render.draw(game,input,null);
 if(!gameRAF)gameRAF=requestAnimationFrame(loop);
 if(game.choice)pick()
}
function hostileBook(){
 const d=game.d,rows=squads.slice(1).map((s,i)=>{
   const k=i+1,src=squadSprite({role:k,a:2}).toDataURL();
   return '<div class="panel pairPlan"><img alt="" src="'+src+'"><div><b>'+s+'</b><p>'+enemyBrief[k]+'</p><small>'+tells[k]+'</small></div></div>'
 }).join('');
 sheet('敌情手册','<div class="stack"><div class="banner"><small class="gold">'+districts[d][0]+'　/　首领</small><h2>'+districts[d][1]+'</h2><p>'+districts[d][8]+'</p><p class="mint">'+orders[d].join(' · ')+'</p><p>血量降至 68% 和 32% 后招式升级。黄条倒数时冲撞本体，或撞碎护卫金芯，打断蓄力并暴露弱点。</p></div>'+rows+'</div>',btn('play','继续战斗','primary'),'backIntel')
}
function pause(){
 if(!game||mode!=='play')return;
 if(game.reprise){
   autoSave();return dialog('pause','<h2>复战暂停</h2><p>复战自动装配，优先沿用原选择。原局奖励已保留。</p>'+btn('play','继续复战','primary')+btn('leaveReplay','回到原局结算'))
 }
 autoSave();dialog('pause',`<div class="pauseRig"><img alt="" src="${modelImg(game.m,-1,1,game.challenge?0:profile.paint)}"><small class="mint">作战暂停　 /　${clock(max(0,game.time))}</small><h2>${districts[game.d][0]}　${game.kit}</h2><p>击破 ${game.kills}　险避 ${game.dodges||0}　过载 ${game.overCount}</p></div>
 <p>${game.trip.chip===3?districtKits[game.d].join(' · '):districts[game.d][8]}</p><p>${game.arm.map(i=>partName(game,i)).join(' · ')||(game.half>=0?'已装前件 · '+addons[game.half*2][1]:'升级以加装武器')}${game.mod?'　'+districts[game.d][7]:''}</p>
 ${game.grafts.length?'<p class="gold">'+fittedLabel(game)+'</p>':''}
 ${game.grafts.length===2?'<p>'+drives[driveKind(game.grafts)][1]+'</p>':''}
 <p class="mint">${frontScore(game)}　${signalSite(game)?'金圈累计停留 2.4 秒可获空袭':game.siege?.pad?'黄圈停半秒再撤离 · 每炮削弱首领 8%':''}</p>
 ${game.chips.length?'<p class="mint">'+game.chips.map(i=>chipLabel(game,i)).join(' · ')+'</p>':''}
 ${(game.practice?'':btn('atlas','街区图　·　追踪探索目标'))+btn('play','继续战斗','primary')+btn('kit','武器与道具　/　合成配方')+btn('intel','敌情手册 · 特战队与首领')+btn('audio','声音 · '+(settings.sound?'开':'关'))+btn('leave',game.practice?'返回街区勘察':game.trial?'结束试驾，返回勘察':game.challenge?'放弃本次挑战':'保存断点并返回')+(game.practice?'':btn('quit',game.endless?'结束无尽并结算':'放弃本局'))}`)
}
function addOnce(list,x){if(!list.includes(x))list.push(x)}
// One glance identifies both the firing pattern and the job of a build.
const tactics=[
 ['折返','return'],['环攻','area'],['挡弹','guard'],
 ['双焰','fan'],['留火','trail'],['震荡','area'],
 ['夹击','fan'],['贯穿','line'],['追踪','seek'],
 ['连锁','seek'],['近斩','area'],['护体','guard'],
 ['双轨','return'],['贯穿','line'],['回切','trail'],
 ['重击','line'],['减速','area'],['落拳','area'],
 ['织网','trail'],['交剪','fan'],['引雷','trail'],
 ['贯穿','line'],['分身','seek'],['冰环','area']
];
const tacticInk={area:'#71f1d4',return:'#ffcf65',line:'#ff9f6a',guard:'#79bcff',seek:'#edabff',fan:'#ff9865',trail:'#77e1ff'};
function pick(){
 const g=game,lv=g.level+1,treasure=g.choice==='vault',scrap=g.choice==='salvage';
 autoSave();tone(565,1200,.21);
 const refit=g.choice==='refit';
 const title=refit?refitTitles[g.patches]:!scrap&&!treasure&&(lv===7||lv===11)?lv===7?'安装共鸣模块':'合成双重共鸣':lv===12&&!scrap&&!treasure?'永久改型 · 终式':scrap?(g.grafts.length===2?'重铸移植武器':g.grafts.length?'组装联动武器':'拆取精英武装'):treasure?'选择密库芯片':lv===2?'选择实验武器':lv===3?'选择进化形态':g.half>=0?'组装武器或选择强化':'选择一项升级';
 const tagColor={local:'#ffca64',core:['#60e5ff','#79c5ff','#ffbd63'],evo:'#ffc366',add:'#ffbf58',half:'#7cd6ff',boost:'#79eac5',vault:'#e1acff'};
 const cards=g.cards(),order=cards.length===4?[3,0,1,2]:[0,1,2];
 const choices=order.map(i=>{
   const [k,id,name,desc,tag]=cards[i];
   const plan=tandemPreview(g,k,id);
   const color=plan?plan[5]:k==='proto'?prototypes[id][3]:k==='link'?links[id][2]:k==='graft'?graftBook[id][2]:k==='circuit'?(tag==='危险改装'?'#ff8868':'#bbaaff'):k==='core'?tagColor.core[id]:k==='evo'?tacticInk[tactics[id][1]]:tagColor[k]||'#84ffde';
   const forging=craftPreview(g,k,id);
   const picture=forging!=null?itemPreview('forged',forging):k==='local'?kitIcon(g.d).toDataURL():itemPreview(k,id,g.m,g.challenge?0:profile.paint);
   const label=plan?'联装 · '+plan[2]+' / '+plan[3]:k==='evo'?routes[id][1]+' → '+formNames[id]:k==='half'?(tag==='指定图纸'?'指定 · ':tag==='已有合成芯片'?'芯片就绪 · ':'试装 · ')+familyTips[id]:k==='add'?tag:k==='boost'?'立即生效':tag;
   const text=offerText(g,k,id,desc,plan);
   return btn('choose:'+i,`<div class="itemart"><img src="${picture}" alt="${k==='evo'?formNames[id]:name}"></div><span class="iteminfo"><small>${label}</small><strong>${name}${k==='evo'?'<i class="tactic">'+tactics[id][0]+'</i>':''}</strong><span class="sub">${text}</span></span>`,'pick offer'+(plan?' match':'')+(k==='local'?' local':''),'style="--gear:'+color+'"')
 }).join('');
 const hint=refit?'改装 '+(g.patches+1)+'/3 · 选取后修复 6 点':treasure?'探索奖励　/　不消耗等级':lv===3?'已装 '+rigs[g.m][1]+'　·　图为过载形态':g.half>=0?'已持有 '+addons[g.half*2][1]+'　·　强化会保留前件':'战斗暂停　·　三选一';
 const risky=cards.some(a=>tandemPreview(g,a[0],a[1])&&riskPlan(planIndex[g.arm[0]>>1]));
 const details=risky?'挡伤存破甲弹 · 贴敌双炮追射':cards[0][0]==='half'&&!g.arm.length?'先选打法 · 8 级起找搭档':cards.some(a=>tandemPreview(g,a[0],a[1]))?(g.half<0?'联装可解锁协同技 · 重选不保留':'任一副炮均可联装 · 装好自动首发'):cards[0][0]==='link'?'命中、击破蓄能 · 冲刺补半条':cards.some(v=>v[0]==='sync')?'双超武联动 · 满级后拾取经验装填':cards.some(v=>v[0]==='circuit')?'改装槽 '+g.chips.length+'/4　·　同名强化不占槽':hint;
 dialog('pick',`<div class="pickTitle"><small class="mint">${scrap?'猎装回收　/　'+(fittedLabel(g)||'本局可移植两件'): (refit?'突破':treasure?'密库已开启':'LV.'+pad(lv))+'　/　'+details}</small><h2>${title}</h2></div>
 ${choices}
 ${scrap?'<p class="center">移植炮命中 4 次联动，合体只需 2 次</p>':!treasure&&!refit&&lv>3?btn('reroll',g.rerolls?'重新抽取　× '+g.rerolls:'本局重选已用完','',g.rerolls?'':'disabled'):'<p class="center">本局持续生效</p>'}`)
}
// Only three tightly cropped gameplay frames are retained. They never enter
// the checkpoint or the profile, and are released with this trial.
const contactSheets=new WeakMap();
function trialFrame(g,source){
 let frames=contactSheets.get(g);
 if(!frames){frames=[];contactSheets.set(g,frames)}
 const slot=frames.length,elapsed=8-g.over;
 if(slot>=3||g.t<1||slot===1&&g.t<17&&(!g.active||elapsed<.43)||
    slot===2&&g.t<18&&(!g.active||elapsed<1.17))return;
 const h=slot===2?389:266,strip=surface(672,h),c=strip.getContext('2d');
 const px=source.width/render.W,w=source.width*[.98,.94,.96][slot],hh=w*h/672;
 // Follow actual camera lead and the height of the airborne chassis.
 const left=clamp((source.width-w)/2+(g.x-render.cx)*px,0,source.width-w);
 const top=source.height*.446+(g.y-render.cy-[22,33,17][slot])*px-hh*.5;
 c.imageSmoothingEnabled=false;
 c.drawImage(source,left,top,w,hh,0,0,672,h);
 frames.push({strip,seconds:g.t.toFixed(2),formed:g.active})
}
function trialCard(){
 const g=game,d=g.d,t=districts[d][4],frames=contactSheets.get(g);
 if(frames?.length!==3)return;
 const cv=surface(720,1280),c=cv.getContext('2d');
 rect(c,0,0,720,1280,'#071421');rect(c,24,28,8,93,t);
 label(c,'铁巷　/　'+districts[d][0]+'　·　20 秒试射',52,52,22,'#a8c8d8','left');
 label(c,districtKits[d][0],50,115,54,t,'left',900);
 drawFit(c,kitIcon(d),627,80,134,113);
 for(let i=0;i<3;i++){
   const a=frames[i],y=158+i*278;
   c.drawImage(a.strip,24,y);
   rect(c,24,y,184,44,'#091321ed');rect(c,24,y,5,44,t);
   label(c,'0'+(i+1)+'   /   '+a.seconds+' s',42,y+30,21,'#f4faff','left')
 }
 label(c,'击破 '+g.kills+' 台',28,1175,46,'#ffd077','left',900);
 label(c,'武装发动 '+g.trip.power.count+' 次',690,1175,31,'#9effee','right');
 label(c,rigs[g.m][0]+'  ×  '+formNames[g.route],28,1234,27,'#f1f8ff','left');
 label(c,'IRON ALLEY    /    '+pad(d+1),690,1234,20,'#95bccc','right');
 dialog('trialShare',`<img alt="我的试射三连拍" id="poster" src="${cv.toDataURL()}">
   <p class="center">长按保存 · 同一街区、机甲和种子比击破数</p>
   <div class="grid">${btn('saveStrip','下载图片')+btn('copyRange','复制挑战')}</div>${btn('rangeBack','返回','primary')}`)
}
async function sendRangeText(){
 const g=game;
 const s='铁巷 · '+districts[g.d][0]+'，用'+rigs[g.m][0]+'试射'+districtKits[g.d][0]+'，20 秒击破 '+g.kills+' 台。你能超过我吗？ '+
    (location.protocol.startsWith('http')?location.href.split(/[?#]/)[0]+'?range='+[g.d,g.m,g.kills].join('-'):'战役 → 勘察 → 试射 20 秒');
 try{await navigator.clipboard.writeText(s);toast('已复制试射挑战')}catch{window.prompt('复制试射挑战',s)}
}
function rangeInvite(d,m,n){
 dialog('rangeInvite',`<small class="mint">铁巷　/　20 秒试射挑战</small><h2>${districts[d][0]} · ${districtKits[d][0]}</h2>
  <p>${rigs[m][0]} · ${districtKits[d][1]}</p><b class="bigNumber gold">超越 ${n} 击破</b>
  <p>同一张地图和起始配置。目标由分享者提供，成绩保留在本机。</p>
  ${btn('rangeMatch:'+d+'-'+m+'-'+n,'接受挑战','primary')+btn('home','返回机库')}`)
}
function trialWeapon(d,m=profile.mech,target=null){
 const g=game=new Run(d,m,2451,true,-1);g.targetScore=target;
 Object.assign(g,{practice:true,trial:true,level:15,xp:472,route:m*3+(m===0?1:0),energy:91,choice:'vault'});
 g.trip.keys=2;g.trip.pin=-2;g.choose(3);
 g.say('武装试射 · 自由移动　20 秒',2);
 for(let i=0;i<10;i++)g.spawn(i%4===0?2:0,false,false,true);
 render.reset(g);play()
}
function trialResults(){
 const g=game,d=g.d,k=districtKits[d];
 dialog('practice',`<small class="mint">${districts[d][0]}　/　试射完成</small>
   <h2>${k[0]}</h2><p>${k[1]}。合体落锁时额外发动。</p>
   <div class="banner"><b class="gold">击破 ${g.kills}　武装发动 ${g.trip.power.count} 次</b><p>${g.targetScore==null?'不计入战役或排行':g.kills>g.targetScore?'已超过对方 '+(g.kills-g.targetScore)+' 台':g.kills===g.targetScore?'打成平手':'再击破 '+(g.targetScore-g.kills+1)+' 台就能超过对方'}</p></div>
   ${contactSheets.get(g)?.length===3?btn('strip','我的试射三连拍 · 挑战朋友','gold'):''}
   ${btn('firetest:'+((d+1)%12),'下一件 · '+districtKits[(d+1)%12][0],'primary')+btn('repeatRange','再次试射')+btn('scout:'+d,'返回街区勘察')}`)
}
function scout(d){
 game=null;
 const q=outings[d],row=districts[d],g=new Run(d,profile.mech,2451,true,-1);
 const target=guideJob(g);
 show('scout',`<section class="sheet survey briefing">
   <header>${round('zone:'+d,'back','返回战役')}<h2>勘察街区</h2><small class="right mint">同局试驾　${pad(d+1)} / 12</small></header>
   <div class="row between">${round('scout:'+((d+11)%12),'back','上一街区')}<h2>${row[0]}</h2>${round('scout:'+((d+1)%12),'next','下一街区')}</div>
   <div class="chart"><canvas width="720" height="720" id="plan"></canvas></div>
   <div class="banner intel"><img alt="" src="${kitIcon(d).toDataURL()}"><b class="mint">${q[0]}</b><p>${q[1]}</p><b class="gold">${districtKits[d][0]}</b><p>${districtKits[d][1]}</p></div>
   <small>◇ ${streetRules[d][0]}　${streetRules[d][1]}</small>
   <div class="row">${btn('firetest:'+d,'试射 20 秒','gold grow')+btn('drive:'+d,'试驾本区','primary grow')}</div>
 </section>`);
 const c=$('plan').getContext('2d');c.scale(720/(LIMIT*2),720/(LIMIT*2));c.translate(LIMIT,LIMIT);
 districtSurvey(c,g,render.floorFor(g));
 if(target){c.beginPath();c.moveTo(0,0);for(let v of traceRoute(g,target))c.lineTo(v.x,v.y);
 c.lineWidth=10;c.setLineDash([27,18]);c.strokeStyle='#78ffdd';c.stroke();c.setLineDash([])}
 for(let s of g.trip.sites){
   if(s.k!=='box'&&s.k!=='job')continue;
   const job=s.k==='job',r=job?([3,8,10].includes(d)?116:76):58;
   trim(c,s.x-r,s.y-r,r*2,r*2,'#071322e8',job?'#67ffd4':'#ffb949');
     for(let side of [-1,1])rect(c,s.x-r,s.y+side*r,2*r,-side*8,job?'#67ffd4':'#ffb949');
   drawFit(c,siteImage(g,s),s.x,s.y,r*1.44,r*1.38)
 }
 panelCut(c,-45,-45,90,90,'#dffafd');panelCut(c,-38,-38,76,76,'#12364b');label(c,'你',0,18,51,'#fff')
}
let mapFromPause=false;
function exitMap(){
 if(mapFromPause){mode='play';pause()}else play()
}
function streetMap(selection=-1){
 if(game?.reprise)return;
 if(!game||!['play','pause','atlas'].includes(mode))return;
 const g=game,t=g.trip,sites=surveyPoints(g);
 if(g.practice)return;
 if(mode!=='atlas')mapFromPause=mode==='pause';
 autoSave();
 const chosen=sites[selection]?.known?sites[selection]:fieldTarget(g)||sites.find(p=>p.known);
 const ix=sites.indexOf(chosen);
 const canPin=!chosen.done||chosen.k==='gate';
 const desc=siteTip(g,chosen),manual=t.job&&t.keys<2&&[2,11].includes(g.d);
 const marks=sites.map((s,i)=>({s,i})).filter(a=>a.s.known);
 const selectedOrder=({i,s})=>s.done?4:i===t.pin?-1:s.k==='hunt'||s.slot!=null?0:s.k==='job'?1:s.k==='device'?2:3;
 marks.sort((a,b)=>selectedOrder(a)-selectedOrder(b));
 const active=marks.findIndex(a=>a.i===ix);
 show('atlas',`<section class="sheet survey infield">
   <header>${round('exitMap','back',mapFromPause?'返回暂停':'返回战斗')}<h2>${districts[g.d][0]} · 街区图</h2><small class="right mint">探索 ${t.sites.filter(p=>p.done).length}/${t.sites.length}</small></header>
   <div class="chart"><canvas width="640" height="640" id="plan"></canvas>
   ${sites.map((v,i)=>v.known?`<button data-do="spot:${i}" style="left:${50+50*v.x/LIMIT}%;top:${50+50*v.y/LIMIT}%;--spot:${siteTypes[v.k][2]}" aria-label="${siteName(g,v)}" class="landpin ${v.done?'found':''} ${v===chosen?'marked':''}"><img alt="" src="${siteImage(g,v).toDataURL()}">${v.done?'<b>✓</b>':''}</button>`:'').join('')}
   <span class="where" style="left:${50+50*g.x/LIMIT}%;top:${50+50*g.y/LIMIT}%">你</span></div>
   <div class="row between"><small>${t.hunt?.next?'秘藏 '+t.hunt.found+'/3 · 寻找机械蝶':t.ruins?'遗迹 '+t.ruins.filter(p=>p.done).length+'/3 · 金＋青开紫锁':t.terrain?"方灯 · "+streetRules[g.d][0]:"点地标查看"}</small><small class="mint">${t.job?outings[g.d][0]:"信标 "+t.keys+"/2"}</small></div>
   <div class="places">${manual?btn('assist',t.job.hint?'关闭提示':'给我提示','gold'):''}${marks.map(({s,i})=>btn('spot:'+i,(s.done?'✓ ':i===t.pin?'追踪 · ':'')+siteName(g,s),i===ix?'selected':'')).join('')}</div>
   <div class="banner"><b style="color:${siteTypes[chosen.k][2]}">${siteName(g,chosen)}　${routeMetres(g,chosen)} m</b><p>${desc}</p></div>
   <div class="row">${btn('play',g.canSummon?'继续':'继续战斗','grow')+(g.canSummon?btn('summon','呼叫首领','gold'):'' )+btn('pin:'+ix,t.pin===ix?'取消追踪':canPin?'追踪目标':'已完成','primary grow',canPin||t.pin===ix?'':'disabled')}</div>
 </section>`);
 const strip=page.querySelector('.places');
 if(selection>=0&&active>=0){const sel=strip.querySelector('.selected');if(sel)strip.scrollLeft=sel.offsetLeft-strip.offsetLeft-12}
 const c=$('plan').getContext('2d');c.scale(640/(LIMIT*2),640/(LIMIT*2));c.translate(LIMIT,LIMIT);
 if(t.job)districtSurvey(c,g,render.bg);else{
 rect(c,-LIMIT,-LIMIT,LIMIT*2,LIMIT*2,'#263d54');
 const grid=cityGrid(g.d,g.seed);
 for(let v of grid.x)rect(c,v-24,-LIMIT,48,LIMIT*2,'#4b6478');
 for(let v of grid.y)rect(c,-LIMIT,v-24,LIMIT*2,48,'#4b6478');
 for(let w of g.walls){if(w.kind===5){rect(c,w.x,w.y,w.w,w.h,'#217987');continue}rect(c,w.x-4,w.y-4,w.w+8,w.h+8,'#7596aa');rect(c,w.x,w.y,w.w,w.h,'#112437')}
 }
 for(let j=0;j<16;j++)for(let i=0;i<16;i++)if(!(t.scan[j]&(1<<i)))rect(c,i*127.5-LIMIT,j*127.5-LIMIT,128,128,t.job?'#030e2080':'#030e20a6');
 c.setLineDash([25,20]);c.beginPath();c.moveTo(g.x,g.y);
 for(let point of traceRoute(g,chosen))c.lineTo(point.x,point.y);
 c.strokeStyle=siteTypes[chosen.k][2];c.lineWidth=7;c.stroke();
}

function choose(n){
 if(mode!=='pick')return;
 const g=game;g.choose(n);if(!g.challenge&&!g.reprise){if(g.route>=0)addOnce(profile.book,g.route);for(let v of g.arm)addOnce(profile.gear,v);save();autoSave()}
 if(g.syncMode!=null||g.forgeAt===g.frame||g.stance!=null&&g.level===12||g.route>=0&&g.level===3)chime();else tone(350,850,.16);
 play()
}
function settle(){
 let g=game;if(!g.result)return;
 if(g.reprise){drop();tone(540,930,.23,.055,'triangle');return replayResults()}
 let ch=g.challenge,win=g.result==='win',v=g.endless?2:ch?1:0,id=g.id+'-'+v,d=g.d;
 if(profile.lastID===id&&profile.last){record=profile.last;resultScreen();return}
 let first=win&&!v&&!profile.clear.includes(d),prize=0;
 if(!v){
 prize=2*min(5,Math.floor(g.t/60))+(g.mod?3:0)+(win?10:0)+(first?20:0)+(g.trip.ruins?.[2].done?8:0);profile.cash+=prize;
 if(win){
 addOnce(profile.clear,d);if(d===0)addOnce(profile.paints,1);if(d>=8)addOnce(profile.paints,d-6);
 let next=districts.findIndex((z,j)=>z[2].includes(d)&&openZone(j)&&!profile.clear.includes(j));
 if(next<0)next=districts.findIndex((_,j)=>openZone(j)&&!profile.clear.includes(j));
 profile.zone=next<0?d:next
 }
 }
 record={id,d,m:g.m,mode:v,t:max(0,g.time),route:g.route,arm:[...g.arm],paint:ch?0:profile.paint,win,kills:g.kills,first,hits:g.hits,hp:g.hp/g.maxhp,remain:g.boss?g.boss.hp/g.boss.maxhp:1,code:g.code,prize,explored:g.trip.sites.filter(p=>p.done).length,chip:g.trip.chip,dodges:g.dodges||0,over:g.overCount,reason:g.reason};
 record.buried=g.trip.hunt?.found||0;record.ruins=g.trip.ruins?.filter(p=>p.done).length||0;record.rams=g.rams||0;record.longest=g.longest||0;record.dashes=g.dashes||0;
 if(!v){
   recordRoute(g,profile);
   const book=profile.tandems??={};
   if(g.joint){
     const k=g.joint.id,n=book[k]||0;
     record.manual=g.manualCombos||0;record.mastered=n<3&&record.manual>=3;
     book[k]=max(n,record.manual)
   }
   record.goal=planGoal(record,book)
 }
 record.reflections=g.reflections||0;record.reprisals=g.reprisals||0;record.clutches=g.clutches||0;record.breakerShots=g.breakerShots||0;
 record.comboCount=g.comboCount||0;record.grafts=g.grafts.slice();record.ranks=g.ranks.slice();record.linkCount=g.linkCount||0;
 record.proto=g.proto;record.runes=g.runes;record.recast=g.recast;record.linkProcs=g.linkProcs||0;record.front=frontScore(g);record.chips=g.chips.slice();record.stance=g.stance;record.syncShots=g.syncShots||0;record.relays=g.relays||0;
 profile.lastID=id;profile.last=record;profile.log.unshift(record);
 const buckets={};profile.log=profile.log.sort((a,b)=>a.mode-b.mode||sortRecord(a,b)).filter(r=>{let k=r.mode+'_'+(r.mode===1?r.code:r.d);return (buckets[k]=(buckets[k]||0)+1)<=10});if(profile.log.length>420){profile.log=profile.log.sort((a,b)=>parseInt(b.id)-parseInt(a.id)).slice(0,420)}
 save();if(!ch)drop();chime(win);resultScreen()
}
function beginReplay(kit){
 const parent=game.reprise?Run.revive(game.reprise.parent):game;
 if(!canReprise(parent))return;
 record=game.reprise?.record||record;
 game=forkRun(parent,kit||replayLoadout(parent.tape));game.reprise.record=record;
 render.reset(game);autoSave();tone(255,880,.24,.06,'triangle');play()
}
function leaveReplay(){
 record=game.reprise.record;game=Run.revive(game.reprise.parent);
 drop();render.reset(game);resultScreen()
}
function blueprintRun(){
 const p=game.reprise.parent,parts=game.grafts.slice();
 drop();start(p.d,p.m,p.seed);
 game.blueprint=parts;game.say('猎装图纸 · '+graftName(parts)+'　击破精英后可选',3.5);autoSave()
}
function replayStats(s){
 return '击破 '+s.kills+'　受击 '+s.hits+'　联动 '+s.links+'　'+(s.alive?(s.raid?'破围':'存活'):(s.frames/60).toFixed(1)+'秒阵亡')
}
function otherKit(g){
 const t=g.reprise.parent.tape;
 return g.grafts[t.old.length-1]===t.old[t.old.length-1]?t.alt:t.old
}
function resultScreen(){
 const r=record,title=r.mode===2?'无尽结算':r.win?r.mode===1?'挑战成功':profile.clear.length===12?'全城复明':r.d===11?'封锁解除':'街区已收复':'机甲受损';
 let detail=r.mode===2?'突破 '+Math.floor(r.t/120)+' 轮，战役奖励已保留。':r.win?r.first?'首通解锁 · '+reward(r.d):'已击败 '+districts[r.d][1]:'最后一击 · '+r.reason+'　'+districts[r.d][8];
 const next=r.goal!=null?tandemPlans[r.goal]:null;
 const prompt=next?btn('planRun','<div><img alt="" src="'+itemPreview('half',next[0])+'"><img alt="" src="'+itemPreview('half',next[1])+'"></div><span><b>同图试新装 · '+next[2]+'</b><small>'+planRoute(r.goal)+' · '+next[3]+'</small><small>仅本局指定前件 · 耗 1 次重选</small></span>','planRun'):'';
 dialog('result',`<div class="center recapHead"><small class="mint">${districts[r.d][0]}　/　${rigs[r.m][0]}</small><h1>${title}</h1><div class="bigNumber gold">${nice(r.t)}</div>${r.win&&profile.clear.length===12&&!r.mode?'<div class="city">'+districts.map((d,i)=>'<i style="--row:'+i+';--clr:'+d[4]+';height:'+(20+i*31%45)+'px"></i>').join('')+'</div><p>十二街区重新亮起。英雄，欢迎回家。</p>':''}
 <p class="battleStats">击破 ${r.kills}　过载 ${r.over}　${r.mode?'受击 '+r.hits:'工坊券 +'+r.prize}</p>
 <p class="gold">${detail}</p>
 ${r.comboCount?'<p class="mint">'+(r.mastered?'新掌握 · ':'')+tandemHint(r)+'</p>':''}</div>
 ${prompt}
 <details class="battleLog"><summary>本局战报　<span>${r.arm.map(i=>partName(r,i)).join(' · ')||rigs[r.m][1]}</span></summary>
 ${r.ruins?'<p class="gold">'+(r.ruins===3?lostPlaces[r.d][0]+' · 秘藏 '+r.buried+'/3'+(r.mode?'':' · 已含奖励 8 券'):'遗迹 '+r.ruins+'/3 · 收复两处揭开地标')+'</p>':''}
 ${r.explored?'<p class="mint">探索 '+r.explored+' 处'+(r.chip>=0?'　·　'+chipName(r.d,r.chip):'')+'</p>':''}
 ${r.longest||r.dashes?'<p class="gold">冲刺 '+r.dashes+'　撞破爆芯 '+r.rams+'　最高连锁 '+r.longest+'</p>':''}
 ${r.grafts?.length?'<p class="mint center">'+fittedLabel(r)+'　联动 '+r.linkCount+' 次</p>':''}
 ${r.reprisals||r.clutches?'<p class="mint center">迎击挡伤 '+r.reprisals+' 次　双炮追射 '+r.clutches+' 次</p>':''}
 ${r.breakerShots?'<p class="gold center">首领破甲弹 '+r.breakerShots+' 发</p>':''}
 ${r.reflections?'<p class="mint center">反夺轨道炮 '+r.reflections+' 次</p>':''}
 ${r.front?'<p class="gold center">'+r.front+'</p>':''}
 <div class="banner">${r.proto!=null?'<p class="gold">'+prototypes[r.proto][0]+(r.recast?' · 改铸':'')+(r.runes?.length?'　'+linkInfo(r)[0]+' × '+r.linkProcs:'')+'</p>':''}<p>${r.route>=0?routes[r.route][0]:'基础机体'}　${r.arm.map(i=>partName(r,i)).join(' · ')}</p>${r.syncShots||r.relays?'<p>启动设施 '+r.relays+' 次　·　双炮联动 '+r.syncShots+' 次</p>':''}</div>
 </details>
 ${canReprise(game)?'<p class="gold center">'+clock(Math.ceil(game.tape.from/60))+'　'+replayStats(game.tape.base)+'</p>'+btn('fork','复战 15 秒 · 换成'+graftName(replayLoadout(game.tape))+'<small>'+kitEffect(replayLoadout(game.tape))+'</small>','primary'):''}
 ${r.win&&!r.mode?btn('map',r.d===11?'查看全城':'前往战役地图',canReprise(game)?'':'primary')+btn('endless','带当前装配继续无尽'):btn('retry',r.mode===2?'重新挑战街区':'再来一局','primary')}

 <div class="grid">${btn('poster','战绩分享')+btn('home','返回机库')}</div>`)
}
function replayResults(){
 const g=game,t=g.reprise.parent.tape,b=t.base,s=forkScore(g,t.state);
 dialog('replay',`<div class="center"><small class="mint">${districts[g.d][0]}　/　${clock(Math.ceil(t.from/60))}　·　复战 15 秒</small>
 <h2>换炮之后</h2><p>同一起点，走位也会影响结果</p></div>
 <div class="banner">原局　${graftName(b.gear)}<p>${replayStats(b)}</p></div>
 <div class="banner"><strong class="mint">这次　${graftName(s.gear)}</strong><p>${replayStats(s)}</p></div>
 <p>复战不计奖。${g.reprise.auto?'有 '+g.reprise.auto+' 次选卡自动采用首项。':''}带图纸重开同一街区和种子，击破精英时可选标记武器。</p>
 ${btn('blueprint','带'+graftName(s.gear)+'图纸重开','primary')+btn('otherKit','换'+graftName(otherKit(g))+'再试 15 秒')+btn('leaveReplay','回到原局结算')}`)
}
function cardImg(r){
 let cv=surface(720,1280),c=cv.getContext('2d'),d=districts[r.d];
 c.save();c.translate(720,0);c.scale(-1,1);c.drawImage(assets.cover,0,0,720,1280);c.restore();
 let g=c.createLinearGradient(0,0,0,1280);
 g.addColorStop(0,'#08152be8');g.addColorStop(.35,'#06102142');g.addColorStop(.72,'#061225ef');g.addColorStop(1,'#081426');rect(c,0,0,720,1280,g);
 label(c,'铁巷   /   合体突围',54,82,27,'#ffcc6b','left',900);
 label(c,r.mode===2?'无尽防线':(r.win?'收复':'突围')+' · '+d[0],54,163,51,'#ffffff','left',900);
 label(c,nice(r.t),54,261,90,'#ffbe56','left',900);
 label(c,'击破 '+r.kills+'　 /　过载 '+r.over+' 次　 /　险避 '+(r.dodges||0)+' 次',57,313,26,'#ecfcff','left');
 rect(c,43,830,634,177,'#081626e8');
 if(r.route<0)avatar.portrait(c,r.m,148,918,185,159,1.09,r.paint);
 else avatar.portrait(c,r.m,148,918,185,159,1.09,r.paint,r.route,r.arm,r);
 if(r.grafts?.length){
   rect(c,43,764,634,64,'#091825ed');
   label(c,fittedLabel(r)+'　联动 '+r.linkCount+' 次',360,805,24,'#ffe69b')
 }
 label(c,rigs[r.m][0]+' · '+(r.route>=0?routes[r.route][0]:'原厂'),254,902,35,'#f2fbff','left');
 label(c,r.arm.map(i=>partName(r,i)).join(' + ')||'单机出击',254,954,25,'#76eedc','left');
 if(r.chip===3)label(c,'街区武装　'+chipName(r.d,3),254,989,21,'#ffcf70','left');
 label(c,r.mode===1?'同局挑战 · 你会怎么拼？':'试试这片街区的标准挑战',54,1096,27,'#b4c9e2','left');
 label(c,r.code,54,1189,68,'#ffcd68','left',900);return cv
}
function poster(){
 let url=cardImg(record).toDataURL('image/png');code=record.code;
 dialog('share',`<img alt="战绩分享卡" id="poster" src="${url}"><p class="center">长按保存或点击下载 · ${code}</p>
 <div class="grid">${btn('download','下载图片')+btn('copy','复制邀请')}</div>${btn('closePoster','返回','primary')}`)
}
function invitation(k){
 let url=location.protocol.startsWith('http')?location.href.split(/[?#]/)[0]+'?challenge='+k:'挑战码 '+k;
 return '铁巷 · 合体突围　'+districts[parseCode(k)[0]][0]+'，你会怎么拼？ '+url
}
async function copyInvite(){
 let text=invitation(code);try{await navigator.clipboard.writeText(text);toast('邀请已复制　'+code)}catch{window.prompt('复制同局挑战邀请',text)}
}
function handle(act){
 let [k,p]=act.split(':'),n=Number(p||0);wake();tone(470,230,.064,.022,'triangle');
 switch(k){
 case 'intel':hostileBook();break;
 case 'backIntel':mode='play';pause();break;
 case 'home':home();break;
 case 'sound':settings.sound=!settings.sound;save();if(settings.sound)wake();home();break;
 case 'options':options();break;
 case 'kit':inventory(false,n);break;
 case 'savedKit':inventory(true,n);break;
 case 'backPause':mode='play';pause();break;
 case 'toggle':settings[p]=!settings[p];save();options();break;
 case 'start':start();break;
 case 'deploy':start(n);break;
 case 'atlas':streetMap();break;
 case 'exitMap':exitMap();break;
 case 'assist':if(mode==='atlas'&&game.trip.job){
   const t=game.trip;t.job.hint=!t.job.hint;
   t.pin=t.job.hint?t.sites.indexOf(aimJob(game)):-1;
   streetMap(t.pin)
 }break;
 case 'firetest':trialWeapon(n);break;
 case 'strip':trialCard();break;
 case 'repeatRange':trialWeapon(game.d,game.m,game.targetScore);break;
 case 'rangeBack':trialResults();break;
 case 'saveStrip':{let a=document.createElement('a');a.href=$('poster').src;a.download='铁巷-'+chipName(game.d,3)+'-三连拍.png';a.click();break}
 case 'copyRange':sendRangeText();break;
 case 'rangeMatch':trialWeapon(...p.split('-').map(Number));break;
 case 'summon':if(mode==='atlas'&&game.canSummon)dialog('summon',`<small class="gold">街区密库 · 信号发射</small><h2>提前迎战${districts[game.d][1]}？</h2><p>信号发出 5 秒后首领抵达。提前迎战将缩短准备时间，首领强度保持不变。</p><div class="row"><button data-do="stayAtlas" class="grow">再准备一下</button>${btn('signal','发出信号','primary grow')}</div>`);break;
 case 'stayAtlas':if(mode==='summon'){mode='atlas';streetMap()}break;
 case 'signal':if(mode==='summon'&&game.summon()){autoSave();play()}break;
 case 'spot':streetMap(n);break;
 case 'pin':if(mode==='atlas'&&surveyPoints(game)[n]?.known){
   game.trip.pin=game.trip.pin===n?-2:n;autoSave();play()
 }break;
 case 'zoneGear':mapReturn={d:n,scroll:page.querySelector('.scroll').scrollTop};garage();break;
 case 'backToZone':leaveGarage();break;
 case 'gear':garage();break;
 case 'preview':case 'slow':if(n>=0&&n<24&&Number.isInteger(n))showcase(n,k==='slow');break;
 case 'form':if(Number.isInteger(n)&&n>=0&&n<formNames.length*4)rigViews(Math.floor(n/12),n%4,n>>2);break;
 case 'views':if(Number.isInteger(n)&&n>=0&&n<rigs.length*4)rigViews(n>>2,n%4);break;
 case 'mech':garage(n);break;
 case 'equip':if(own(n)){profile.mech=n;save();leaveGarage()}else map(n);break;
 case 'workshop':workshop();break;
 case 'paint':case 'trait':trade(k,n);break;
 case 'map':map();break;
 case 'zone':map(n);break;
 case 'scout':scout(n);break;
 case 'drive':start(n,profile.mech,2451,true);game.trial=true;break;
 case 'focus':{
   const list=document.querySelector('[data-do="focus:'+n+'"]').closest('.stack');
   profile.focusGun=profile.focusGun===n?null:n;save();
   for(const el of list.querySelectorAll('[data-do^="focus:"]')){
     const on=el.dataset.do==='focus:'+profile.focusGun;
     el.classList.toggle('selected',on);el.textContent=on?'✓ 已指定 · 取消':el.closest('.pairPlan')?'指定前件 · '+addons[Number(el.dataset.do.split(':')[1])][1]:'指定这门副炮'
   }break
 }
 case 'book':book(n);break;
 case 'rank':rank(n);break;
 case 'flag':challenge();break;
 case 'new':challenge(makeCode(profile.zone,profile.mech,Math.floor(rand()*4294967296)));break;
 case 'use':{let val=$('code').value.trim().toUpperCase();if(parseCode(val))challenge(val);else toast('无法识别短码，请检查版本和字符');break}
 case 'challengeStart':{let a=parseCode($('code').value);if(a)start(...a,true);else toast('挑战码无效');break}
 case 'choose':choose(n);break;
 case 'reroll':if(mode==='pick'&&game.choice===true&&game.rerolls>0){game.rerolls--;game.rerolled++;pick()}break;
 case 'play':play();break;
 case 'audio':settings.sound=!settings.sound;save();mode='play';pause();break;
 case 'resumeSaved':if(stashed){game=Run.revive(JSON.parse(JSON.stringify(stashed)));render.reset(game);play()}break;
 case 'overwrite':drop();start(...pending);break;
 case 'leave':if(mode==='pause'&&game.trial){const d=game.d;game=null;scout(d);break}if(!game.challenge)autoSave();home();break;
 case 'quit':if(game.endless){game.result='survived';settle()}else dialog('confirm',`<h2>放弃本局？</h2><p>已收复的街区不受影响。</p>${btn('play','继续战斗','primary')+btn('giveup','确定放弃')}`);break;
 case 'giveup':if(!game.challenge)drop();home();break;
 case 'endless':game.enterEndless();autoSave();play();break;
 case 'fork':beginReplay();break;
 case 'otherKit':beginReplay(otherKit(game));break;
 case 'leaveReplay':leaveReplay();break;
 case 'blueprint':blueprintRun();break;
 case 'planRun':if(mode==='result'&&record?.goal!=null)start(record.d,record.m,parseCode(record.code)[2],false,tandemPlans[record.goal][0]*2);break;
 case 'retry':if(record.mode===1)start(...parseCode(record.code),true);else start(record.d,record.m);break;
 case 'poster':poster();break;
 case 'history':record=profile.log[n];game=null;poster();break;
 case 'closePoster':if(game&&game.result)resultScreen();else rank(record.mode);break;
 case 'copy':copyInvite();break;
 case 'download':{let a=document.createElement('a');a.download='铁巷-'+code+'.png';a.href=$('poster').src;a.click();break}
 }
}
page.addEventListener('click',ev=>{let b=ev.target.closest('[data-do]');if(b&&!b.disabled)handle(b.dataset.do)});
$('pause').onclick=pause;
$('pause').innerHTML=icon('pause');$('atlas').innerHTML=icon('map');$('zoneTop').innerHTML='';$('zoneTop').onclick=$('atlas').onclick=()=>streetMap();
let acc=0,prev=0,lastStage=0;
function point(e){const r=stage.getBoundingClientRect();return {x:(e.clientX-r.left)*390/r.width,y:(e.clientY-r.top)*390/r.width}}
stage.addEventListener('pointerdown',e=>{
 if(mode!=='play'||stick)return;
 wake();e.preventDefault();stage.setPointerCapture(e.pointerId);stick={id:e.pointerId,...point(e),dx:0,dy:0}
});
stage.addEventListener('pointermove',e=>{
 if(!stick||stick.id!==e.pointerId||mode!=='play')return;
 let p=point(e),x=p.x-stick.x,y=p.y-stick.y,r=len(x,y)||.001;
 if(r>48){stick.x=p.x-48*x/r;stick.y=p.y-48*y/r}
 stick.dx=x*min(32,r)/r;stick.dy=y*min(32,r)/r;
 let f=clamp((r-6)/36,0,1);input.x=f*x/r;input.y=f*y/r
});
for(let name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,e=>{if(stick&&e.pointerId===stick.id)name==='pointerup'?releaseStick():resetInput()});
function keyboard(){
 let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 input.x=x/(len(x,y)||1);input.y=y/(len(x,y)||1)
}
window.addEventListener('keydown',e=>{
 if(e.repeat||e.target.tagName==='INPUT')return;
 if(e.key==='Escape'||e.key===' '&&mode==='play'){if(mode==='summon')handle('stayAtlas');else if(mode==='atlas')exitMap();else if(mode==='pause')play();else pause();e.preventDefault();return}
 if(mode==='pick'&&/^[1234]$/.test(e.key))page.querySelectorAll('.offer')[Number(e.key)-1]?.click();
 else if(mode==='play'){keys.add(e.key.toLowerCase());keyboard()}
});
window.addEventListener('keyup',e=>{
 const moved=len(input.x,input.y)>.36;
 keys.delete(e.key.toLowerCase());
 if(!stick){
   keyboard();
   if(moved&&!input.x&&!input.y&&mode==='play'&&!game.dashWait&&!game.dash)input.released=game.frame
 }
});
function sleep(){if(mode==='play')pause();else if(mode==='pick')autoSave();soundCtx?.suspend().catch(()=>{})}
window.addEventListener('pagehide',sleep);
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep()});
window.addEventListener('blur',()=>{if(mode==='play')pause()});
window.addEventListener('resize',()=>{insets();resetInput();render.resize();if(mode==='home')paintHome();if(innerWidth>innerHeight&&innerHeight<570)pause();if(game)render.draw(game,input,null)});
// A filtered, decaying burst supplies the metallic click and piston air release.
let hissSource;
function latchNoise(freq,seconds,gain){
 if(!soundCtx||!settings.sound||document.hidden||(soundCtx.state==='suspended'&&!soundCtx.startRendering))return;
 const ac=soundCtx,at=ac.currentTime;
 if(!hissSource||hissSource.sampleRate!==ac.sampleRate){
   hissSource=ac.createBuffer(1,Math.ceil(ac.sampleRate*.44),ac.sampleRate);
   let d=hissSource.getChannelData(0),k=113;
   for(let i=0;i<d.length;i++){k=(Math.imul(k,1664525)+1013904223)>>>0;d[i]=(k/2147483648)-1}
 }
 const b=ac.createBufferSource(),flt=ac.createBiquadFilter(),vol=ac.createGain();
 b.buffer=hissSource;flt.type='bandpass';flt.Q.value=.78;
 flt.frequency.setValueAtTime(freq,at);flt.frequency.exponentialRampToValueAtTime(freq*.19,at+seconds);
 vol.gain.setValueAtTime(gain,at);vol.gain.exponentialRampToValueAtTime(.0001,at+seconds);
 b.connect(flt);flt.connect(vol);vol.connect(ac.destination);b.start(at);b.stop(at+seconds)
}
// Crossing tests keep the sound cues in sync through pauses and frame drops.
function fusionAudio(before,now,q=1){
 const hit=t=>before<t&&now>=t;
 if(hit(0)){latchNoise(4700,.32,.22);tone(87,640,.37,.058,'sawtooth');tone(230,1370,.29,.05,'triangle')}
 if(hit(.24)){tone(265,91,.23,.08,'sawtooth');latchNoise(2600,.18,.14)}
 if(hit(.56)){
   const f=[120,94,275,360,83,69,290,400][q/3|0]||120;
   tone(f,f*3.4,.44,.067,'triangle');tone(f*.5,f*2,.39,.04,'sawtooth')
 }
 for(const t of [.16,.455,.535,.73,.84,1.01])if(hit(t)){
   latchNoise(3700,.11,.38);tone(920-t*400,76,.076,.082,'square');tone(172,38,.14,.12,'triangle');
   tone(2130,830,.055,.024,'sine',.025)
 }
 if(hit(1.16)){
   tone(69,39,.38,.28,'triangle',.055);tone(1180,335,.19,.045,'square',.09);
   latchNoise(1540,.43,.65);tone(132,33,.57,.32,'sine');tone(335,57,.26,.083,'sawtooth');
   tone(890,172,.11,.055,'square');tone(523,410,.65,.072,'triangle',.07);
   tone(784,620,.7,.04,'triangle',.1)
 }
 if(hit(1.34))latchNoise(4200,.3,.18);
 if(hit(7.28)){tone(470,104,.45,.036,'sawtooth');latchNoise(2100,.42,.22)}
 if(hit(7.77))tone(296,57,.17,.1,'triangle')
}
const combatMix=new WeakMap();
function combatAudio(g,frame){
 const last=combatMix.get(g)||{};combatMix.set(g,last);
 const play=(at,key,interval)=>{if(!(at>frame)||at<(last[key]??-60)+interval)return false;last[key]=at;return true};
 if(play(g.fireAt,'weapon',6)&&!g.salvo){
   const k=g.fireTone;
   if(k==='hammer'||k==='fire'){latchNoise(360,.125,.085);tone(154,46,.16,.07,'triangle')}
   else if(k==='beam'||k==='ice'){tone(1250,290,.11,.027,'sine');tone(1880,710,.073,.014,'triangle')}
   else if(k==='return'||k==='spool'){latchNoise(1340,.11,.048);tone(404,805,.066,.022,'triangle')}
   else{tone(395,85,.072,.032,'triangle');latchNoise(1760,.049,.045)}
 }
 if(play(g.impactAt,'impact',5)){
   if(g.impactTone==='ice'){tone(1610,1110,.09,.021);tone(2320,1440,.12,.012,'sine',.018)}
   else if(g.impactTone==='heavy'){latchNoise(715,.117,.12);tone(218,52,.19,.083,'triangle');tone(109,37,.16,.06,'sine',.016)}
   else{latchNoise(2440,.045,.04);tone(813,431,.048,.016,'triangle')}
 }
 if(play(g.breakAt,'break',7)){tone(141,34,.154,.064,'triangle');latchNoise(480,.104,.064)}
 if(g.scanAt>frame||g.ruinAt>frame){tone(470,1050,.15,.054,'triangle');tone(880,1430,.17,.036,'sine',.07);if(g.ruinAt>frame)tone(1240,1860,.26,.046,'sine',.16)}
 if(g.superAt>frame){tone(96,443,.23,.05,'triangle');tone(850,132,.37,.05,'triangle',.11)}
}
let gameRAF=0,paintDue=0;
function loop(now){
 gameRAF=0;
 if(mode!=='play'||!game)return;
 gameRAF=requestAnimationFrame(loop);
 let dt=clamp((now-prev)/1000,0,.15);prev=now;acc+=dt;
 let g=game,prevOver=g.overCount,priorCharge=g.over,prevHp=g.hp,prevKills=g.kills,prevMod=g.mod,frame=g.frame;
 while(acc>=R&&!g.choice&&!g.result&&(!g.practice||g.frame<1200)){g.step(input);acc-=R}
 if(g.bossIn&&!g.endless&&g.boss&&g.boss.stage!==lastStage){lastStage=g.boss.stage;tone(880,220,.39,.095,'triangle');tone(620,156,.35,.05,'sine',.14)}
 recordRuin(g);
 if(!g.challenge&&!g.reprise&&g.trip.souvenir&&!profile.keeps.includes(g.d)){
    profile.keeps.push(g.d);profile.cash+=5;g.say('收藏 '+landmarks[g.d]+' · 工坊券 +5',3.4);save();autoSave()
 }
 if(g.mod&&!prevMod&&!g.challenge&&!g.reprise){addOnce(profile.mods,g.d);save()}
 if(g.raid?.crate&&g.raid.start>frame){tone(550,740,.12);tone(740,990,.15,.04,'sine',.12)}
 if(g.alarm>frame){tone(250,105,.41,.045,'triangle');tone(232,92,.38,.045,'triangle',.3)}
 if(g.motionAt>frame){
   const i=driveKind(g.grafts);
   if(i===0){latchNoise(1300,.17,.09);tone(780,80,.23,.045,'triangle')}
   else if(i===1){tone(260,700,.12,.05,'triangle');tone(460,1020,.13,.04,'sine',.12)}
   else tone(1120,1650,.08,.014,'sine')
 }
 if(g.airAt>frame){tone(941,110,.32,.043,'triangle');latchNoise(580,.28,.07)}
 if(g.uplink?.done>frame){tone(533,810,.18);tone(806,1210,.17,.04,'triangle',.16);autoSave()}
 if(g.siege?.lock-90>frame){tone(740,530,.17);tone(740,530,.17,.055,'triangle',.21)}
 if(g.siege?.last>frame){tone(140,35,.49,.12,'triangle');latchNoise(230,.48,.11);autoSave()}
 if(g.shiftAt>frame){latchNoise(970,.19,.09);tone(135,740,.31,.08,'triangle');tone(740,1480,.14,.041,'sine',.19);autoSave()}
 if(!g.result&&Math.floor(frame/900)!==Math.floor(g.frame/900))autoSave();
 music(g);if(g.overCount>prevOver||priorCharge>0)fusionAudio(g.overCount>prevOver?-1:8-priorCharge,8-g.over,g.route);
 if(g.salvo?.last>frame)weaponSound(g.route,g.salvo.i-1);
 if(g.dashStart>frame){latchNoise(1900,.17,.14);tone(171,740,.16,.042,'triangle')}
 if(g.coreFrame>frame){tone(202,48,.28,.15,'triangle');tone(550,1100,.18,.06,'sine',.04)}
 if(g.chainFrame>frame)tone(420+g.chainHits*78,680+g.chainHits*102,.1,.042,'triangle');
 if(g.linkAtMod>frame)tone(386,820,.125,.023,'triangle');
 if(g.frenzyAt>frame||g.temperAt>frame){tone(220,650,.19,.05,'triangle');tone(520,1050,.23,.04,'sine',.09)}
 if(g.comboAt>frame)latchNoise(970,.19,.09);
 if(g.syncAt>frame){tone(138,742,.17,.054,'triangle');latchNoise(163,.25,.08)}
 if(g.relayAt>frame)tone(440,1140,.25,.043,'sine');
 if(g.linkAt>frame){tone(680,1340,.115,.035,'triangle');tone(966,440,.19,.026,'sine',.07)}
 if(g.lastDodge>frame*R){tone(520,1400,.16,.065,'sine');tone(780,1900,.13,.04,'triangle',.07)}
 else if(g.hp<prevHp)tone(185,32,.25,.095,'sawtooth');
 combatAudio(g,frame);
 if((g.frame!==frame&&now+.6>=paintDue)||g.choice||g.result){
   const interval=1000/(settings.low?30:60);
   paintDue=now-paintDue>interval?now+interval:paintDue+interval;
   const began=Date.now();
   render.draw(g,input,stick);
   render.sampleCost(Date.now()-began)
 }
 if(g.practice&&g.t>=20)trialResults();else if(g.result)settle();else if(g.choice)pick()
}
loadArt().then(()=>{
 insets();render.resize();stashed=read(CK);
 if(stashed&&(stashed.id+'-'+(stashed.endless?2:0))===profile.lastID)drop();
 let invitationCode=new URLSearchParams(location.search).get('challenge');
 const exhibit=new URLSearchParams(location.search).get('fusion');
 const district=new URLSearchParams(location.search).get('scout');
 const range=/^([0-9]|1[01])-([0-7])-([0-9]{1,3})$/.exec(new URLSearchParams(location.search).get('range')||'');
 if(range)rangeInvite(...range.slice(1).map(Number));
 else if(invitationCode&&parseCode(invitationCode))challenge(invitationCode.toUpperCase());
 else if(district&&/^(?:[1-9]|1[012])$/.test(district))scout(Number(district)-1);
 else if(exhibit!==null&&/^([0-9]|1[0-9]|2[0-3])$/.test(exhibit))showcase(Number(exhibit));
 else home();
 if(!saveOK)toast('存储受限，本次进度可能无法保留');
}).catch(e=>{console.error(e);page.innerHTML='<div class="overlay"><h2>无法载入机库</h2><p>请检查 assets 资源是否完整，或重新加载。</p><button onclick="location.reload()">重试</button></div>'})

