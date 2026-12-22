'use strict';
// Terrain is baked once per run. Keep marks on walkable land separate from
// the silhouettes of the hard obstacles so ramps and docks stay legible.
function landscape(g,c,r){
 const d=g.d,t=districts[d][4],rock=g.walls.filter(w=>w.kind===5);
 const base=['#273246','#332d33','#34515e','#22283f','#33283d','#785036','#2a493e','#263f52','#292941','#456784','#252f41','#0a2a38'][d];
 rect(c,-1020,-1020,2040,2040,base);
 const fill=(x,y,w,h,a)=>rect(c,x,y,w,h,a);
 const strip=(x,y,u,v,clr,w)=>line(c,x,y,u,v,clr,w);
 function paving(x,y,w,h,step,dy,col){
   for(let j=0;j*dy<h;j++)for(let i=0;i*step<w;i++){
     let xx=x+i*step+(j%2)*step/2,yy=y+j*dy;
     fill(xx,yy,step-1,dy-1,col+(r()<.5?'13':'1f'));fill(xx,yy,step-2,1,'#c5e1f412')
   }
 }
 function slats(x,y,w,h){
   fill(x,y,w,h,'#131929a6');
   for(let i=0;i<h;i+=10){
     fill(x+1,y+i+1,w-2,8,r()>.5?'#647a8266':'#6f645960');fill(x+2,y+i+1,w-4,1,'#b5dfd65c');
     for(let xx of [x+6,x+w-9])fill(xx,y+i+4,3,3,'#192331')
   }
 }
 function dial(x,y,radius,shade,count=48){
   ring(c,x,y,radius,6,'#0d142a88');ring(c,x,y,radius-3,1,shade);
   for(let j=0;j<count;j++){
     const a=TAU*j/count,q=radius-(j%4?9:19);
     strip(x+cos(a)*radius,y+sin(a)*radius,x+cos(a)*q,y+sin(a)*q,shade,j%4?2:4)
   }
 }
 const points=(a,color,w)=>{
   c.beginPath();for(let [x,y] of a)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 };
 function cable(x,y,u,v,col='#7793a1'){
   strip(x,y,u,v,'#081224',13);strip(x,y,u,v,col,7);strip(x-1,y-2,u-1,v-2,'#ddf8ff52',2)
 }
 for(let j=0;j<189;j++)glow(c,r()*2040-1020,r()*2040-1020,55+r()*216,j%2?'#010b1d4d':t+'14');
 switch(d){
 case 0:
   for(let x of [-888,-342,0,342,888])paving(x-58,-1020,100,2040,22,14,'#88a0b9');
   for(let y of [-645,-309,-16,357,708])paving(-1020,y-46,2040,86,23,12,'#9f967b');
   for(let x of [-61,57]){
     fill(x,-1020,4,2040,'#141f34');fill(x,-1020,1,2040,'#e0a46470')
   }
   for(let y of [-532,33,626]){
     fill(-39,y-162,78,335,'#703432ad');
     for(let x of [-35,33])fill(x,y-162,2,335,'#ffc96a80');
     // A woven knot with a central square and four folded corners.
     for(let i=0;i<5;i++){
       c.save();c.translate(0,y-129+i*68);
       for(let j=0;j<4;j++){
         c.rotate(Math.PI/2);
         fill(-7,-7,14,3,'#eca65652');fill(-14,-14,18,3,'#f6ad5c55');
         fill(9,-19,4,14,'#f6ad5c55');fill(10,-22,8,4,'#ee974257');
         fill(-3,-24,6,6,'#ffd7864b')
       }
       c.restore()
     }
   }
   break;
 case 1:
   paving(-1020,-1020,2040,2040,86,61,'#968286');
   for(let y of [-543,-80,367,845]){
     fill(-1020,y-43,2040,86,'#171d2a');
     for(let x=-1020;x<1020;x+=23){
       fill(x,y-32,19,64,'#36404a');fill(x,y-24,17,48,'#262f39');
       for(let s of [-1,1]){fill(x,y+s*37,19,3,'#697682');fill(x+5,y+s*37,9,3,'#df8d43')}
     }
   }
   break;
 case 2:
   for(let x of [-905,-420,27,487,808])slats(x,-1020,130,2040);
   for(let w of rock){
     let y=w.y+w.h;
     slats(w.x-16,y-6,w.w+20,103);
     for(let i=w.x;i<1008;i+=123){
       fill(i,y+7,82,3,'#ffc46798');fill(i,y+73,85,3,'#eef2e479');
       fill(i+16,y+7,2,66,'#ffedc367');fill(i+72,y+7,2,66,'#ffedc367')
     }
   }
   break;
 case 3:
   for(let i=0;i<12;i++){
     let a=i*TAU/12;
     strip(0,-120,cos(a)*1530,-120+sin(a)*1530,'#8892be22',42);
     strip(0,-120,cos(a)*1530,-120+sin(a)*1530,'#b3b3fa46',2)
   }
   for(let rr of [64,172,324,454,609,750,876,1050])dial(0,-120,rr,'#ae9cfe86',rr<=324?48:96);
   ring(c,0,-120,118,105,'#9577ed22');
   for(let s of [64,172])ring(c,0,-120,s,2,'#82ffec88');
   break;
 case 4:
   for(let k=0;k<3;k++){
     let x0=(k-1)*678;
     for(let y=-1020;y<1020;y+=18){
       let x=x0+Math.round(84*sin(y*.006)+75*cos(.003*y));
       const x1=x0+Math.round(84*sin((y+18)*.006)+75*cos(.003*(y+18)));
       strip(x-24,y,x+24,y,'#151a22b7',8);
       for(let z of [-16,16]){strip(x+z,y,x1+z,y+18,'#160e1f',8);strip(x+z,y,x1+z,y+18,'#aca4b7',3)}
     }
   }
   for(let i=0;i<220;i++){
     let x=r()*2040-1020,y=r()*2040-1020;
     for(let j=0;j<6;j++){let dx=22*r()-7,dy=7+r()*12;
       strip(x,y,x+dx,y+dy,'#18172674',5);strip(x,y,x+dx,y+dy,'#ea74fd54',2);x+=dx;y+=dy}
   }break;
 case 5:
   for(let y=-1130;y<1120;y+=32){
     let path=[];for(let x=-1020;x<=1030;x+=17)path.push([x,y+53*sin(y*.004+x*.009)+95*sin(x*.004)+x*.08]);
     points(path,'#43253050',17);points(path,'#fec77a46',3)
   }
   for(let s of [-1,1]){
     for(let i=-1020;i<1020;i+=15)strip(i,-i+228+s*22,i+13,-i+215+s*22,'#3c283155',9)
   }break;
 case 6:
   for(let y=-1150;y<=1130;y+=21){
     let path=[];for(let x=-1020;x<=1050;x+=26)path.push([x,y+39*sin(x*.005+(y+85)/289)]);
     points(path,'#141e2c47',9);points(path,'#c0df7542',2)
   }
   for(let x of [-625,62,685]){
     let p=[];for(let y=-1020;y<=1030;y+=23)p.push([x+sin(y*.004)*124,y]);
     points(p,'#1028398c',87);points(p,'#927d5866',76);
     for(let i=1;i<p.length-1;i++){
       const [u,v]=p[i];
       for(let s of [-1,1]){
         fill(u+s*33-3,v,8,12,'#29382fad');fill(u+s*33-2,v,6,4,'#b0a47299');
         for(let k=0;k<4;k++)fill(u+s*(6+((i*7+k*11)%21)),v+k*5,4+k*2,3,'#e4c8822c')
       }
     }
   }break;
 case 7:
   for(let x of [-470,-48,221,400])slats(x,-1020,134,2040);
   for(let x of [-448,-44,212,404]){
     cable(x,-1020,x,1020);for(let y=-1010;y<1020;y+=42)fill(x+6,y,5,22,'#ffdf7dad')
   }
   for(let y of [-705,701]){
     slats(-485,y-63,698,129);
     for(let yy of [y-51,y+56])cable(-485,yy,213,yy)
   }
   break;
 case 8:
   for(let w of g.walls.filter(a=>a.kind===0)){
     const x=w.x+w.w/2,y=w.y+w.h/2;
     glow(c,x,y,265,'#617b5662');
     for(let i=0;i<10;i++){
       let path=[];
       for(let q=0;q<16;q++){
         const a=i*TAU/10+.21*sin(q*.8+i);
         path.push([x+12*q*cos(a),y+12*q*sin(a)])
       }
       points(path,'#19182880',13);points(path,'#633f6677',7);points(path,'#ea91ef36',1)
     }
   }break;
 case 9:
   for(let i=0;i<112;i++){
     let x=r()*2040-1020,y=r()*2040-1020;
     const path=[[x,y]];for(let j=1;j<6;j++){
        x+=r()*95-34;y+=r()*68;path.push([x,y])
     }
     points(path,'#21506b45',8);points(path,'#acebff80',2)
   }
   fill(-1020,-76,2040,152,'#91e4f428');
   for(let z of [-77,77]){
     fill(-1020,z,2040,2,'#c2f2ff84');
     for(let i=-1020;i<1020;i+=86)points([[i,z*.64],[i+13,z*.47],[i,z*.29]],'#c3f5fd7f',6)
   }break;
 case 10:
   paving(-1020,-1020,2040,2040,116,88,'#867b81');
   fill(-102,-1020,204,2040,'#162135');
   for(let x of [-95,95]){
     fill(x,-1020,4,2040,'#ddd9bb87');
     for(let y=-1008;y<=1020;y+=63){fill(x-3,y,9,16,'#ffac48');glow(c,x,y+8,18,'#ffad4766')}
   }
   for(let y=-1020;y<1020;y+=85)fill(-4,y,8,44,'#ebdfd976');
   for(let y of [-329,481,884]){
     fill(-85,y-93,170,100,'#1e2839');
     const stencil=['01001110','11001010','01001010','01001010','11101110'];
     stencil.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')fill(-48+i*12,y-80+j*12,12,12,'#c6d1db60')}));
     for(let x=-76;x<78;x+=20)fill(x,y,12,40,'#cbd3d47e')
   }
   dot(c,0,180,147,'#242432');dial(0,180,146,'#ffcc62bc');dial(0,180,90,'#b5cddd71');break;
 case 11:
   for(let rr of [96,297,563,847]){
     for(let s of [-1,1]){
       cable(s*rr,-rr,s*rr,rr,'#246176');cable(-rr,s*rr,rr,s*rr,'#246176')
     }
     for(let i=-rr;i<rr;i+=41)for(let s of [-1,1]){
       fill(s*rr-6,i,12,7,'#448597');fill(i,s*rr-6,7,12,'#448597')
     }
   }
   dial(0,0,74,'#61e5cc70',24);ring(c,0,0,46,3,'#8af8ff3b');
   break;
 }
 for(let i=0;i<8200;i++){
    let x=r()*2040-1020,y=r()*2040-1020;
    fill(x,y,2+r()*14,1+r()*4,i%2?'#bfd6e415':'#09112b32')
 }
 const organic=[4,5,6,8,9].includes(d);
 // Combine adjoining rock rectangles before painting to avoid interior seams.
 if(rock.length){
   const edges=(extra,col)=>{
     c.beginPath();for(let w of rock)c.rect(w.x-extra,w.y-extra,w.w+2*extra,w.h+2*extra);
     c.fillStyle=col;c.fill()
   };
   const water=({1:'#852d20',2:'#0f455d',4:'#22172e',5:'#432738',7:'#133d5b',9:'#183d61',10:'#121827',11:'#041324'})[d];
   edges(7,'#0a1524');edges(5,organic?t+'8c':'#738592');edges(2,'#102030');edges(0,water);
   c.save();c.clip();
   for(let w of rock){
     const x=w.x,y=w.y;
     for(let j=0;j<w.w*w.h/316;j++){
       let a=x+w.w*r(),b=y+w.h*r();
       fill(a,b,4+r()*34,1+r()*4,j%3===1?t+'5c':'#0711276c');
       if(d===1)fill(a-4,b-9,7+r()*17,4,'#ffab3773')
     }
     if(d===5||d===4){
       for(let j=0;j<w.w*w.h/1194;j++){
         let a=x+w.w*r(),b=y+w.h*r();
         fill(a,b,34,14,'#0b102675');fill(a,b,32,7,t+'64');fill(a,b,26,3,t+'55')
       }
     }
     if(d===11||d===10){
       for(let n=0;n<max(w.h,w.w);n+=21){
         let px=x+(w.w>w.h?n:0),py=y+(w.h>w.w?n:0);
         fill(px,py,min(7,w.w),min(7,w.h),t+'a0')
       }
     }
   }
   c.restore();
   for(let w of rock){
     if(organic)continue;
     c.save();c.translate(w.x,w.y);if(w.h>w.w)c.transform(0,1,1,0,0,0);
     const w1=max(w.w,w.h),h1=min(w.w,w.h);
     for(let x=7;x<w1-10;x+=32)for(let y of [-6,h1]){
       fill(x,y,19,6,'#242534');fill(x,y,9,5,d===11?t:'#f6b53e');
       if(x%128===7){fill(x,y-2,7,8,t);glow(c,x,y,25,t+'a7')}
     }
     if(d===1)for(let y of [1,h1-5]){fill(0,y,w1,4,'#ff9b32');for(let x=7;x<w1;x+=42)glow(c,x,y,48,'#ff5e2875')}
     c.restore()
   }
 }
 for(let w of g.walls){
   if(w.kind===5||w.kind===7)continue;
   const x=w.x+w.w*.5,y=w.y+w.h;
   if(!organic){
     fill(w.x-4,w.y-3,w.w+8,w.h+9,'#0b1524');fill(w.x-2,w.y-1,w.w+4,w.h+4,'#354150');
     for(let i=0;i<17;i++)fill(x+(r()-.5)*w.w,y+6+r()*29,3+r()*12,2,t+'44')
   }else{
     for(let i=0;i<37;i++){
       const a=i*2.4,b=.4+r()*.34,xx=x+w.w*cos(a)*b,yy=y-w.h*.5+w.h*sin(a)*b;
       fill(xx,yy,6+r()*6,4,'#0e1b3267');fill(xx,yy-1,5,2,t+'7a')
     }
     if(d===8)glow(c,x,y,103,'#fd7bf94d')
   }
 }
 if(d===0){
   for(let [x,y] of [[0,-84],[0,102],[0,281],[-640,4],[630,4],[0,667],[0,-629],[-574,602],[619,-610]]){
     for(let s of [-1,1]){fill(x+s*80-3,y,6,41,'#23182a');fill(x+s*80-3,y,2,41,'#c18a47')}
     for(let i=-80;i<=80;i++)fill(x+i,y+12-(i*i/552|0),1,2,'#11172b');
     for(let i=-3;i<=3;i++){
       let a=x+23*i,b=y+12-i*i;
       fill(a-6,b,12,4,'#612537');fill(a-5,b+3,10,11,'#e43d21');fill(a-3,b+4,6,9,'#ffe47b');
       fill(a-1,b+14,2,6,'#ffa63a');glow(c,a,b+9,26,'#ff8e418f')
     }
   }
 }
 if(d===6){
   const [a,b]=g.trip.sites;
   for(let s of [-1,1]){
     strip(a.x+s*8,a.y-38,b.x+s*8,b.y-38,'#142025',5);
     strip(a.x+s*8,a.y-39,b.x+s*8,b.y-39,'#cdc6af',1)
   }
 }
}

function localModel(id){
 return cachedArt('district:'+id,()=>{
   const v=new SS.Vol(52,58,52),b=(...p)=>v.box(...p),c=(...p)=>v.cyl(...p);
   const Y=lamp(0xffce68),T=lamp(0x86ffe0),A=0xed8732,B=0x345676,L=0xa4c1cf,D=0x192c41,W=0xd3eaf6;
   if(id==='insulator'){
     b(15,18,0,37,36,6,D);b(18,18,6,33,33,10,A);
     c(26,27,10,29,6,6,B);
     for(let z of [13,20,27])c(26,27,z,z+3,11,8,W);
     c(26,27,31,35,6,6,T)
   }else if(id==='relay'||id==='finish'){
     b(16,16,0,35,40,5,D);b(17,15,5,34,39,7,L);b(20,21,6,31,35,40,B);
     b(21,19,7,24,23,39,id==='relay'?A:W);b(25,18,9,29,24,36,T);
     b(17,20,35,34,34,45,D);b(16,19,42,35,36,47,id==='relay'?A:W);
     b(19,16,37,32,21,42,Y);b(18,19,47,33,34,48,L)
   }else if(id==='spore'){
     c(26,28,1,9,2,9,A);c(26,28,8,24,9,12,0xff9c31);
     c(26,28,24,37,12,3,0xffda62);b(17,17,12,32,23,25,Y);
     b(19,17,23,24,24,29,W);b(24,26,36,27,31,43,T)
   }else if(id==='tea'){
     b(1,11,0,50,45,3,0x395244);b(0,11,3,51,15,5,0x80654a);
     for(let j=0;j<2;j++)for(let i=0;i<9;i++){
       let h=6+(i*7+j*11)%4,x=4+i*5,y=19+j*14;
       v.ellipsoid(x,y,h,6,8,5,j?0x528543:0x326347);
       v.ellipsoid(x,y,h+3,5,7,4,j?0x95bf60:0x68994f);
       b(x-1,y-2,h+6,x+1,y,h+7,0xaccc66)
     }
   }else if(id==='ship'){
     for(let i=0;i<51;i++){
       let w=Math.min(12,2+Math.floor(i*.58),54-i);
       b(26-w,3+i,0,26+w,3+i,6,D);b(26-w,3+i,6,26+w,3+i,8,0xc4482f);
       b(27-w,3+i,9,25+w,3+i,11,L)
     }
     b(16,26,12,36,47,20,W);b(15,23,19,37,38,24,B);b(19,22,20,33,30,23,T);
     b(15,22,25,37,40,26,A);b(24,29,26,26,30,37,L);b(21,29,36,29,30,37,Y);
     c(26,14,12,15,5,4,B)
   }else if(id==='lamp'){
     c(26,28,0,4,12,9,D);c(26,28,5,42,2,2,0x813521);
     b(8,24,34,44,31,39,0x952923);b(7,23,38,45,33,40,A);
     for(let x of [14,38]){
       c(x,24,11,34,4,4,A);c(x,24,16,30,8,8,0xdc3b26);b(x-4,16,18,x+4,20,28,Y);
       b(x-1,24,8,x,24,11,0xff9545)
     }
   }else if(id==='cart'){
     b(7,11,2,44,45,11,0x992e28);b(7,12,12,44,44,27,0x37738b);
     for(let x of [7,25,41])b(x,11,12,x+3,45,27,A);
     b(6,10,27,45,46,30,0xf6bb4f);b(23,24,30,29,31,44,D);b(11,25,42,42,32,45,L);
     b(11,10,6,41,11,8,Y)
   }else if(id.startsWith('cargo')){
     const k=[0x3198bd,0xdf7133,0x459b69][Number(id.slice(-1))];
     b(2,13,1,49,41,23,D);b(3,11,4,48,42,22,k);
     for(let x=4;x<48;x+=5)b(x,10,2,x+1,42,23,k);
     b(6,9,10,20,11,17,W)
   }else if(id==='scrap'){
     for(let i=0;i<5;i++)for(let j=i;j<8-i;j++)b(j*5+5,8,i*5,j*5+8,44,i*5+4,(i+j)%2?0xb06c48:L)
   }else if(id==='switch'){
     c(26,28,0,7,18,18,B);c(26,28,8,15,13,12,L);c(26,28,16,21,4,4,A);
     for(let j=0;j<36;j++){
       let x=Math.round(26+16*cos(j*TAU/36)),y=Math.round(28+16*sin(j*TAU/36));
       b(x-2,y-2,21,x+2,y+2,24,A)
     }
     b(9,26,21,43,30,23,A);b(24,12,21,28,44,23,A);c(26,28,24,27,5,4,T)
   }
   return miniature(v,id==='tea'?0:id==='ship'?.12:-.43,id==='ship'?58:39)
 })
}
function kitIcon(d){
 if(d===0)return localModel('lamp');
 if(d===7)return localModel('ship');
 if(d===6)return localModel('cart');
 if(d===11)return localModel('switch');
 return townProp(d,0)
}
function powerVisuals(c,g,raise){
 const p=g.trip.power,d=g.d;if(!p)return;
 if(d===7){
   const pt=shipOffset(g);
   raise(pt.y,()=>{c.save();c.translate(pt.x,pt.y);c.rotate(g.aim-Math.PI/2);
   for(let i of [-7,7])rect(c,i,-24,4,16,'#61e9ffac');
   glow(c,0,0,34,'#48d4ff84');drawFit(c,kitIcon(7),0,0,35,57);c.restore()})
 }
 if(d===9&&p.sequence){
   const s=p.sequence;
   raise(s.y,()=>{c.save();c.globalAlpha=.69;
   const t=g.t-s.start;
   glow(c,s.x,s.y,65,'#94faffaa');drawFit(c,kitIcon(9),s.x,s.y-16,71,77);
   for(let i=0;i<8;i++){
     let th=TAU*i/8+t;
     rect(c,s.x+cos(th)*44,s.y+sin(th)*44,5,5,'#beefff')
   }
   c.restore()})
 }
 if(d===8||d===1){
   for(const z of g.zones)if(z.c==='#ba8ffe'||z.c==='#ff823b'){
     raise(z.y,()=>{c.save();c.globalAlpha=min(.8,z.t);
     if(d===8)drawFit(c,townProp(8,0),z.x,z.y-8,52,51);
     for(let i=0;i<9;i++){
       const a=i*2.4+g.t*.6;
       rect(c,z.x+cos(a)*z.r*.73,z.y+sin(a)*z.r*.64-19*((i*.6+g.t)%1),6,4,d===1?'#ffce66':'#ffbbff')
     }
     c.restore()})
   }
 }
}
function powerEffect(c,f,n){
 if(f.kind==='crystal')drawFit(c,kitIcon(4),f.x,f.y-16,76,39+47*sin(n*Math.PI));
 if(f.kind==='hook'){
   const y=f.y-17-(1-min(n*5,1))*69;
   rect(c,f.x-3,y-186,6,186,'#10202d');stitches(c,f.x,y-186,f.x,y,4,'#ffb351',5);
   drawFit(c,localModel('cargo1'),f.x,y,87,69);
   for(let j of [-1,1])rect(c,f.x+j*(82-n*46),f.y-6,6,12,'#ffe49a')
 }
 if(f.kind==='tide'){
   let r=f.r*(f.inward?1-n:n);
   for(let j=0;j<36;j++){let a=j*TAU/36;rect(c,f.x+cos(a)*r,f.y+sin(a)*r,9,5,'#76ffe4')}
 }
}
function siteImage(g,p,spent=false){
 if(p.k==='hunt')return trailArt(3,1);
 if(p.slot!=null)return ruinArt(g.d,p.mode);
 if(p.k==='device')return localModel('switch');
 if(p.k==='relic')return townProp(g.d,0);
 if(p.k!=='job')return placeArt(p.k,spent);
 const d=g.d,k=['lamp','scrap','cargo'+p.order,null,null,null,'cart','ship',null,null,null,'switch'][d];
 if(k)return localModel(k);
 if(d===5||d===9)return placeArt('gate',spent);
 return townProp(d,0)
}
function fieldMotion(c,g,X,Y,W,H,raise){
 const d=g.d,t=g.t,j=g.trip.job,s=g.trip.sites;
 const a=s[0];
 if(d===11)bridgeDecks(c,g);
 if(d===3){
   const phase=g.trip.terrain?.phi??t*.72;
   for(let k=0;k<5;k++){
     const a=phase-k*.044;
     for(let r=59;r<=565;r+=14){
       const x=Math.round(cos(a)*r),y=Math.round(sin(a)*r)-120;
       if(x+X<0||x+X>W||y+Y<0||y+Y>H)continue;
       const size=k===0?6:4;
       rect(c,x-2,y-2,size,size,['#93f8ffbf','#83d7ff76','#819fff53','#819fff3d','#819fff29'][k]);
       if(k===0)rect(c,x-2,y+4,6,2,'#4379aa')
     }
   }
   for(let r of [64,172,324,454,609]){
     for(let k=0;k<9;k++){
       const a=phase-k*10/r;
       const x=Math.round(cos(a)*r),y=Math.round(sin(a)*r)-120;
       rect(c,x-3,y-3,7,7,'#182947');
       rect(c,x-2,y-2,5,5,k===0?'#fff8bc':k<3?'#93feff':'#7284ba')
     }
   }
 }
 if(d===1)for(let [i,y] of belts.entries()){
   const sign=g.trip.terrain&&i%2?-1:1;
   if(y+Y<-45||y+Y>H+42)continue;
   for(let x=Math.floor(-X/61)*61+sign*(t*78%61);x<W-X+60;x+=61)
     for(let k=0;k<8;k++)for(let z of [-1,1])rect(c,x-sign*2*k,y+z*k*2,7,3,'#ffc16488')
 }
 if(d===5||d===8||d===11||d===2){
   for(let i=0;i<27;i++){
     const x=((i*131+(d===5?t*128:sin(t+i)*29)+X*.25+2400)%512)-X-85;
     const y=((i*i*347+Y*.3+3200-t*(d===5?76:23))%(H+44)+H+44)%(H+44)-Y-22;
     if(d===5)stitches(c,x,y,x+18,y-10,2,'#ffe8b538');
     if(d===8){glow(c,x,y,9,'#ff89f978');rect(c,x,y,2,3,'#ffe697ab')}
     if(d===11){
       const size=2+i%4;footprint(c,x,y,size,'#8bdbef55',size-2);rect(c,x-2,y-size,2,2,'#a5f4ff99')
     }
     if(d===2)rect(c,x,y,13,1,'#bee3f744')
   }
 }
 if(d===9&&j.index&&g.trip.keys<2)for(let i=0;i<6;i++){
   let z=(t*300+i*43)%110;rect(c,g.x-25-z,g.y+6+18*sin(i*12.2),25,2,'#ebffff9e')
 }
 if(j.cargo){
   const y=g.y-sin(g.dir)*39;
   raise(y,()=>drawFit(c,localModel('cargo'+j.serial),g.x-cos(g.dir)*39,y,37,29))
 }
 if(d===6&&j.ride){
   rect(c,g.x-42,g.y+12,84,18,'#792924');rect(c,g.x-41,g.y+10,82,6,'#ecbb55');
   for(let i of [-38,37])stitches(c,g.x+i,g.y+12,g.x,g.y-44,3,'#b2c0ce')
 }
 if(d===10&&j.unlockedAt!=null){
   const f=t-j.unlockedAt;
   if(f<2){
     const y=a.y-f*f*260;
     glow(c,a.x,y,70,'#ff9d27af');drawFit(c,townProp(10,0),a.x,y-39,86,89);
     for(let i=0;i<24;i++)rect(c,a.x+17*sin(i+t*28)-9,y+i*6,15,13,i%2?'#ff893786':'#fff9b29c')
   }
 }
}
function paintJob(c,g,p,raise){
 const d=g.d,t=g.t,j=g.trip.job,q=guideJob(g),done=p.done;
 const hot=p===q,lit=d===11?j.mask>>p.order&1:hot;
 const col=done?'#90abbe':lit?'#76ffe2':'#ffc468',r=[47,100,43,118,57,55,48,145,79,55,146,42][d];
 if(d===7){
   if(!done){
     const ok=followBoat(g);rect(c,p.x-67,p.y-118,134,236,ok?'#52ffcf26':'#77dafe14');
     c.strokeStyle=ok?'#86ffdf':'#90efffb5';c.lineWidth=2;c.setLineDash([10,5]);c.strokeRect(p.x-67,p.y-118,134,236);c.setLineDash([]);
     for(let i=0;i<6;i++)rect(c,-138+sin(t*4+i)*9-i*2,p.y-60-i*9,31+i*4,3,'#d7ffff80')
   }
   raise(p.y,cover=>cover(localModel('ship'),-132,p.y-19,84,136));
   stitches(c,-98,p.y,p.x,p.y,3,'#7af1e681',7)
 }
 if(d===8&&!done){
   tilesAround(c,p.x,p.y,r,'#cfe483ab',36,1,3);
   for(let i=0;i<3;i++)if(!(j.mask>>i&1)){
     const f=sporePoint(g,i);glow(c,f.x,f.y,34,'#fee358bc');
     raise(f.y,()=>drawFit(c,localModel('spore'),f.x,f.y,19,27))
   }
 }
 c.save();c.translate(p.x,p.y);
 if(!done){
   if(d!==7&&d!==8&&d!==3)floorBeacon(c,0,0,r,col,hot,d===10?p.progress:0);
   if(d===3&&p.progress>0)tilesAround(c,0,0,r,'#75ffe0',108,p.progress,6);
   if(d===11||d===0||hot)glow(c,0,0,65,col+'7c');
   if(d===5||d===9){
     for(let i of [-1,1]){
       raise(p.y,cover=>{cover(localModel(d===9?'finish':'relay'),p.x+i*45,p.y-18,27,56);glow(c,p.x+i*45,p.y-33,16,col+'70')})
     }
   }
 }
 c.restore();
 raise(p.y+12,cover=>{
 c.save();c.translate(p.x,p.y);
 if(done&&d===0){glow(c,0,-20,84,'#ff9a38ce');glow(c,0,-17,47,'#ffcf4d87')}
 else if(done)c.globalAlpha=.46;
 const size=d===3?122:d===10?113:d===8?99:d===6?69:54;
 if([3,8,10].includes(d)&&!done){
   rect(c,-size*.39,-8,size*.78,27,'#091629b8');rect(c,-size*.32,14,size*.64,4,col+'b3');
   for(let i of [-1,1])rect(c,i*size*.39,-6,3,16,col)
 }
 if(d!==7&&!(d===6&&j.ride)&&!(d===10&&done)){
   c.save();c.translate(-p.x,-p.y);
   cover(siteImage(g,p),p.x,p.y-size*.35,size,size);
   c.restore()
 }
 if(!done&&dist(g,p)>53){
   const name=jobName(g,p),w=name.length*13+17,y=-size*.84-9;
   if(Math.abs(g.x-p.x)>w*.5+52||g.y<p.y+y-52||g.y>p.y+y+94)tagPlate(c,name,0,y,col)
 }
 if(!done&&p.progress>0&&p.progress<1){
   rect(c,-31,24,62,6,'#0e1e28');rect(c,-30,25,60*p.progress,4,col)
 }
 c.restore()
 })
}
// Scale the actual playfield when viewing the survey. Legacy saves retain
// their old schematic to match the streets they were originally played on.
function bridgeDecks(c,g){
 for(const w of g.trip.job.bridges||[]){
   c.save();c.translate(w.x,w.y);if(w.h>w.w)c.transform(0,1,1,0,0,0);
   rect(c,0,-8,166,71,'#173949');
   for(let n=-5;n<=55;n+=10)rect(c,2,n,162,7,'#396579');
   for(let x of [0,158]){
     rect(c,x,-8,8,71,'#072535');rect(c,x+2,-6,4,65,'#64ffcb')
   }
   c.restore()
 }
}
function districtSurvey(c,g,bg){
 c.imageSmoothingEnabled=false;c.drawImage(bg,-LIMIT,-LIMIT,LIMIT*2,LIMIT*2);
 if(g.d===11)bridgeDecks(c,g);
 terrainArt(c,g,true);
 if(g.trip.hunt?.signal){
   const p=g.trip.hunt.signal;
   tilesAround(c,p.x,p.y,171,'#ffed76',34,1,10)
 }
 for(const p of g.trip.ruins||[])if(!p.done&&p.known)for(const a of p.route)rect(c,a.x-5,a.y-5,10,10,siteTypes[p.k][2]+'c7');
 for(let w of g.walls){
   if(w.kind===5)continue;
   rect(c,w.x-3,w.y-3,w.w+6,w.h+6,'#acc8dd94');rect(c,w.x,w.y,w.w,w.h,'#101e2d');
   const landmark=g.trip.ruins?.find(p=>!p.done&&p.wall.x===w.x&&p.wall.y===w.y);
   const art=landmark?siteImage(g,landmark):w.kind===6?localModel('tea'):w.kind===7?localModel('ship'):townProp(g.d,w.kind,w.id%(g.d===0||g.d===6?5:3));
   drawFit(c,art,w.x+w.w/2,w.y+w.h/2,w.w,w.h+8)
 }
}


// Draw interactive terrain in world coordinates for combat, briefing and atlas.
// Open decks cover the original ground tiles even on a warm renderer cache.
function terrainArt(c,g,map=false,raise){
 const F=g.trip.terrain,d=g.d,t=g.t;
 if(!F||g.practice)return;
 const cyan='#73ffde',gold='#ffcb68',edge='#112137',dim='#a0b1c5';
 const shown=(x,y)=>map||Math.abs(g.x-x)<335&&Math.abs(g.y-y)<650;
 function arrow(x,y,a,col,size){
   const u=cos(a),v=sin(a);
   for(const s of [-1,1])stitches(c,x-u*size+v*size*s,y-v*size-u*size*s,x,y,map?7:3,col)
 }
 function strip(x,y,a,l,w,col){
   const u=cos(a),v=sin(a);
   for(let j=-l;j<=l;j+=42){
     const X=x+u*j,Y=y+v*j;
     if(!shown(X,Y))continue;
     for(const side of [-1,1]){
       const px=X+v*side*w,py=Y-u*side*w;
       stitches(c,px,py,px+u*26,py+v*26,map?7:3,col+'94')
     }
     if(map||Math.abs(j%84)<2)arrow(X+u*(map?0:t*52%35),Y+v*(map?0:t*52%35),a,col+(map?'de':'99'),map?15:8)
   }
 }
 if(d===1&&map)for(const [i,y] of belts.entries())strip(0,y,i%2?Math.PI:0,930,36,gold);
 if(d===5)strip(114,114,gust(g)>0?-.7854:2.3562,1180,50,'#fff199');
 if(d===10)for(const y of [320,-336,678])for(const s of [-1,1]){
   strip(s*144,y,s<0?0:Math.PI,125,39,cyan);
   if(!map)for(let k=0;k<7;k++){
     const x=s*(268-k*13);
     rect(c,x,y-37,10,73,'#121f3694');rect(c,x,y-33,6,67,k===Math.floor(t*12)%7?cyan:'#5899bc97')
   }
 }
 if(d===11)for(const b of g.trip.job.bridges||[]){
   const x=b.x+b.w/2,y=b.y+b.h/2,a=b.w>b.h?Math.PI/2:0;
   for(const s of [-1,1])strip(x+cos(a)*s*58,y+sin(a)*s*58,a+(s<0?0:Math.PI),48,36,cyan)
 }
 if(F.strike){const p=F.strike;floorBeacon(c,p.x,p.y,114,gold,true,1-(p.time-t)/.48)}
 if(F.pump?.until>t){
   const p=F.pump;for(let i=0;i<3;i++){
     const u=(t*1.14+i/3)%1;
     tilesAround(c,p.x,p.y,18+180*(p.sign>0?u:1-u),cyan+'b2',32,1,4)
   }
 }
 if(d===3&&map)for(const r of [172,454])tilesAround(c,0,-120,r,'#8beefa',54,1,10);
 for(const a of F.items){
   const w=a.cut,x=a.x,y=a.y,lock=streetLock(g,a);
   if(w){
     const xx=w.x+w.w/2,yy=w.y+w.h/2,along=a.axis==='x';
     if(a.open){
       c.save();c.translate(w.x,w.y);if(!along)c.transform(0,1,1,0,0,0);
       const l=along?w.w:w.h,h=along?w.h:w.w;
       const plate=d===1?'#77513d':d===4?'#423752':d===6?'#50634d':d===0?'#5a4851':'#526778';
       rect(c,-3,-2,l+6,h+4,edge);
       for(let j=0;j<l;j+=12){
         rect(c,j,1,min(11,l-j),h-2,plate);
         rect(c,j,1,min(10,l-j),2,'#ffecbd88');
         for(let k of [8,h-10])rect(c,j+3,k,3,3,'#aabbc780')
       }
       for(let k of [0,h-4])rect(c,-2,k,l+4,4,cyan);
       if(d===6)for(let i of [-1,1])stitches(c,0,h/2+i*11,l,h/2+i*11,3,a.next>t?'#99642e':gold,4);
       c.restore()
     }else if(map)stitches(c,x,y,xx,yy,8,gold,10);
     else if(shown(x,y))for(let j=0;j<4;j++){
       const p=(j+(t*2)%1)/4;
       rect(c,x+(xx-x)*p-2,y+(yy-y)*p-2,5,4,lock?dim:gold)
     }
   }
   if(!shown(x,y)||a.open)continue;
   const col=a.grown?cyan:lock?dim:gold;
   if(map){
     if(a.to)stitches(c,x,y,a.to.x,a.to.y,7,'#ffdf8e',9);
     rect(c,x-30,y-30,60,60,edge);rect(c,x-25,y-25,50,50,col);
     rect(c,x-18,y-18,36,36,'#283e53');rect(c,x-7,y-7,14,14,col);
     continue
   }
   if(a.grown&&a.type==='slow'){
     footprint(c,x,y,176,'#79f78718');tilesAround(c,x,y,173,'#9aff97',35,1,4)
   }
   if(d===2&&a.to)stitches(c,x,y,a.to.x,a.to.y,2,'#f6c4807d',7);
   contactShade(c,x,y+7,24,8);
   raise(y+7,()=>{
   rect(c,x-18,y-9,36,23,edge);armor(c,x-14,y-10,28,17,'#455b74');
   for(const j of [-1,1])rect(c,x+j*17-2,y-7,4,15,col);
   if(d===8){
     rect(c,x-5,y-23,10,23,'#d0b8b7');rect(c,x-16,y-23,32,9,a.type==='slow'?'#70ca7b':'#de72fe');
     rect(c,x-10,y-29,20,6,a.type==='slow'?'#b5fd76':'#ef9cfc');
     for(let s of [-1,1])rect(c,x+s*5-2,y-24,5,4,'#fff8d5')
   }else if(d===9){
     for(let j=-7;j<=7;j++)rect(c,x+j,y-33+Math.abs(j)*2,2,27-Math.abs(j)*2,j<0?'#bff9ff':'#4894ca');
     rect(c,x-4,y-27,3,15,'#ffffff')
   }else if(d===5||d===11){
     armor(c,x-5,y-17,10,14,'#527085');
     rect(c,x-11,y-30,22,21,edge);
     for(let j=0;j<4;j++){
       const th=t*(d===5?gust(g):a.sign)*3+j*1.57;
       stitches(c,x,y-20,x+cos(th)*11,y-20+sin(th)*11,5,d===5?gold:cyan)
     }
     rect(c,x-3,y-23,6,6,'#fffad1')
   }else if(d===10){
     const armed=F.start?.until>t&&F.start.y===y;
     armor(c,x-6,y-23,12,22,'#355574');
     rect(c,x-8,y-23,16,8,armed?cyan:col);
     if(armed)glow(c,x,y-20,32,'#70fffacc')
   }else if(d===4){
     for(let i=-1;i<2;i++)armor(c,x+i*8-3,y-19,6,18,'#d94d47');
     rect(c,x-1,y-26,2,7,col);rect(c,x-5,y-27,10,3,col)
   }else if(d===2||d===6){
     armor(c,x-9,y-28,18,15,'#d29248');rect(c,x-2,y-14,4,10,col);
     rect(c,x-9,y-6,10,4,col);rect(c,x-9,y-10,4,5,col)
   }else if(d===3){
     for(let j=0;j<7;j++)rect(c,x-3*j,y-12-j*2,6*j+2,3,j<4?'#307b92':'#66ccde');
     rect(c,x-2,y-31,4,13,col)
   }else{
     armor(c,x-11,y-23,22,18,'#29364a');rect(c,x-2,y-25,4,17,'#869db1');
     rect(c,x-8,y-26,16,6,col);rect(c,x-6,y-26,12,2,'#fff2d9')
   }
   if(a.time)tilesAround(c,x,y,32,cyan,32,min(1,a.time/.38),4);
   if(dist(a,g)<168&&dist(a,g)>47&&(Math.abs(g.x-x)>84||g.y<y-96||g.y>y+48)){
     const word=a.name+(a.cool>t&&!a.grown?' '+Math.ceil(a.cool-t):'');
     const w=word.length*13+10;rect(c,x-w/2,y-55,w,18,'#071427da');
     label(c,word,x,y-41,12,col)
   }
   })
 }
 if(F.decoy?.until>t){
   const p=F.decoy;tilesAround(c,p.x,p.y,37,'#c7f6ff',25,(p.until-t)/6,4);
   if(!map)for(let i=0;i<7;i++)rect(c,p.x-18+3*Math.abs(i-3),p.y-11-6*i,36-6*Math.abs(i-3),5,i===4?'#f4ffff':'#90f4ffd2')
 }
}


// These are rendered once with the same light, depth buffer and stepped edges as the mechs.
function ruinArt(d,m){
 return cachedArt('ruin/'+d+'/'+m,()=>{
   const v=new SS.Vol(72,60,76),b=(...a)=>v.box(...a),c=(...a)=>v.cyl(...a);
   const D=0x102239,N=0x2e415c,E=0x6787a1,S=0xc4d8e4,B=0x8d482c,A=0xe89837,R=0xb62d2c;
   const amber=lamp(0xffbf49),mint=lamp(0x55ffde),sun=lamp(0xfff6b0),pink=lamp(0xf28aff),blue=lamp(0x63d6ff);
   const L=m<3?amber:m<6?mint:pink,K=parseInt(districts[d][4].slice(1),16);
   const stem=(x,y,h,col)=>{b(x-2,y-2,2,x+2,y+2,h,D);b(x-1,y-2,3,x+1,y-2,h,col);b(x-3,y-3,h-1,x+3,y+3,h+2,E)};
   const rail=(x,y,z,w)=>{b(x,y,z,x+w,y+3,z+4,N);b(x,y,z+4,x+w,y+3,z+5,E);for(let i=2;i<w-4;i+=9)b(x+i,y,z+1,x+i+4,y,z+2,L)};
   function deck(){
     b(5,9,0,66,49,4,D);b(7,10,4,64,48,6,E);b(9,11,6,62,46,7,N);
     for(const x of [6,55]){b(x,9,4,x+10,17,8,K);b(x+1,8,5,x+9,8,6,L)}
   }
   function roof(z,w,col){
     for(let i=0;i<8;i++){
       const r=w-i*2;
       b(36-r,10+i*2,z+i,36+r,50-i*2,z+i,i===0?A:i===1?D:i%2?col:N);
       for(let s of [-1,1])b(35+s*r,10+i*2,z+i,37+s*r,49-i*2,z+i+2,i<2?A:E)
     }
     b(24,27,z+8,48,32,z+10,A)
   }
   function coil(x,y,h,r,col){
     c(x,y,3,h,r,r-2,N);
     for(let z=8;z<h-1;z+=8){c(x,y,z,z+2,r+1,r+1,E);c(x,y,z+3,z+4,r,r,col)}
     c(x,y,h,h+4,r+1,r-1,D);c(x,y,h+5,h+6,r-3,r-3,col)
   }
   function crystal(x,y,z,h,r,col){
     c(x,y,z,h-9,r,r,col);c(x,y,h-8,h,r,1,S);
     b(x-2,y-r,z+2,x+1,y-r,h-9,L)
   }
   deck();
   switch(m<6?m:6+d){
   case 0: // heavy blast door with a stepped arch and locking teeth
     for(const x of [10,51]){
       b(x,14,6,x+11,45,38,N);b(x+2,13,8,x+9,19,36,K);
       for(let z=11;z<34;z+=6)b(x+3,12,z,x+8,13,z+2,amber)
     }
     b(15,18,35,57,44,42,E);b(19,17,36,53,18,40,D);
     for(let j=0;j<7;j++)b(22,21,7+4*j,50,24,9+4*j,j%2?N:E);
     b(32,17,10,40,21,36,A);b(34,16,19,38,17,28,sun);rail(17,13,41,38);
     for(const x of [16,56])coil(x,35,44,7,amber);break;
   case 1:
     coil(36,31,37,18,amber);
     for(let i=0;i<5;i++)c(36,31,42+i*4,46+i*4,12-i*2,10-i*2,i%2?amber:R);
     for(const x of [12,60]){coil(x,37,x===12?54:42,7,amber);rail(x-6,13,18,12)}
     b(27,8,6,45,15,24,B);b(29,7,7,43,9,21,amber);b(33,6,8,39,7,18,sun);break;
   case 2:
     for(let x of [13,55]){stem(x,32,47,A);b(x-5,17,6,x+5,35,18,N)}
     rail(5,23,46,61);b(29,19,43,44,35,54,A);b(32,18,46,41,19,51,amber);
     for(let x of [32,40])b(x,26,28,x+1,27,45,D);
     for(let z of [7,19])for(let x of [14,31,48])if(z===7||x===31){
       b(x,13,z,x+13,29,z+11,B);b(x+1,12,z+1,x+12,13,z+10,A);b(x+4,11,z+4,x+9,12,z+7,sun)
     }break;
   case 3:
     for(let x of [10,60])stem(x,32,37,K);
     b(3,18,35,67,46,39,N);rail(4,16,39,63);
     b(8,21,10,61,40,29,K);b(9,19,18,60,20,26,D);
     for(let x=11;x<60;x+=9)b(x,18,20,x+6,20,25,mint);
     for(let x of [17,49])c(x,26,29,34,6,6,E);
     for(let x of [14,49])b(x,15,7,x+6,26,12,D);break;
   case 4:
     for(const x of [13,58]){stem(x,31,44,S);b(x-6,21,8,x+6,37,31,N);b(x-4,19,15,x+4,22,41,mint)}
     for(let i=0;i<7;i++){
       b(12+i*2,24,39+2*i,59-i*2,37,41+2*i,i%2?N:K)
     }
     for(let s of [-1,1])for(let i=0;i<7;i++)b(34+s*i*2,20,48-i,37+s*i*2,21,50-i,mint);break;
   case 5:
     for(let x of [17,54])coil(x,30,28,9,mint);
     for(let x of [19,52])for(let i=0;i<5;i++)b(x-4,28,32+i*6,x+4,34,35+i*6,E);
     stem(36,31,56,K);c(36,31,42,45,9,13,D);c(36,31,46,47,13,12,mint);c(36,31,56,64,6,1,sun);break;
   case 6:case 12:{
     const tea=d===6;
     for(let j=0;j<2;j++){
       const h=8+24*j,w=25-6*j;
       b(36-w,16,h,36+w,45,h+16,tea?0x572a29:R);
       for(let x=36-w+3;x<34+w;x+=8){b(x,14,h+2,x+4,15,h+14,tea?mint:amber);b(x+2,13,h+1,x+2,14,h+15,B)}
       roof(h+15,w+8,tea?0x32806d:0x284865)
     }
     if(!tea)for(let x of [6,17,54,65]){b(x,11,9,x,11,24,B);c(x,11,12,20,4,4,R);c(x,11,14,18,4,4,sun)}
     c(36,29,56,69,4,0,A);break
   }
   case 7:
     for(let x of [14,56])coil(x,34,x===14?56:44,9,amber);
     for(let i=0;i<6;i++)rail(6+i*3,21,19+5*i,58-6*i);
     c(36,23,4,28,17,11,B);c(36,23,29,38,13,16,E);c(36,23,39,40,13,12,amber);
     for(let i=0;i<5;i++)b(25+i*4,5,5,27+i*4,20,26,i%2?amber:R);break;
   case 8:case 15:{
     const ice=d===9;
     for(let i=0;i<6;i++)b(11-i,22-i,4+i*3,60+i,37+i,7+i*3,i===5?S:i===4?K:N);
     b(20,21,22,52,39,32,S);b(22,19,26,49,21,30,blue);
     if(ice){for(const x of [14,54,39])crystal(x,34,20,x===39?64:49,8,0x609ad1)}
     else{stem(34,30,63,S);for(let i=0;i<13;i++)b(36,27,34+2*i,59-i*2,29,35+2*i,i%3?R:amber)}
     break
   }
   case 9:
     coil(36,30,24,14,blue);stem(36,30,54,S);
     for(let z=0;z<8;z++)c(36,30,28+2*z,29+2*z,8+z*3,10+z*3,z===7?blue:z%2?N:E);
     c(36,30,55,61,5,5,pink);break;
   case 10:
     for(const [x,y,h,r] of [[16,34,50,9],[51,38,55,11],[37,20,68,13],[60,17,31,7],[13,13,29,7]])crystal(x,y,6,h,r,0x7e44bb);
     break;
   case 11:
     stem(36,33,44,S);b(30,17,38,42,37,48,E);
     for(let j=0;j<8;j++)for(let r=4;r<29;r+=2){
       const x=Math.round(36+cos(TAU*j/8)*r),z=Math.round(40+sin(TAU*j/8)*r);
       b(x-2,14,z-2,x+2,18,z+2,r<12?D:r>23?R:A)
     }
     b(30,9,35,42,14,46,amber);break;
   case 13:
     c(36,30,7,49,16,10,S);
     for(let z of [12,29])c(36,30,z,z+7,16-(z>>3),15-(z>>3),R);
     c(36,30,47,50,16,16,D);c(36,30,51,58,10,10,sun);c(36,30,59,68,13,1,R);break;
   case 14:case 17:
     for(let x of [17,36,55]){
       const h=x===36?53:31,green=d===8;
       if(green)c(x,29,6,h,7,4,0xa0aed5);
       else for(let j=-2;j<=2;j++)b(x+j*3,29,9+3*Math.abs(j),x+j*3+1,30,h,j%2?blue:pink);
       for(let k=0;k<5;k++)c(x,29,h+2*k,h+2*k+2,(x===36?21:13)-2*k,(x===36?19:11)-2*k,k===0?mint:k===4?pink:green?0xad41a5:0x426fba);
     }break;
   case 16:
     for(let x of [17,54]){coil(x,33,33,7,blue);stem(x,30,49,A)}
     c(36,24,6,17,12,8,E);c(36,24,17,50,8,8,S);c(36,24,51,69,8,0,R);
     c(36,24,39,43,8,8,blue);rail(7,35,33,55);break
   }
   return miniature(v,-.29,29)
 })
}


const quarterColors=[
 ['#f26d31','#e85193','#ffba45'],['#e84925','#349fc8','#ff9942'],['#407be7','#3fc8ae','#f19747'],
 ['#6660df','#24abbe','#e762bc'],['#ed9146','#6736ee','#cc50f3'],['#e34f2b','#397c73','#ffa557'],
 ['#f05525','#50ab6b','#ecd155'],['#3d8ad3','#38cdd5','#ff9840'],['#db32ac','#31c6a1','#9b75ff'],
 ['#77e2ed','#6951eb','#87ffeb'],['#cea149','#3783db','#df609c'],['#d84889','#2486bb','#4ef5cb']
];
function ruinGround(c,g){
 const list=g.trip.ruins;if(!list)return;
 const r=draftRoll(g.seed+72853*g.d+361);
 // Local ground palettes change before the landmark enters the camera.
 for(const p of list){
   const x=p.x,y=p.y,col=quarterColors[g.d][p.slot];
   glow(c,x,y,358,col+'5a');
   for(let j=0;j<183;j++){
     const a=r()*TAU,h=35+r()*251;
     const u=Math.round(x+cos(a)*h),v=Math.round(y+sin(a)*h);
     if(!g.free(u,v,6))continue;
     const w=6+Math.floor(r()*18),organic=[4,5,6,8,9,11].includes(g.d);
     rect(c,u,v,w,organic?5:10,col+'23');
     rect(c,u,v,w,2,r()>.4?col+'70':'#dbedff24');
     if(organic){rect(c,u+5,v-4,4,7,col+'4a');rect(c,u+11,v-2,3,5,col+'74')}
   }
   // Different footprints under the foundry, tram depot and relic altar.
   if(!p.slot){
     for(let j=-3;j<=3;j++){
       rect(c,x-50,y+j*12-4,100,11,'#10192293');
       for(let i=-2;i<=2;i++)rect(c,x-9+i*20,y+j*12-4,18,2,'#9c86655d')
     }
   }else if(p.slot===1){
     for(let i=-4;i<=4;i++)rect(c,x-35,y+i*11,70,5,'#142433a0');
     for(let dx of [-22,22])rect(c,x+dx,y-51,5,100,'#5fb3ab98')
   }else{
     footprint(c,x,y,54,'#20173698');
     for(let i=0;i<12;i++){
       const a=i*TAU/12;
       rect(c,x+Math.round(47*cos(a))-5,y+Math.round(47*sin(a))-4,10,8,'#ae8fc597')
     }
   }
 }
}
function vergeArt(d,j){
 return cachedArt('verge'+d+'/'+j,()=>{
   const v=new SS.Vol(38,32,43),b=(...a)=>v.box(...a),cy=(...a)=>v.cyl(...a);
   const D=0x16273a,E=0x5b7590,W=0xd4ecff,R=0xb3442a,Y=lamp(0xffbe47),T=lamp(0x6ae4f8);
   const hue=parseInt(quarterColors[d][j].slice(1),16);
   if(d===0){
     if(j===0){
       b(3,8,1,34,21,10,0x743023);for(let x of [4,30])b(x,14,0,x+2,16,25,D);
       for(let i=0;i<6;i++)b(1+i*6,4,22,6+i*6,24,24,i%2?0xd8ae69:R);
       for(let x of [8,18,28])cy(x,8,13,19,3,3,Y)
     }else if(j===1){
       b(9,10,0,28,24,32,R);b(11,8,10,26,10,29,D);
       for(let i=0;i<3;i++)for(let x=13;x<26;x+=5)b(x,7,12+i*6,x+2,9,15+i*6,i===1?T:Y);
       b(14,8,3,23,10,6,D)
     }else{
       b(15,13,0,18,15,38,D);b(7,13,35,32,16,37,R);
       for(let x of [8,26]){cy(x,14,20,34,5,5,R);cy(x,14,23,31,5,5,Y)}
     }
   }else if([4,5,6,8,9,11].includes(d)){
     for(let i=0;i<3;i++){
       const x=7+11*i,h=10+(i===1?16:3)+j*2;
       if(d===4){cy(x,16,1,h,5,4,hue);cy(x,16,h,h+7,4,1,W)}
       else if(d===5||d===11){
         b(x-2,12,0,x+2,19,h,d===5?0x4e875e:hue);
         b(x-5,12,9,x+5,16,11,hue);b(x+3,13,11,x+5,15,17,hue);
         b(x-1,14,h,x+1,16,h+3,d===5?Y:T)
       }else{
         cy(x,16,0,h,2,2,0x623c32);
         for(let l=0;l<3;l++)cy(x,16,h-9+l*5,h-3+l*5,8-l*2,5-l*2,d===9?W:d===8&&l===0?T:l===0?0x2e5a54:hue)
       }
     }
   }else if(j===0){
     for(let x of [6,18,30]){
       cy(x,16,0,x===18?28:16,5,5,D);cy(x,16,4,9,5,5,hue);
       cy(x,16,12,14,5,5,Y);cy(x,16,15,18,5,5,E)
     }
   }else if(j===1){
     b(4,10,1,33,26,16,E);b(6,8,2,31,10,16,hue);
     for(let x=8;x<32;x+=6)b(x,7,4,x+1,10,15,D);b(12,8,17,25,23,22,W)
   }else{
     b(17,14,0,21,18,35,D);b(6,11,28,32,21,32,E);b(10,10,27,29,15,30,T);
     b(14,10,1,24,21,13,hue)
   }
   return miniature(v,-.32,33)
 })
}
// Scenery follows wall corners rather than spawning in navigable lanes.
function verge(c,g,w,raise){
 const L=g.trip.ruins;
 if(!L||w.kind>=5||w.w<65)return;
 const j=(w.id+Math.floor(Math.abs(w.x)/65))%3;
 if(j===0&&w.id%2)return;
 const x=Math.round(w.x+w.w*(w.id%2?.18:.82)),y=Math.round(w.y+w.h+2);
 const dist0=dist(g,{x,y});
 if(dist0<48||g.trip.sites.some(a=>Math.abs(a.x-x)<49&&Math.abs(a.y-y)<47))return;
 const near=L.find(p=>dist({x,y},p)<324);
 const k=near?near.slot:j;
 raise(y,()=>{
   const tint=quarterColors[g.d][k];
   if(!settings.low)glow(c,x,y-9,45,tint+'56');
   drawFit(c,vergeArt(g.d,k),x,y-14,48,48)
 })
}
function ruinField(c,g,raise,visible){
 searchField(c,g,raise,visible);districtWildlife(c,g,raise,visible);
 const sites=g.trip.ruins;if(!sites)return;
 for(const p of sites){
   const ink=siteTypes[p.k][2],d=dist(g,p),x=p.x,y=p.y;
   const locked=p.slot===2&&(!sites[0].done||!sites[1].done);
   if(p.done){
     if(visible(p)){
       const w=p.wall;
       for(let a of [w.x+3,w.x+w.w-10])for(let z=3;z<w.h;z+=14){
         rect(c,a,w.y+z,7,9,'#152230');rect(c,a,w.y+z,5,5,ink)
       }
       if(d<122)tagPlate(c,'通路已开',x,y+18,ink,11)
     }
     continue
   }
   if(!locked)for(let i=0;i<p.route.length;i++){
     const a=p.route[i];if(!visible(a)||dist(g,a)<35)continue;
     if(a.beacon&&!a.taken&&!p.live){
       raise(a.y+5,()=>{
         const h=Math.round(sin(g.t*5+i)*3);
         glow(c,a.x,a.y-6,23,ink+'95');
         drawFit(c,trailArt(p.slot,(g.frame>>3)%2),a.x,a.y-8+h,23,22)
       })
     }
     const spot=(Math.floor(g.t*6)+p.route.length-i)%7;
     const vx=cos(a.a),vy=sin(a.a),lit=spot<2;
     c.save();c.globalAlpha=lit?.94:.5;
     if(lit&&!settings.low)glow(c,a.x,a.y,19,ink+'68');
     for(let s of [-1,1])stitches(c,a.x-4*vx-5*s*vy,a.y-4*vy+5*s*vx,a.x+3*vx,a.y+3*vy,3,ink);
     c.restore()
   }
   if(!visible(p)&&!p.live)continue;
   if(!settings.low){
     const col=quarterColors[g.d][p.slot];
     for(let j=1;j<17;j++){
       const u=x+Math.round(166*sin(j*9.18+g.t*.21)),v=y+Math.round(130*cos(j*3.59)-((g.t*22+j*9)%86));
       rect(c,u,v,3,j%3?3:6,j%3?col+'c3':ink)
     }
   }
   if(p.live&&[1,5].includes(p.mode))tilesAround(c,x,y,p.mode===5?149:130,ink+'a0',48,1,3);
   footprint(c,x,y,35,'#0a122895');tilesAround(c,x,y,36,locked?'#827b9d':ink,20,1,4);
   if(p.progress>0&&!p.live)tilesAround(c,x,y,42,'#fffabe',22,p.progress/23,5);
   if(!p.live){
     raise(y+3,()=>{
       const h=Math.round(3*sin(4*g.t)),col=locked?'#967bb8':ink;
       glow(c,x,y-7,38,col+'87');
       const model=locked?localModel('switch'):p.slot===2?trailArt(2,0):p.slot===1?trailArt(1,(g.frame>>3)%2):cachedArt('dropGun'+g.d,()=>miniature(forgeShape(lostPlaces[g.d][3],false),-.67,31));
       drawFit(c,model,x,y-12+h,48,46);
       if(d>93&&d<267)tagPlate(c,locked?'封存 · 双锁':p.slot===0?'外挂 · '+addons[lostPlaces[g.d][3]][0]:p.slot===1?'冲刺冰轨':p.name,x,y+(g.y>y?-53:53),col,12)
     })
   }else if(p.mode===2||p.mode===4){
     for(const [i,b] of p.nodes.entries()){
       if(p.mode===2?p.mask&(1<<i):p.n>i)continue;
       const lit=p.mode===2||p.n===i;
       tilesAround(c,b.x,b.y,26,lit?ink:'#72939f',12,1,3);
       raise(b.y,()=>{drawFit(c,p.mode===2?localModel('scrap'):placeArt('gate'),b.x,b.y-12,36,39);
         if(p.mode===4)tagPlate(c,'门 '+(i+1),b.x,b.y+29,lit?ink:'#799da4',11)})
     }
   }else if(p.mode===3){
     const a=ruinTrack(g,p);
     raise(a.y,()=>{glow(c,a.x,a.y,42,ink+'97');drawFit(c,localModel('cart'),a.x,a.y-9,57,47);tagPlate(c,'拦截',a.x,a.y-39,ink)})
   }else if(p.mode===6&&p.claimed){
     drawFit(c,placeArt('relic'),x,y-9,34,34)
   }else if(p.mode===0)tilesAround(c,x,y,41,'#fffadc',28,p.n/116,5)
 }
}


function trailArt(j,pose){
 return cachedArt('trail/'+j+'/'+pose,()=>{
   const v=new SS.Vol(28,28,24),b=(...a)=>v.box(...a),cy=(...a)=>v.cyl(...a);
   const D=0x18334d,E=0x87aac8,Y=[0xe49829,0x25b6b4,0x965bcc,0xf0a63a][j],T=lamp([0xffef96,0x73fff5,0xfecaff,0xffef84][j]);
   if(j===3){
     b(12,5,5,15,22,10,D);b(13,7,10,14,21,11,T);
     for(let k of [-1,1])for(let n=0;n<4;n++){
       const x=13+k*(n*3+2),z=9+(pose?2:-1)*n;
       b(x-1,6-n,z,x+2,14,z+2,n%2?Y:T);
       b(x-1,16,z,x+2,24-n,z+2,n%2?T:Y)
     }
   }else if(j===2){
     cy(14,14,0,10,1,10,Y);cy(14,14,11,22,10,1,T);
     b(11,3,8,17,4,14,D);b(13,3,10,15,3,12,T)
   }else{
     b(10,6,4,17,23,12,D);b(9,4,9,18,14,17,Y);b(10,4,10,17,5,14,T);
     b(12,16,12,15,25,14,T);
     for(let k of [-1,1])for(let i=0;i<3;i++){
       const x=13+k*(i*3+4),z=10+(pose?2:-2)*i;
       b(x-2,9+i*2,z,x+2,19+i,z+3,i===1?E:Y);b(x-1,9+i*2,z+3,x+1,13+i*2,z+3,T)
     }
   }
   return miniature(v,.3,32)
 })
}
function searchField(c,g,raise,visible){
 const h=g.trip.hunt;if(!h?.signal||g.endless||g.bossIn)return;
 const u=h.signal,v=h.goal,t=g.t;
 tilesAround(c,u.x,u.y,171,'#fce178da',62,1,4);
 if(!visible(u)&&!visible(v))return;
 for(let j=0;j<5;j++){
   const k=(j+((t*.83)%1))*.2,fly=t*3+j*2.4;
   const x=Math.round(u.x+(v.x-u.x)*k+sin(fly)*13),y=Math.round(u.y+(v.y-u.y)*k+cos(fly)*12);
   raise(y+106,()=>{glow(c,x,y-28,23,'#ffd24496');drawFit(c,trailArt(3,(g.frame>>2)%2),x,y-28,23,23)})
 }
 raise(v.y+3,()=>{
   if(dist(v,g)>92){glow(c,v.x,v.y,42,'#ffdc5ab2');return}
   drawFit(c,placeArt('drop'),v.x,v.y-14,55,51)
 })
}
function districtWildlife(c,g,raise,visible){
 if(settings.low||g.practice||!g.trip.ruins)return;
 const d=g.d,t=g.t,sea=[2,7,11].includes(d),organic=[4,5,6,8,9].includes(d);
 for(const p of g.trip.ruins){
   const tint=quarterColors[d][p.slot];
   for(let i=0;i<7;i++){
     const a=TAU*i/7+p.slot+g.d*.38;
     const x=Math.round(p.x+cos(a)*(165+27*(i%3))),y=Math.round(p.y+sin(a)*(138+i*8));
     if(!visible({x,y})||!g.free(x,y,8))continue;
     if(organic||sea){
       for(let n=0;n<8;n++){
         const v=x+Math.round(22*cos(2.4*n)),w=y+Math.round(sin(2.4*n)*13);
         rect(c,v,w,5,3,tint+'bf');rect(c,v+1,w-4,3,5,'#121d2f9f')
       }
     }else{
       const active=(g.frame+17*i)%175;
       for(let j=0;j<4;j++)rect(c,x-9+j*5,y,3,8,'#17213398');
       if(active<94)for(let j=0;j<6;j++){
         const u=(active+j*11)%60;
         rect(c,x-8+Math.round(6*sin(u*.086+j)),y-u,5+Math.round(u*.16),6,'#e9eaff35')
       }
     }
   }
   for(let j=0;j<4;j++){
     const a=t*.42+j*.22+p.slot*1.7;
     const x=Math.round(p.x+cos(a)*213+sin(3*a)*33),y=Math.round(p.y+134*sin(a)+sin(t+j)*10);
     if(!visible({x,y})||dist(g,{x,y})<85)continue;
     raise(y,()=>{
       if(organic||sea){
         const swing=Math.round(sin(t*6+j)*3);
         if(sea){
           rect(c,x-6,y-2,12,4,tint);rect(c,x+4,y-1,3,2,'#ebffff');
           for(let s of [-1,1])rect(c,x-9,y+s*2+swing,4,2,tint)
         }else{
           for(let s of [-1,1]){rect(c,x+s*3,y,4,3,tint);rect(c,x+s*6,y+swing,3,4,'#ffe89e')}
         }
       }else if(d===0){
         glow(c,x,y,21,'#ff922456');rect(c,x-5,y-6,10,11,'#de562d');rect(c,x-3,y-5,6,8,'#ffe992');rect(c,x-2,y+4,4,3,'#561520')
       }else{
         rect(c,x-6,y-2,12,5,'#25384c');rect(c,x-4,y-3,7,3,tint);rect(c,x+3,y,4,2,'#e3fcff');
         rect(c,x-9,y,3,2,tint)
       }
     })
   }
 }
}
