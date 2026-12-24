'use strict';
// Cache small voxel dioramas as transparent sprites. The camera and materials
// use the same SS engine as the live player model, independent of pixel ratio.
const artShelf=new Map();
const cold=0x426687,dusk=0x182d47,metal=0x849bb7,shine=0xd4edff,brass=0xf39432;
const lamp=n=>Object.assign([n>>16&255,n>>8&255,n&255],{em:1});
function miniature(v,yaw=.5,elev=37){
 const size=224,stage=new SS.Stage({w:size,h:size,canvas:surface(size,size),cx:56,cy:79,elev,sunAz:132,time:.38});
 stage.add(new SS.Node(v).rotate(yaw,0,0));stage.beginFrame();
 if(v.dirty)v.finalize();stage.zb.fill(1e5);
 SS._.rasterSolid(stage,v,stage.nodes[0],2);
 stage.inner=false;stage.outlinePass();stage.img32.set(stage.col);
 stage.ctx.putImageData(stage.img,0,0);
 let l=size,t=size,r=0,b=0;
 for(let i=0;i<size*size;i++)if(stage.col[i]){
   const x=i%size,y=i/size|0;l=min(l,x);t=min(t,y);r=max(r,x);b=max(b,y)
 }
 const s=surface(r-l+1,b-t+1);s.getContext('2d').drawImage(stage.canvas,-l,-t);return s
}
function cachedArt(key,maker){
 if(!artShelf.has(key))artShelf.set(key,maker());
 return artShelf.get(key)
}
function drawFit(c,img,x,y,w,h){
 const z=min(w/img.width,h/img.height),a=Math.round(img.width*z),b=Math.round(img.height*z);
 c.imageSmoothingEnabled=false;c.drawImage(img,Math.round(x-a/2),Math.round(y-b/2),a,b)
}
function kitModel(type){
 const v=new SS.Vol(36,36,36),D=dusk,M=cold,L=metal,A=brass,S=shine,Y=lamp(0xffbf43),B=lamp(0x52eaff),G=lamp(0x74ffb0);
 const slab=(a,b,h,c)=>v.box(18-a,18-b,h,17+a,17+b,h+1,c);
 function missile(x,y,z){
   v.box(x-2,y-2,z,x+2,y+2,z+10,S).box(x-2,y-2,z+11,x+2,y+2,z+13,0xf24d34)
    .box(x-1,y-1,z+14,x+1,y+1,z+15,A).box(x-4,y-1,z+1,x+4,y+1,z+4,A)
 }
 function rotor(x,y,z,r,clr){
   v.cyl(x,y,z,z+3,r,r,D).cyl(x,y,z+4,z+5,r-1,r-1,L).cyl(x,y,z+6,z+6,r-2,r-2,M);
   for(let i=0;i<6;i++)for(let n=3;n<=r+2;n++){
     let a=i*TAU/6+.08*n,xx=Math.round(x+cos(a)*n),yy=Math.round(y+sin(a)*n);
     v.box(xx-1,yy-1,z+6,xx+1,yy+1,z+7,n>r?S:A)
   }
   v.cyl(x,y,z+7,z+9,4,3,clr)
 }
 switch(type){
 case 'jet':
   for(let x of [12,24]){
     v.box(x-4,10,7,x+4,25,16,M).box(x-5,8,11,x+5,15,17,L).box(x-3,7,12,x+3,10,18,S)
      .box(x-5,16,9,x+5,21,18,0x268eae).box(x-3,17,19,x+3,19,19,B)
      .box(x-4,10,4,x+4,19,9,D).box(x-3,11,3,x+3,18,6,B).box(x-1,12,0,x+1,17,4,S);
     for(let j=0;j<3;j++)v.box(x-3,13+3*j,17+j,x+3,15+3*j,17+j,j===1?B:M)
   }break;
 case 'armor':
   for(let j=0;j<23;j++){
     const w=min(11,2+j,29-j),y=11+(j>>2);
     v.box(18-w,y,j,18+w,y+6,j,D).box(19-w,y-1,j,17+w,y+4,j,j>19?S:0x327ab9);
     if(j<18&&j>1)for(let s of [-1,1])v.box(17+s*(w-2),y-2,j,19+s*(w-2),y,j,A);
     v.box(17,y-3,j,19,y-1,j,j>8&&j<14?B:S)
   }
   v.box(13,9,10,23,12,12,B);break;
 case 'ammo':
   for(let j=0;j<3;j++)for(let x of [11,18,25]){
     let y=9+8*j,k=j*2;
     v.cyl(x,y,2,10+k,3,3,A).cyl(x,y,11+k,14+k,3,1,0xffde79).cyl(x,y,15+k,16+k,1,1,Y)
   }
   slab(12,12,0,D);v.box(5,5,1,30,7,7,M).box(6,5,6,29,6,7,L).box(13,4,2,21,5,4,Y);break;
 case 'rocket':case 'seek':case 'fan':
   v.box(6,6,0,29,27,13,D).box(6,5,6,29,26,14,M).box(7,7,14,28,25,15,L);
   for(let x of [12,23])for(let y of [12,21])v.box(x-4,y-4,12,x+4,y+4,16,D).box(x-2,y-2,16,x+2,y+2,16,Y);
   for(let x of [7,25])v.box(x,5,2,x+3,26,14,A);
   if(type!=='rocket')for(let x of type==='seek'?[17]:[10,18,26])missile(x,17,14);
   if(type==='seek')v.box(10,3,4,24,6,10,L).box(12,2,5,22,4,9,B);break;
 case 'gun':case 'scope':case 'arc':case 'power':
   v.cyl(18,20,1,5,10,10,D).cyl(18,20,6,7,10,8,A).box(8,13,7,27,28,16,M)
    .box(9,15,15,26,26,18,L).box(12,17,18,23,25,19,type==='arc'?0x2774bb:A);
   for(let x of type==='arc'?[11,24]:[17]){
     const color=type==='arc'?B:Y;
     v.box(x-3,4,9,x+3,18,15,S).box(x-4,1,8,x+4,7,16,D).box(x-3,0,9,x+3,3,15,M)
     .box(x-2,0,10,x+2,1,14,color).box(x-1,5,16,x+1,17,17,color);
   }
   if(type==='scope')v.box(12,10,18,21,25,24,D).box(13,9,19,20,13,23,lamp(0xff5745));
   if(type==='power')for(let j=0;j<3;j++)v.box(4,12+j*5,10,9,14+j*5,20,A);
   break;
 case 'blade':case 'pair':case 'cable':
   rotor(type==='pair'?12:18,17,0,11,Y);
   if(type==='pair')rotor(24,20,8,9,B);
   if(type==='cable')for(let j=0;j<24;j++){
     const a=j*.22,x=18+Math.round(14*cos(a)),y=18+Math.round(14*sin(a));v.box(x-1,y-1,10,x+1,y+1,12,j%2?D:S)
   }
   break;
 case 'mine':case 'pulse':case 'chain':
   for(let x of type==='chain'?[10,26]:[18]){
     const y=type==='chain'?x:18,w=type==='chain'?8:12;
     v.cyl(x,y,0,4,w,w,D).cyl(x,y,5,8,w,w-2,L).cyl(x,y,9,10,w-2,w-3,type==='pulse'?0x23a6dd:A)
      .cyl(x,y,11,12,5,4,D).cyl(x,y,13,type==='pulse'?19:14,3,3,type==='pulse'?B:lamp(0xff5946))
   }break;
 case 'med':case 'regen':
   v.box(6,9,1,29,25,15,D).box(6,8,3,29,24,15,0x19946d).box(7,9,15,28,24,16,0x31bd9e)
   .box(12,6,8,23,8,10,S).box(16,6,5,19,8,13,S).box(16,11,16,19,22,17,S).box(12,15,16,23,18,17,S);
   for(let x of [6,27])v.box(x,7,2,x+2,24,14,L);
   if(type==='regen')for(let x of [5,30])rotor(x,18,16,5,G);break;
 case 'cell':case 'storm':
   for(let x of [12,24]){
     v.cyl(x,17,0,5,6,6,D).cyl(x,17,6,17,5,5,type==='storm'?lamp(0xde78ff):B)
      .cyl(x,17,18,21,6,6,M).cyl(x,17,22,23,4,4,S).cyl(x,17,24,25,2,2,Y);
     for(let h of [5,12,17])v.cyl(x,17,h,h+1,6,6,L)
   }
   if(type==='storm')rotor(18,18,22,10,lamp(0xee8cff));break;
 case 'mag':
   for(let x of [11,25])v.box(x-3,6,1,x+3,28,8,0xe24842).box(x-3,2,1,x+3,10,8,S);
   v.box(8,21,1,28,28,8,0xe24842).box(13,24,8,23,26,9,Y);break;
 case 'dice':for(let j of [0,1]){
   let x=5+j*11,y=8+6*j;
   v.box(x,y,0,x+14,y+14,14+j*5,j?0x327cd6:0xf28c35);
   for(let z of [4,10])v.box(x+z-1,y-1,4,x+z+1,y,6,S).box(x+z-1,y+z-1,14+j*5,x+z+1,y+z+1,15+j*5,S)
 }break;
 default:rotor(18,18,2,13,G)
 }
 return v
}
function graftArt(i){return cachedArt('graft'+i,()=>miniature(graftVolume(i),-.65,32))}
function itemPreview(type,i,m=0,paint=0){
 if(type==='payload')type='circuit';if(type==='ultimate')type='proto';
 return cachedArt(['card',type,i,m,paint].join('_'),()=>{
   const canvas=surface(180,168),c=canvas.getContext('2d');
   const key=({link:['pulse','rocket','mag','storm','seek','blade'],sync:['jet','scope'],stance:['power','jet','armor'],core:['jet','armor','ammo'],boost:['power','ammo','armor','jet','cell','med'],
     half:['rocket','gun','blade','mine'],add:['seek','fan','scope','arc','pair','cable','pulse','chain'],
     circuit:['fan','mine','cell','scope','armor','seek','storm','jet','ammo','mag'],
     recycle:['regen','armor','power'],vault:['storm','mag','regen'],perk:['dice','mag','med']})[type]?.[i];
   if(type==='proto'){
      drawFit(c,miniature(prototypeModel(i),-.7,36),90,84,148,140)
   }else if(type==='stance'){
      drawFit(c,miniature(frameShell(m,i),-.75,33),90,84,145,140)
   }else if(type==='forged'||type==='add'&&i>=8||type==='half'&&i>=4){
      drawFit(c,miniature(forgeShape(type==='half'?i*2:i,type==='forged'),-.64,35),90,84,147,143)
   }else if(type==='graft'){
      drawFit(c,graftArt(i),90,84,150,139)
   }else if(type==='evo'){
      avatar.portrait(c,Math.floor(i/3),90,69,146,122,[.97,.73,1.26][i%3],paint,i);
      shotDiagram(c,tactics[i][1])
   }else{
      const art=cachedArt('kit'+key,()=>miniature(kitModel(key),-.55,34));
      drawFit(c,art,90,84,146,141)
   }
   return canvas.toDataURL()
 })
}
function placeArt(k,on=false){
 return cachedArt('site'+k+on,()=>{
   const v=new SS.Vol(32,32,32),col=parseInt(siteTypes[k][2].slice(1),16),C=on?0x537489:lamp(col);
   const D=dusk,M=cold,L=metal,A=on?M:col;
   if(k==='box'||k==='drop'||k==='vault'||k==='cache'){
     v.box(3,6,0,28,25,12,D).box(3,5,2,28,25,12,M).box(4,6,11,27,25,15,A)
      .box(4,5,9,27,6,10,C).box(5,9,16,26,21,16,M);
     for(let x of [4,24])v.box(x,4,1,x+3,26,16,L).box(x,4,5,x+3,5,11,D).box(x,9,16,x+3,20,16,A);
     v.box(11,4,4,20,6,11,D).box(14,3,6,17,4,9,C);
     if(k==='cache')v.box(14,11,16,17,19,17,shine).box(10,14,16,21,16,17,shine);
     else if(k==='vault')v.cyl(16,16,15,17,7,6,D).cyl(16,16,18,23,4,2,C);
     else for(let y of [11,16])for(let j=0;j<5;j++)v.box(10+j,y+j,16,12+j,y+j+1,17,C).box(20-j,y+j,16,22-j,y+j+1,17,C)
   }else if(k==='gate'){
     v.cyl(16,16,0,3,15,15,D).cyl(16,16,4,4,14,14,C).cyl(16,16,5,5,11,11,M);
     for(let x of [3,24])v.box(x,12,4,x+4,20,23,M).box(x,12,20,x+4,20,24,L).box(x+1,11,9,x+3,11,20,C);
     v.box(6,13,23,25,19,26,D).box(8,12,24,23,14,25,C);
   }else if(k==='radio'){
     v.cyl(16,16,0,4,13,11,D).cyl(16,16,5,6,10,10,M).cyl(16,16,7,9,10,9,C)
     .cyl(16,16,10,17,6,5,L).cyl(16,16,15,18,6,12,D).cyl(16,16,19,21,12,13,L)
     .cyl(16,16,22,22,10,10,M).cyl(16,16,23,25,7,6,C).cyl(16,16,26,30,2,2,shine)
   }else{
     v.box(2,3,0,29,28,5,D).box(3,4,6,28,27,7,L).box(6,7,8,25,23,12,M).box(8,5,8,23,7,12,C);
     for(let x of [4,21])v.box(x,15,8,x+6,24,22,M).box(x,13,13,x+6,16,16,C).box(x,14,21,x+6,23,23,L);
     if(k==='guard')for(let x of [9,17])v.box(x,3,12,x+4,22,16,D).box(x,2,13,x+4,5,16,A);
     else v.box(13,8,13,18,19,16,C).box(10,11,13,21,16,16,C)
   }
   return miniature(v,-.39,35)
 })
}
// Bomb carrier. Three exposed bands of the reactor stay legible on a phone,
// even when the body turns and only the side armour is visible.
function reactorCarrier(a){
 const face=Math.round(a*16/TAU)&15;
 return cachedArt('carrier:'+face,()=>{
   const v=cachedArt('carrier-hull',()=>{
     const v=new SS.Vol(32,32,28),yellow=0xf6a324,light=lamp(0xffdc54);
     const black=0x141e31,red=0xdb4219,rim=0xffe38e;
     for(const x of [2,23]){
       v.box(x,5,1,x+6,26,9,black).box(x+1,4,5,x+5,26,11,yellow);
       for(let y=6;y<27;y+=5)v.box(x,y,4,x+6,y+2,8,metal);
       v.box(x,10,11,x+6,20,13,red).box(x+1,10,14,x+5,17,14,rim);
       v.box(x+1,4,7,x+5,5,9,light)
     }
     v.box(6,5,4,25,26,11,black).box(8,4,6,23,7,11,red);
     v.box(10,3,8,21,5,10,light).box(8,23,11,23,26,15,metal);
     v.cyl(16,15,10,13,10,10,yellow).cyl(16,15,14,15,9,9,black);
     v.cyl(16,15,16,21,7,7,light).cyl(16,15,22,23,9,9,red);
     v.cyl(16,15,24,24,8,8,rim).cyl(16,15,25,25,6,6,black);
     v.cyl(16,15,26,27,4,4,light);
     for(const x of [9,21])v.box(x,10,14,x+2,12,22,red);
     return v
   });
   return miniature(v,Math.PI/2-face*TAU/16,33)
 })
}
function townProp(d,kind,variant=0){
 return cachedArt('urban'+d+':'+kind+':'+variant,()=>{
   const v=new SS.Vol(54,46,62),D=0x162438,M=0x35506a,L=0x7090ad,S=0xc8dfee;
   const A=parseInt(districts[d][4].slice(1),16),T=lamp(A),Y=lamp(0xffb34e),B=lamp(0x5bdcff);
   const iron=0xad4d34,timber=0x753e36,leaf=d===9?0xa9dceb:d===5?0x688d58:0x398267;
   const box=(...a)=>v.box(...a),tower=(...a)=>v.cyl(...a);
   function roof(x,y,z,w,h){
     for(let i=0;i<6;i++){
       box(x-w+i*2,y-h+i,z+i,x+w-i*2,y+h-i,z+i,i===0?0x173044:i===1?0x7798ad:i%2?0x2b526a:0x244357);
       for(let j of [-1,1])box(x+j*(w-i*2)-1,y-h+i,z+i+1,x+j*(w-i*2)+1,y+h-i,z+i+1,i<2?brass:L)
     }
     box(x-w+7,y-1,z+6,x+w-7,y+1,z+7,L)
   }
   function lamps(y,z){
     for(let x of [10,21,32,43]){
       box(x,y,z,x,y,z+4,D);tower(x,y,z-5,z-1,3,3,0xe23e27);tower(x,y,z-4,z-2,2.7,3,Y);
       box(x-1,y,z-7,x,y,z-6,brass)
     }
   }
   function pine(x,y,z,h){
     box(x-2,y-2,z,x+2,y+2,z+h/2,timber);
     for(let j=0;j<3;j++){
       let zz=z+Math.floor(h*(.23+.22*j)),r=10-2*j;
       tower(x,y,zz,zz+8,r,3,j===0?0x224959:leaf);tower(x,y,zz+6,zz+11,r*.6,1,d===9?S:0x71af74)
     }
   }
   function container(x,y,z,color){
     box(x,y,z,x+32,y+12,z+11,D);box(x+1,y,z+1,x+31,y+12,z+10,color);
     for(let j=1;j<32;j+=4)box(x+j,y,z+2,x+j,y+12,z+11,color);
     box(x+3,y-1,z+6,x+7,y,z+8,S)
   }
   function tree(x,y,h){
     box(x-2,y-2,1,x+2,y+2,h,timber);
     for(let i=0;i<9;i++){
       let a=i*2.4,r=i===8?0:7;
       v.ellipsoid(x+Math.round(cos(a)*r),y+Math.round(sin(a)*r),h+i,7,7,6,[0x21514b,leaf,0x68a061][Math.floor(i/3)])
     }
   }
   function shard(x,y,h,r){
     tower(x,y,1,h-7,r,r,d===9?0x60a5be:0x9c5ac0);tower(x,y,h-6,h,r,1,A);
     box(x-r+2,y-3,5,x-r+3,y,h-5,T)
   }
   function turbine(x,y,z){
     tower(x,y,0,z,4,2,S);box(x-3,y-6,z-2,x+3,y+5,z+2,M);
     for(let j=0;j<3;j++)for(let i=0;i<21;i++){
       let a=j*TAU/3+.28*variant,b=x+Math.round(cos(a)*i),c=z+Math.round(sin(a)*i);
       box(b-1,y-7,c-1,b+1,y-6,c+1,i>16?iron:S)
     }
     box(x-2,y-9,z-2,x+2,y-7,z+2,Y)
   }
   function canopy(){
     box(2,6,0,51,39,3,D);box(3,7,4,50,39,5,M);
     for(let x of [6,44])box(x,10,6,x+3,35,26,L);
     box(5,24,6,48,38,17,D);box(5,16,6,48,21,11,timber);box(3,15,12,49,22,13,Y);
     if(variant===2){
       // A steam kitchen with copper pots, a chimney and a low tiled arcade.
       roof(27,28,25,25,11);tower(40,30,30,43,4,4,M);tower(40,30,43,45,5,5,S);
       for(let x of [12,27,42]){tower(x,14,14,19,6,5,brass);tower(x,14,20,21,7,6,S);tower(x,14,22,23,2,2,D)}
       box(10,22,24,22,24,36,iron);box(12,21,26,20,22,32,Y);
       return
     }
     if(variant===3){
       // An open fish counter under blue glass, live tanks along the curb.
       box(3,15,23,50,37,26,0x26617c);
       for(let j=5;j<49;j+=10)box(j,16,27,j+6,36,27,0x589ca2);
       for(let x of [7,21,35]){box(x,6,9,x+11,18,16,L);box(x+1,6,13,x+10,16,16,B);box(x+3,7,17,x+8,10,18,S)}
       box(4,12,23,49,15,25,B);return
     }
     if(variant===4){
       // Mechanic's night booth with luminous sign and stacked spare wheels.
       box(4,16,24,49,38,27,D);box(7,14,26,46,17,27,Y);
       for(let x of [14,34])for(let j=0;j<3;j++){tower(x,11,13+4*j,15+4*j,8,7,D);tower(x,11,16+4*j,16+4*j,7,6,M)}
       tower(26,27,28,32,10,10,iron);tower(26,27,33,34,8,8,Y);tower(26,27,35,36,5,5,D);
       return
     }
     for(let i=0;i<11;i++)box(4+4*i,8,25,7+4*i,40,28,i%2?0xffe2a0:variant===1?0x18848a:0xad3b35);
     lamps(9,23)
   }
   // Landmark architecture, aligned to the same footprint used for contact and cover.
   if(d===11&&(kind===2||kind===3)){
     // Pressure locks, ribbed life support domes and oxygen feeds.
     tower(25,23,0,5,21,20,D);tower(25,23,6,7,20,20,T);
     tower(25,23,8,16,19,16,0x205b78);
     v.ellipsoid(25,23,15,16,16,16,0x2a8d9d);
     for(let z of [9,18,25])tower(25,23,z,z+1,z===25?14:18,z===25?13:18,z===18?T:L);
     tower(25,23,30,32,6,6,D);tower(25,23,33,34,4,4,B);
     for(let x of [6,44]){
       tower(x,15,0,19,4,4,brass);tower(x,15,19,22,5,5,D);tower(x,15,23,25,4,4,T);
       box(x-2,12,6,x+2,33,8,M)
     }
   }else if(d===9&&(kind===2||kind===0)){
     // Snowfields alternate between trees and a supply lodge with a sheet roof.
     tower(26,23,1,4,21,22,0x83bed0);
     if(variant===1){pine(13,15,4,29);pine(27,29,4,46);pine(39,11,4,25)}
     else{
       box(9,12,4,42,34,22,timber);
       for(let x of [12,31])box(x,11,10,x+7,14,17,Y);
       for(let j=0;j<11;j++)box(4,8+j,21+j,47,37-j,22+j,j%2?0xbcdae5:0xe4faff);
       box(32,24,25,36,28,39,iron);box(31,23,39,37,29,41,S);
       pine(7,32,3,32)
     }
   }else if(d===4&&kind!==1){
     // Faceted, leaning seams in place of duplicated cylindrical columns.
     tower(26,22,1,6,22,21,0x533c61);
     for(let [x,y,h,r,s] of [[20,28,42,9,-1],[34,17,29,7,1],[14,12,16,5,-1],[40,30,20,5,1]]){
       for(let z=0;z<h;z++){
         const a=x+s*Math.floor(z/6),w=max(1,min(r,h-z));
         box(a-w,y-w,5+z,a+w,y+w,5+z,z>h-6?0xddacfa:0x7842ae);
         box(a-w,y-w,5+z,a-1,y-w,5+z,z>h-12?0xfdcffa:0xbb6be1);
         if(z%11<7)box(a-1,y-w-1,5+z,a,y-w,5+z,T)
       }
     }
   }else if(d===8&&kind===3){
     tower(25,22,2,6,21,19,0x264049);
     for(let [x,y,h,r] of [[20,28,38,17],[39,15,21,12],[11,10,14,9]]){
       tower(x,y,3,h,5,3,0xa58ca8);tower(x,y,h-6,h-4,r-2,r,T);
       tower(x,y,h-3,h+3,r,6,0xad3971);tower(x,y,h+3,h+4,6,5,0xf38783);
       for(let k=0;k<6;k++)tower(x+Math.round(cos(k)*.62*r),y+Math.round(sin(k)*.62*r),h,h+1,2,2,S)
     }
   }else if(d===7&&kind===2){
     for(let x of [6,42]){
       box(x,6,0,x+5,38,18,M);box(x,5,18,x+5,39,20,S)
     }
     for(let z=1;z<8;z++)box(16-z,7,3+z,34+z,36,4+z,z>5?S:0x285b93);
     box(14,21,12,36,33,24,S);box(14,19,18,36,21,22,0x295682);box(22,25,25,27,29,35,iron);
     tower(25,27,36,38,4,4,Y)
   }else if(d===3&&kind===2){
     tower(26,23,1,8,22,19,M);tower(26,23,9,23,6,4,L);
     for(let z=0;z<8;z++)tower(26,23,24+z,25+z,6+z*2,8+z*2,z===7?T:0x8090c1);
     tower(26,23,33,34,16,13,D);tower(26,23,34,46,2,2,S);tower(26,23,46,48,3,3,T)
   }else if(d===10&&kind===2){
     box(2,6,0,50,40,4,D);
     for(let i=0;i<3;i++)for(let j=0;j<4;j++){
       const x=6+i*14,y=8+j*7,z=13+j*3;
       box(x,y,4,x+1,y+1,z,M);box(x,y,z,x+12,y+6,z+1,S);box(x+1,y,z+2,x+11,y+5,z+2,0x335eac);
       box(x+6,y,z+2,x+6,y+5,z+2,0x5994ce)
     }
   }else if(d===5&&kind===2){
     for(let k=0;k<3;k++){
       const x=12+k*14,y=k===1?29:14,h=20+((k+variant)%3)*10;
       tower(x,y,0,h,12,6,0xce7044);
       for(let z=5;z<h;z+=8)tower(x,y,z,z+1,10-z*.1,10-z*.1,0xeaa362);
       tower(x,y,h,h+2,8,9,0xffb356)
     }
   }else if((kind===2||kind===3)&&[8,9].includes(d)){
     if(kind===3){
       tower(26,22,1,4,19,14,M);
       for(let j=0;j<5;j++){
         let x=12+j*7,y=13+j%2*14,h=18+Math.round(sin(j*.8)*16);
         tower(x,y,3,h,3,2,L);tower(x,y,h-2,h+2,6,5,T);tower(x,y,h+2,h+5,6,3,A)
       }
     }else if(d===8){
       tree(18,22,18);tree(36,22,24);
       for(let j=0;j<8;j++){let x=6+j*5,y=8+j%3*3;tower(x,y,2,8,1,2,S);tower(x,y,8,11,4,2,T)}
     }else{shard(12,28,22,8);shard(26,17,33,12);shard(38,26,18,7)}
   }else if(kind===1&&[2,7,11].includes(d)){
     tower(26,20,1,5,19,20,L);tower(26,20,5,30,15,10,S);tower(26,20,14,21,14,13,iron);
     tower(26,20,31,34,12,12,D);tower(26,20,35,44,9,9,Y);tower(26,20,45,51,13,1,iron);
     for(let i=0;i<6;i++){let x=26+Math.round(8*cos(i)),y=20+Math.round(8*sin(i));box(x-1,y-1,34,x+1,y+1,45,M)}
   }else if(kind===1&&[4,5,8,9].includes(d)){
     box(5,9,0,49,35,9,D);box(9,12,10,45,31,23,M);box(8,10,20,45,16,22,T);
     roof(27,21,23,23,13);pine(10,12,3,22);pine(41,31,5,32);
   }else if(kind===2&&[1,3,10].includes(d)){
     box(4,5,0,49,39,4,D);
     for(let i of [15,35]){
       tower(i,22,5,20,9,9,L);tower(i,22,11,15,10,10,A);tower(i,22,21,24,10,7,M);
       tower(i,22,25,26,6,4,T)
     }
   }else if(kind===3&&![5,6,8,9,11].includes(d)){
     // Parked service van, complete with suspension, rear bed and striped awning.
     for(let x of [10,37])for(let y of [9,29])tower(x,y,0,7,5,5,D);
     box(1,9,5,49,33,12,D);box(2,10,9,18,32,21,variant?0xc77633:0x3190a3);
     box(2,10,14,16,32,19,0x183e55);box(4,8,20,18,34,22,L);box(0,12,7,2,30,9,Y);
     container(18,14,10,d===0?iron:M);
     for(let j of [21,46])box(j,12,15,j+2,29,24,A)
   }else if(kind===2&&[0,5,6].includes(d)){
     box(6,4,0,45,39,4,M);box(8,6,5,43,37,5,0x335756);
     if(d===5){pine(15,17,4,23);pine(32,29,5,33)}else{tree(17,26,20);tree(34,16,15)}
     box(5,2,2,38,6,4,timber);box(43,10,0,45,12,22,D);box(41,8,22,47,14,27,Y)
   }else if(d===0||d===6){
     if(kind===3||kind===4)canopy();
     else{
       box(4,5,0,49,40,4,L);box(6,7,4,47,38,6,D);
       for(let x of [9,39])box(x,11,6,x+5,31,31,iron);
       if(variant===3){
         // Bath house with an enamel tank, stack and illuminated street sign.
         box(5,11,6,46,35,25,M);box(3,8,24,49,37,27,S);
         for(let x=8;x<=39;x+=7)box(x,9,10,x+4,11,20,x<21?B:Y);
         tower(18,22,28,42,10,8,0x458d9b);
         for(let z of [29,39,43])tower(18,22,z,z+1,11,9,z===39?B:L);
         tower(39,29,28,53,4,4,iron);tower(39,29,53,55,5,5,L);
         box(38,6,16,46,10,40,D);for(let z=19;z<40;z+=7)box(40,5,z,44,6,z+3,B)
       }else if(variant===4){
         // Low engine repair bay with open roller shutter and cranes.
         box(6,16,6,46,38,23,D);box(5,10,23,47,39,26,M);
         for(let x=8;x<47;x+=5)box(x,9,26,x+2,38,27,L);
         box(11,9,20,42,12,22,Y);box(16,13,6,36,19,12,iron);
         for(let x of [19,31])box(x,12,8,x+3,14,10,B);
         box(11,23,27,15,28,40,0xcf6a29);box(11,23,39,42,28,42,0xe58b33);
         box(39,24,31,40,26,39,L);box(38,23,30,41,27,32,Y)
       }else if(d===6||kind===0){
         box(10,14,6,43,35,26,timber);box(14,10,7,39,17,21,Y);
         for(let x=15;x<40;x+=5)box(x,9,7,x+1,12,21,timber);
         roof(27,23,23,25,17);
         box(15,14,30,39,33,39,iron);box(18,13,31,36,16,36,Y);
         roof(27,23,39,19,12);tower(27,23,46,52,3,1,brass);
       }else{
         box(5,12,26,47,30,30,timber);roof(27,22,30,26,14);
         box(19,9,23,35,15,28,D);box(21,8,24,33,10,27,Y)
       }
       lamps(8,22)
     }
   }else if(d===1){
     box(3,6,0,50,36,6,D);
     for(let x of [15,36]){
       tower(x,22,4,22,11,10,iron);tower(x,22,23,26,11,8,Y);tower(x,22,27,30,10,8,L);
       tower(x,22,31,42+(x===15?7:0),7,6,M);tower(x,22,42+(x===15?7:0),45+(x===15?7:0),7,8,iron);
       box(x-4,10,8,x+4,15,18,D);box(x-3,9,9,x+3,12,15,Y)
     }
   }else if(d===2||d===7){
     container(4,8,0,d===2?iron:0x3289af);container(12,24,0,0x28898a);
     if(kind===2)container(8,15,12,brass);
     else{
       box(35,29,5,40,36,42,brass);box(10,28,38,49,35,42,brass);
       box(31,26,33,42,34,38,D);box(31,25,34,42,28,36,B);
       box(12,30,18,13,31,38,D);box(8,26,13,17,35,19,Y);
       if(d===7)box(10,27,43,49,36,44,S)
     }
   }else if(d===3){
     tower(26,23,0,9,18,17,D);tower(26,23,9,11,17,18,T);tower(26,23,12,28,10,6,L);
     tower(26,23,27,34,6,21,M);tower(26,23,35,36,22,22,S);tower(26,23,37,37,19,19,D);
     tower(26,23,38,39,15,14,T);tower(26,23,40,49,2,2,L);tower(26,23,50,52,3,3,B)
   }else if(d===4||d===9){
     tower(25,22,0,6,21,18,d===4?0x57446c:L);
     shard(21,29,43,10);shard(35,16,27,9);shard(12,14,15,6);
     if(d===9)pine(41,28,2,32)
   }else if(d===5){turbine(26,23,32);box(4,8,0,45,28,4,M);box(4,10,5,19,22,11,iron)}
   else if(d===8){
     for(let [x,y,h,r] of [[16,29,35,15],[37,14,24,12],[11,11,13,8]]){
       tower(x,y,0,h,6,3,0x9980ad);tower(x,y,h-7,h-5,r-1,r,T);
       tower(x,y,h-4,h+4,r,5,0x9d4f8e);tower(x,y,h+4,h+5,6,4,A);
       for(let j=0;j<6;j++)tower(x+Math.round(.63*r*cos(j)),y+Math.round(.63*r*sin(j)),h,h+1,2,1,S)
     }
   }else if(d===10){
     box(4,7,0,50,37,6,M);tower(22,21,5,39,8,8,S);tower(22,21,40,52,8,1,iron);
     for(let z of [10,29])tower(22,21,z,z+2,9,9,D);
     box(37,19,6,42,28,50,iron);for(let z=10;z<49;z+=11)box(26,17,z,44,29,z+2,brass);
   }else{
     tower(26,23,0,9,20,19,D);tower(26,23,9,13,19,18,L);tower(26,23,14,29,14,14,T);
     tower(26,23,30,33,17,16,M);tower(26,23,34,41,16,8,0x2785a6);
     for(let j=0;j<7;j++){let x=26+Math.round(cos(j)*14),y=23+Math.round(sin(j)*14);box(x-1,y-1,9,x+1,y+1,32,D)}
   }
   const town=miniature(v,(variant-1)*.14,41),c=town.getContext('2d');
   // Keep the skyline a value step below the pilot and keep the lamp cores warm.
   c.globalCompositeOperation='source-atop';
   const wash=c.createLinearGradient(0,0,0,town.height);
   wash.addColorStop(0,'#23395a23');wash.addColorStop(.68,'#11223638');wash.addColorStop(1,'#0b1a2e62');
   rect(c,0,0,town.width,town.height,wash);
   c.globalCompositeOperation='source-over';
   return town
 })
}
// Static street textures are drawn once per district and culled by the canvas.
// Street-level details are baked into the floor once, behind all actors.
function cityDetails(c,g,grid,r){
 const d=g.d,tone=districts[d][4];
 const canal=['#134055','#692c24','#15516a','#262744','#54316e','#644131','#215553','#164f72','#364452','#215576','#192338','#113554'][d];
 for(let w of g.walls){
   if(w.kind===5){
     c.save();c.translate(w.x,w.y);
     if(!w.vertical)c.transform(0,1,1,0,0,0);
     let a=w.vertical?w.w:w.h,b=w.vertical?w.h:w.w;
     rect(c,-7,-6,a+14,b+12,'#56637a');rect(c,-5,-5,a+10,b+10,'#061222');rect(c,0,0,a,b,canal);
     const lava=d===1||d===4;
     for(let j=0;j<b;j+=3){
       let x=r()*a*.7,y=3+Math.floor(r()*8);
       rect(c,x,j,min(a-x,r()*a*.28+2),2,(lava?tone:'#a0edff')+(j%2?'5c':'27'));
       rect(c,j%2?a-y:1,j,y-1,3,tone+'44');
     }
     for(let j=1;j<a-5;j+=17)for(let y of [-6,b]){
       rect(c,j,y,12,6,'#1a3446');rect(c,j,y,6,4,'#d79146')
     }
     for(let y=11;y<b;y+=48){
       for(let x of [-7,a-3]){
         rect(c,x,y,10,10,'#081426');rect(c,x+2,y,6,6,tone);glow(c,x+4,y,20,tone+'6f')
       }
     }
     c.restore();continue
   }
   const left=w.x,right=w.x+w.w,base=w.y+w.h;
   if([4,5,6,8,9].includes(d)){
     for(let i=0;i<45;i++){
       let theta=i*2.4,xx=left+w.w*.5+cos(theta)*w.w*(.38+r()*.34),yy=base-w.h*.5+sin(theta)*w.h*(.44+r()*.27);
       rect(c,xx,yy,4+r()*6,3,'#0c183267');rect(c,xx+1,yy-1,3,2,tone+'99')
     }
     continue
   }
   // Streetlights, bollards, run-off and wet sign reflections.
   const px=left-7,py=base+2;
   rect(c,px-3,py-3,10,7,'#0a131e');rect(c,px-1,py-28,4,27,'#151f2c');
   rect(c,px-1,py-23,1,19,'#8f7972');rect(c,px-4,py-30,9,7,'#35445d');
   rect(c,px-4,py-29,8,4,'#ffcc77');glow(c,px,py-27,30,'#ff903676');
   for(let k=0;k<15;k++){
     let xx=px+r()*14-8,yy=py+r()*27;rect(c,xx,yy,2+r()*7,1,'#ffad4854')
   }
   if(w.id%2===0){
     for(let i=0;i<3;i++){
       const xx=right+2,yy=base-7-i*14;
       rect(c,xx,yy,11,12,'#0c1829');rect(c,xx+1,yy,9,8,i%2?'#8d5c39':'#4d6782');rect(c,xx+1,yy,9,2,'#a2a6a0')
     }
   }
 }
 if([0,6].includes(d)){
   for(let xx of grid.x)for(let yy of grid.y){
     if(r()>.34&&!(xx===0&&yy===0))continue;
     let y=yy-89;
     for(let j=0;j<2;j++){
       let x=xx+(j?52:-52);
       rect(c,x-2,y,5,33,'#11182a');rect(c,x-1,y,2,29,'#705049');
     }
     for(let j=-52;j<53;j++)rect(c,xx+j,y+7-(j*j/389|0),1,2,'#141d2c');
     for(let i=-2;i<=2;i++){
       const px=xx+20*i,py=y+9-i*i;
       rect(c,px-5,py-1,10,3,'#613124');rect(c,px-4,py+1,8,9,'#d6402c');rect(c,px-2,py+1,4,8,'#ff9a49');
       rect(c,px,py+10,1,4,'#ffa33c');glow(c,px,py+3,18,'#ff803675')
     }
   }
 }
}

function cityFloor(g){
 const d=g.d,grid=cityGrid(d,g.seed),outside=[4,5,6,8,9].includes(d);
 const size=LIMIT*2,cv=surface(size,size),c=cv.getContext('2d'),r=seeded(g.seed+19+d*861);
 c.imageSmoothingEnabled=false;
 const shade=districts[d][5],tone=districts[d][4];
 rect(c,0,0,size,size,shade);c.translate(LIMIT,LIMIT);
 if(g.trip.job){landscape(g,c,r);ruinGround(c,g);return cv}
 for(let i=0;i<6100;i++){
   const x=r()*size-LIMIT,y=r()*size-LIMIT,w=4+r()*23;
   rect(c,x,y,w,r()*4+1,r()<.57?'#badaff10':'#04142825')
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   let x=grid.x[i],y=grid.y[j],w=grid.x[i+1]-x,h=grid.y[j+1]-y;
   const moss=[6,8].includes(d);
   if(outside){
     glow(c,x+w/2,y+h/2,w*.63,(moss?'#396248':tone)+'64');
     for(let a=0;a<42;a++){
       let px=x+28+r()*(w-56),py=y+23+r()*(h-46);
       rect(c,px,py,5+r()*9,4,moss?'#8ca35940':'#f2b67630');
       rect(c,px,py+3,7,2,'#071e303d');
     }
   }else{
     const base=d===0?['#38465a','#3f4955','#214756','#364154'][(i<4?0:1)+(j<4?0:2)]:shade;
     rect(c,x+39,y+40,w-78,h-78,'#0a1928ac');rect(c,x+41,y+41,w-82,h-84,'#4e6176');
     rect(c,x+44,y+44,w-88,h-90,base);
     for(let b=44;b<w-44;b+=16)rect(c,x+b,y+42,1,h-85,'#09152b26');
     for(let a=46;a<h-44;a+=16)rect(c,x+44,y+a,w-88,1,'#12172929');
     for(let s of [-1,1])for(let k=0;k<3;k++)rect(c,x+(s===1?w-47:39),y+54+k*9,7,5,k%2?'#1c2838':tone+'c0');
   }
 }
 for(let axis of [0,1]){
   c.save();if(axis)c.transform(0,1,1,0,0,0);
   const streets=axis?grid.y:grid.x,cross=axis?grid.x:grid.y;
   streets.forEach((px,index)=>{
     if(outside){
       let h=px;
       for(let z=-LIMIT;z<LIMIT;z+=13){
         h=clamp(h+(r()-.5)*6,px-18,px+18);
         for(let k of [-20,18])rect(c,h+k,z,4+r()*6,14,'#c0b18c1c');
         if(d===9||d===4)rect(c,h+18,z,2,14,tone+'26')
       }
     }else{
       rect(c,px-36,-LIMIT,72,size,'#020d1a22');
       for(let z=-LIMIT;z<LIMIT;z+=27){
         if(!cross.some(q=>Math.abs(q-z)<48))rect(c,px-1,z,2,14,'#b7cbde43')
       }
       for(let py of cross)if((index+Math.round(py*.01))%3!==1){
         for(let k=0;k<6;k++)rect(c,px-30+k*10,py+37,5,17,'#b7c7d954');
         rect(c,px-30,py+59,56,2,'#becfe63b')
       }
     }
     if((index===3||index===6)&&(!axis||d===1||d===10)&&![8,9,11].includes(d)){
       for(let y=-LIMIT;y<LIMIT;y+=14)rect(c,px-18,y,36,4,'#16162064');
       for(let s of [-1,1]){
         rect(c,px+s*10,-LIMIT,5,size,'#172237a3');rect(c,px+s*10+1,-LIMIT,2,size,'#a3adba93');
       }
     }
   });
   c.restore()
 }
 for(let w of g.walls){
   const x=w.x+w.w/2,y=w.y+w.h;
   if(!outside){
     for(let k=0;k<12;k++){
       let dx=(r()-.5)*w.w,dy=10+r()*45;
       rect(c,x+dx,y+dy,r()*13+1,2,tone+(r()<.5?'21':'43'));
     }
     if(w.kind===0||w.kind===1||w.kind===4)glow(c,x,y-2,89,tone+'39')
   }
   if(r()>.58){
     let a=w.x-12,b=w.y+8;
     for(let j=0;j<3;j++){
       let x=a+j*8;
       rect(c,x-1,b+3,7,4,'#080f2195');rect(c,x,b-2,5,8,'#515667');rect(c,x,b,5,2,tone);rect(c,x,b-3,5,2,'#d0dbea')
     }
   }
 }
 cityDetails(c,g,grid,r);return cv
}
// Share the chassis palette, voxel raster and prop depth pass.
function bastionArt(enemy,hot=false){
 return cachedArt('bastion'+enemy+hot,()=>{
   const v=new SS.Vol(36,36,36),accent=enemy?(hot?0xff5336:0xf2a344):0x56eacf,L=lamp(accent);
   v.cyl(17,17,0,3,16,15,dusk).cyl(17,17,4,6,14,13,metal)
    .cyl(17,17,7,9,11,10,cold).box(9,8,9,25,25,17,dusk)
    .box(10,8,14,24,25,19,cold).box(12,7,12,22,8,14,L);
   for(const x of [3,23]){
     v.box(x,10,9,x+8,24,21,metal).box(x,9,12,x+8,10,16,dusk)
      .box(x+1,13,21,x+7,23,22,accent).box(x+2,8,14,x+6,9,15,L);
     if(enemy){
       v.box(x+1,14,17,x+7,24,30,cold).box(x+1,13,26,x+7,24,28,accent)
        .box(x+2,15,31,x+6,22,32,dusk).box(x+3,16,33,x+5,21,33,L)
     }else for(let j of [1,5])v.box(x+j,5,17,x+j+2,18,20,dusk).box(x+j,4,18,x+j+2,5,19,L)
   }
   v.box(14,11,19,20,18,22,metal).box(15,10,20,19,12,21,L);
   return miniature(v,-.48,40)
 })
}
function relayModel(k){
 return cachedArt('rescue'+k,()=>{
   const v=new SS.Vol(32,32,40),b=(...a)=>v.box(...a);
   const dark=0x172737,metal=0x537292,edge=0xb5cede,lit=lamp(parseInt(relays[k][2].slice(1),16));
   b(2,3,0,29,28,4,dark);b(4,6,5,27,25,7,metal);
   for(let i of [3,24])b(i,3,3,i+4,6,5,lit);
   if(k===0){
     b(5,7,7,26,23,21,0x237a75);b(4,7,21,27,24,24,edge);
     for(let j of [6,22])b(j,5,7,j+3,24,25,dark);
     b(10,5,13,21,7,16,lit);b(14,5,9,17,7,20,lit);
     b(14,10,25,17,21,26,lit);b(10,14,25,21,17,26,lit)
   }else if(k===1){
     v.cyl(16,15,7,12,11,10,metal);v.cyl(16,15,12,34,4,4,edge);
     for(let i=14;i<34;i+=6){v.cyl(16,15,i,i+2,8,8,dark);v.cyl(16,15,i+3,i+3,8,8,lit)}
     v.cyl(16,15,35,38,4,4,lit)
   }else{
     for(let x of [5,13,21]){
       b(x,8,7,x+5,22,23,0xb75130);b(x,7,20,x+5,23,23,edge);
       for(let y of [10,17]){b(x+1,y,24,x+4,y+3,29,dark);b(x+2,y,30,x+3,y+3,32,lit)}
     }
   }
   return miniature(v,-.4,35)
 })
}
function rescueSite(c,g,raise){
 const p=g.relay,x=Math.round(p.x),y=Math.round(p.y),[name,,ink]=relays[p.kind];
 const life=p.end-g.frame;
 footprint(c,x,y,40,ink+'29');tilesAround(c,x,y,39,ink,20,life/840,5);
 raise(y+9,cover=>{
   glow(c,x,y-14,48,ink+'62');
   cover(relayModel(p.kind),x,y-15,44,48);
   if(dist(g,p)>58)tagPlate(c,name+' '+Math.ceil(life/60)+'秒',x,y+(p.y<g.y-120?40:-47),life<180?'#ffb379':ink,11)
 })
}
function paintFront(c,g,raise){
 const f=g.frame,s=g.motion,e=g.siege,p=e?.pad,b=signalSite(g);
 if(s?.echo){
   const a=s.echo,b=a.to,u=angle(a,b);
   for(const side of [-1,1]){
     const dx=side*23*sin(u),dy=-side*23*cos(u);
     stitches(c,a.x+dx,a.y+dy,b.x+dx,b.y+dy,4,'#ffa12bac',6);
     for(let j=0;j<3;j++){
       const r=((24-a.at+f)/19+j/3)%1;
       const x=Math.round(a.x+dx+(b.x-a.x)*r),y=Math.round(a.y+dy+(b.y-a.y)*r);
       rect(c,x-3,y-3,7,7,'#ff9130');rect(c,x-2,y-2,4,4,'#fff6b2')
     }
   }
 }
 if(e?.wreck&&f-e.last<64){
   const t=(f-e.last)/64,q=e.wreck;
   c.save();c.globalAlpha=1-t;
   glow(c,q.x,q.y-8,115,'#ff792a9e');
   for(let j=0;j<(settings.low?9:24);j++){
     const a=j*2.4,d=(46+j%5*19)*t;
     const x=Math.round(q.x+d*cos(a)),y=Math.round(q.y+d*sin(a)-15-190*t*(1-t));
     rect(c,x-4,y-4,9,9,'#3b2930');rect(c,x-4,y-4,9,5,j%2?'#ff8827':'#ffd973');
     rect(c,x-4,y-4,4,3,'#fff1b9')
   }
   c.restore()
 }
 if(e?.down&&f-e.entry<57&&g.boss){
   const t=(f-e.entry)/57,q=g.boss;
   for(let j=0;j<e.down;j++){
     const a=t*1.7-j*.29;
     if(a<0||a>1)continue;
     const side=j?1:-1;
     for(let k=0;k<15;k++){
       const r=Math.max(0,1-a*1.8+k*.022);
       rect(c,Math.round(q.x+r*150*side)-3,Math.round(q.y-22-r*356),6,10,k<4?'#ffffff':'#ffc052c9')
     }
     if(a>.55)glow(c,q.x,q.y-22,62,'#ffae6599')
   }
 }
 if(s?.turret){
   const t=s.turret;
   raise(t.y+7,cover=>{
     cover(bastionArt(false),t.x,t.y-14,48,43);
     meter(c,t.x-17,t.y+9,34,3,(t.end-f)/270,'#73ffee',6)
   })
 }
 if(s?.ice)for(const q of s.ice){
   c.save();c.globalAlpha=min(1,(q.end-f)/36);
   footprint(c,q.x,q.y,46,'#55bcff45');
   tilesAround(c,q.x,q.y,44,'#9ee9faaa',12,2,4);
   for(let j=0;j<7;j++){
     const a=j*2.4,r=j*5,x=Math.round(q.x+cos(a)*r),y=Math.round(q.y+sin(a)*r);
     rect(c,x-3,y-4,6,8,'#509dc8');rect(c,x-2,y-8,4,9,'#8fdcf3');rect(c,x-2,y-9,3,4,'#d9ffff')
   }
   c.restore()
 }
 if(b){
   footprint(c,b.x,b.y,68,'#ffc94629');tilesAround(c,b.x,b.y,67,'#ffcf6a',26,3,6);
   raise(b.y+10,()=>{
     if(dist(g,b)>88&&fieldTarget(g)!==b)tagPlate(c,'空袭信标',b.x,b.y-56,'#ffdc77');
     meter(c,b.x-35,b.y+30,70,6,g.uplink.charge/144,'#ffda79',8)
   })
 }
 if(!p)return;
 const ink=e.lock?'#ff7253':'#ffcf5a';
 footprint(c,p.x,p.y,47,e.lock?'#ff4c3533':'#ffae263b');
 tilesAround(c,p.x,p.y,48,ink,22,3,6);
 raise(p.y+8,cover=>{
   glow(c,p.x,p.y-20,38,ink+'72');
   cover(bastionArt(true,!!e.lock),p.x,p.y-20,64,64);
   if(dist(g,p)>77)tagPlate(c,e.lock?'撤离！':'进入黄圈',p.x,p.y-62,ink);
   if(e.hold&&!e.lock)meter(c,p.x-30,p.y+15,60,5,e.hold/27,ink,6)
 })
}
function frontNotice(g){
 const f=g.frame,b=signalSite(g),s=g.siege;
 if(b){
   if(dist(g,b)<=75)return '留在金圈接通信标　'+Math.floor(g.uplink.charge/1.44)+'%';
   if(f<4150||f%420<138||dist(g,b)<216)return '金圈累计 2.4 秒 · 空袭帮拆敌炮'
 }
 if(g.frame-g.uplink?.done<128)return g.uplink.vault?'密库支援 · 空袭接通':'空袭接通 · 每 10 秒轰炸';
 if(s&&!g.bossIn){
   if(s.lock)return dist(g,s.pad)<87?'炮台锁定 · 立刻冲出红圈':'撤离成功 · 远离爆心';
   if(g.frame-s.last<100)return s.down===2?'双炮摧毁 · 满能迎战':'引爆成功 · 首领损甲 8%';
   if(s.pad)return s.hold?'正在诱导 · 锁定后立即撤出':'黄圈停留半秒 · 引爆削弱首领';
   if(!g.summonAt&&s.down===1&&f<16320)return '下一座炮台　'+Math.ceil((16320-f)/60)+' 秒'
 }
 if(g.frame-g.fitAt<148&&g.grafts.length===2&&(!g.shiftAt||g.frame-g.shiftAt>=91))return drives[driveKind(g.grafts)][1];
 return ''
}
function paintPlace(c,g,p,t,raise){
 const k=p.k,keys=g.trip.keys;
 if(k==='job'){paintJob(c,g,p,raise);return}
 if(k==='drop'&&t<150)return;
 const locked=k==='vault'&&keys<2||k==='work'&&!g.mod&&t<110;
 const spent=p.done&&k!=='gate',target=k==='guard'&&p.clear?'box':k;
 const col=spent?'#748795':locked?'#acb7cd':siteTypes[k][2];
 const x=p.x,y=p.y,r=k==='work'||k==='radio'?52:39;
 const art=k==='relic'?townProp(g.d,0):placeArt(target,spent||locked);
 c.save();c.translate(x,y);
 if(!spent){
   glow(c,0,0,r+13,col+'44');
   for(let s of [-1,1])for(let b of [-1,1]){
     const h=r*.72;
     rect(c,s*h,b*h,-s*9,2,col+'95');rect(c,s*h,b*h,2,-b*9,col+'95')
   }
   if(!locked)for(let j=0;j<5;j++){
     const z=(t*.56+j*.2)%1;
     rect(c,sin(j*3.8)*25,-7-z*46,2,4,col+'9f')
   }
 }
 rect(c,-23,-5,48,13,'#051321b9');
 c.restore();
 raise(y+7,cover=>{
 c.save();
 if(spent)c.globalAlpha=.58;
 cover(art,x,y-14-(spent?0:sin(t*3)*1.4),54,k==='radio'?61:47);
 c.translate(x,y);
 if(!spent&&dist(p,g)>52&&signalSite(g)!==p){
   let name=k==='vault'?(locked?(g.trip.job?'密库 · 待解锁':'密库 '+keys+'/2'):g.trip.job?.cargo?'卸货区':'已开启 · 密库'):k==='work'?(locked?clock(110-t)+' 后开放':districts[g.d][6]):
      k==='guard'?(p.clear?'领取强化':p.enemy?'击破守卫':'守卫仓'):k==='gate'?'跃迁台':siteTypes[k][0];
   let yy=k==='radio'?-57:-48,w=12*name.length+12;
   const half=w/2+6;
   if(Math.abs(g.x-x)>half+52||g.y<y+yy-52||g.y>y+yy+94)tagPlate(c,name,0,yy,col,11)
 }
 if(!spent&&dist(g,p)<=56){
   const f=k==='work'?g.task/3:p.progress;
   if(f>0&&f<1){rect(c,-30,29,60,5,'#08101c');rect(c,-30,29,60*f,5,col)}
 }
 c.restore()
 })
}
function drawGuide(c,g,W,H,X,Y,top){
 const t=g.trip;
 const siege=g.siege?.pad;
 const target=siege||fieldTarget(g);
 if(!target||g.boss&&t.pin<0||t.job?.ride)return;
 if(target.k==='job'&&dist(g,target)<([3,7,10].includes(g.d)?149:g.d===8?92:59))return;
 if(target.k==='hunt'&&dist(g,target)<165)return;
 if(dist(g,target)<65||target.slot!=null&&target.live&&dist(g,target)<285)return;
 const route=breadcrumbRoute(g,target);
 let l=0,prev=g,point=guideTurn(g,route,target);
 for(const v of route){l+=dist(prev,v);prev=v}
 const dx=point.x-g.x,dy=point.y-g.y;
 const tx=target.x+X,ty=target.y+Y;
 if(tx>21&&tx<W-21&&ty>top+146&&ty<H*.79&&route.length===1){
   if(target===signalSite(g)&&dist(g,target)>88)tagPlate(c,'空袭信标',clamp(tx,42,W-42),ty-56,'#ffdc77');
   return
 }
 const a=Math.atan2(dy,dx),px=g.x+X,py=g.y+Y;
 const factor=min((dx<0?px-40:W-40-px)/(Math.abs(dx)||.1),(dy<0?py-top-155:H*.736-py)/(Math.abs(dy)||.1));
 const scale=point!==target?min(factor,max(1,128/(len(dx,dy)||1))):factor;
 const special=target===signalSite(g);
 const x=px+dx*scale,y=py+dy*scale,k=target.k,col=siege||special?'#ffd261':siteTypes[k][2];
 c.save();c.translate(Math.round(x),Math.round(y));
 const dx1=cos(a),dy1=sin(a);
 for(let s of [-1,1])stitches(c,dx1*29,dy1*29,dx1*22-s*dy1*6,dy1*22+s*dx1*6,4,col);
 rect(c,-17,-17,34,34,'#051121ed');
 rect(c,-16,-17,32,2,col);rect(c,-16,14,32,2,'#526982');
 drawFit(c,siege?bastionArt(true):siteImage(g,target),0,0,29,29);const j=t.job;
 const count=j&&[0,1,4,5,8].includes(g.d)?' '+Math.min(([0,5].includes(g.d)?j.index:j.stage)+1,3)+'/3':'';
 const lead=siege?'炮台':k==='device'?target.name:k==='job'?['点灯','收铁','选柜','绕塔','采矿','穿门','乘车','护航','采集','滑行','点火','开闸'][g.d]+count:siteTypes[k][0];
 const text=(siege?'炮台':special?'空袭信标':lead)+' · '+Math.ceil(l/10)+'m';
 c.font='700 11px "Microsoft YaHei","PingFang SC",sans-serif';
 const w=c.measureText(text).width/2+10;
 tagPlate(c,text,clamp(x,w+4,W-w-4)-x,32,col,11);c.restore()
}



// District silhouettes are also used by the in-street overclock foundries.
function islandArt(d){
 return cachedArt('isle'+d,()=>{
   const v=new SS.Vol(60,54,64),b=(...a)=>v.box(...a),cy=(...a)=>v.cyl(...a);
   const D=0x152437,M=0x42546b,S=0xbcd7e5,F=0x568c6b,A=0xfc9839,L=lamp(0xffcd66),E=lamp(parseInt(districts[d][4].slice(1),16));
   const top=[0x76594b,0x72514d,0x46799a,0x596685,0x705e94,0xc88044,0x77a852,0x68a7b5,0x51746d,0xa6e1ef,0x7884a2,0x347c84][d];
   for(let j=0;j<4;j++)b(8-j*2,7-j*2,2*j,51+j*2,46+j*2,2*j+1,[D,M,0x243750,top][j]);
   for(let x=6;x<52;x+=9){b(x,1,5,x+3,2,6,x%2?E:M);b(56,x,5,57,x+1,6,x%2?M:E)}
   function fir(x,y,h){
     b(x-1,y-1,8,x+1,y+1,14,0x623531);
     for(let j=0;j<4;j++)cy(x,y,12+j*h,15+j*h,6-j,6-j,j===3&&d===9?S:j%2?0x74ba70:0x246653)
   }
   function stack(x,y,h,c){
     cy(x,y,8,h,5,5,c);cy(x,y,h-6,h-4,6,6,S);cy(x,y,h,h+1,6,6,D);cy(x,y,h+2,h+2,4,4,E)
   }
   function house(x,y,z,w){
     b(x-w+3,y-7,8,x+w-3,y+8,z,0x963b27);
     for(let k=-w+4;k<w-4;k+=6)b(x+k,y-8,z-8,x+k+3,y-7,z-3,L);
     for(let k=0;k<5;k++)b(x-w+k,y-10+k*2,z+k*2,x+w-k,y+10-k*2,z+k*2+1,k===0?0x2e8d9d:0x244055);
     b(x-w+3,y,z+10,x+w-3,y+1,z+11,A)
   }
   if(d===0){
     house(23,33,22,18);house(23,33,37,12);house(42,15,19,12);
     for(let x of [10,28])b(x,8,8,x+2,10,21,0xb63526);
     b(6,7,21,34,11,24,0xf74127);b(5,7,25,35,11,26,L)
   }
   if(d===1){
     b(6,12,8,36,39,24,0x963f30);b(5,12,24,38,40,26,M);
     for(let x=10;x<35;x+=6)b(x,11,14,x+3,13,22,E);
     stack(14,27,44,0xd35b33);stack(30,31,54,0xb4492d);stack(46,23,32,M);
     b(6,4,8,45,8,9,E)
   }
   if(d===2||d===7){
     b(4,10,8,54,20,12,d===7?S:0xdb5034);b(11,9,13,46,20,15,D);
     b(31,11,16,45,20,24,S);b(30,10,20,46,21,22,0x2068a0);
     for(let x of [10,30])b(x,30,8,x+4,36,38,d===2?A:S);
     b(5,29,37,54,38,42,d===2?A:0x51bae0);b(49,31,18,50,33,37,D);
     b(44,28,16,53,36,21,E);
     if(d===7)for(let x of [6,19,38,48])cy(x,44,8,x===19?34:22,5,6,0xaffaff)
   }
   if(d===3||d===11){
     cy(29,25,8,16,20,18,M);cy(29,25,17,18,19,17,E);
     cy(29,25,18,41,7,7,d===3?0x926cc0:0x218c89);
     for(let z of [22,33,43]){cy(29,25,z,z+2,d===11?14:11,11,D);cy(29,25,z+3,z+4,10,10,E)}
     if(d===3){b(28,24,43,30,26,59,S);b(28,24,59,30,26,61,L)}
     else for(let x of [10,48])for(let y of [13,38])stack(x,y,32,0x27678a)
   }
   if(d===4||d===9){
     for(let i=0;i<7;i++){
       const x=[12,29,47,20,36,26,42][i],y=[22,36,29,12,17,25,42][i],z=[29,42,32,20,32,52,22][i];
       for(let j=0;j<4;j++)cy(x,y,8,z-3*j,3+j,3+j,j===0?E:d===4?[0,0xd481ed,0x9856bf,0x663bb1][j]:[0,0xc9f4ff,0x75bbeb,0x407cba][j])
     }
     if(d===9)house(17,15,19,12)
   }
   if(d===5){
     for(let j=0;j<4;j++)b(4+j,7+j*4,8+j*3,49-j*2,44-j,11+j*3,j%2?0xbf6731:0xf3af60);
     for(let x of [17,40]){
       b(x-1,27,19,x+1,30,39,S);
       for(let j=0;j<3;j++)for(let k=1;k<15;k++){
         const u=x+Math.round(cos(j*TAU/3+.4)*k),z=39+Math.round(sin(j*TAU/3+.4)*k);
         b(u-1,24,z-1,u+1,26,z+1,k>11?A:S)
       }
       b(x-2,22,37,x+2,25,41,D)
     }
   }
   if(d===6){
     for(let j=1;j<5;j++)b(3+j*2,3+j*6,8,55-j,50-j,9+j*4,j%2?F:0xa0ca61);
     house(23,34,35,14);fir(42,19,6);fir(47,33,5);fir(12,13,4)
   }
   if(d===8){
     for(let j=0;j<5;j++){
       const x=[14,31,45,21,42][j],y=[25,34,23,12,12][j],z=[29,44,30,20,18][j];
       cy(x,y,8,z,4,4,0xe2bea9);cy(x,y,z,z+2,12,11,E);
       for(let k=0;k<4;k++)cy(x,y,z+3+k*2,z+4+k*2,12-k*2,11-k*2,j%2?0xb054b6:0xf17d76);
       cy(x+3,y-4,z+8,z+10,2,2,S)
     }
   }
   if(d===10){
     b(8,26,8,15,38,52,0xb74531);
     for(let z=18;z<50;z+=12)b(7,24,z,34,38,z+3,M);
     for(let x of [23,43])stack(x,20,30,A);
     cy(33,21,10,46,8,8,S);cy(33,21,26,32,8,8,0x24598d);
     for(let j=0;j<6;j++)cy(33,21,46+j*2,47+j*2,7-j,7-j,0xed5126)
   }
   return miniature(v,-.59,32)
 })
}
const routeXY=[[175,43],[64,105],[286,105],[62,202],[288,202],[175,255],[64,315],[286,315],[61,410],[289,410],[175,454],[175,551]];
function cityAtlas(c,selected){
 c.save();c.imageSmoothingEnabled=false;
 const r=seeded(8128);
 rect(c,0,0,350,602,'#0b2036');
 for(let i=0;i<210;i++){
   const x=Math.floor(r()*350),y=Math.floor(r()*600);
   rect(c,x,y,4+Math.floor(r()*11),1,r()>.6?'#35749259':'#39577970')
 }
 for(let x=0;x<350;x+=35)rect(c,x,0,1,602,'#4884a316');
 for(let y=0;y<602;y+=35)rect(c,0,y,350,1,'#4884a316');
 for(let k of [0,1]){
   const y=160+210*k;
   label(c,k?'北陆航线':'内城航线',175,y-5,11,'#9ebad4');
   label(c,'任选一路',175,y+12,12,'#ffd075');
   for(let x of [128,219])rect(c,x,y,4,4,'#ffb664')
 }
 districts.forEach((d,i)=>{
   const [x,y]=routeXY[i];
   for(const p of d[2]){
     const [a,b]=routeXY[p],ok=profile.clear.includes(p);
     line(c,a,b,x,y,'#051022',9);line(c,a,b,x,y,ok?'#56dfbb':'#45627d',5);
     for(let j=0;j<=10;j++)rect(c,Math.round(a+(x-a)*j/10)-1,Math.round(b+(y-b)*j/10)-1,3,3,ok?'#dbffe8':'#89aac4')
   }
 });
 for(const [i,[x,y]] of routeXY.entries()){
   const done=profile.clear.includes(i),sel=i===selected,open=openZone(i),d=districts[i];
   const color=sel?'#ffca65':done?'#72ffd9':open?'#a3ebff':'#738ea9';
   glow(c,x,y,sel?69:53,d[4]+(sel?'a1':open?'56':'2f'));
   c.globalAlpha=open||sel?1:.68;
   drawFit(c,islandArt(i),x,y-5,sel?106:92,sel?78:70);c.globalAlpha=1;
   if(sel)for(const j of [-1,1])for(const k of [-1,1]){
     rect(c,x+j*53-(j>0?11:0),y+k*36-5,11,2,color);
     rect(c,x+j*53,y+k*36-5-(k>0?9:0),2,10,color)
   }
   const w=105;
   rect(c,x-53,y+26,w,22,'#061527');rect(c,x-53,y+46,w,2,color);
   rect(c,x-52,y+27,23,19,sel?'#ffc562':done?'#218376':'#25435e');
   label(c,pad(i+1),x-41,y+41,12,sel?'#231606':'#f1f9ff');
   label(c,d[0],x+9,y+41,13,open||sel?'#fffced':'#b4cbdf');
   if(done)label(c,'✓',x+44,y+22,15,'#93ffcc');
   if(!open){rect(c,x+34,y+12,11,10,'#102334');rect(c,x+36,y+8,7,7,'#a3b6c8');rect(c,x+38,y+10,3,5,'#102334');rect(c,x+35,y+15,9,6,'#a3b6c8')}
 }
 c.restore()
}


// Regional street life. Wind, drift and parallax use the simulation clock.
function streetAir(c,g,X,Y,W,H){
 const d=g.d,t=g.t,col=districts[d][4];
 const wind=[-12,26,63,-8,16,137,35,-39,12,27,-52,14][d];
 const fall=[-18,-64,9,37,-24,12,31,51,-22,36,-87,-38][d];
 for(let j=0;j<34;j++){
   const far=(j%3+1)/6;
   const x=Math.round(((101*j+cos(j+t)*14+X*far+t*wind*far)%(W+50)+W+50)%(W+50)-25-X);
   const y=Math.round(((47*j*j+Y*far+t*fall*(far+.5))%(H+50)+H+50)%(H+50)-25-Y);
   if(d===0&&j%8===0){
     glow(c,x,y,23,'#ff823c50');rect(c,x-4,y-4,8,9,'#ae4123');rect(c,x-3,y-3,6,6,'#ffa745');rect(c,x-1,y+4,2,4,'#e66e31')
   }else if(d===5||d===2||d===10){
     rect(c,x,y,d===5?17:d===2?10:2,d===10?6:2,col+'61')
   }else if(d===11||d===8){
     rect(c,x,y,4,4,col+'65');rect(c,x+1,y,2,2,'#d3fcffe3');if(j%4===1)glow(c,x,y,11,col+'66')
   }else if(d===6||d===4){
     rect(c,x,y,5,3,col+'78');rect(c,x+(j%2?3:-1),y-2,3,3,col+'b3')
   }else if(d===3){
     if(j%2===0)for(let n=0;n<4;n++)rect(c,x,y-6*n,2,3,col+(n>1?'27':'66'))
   }else rect(c,x,y,2,j%3+2,col+'91')
 }
}
function prototypeField(c,g,raise){
 if(g.relay?.forge){
   const {x,y}=g.relay.forge,ink='#ffc763';
   footprint(c,x,y,42,'#ff98252c');tilesAround(c,x,y,44,ink,20,(g.relay.end-g.frame)/840,5);
   raise(y+10,cover=>{
     glow(c,x,y-18,56,'#ffae385e');cover(islandArt(g.d),x,y-18,77,69)
   })
 }
 if(g.furnace){
   let {x,y,end}=g.furnace;
   footprint(c,x,y,66,'#9c49d82a');
   for(let j=0;j<12;j++){
     let a=j*2.4-g.t*6,r=12+((end-g.frame)*2+j*13)%67;
     rect(c,Math.round(x+r*cos(a)),Math.round(y+r*sin(a)),5,4,'#df93ff')
   }
   glow(c,x,y,31,'#dc6bffaf')
 }
 const pins=g.pins||[];
 for(let j=0;j<pins.length;j++){
   const p=pins[j];
   if(j)stitches(c,p.x,p.y,pins[j-1].x,pins[j-1].y,3,'#9bfff1',7);
   if(!j&&pins.length>=3)tilesAround(c,p.x,p.y,42,'#6bffdd',12,1,4);
   raise(p.y,()=>{gearSprite(c,38,p.x,p.y-4,g.t,1);rect(c,p.x-2,p.y-8,4,7,'#a1ffdf')})
 }
 for(const p of g.echoes||[])raise(p.y,()=>{
   c.save();c.globalAlpha=.7;glow(c,p.x,p.y,33,'#bcafff86');drawFit(c,miniatureEcho(),p.x,p.y-12,36,35);c.restore()
 })
}
function miniatureEcho(){return cachedArt('afterimage',()=>miniature(prototypeModel(7),.32,32))}


// Six distinct silhouettes, built and lit by the same voxel pipeline as the convoy.
function squadHull(k){
 const v=new SS.Vol(36,36,32),m=0x152037,b=0x435277,
   a=[0,0xb64336,0x3c9181,0x446fbe,0xa34677,0x639438,0xcb6925][k],
   h=[0,0xff8854,0x8affce,0x84bcff,0xff7bb3,0xc5ee69,0xffc96d][k],gl=lamp(h);
 const box=(x,y,z,w,l,t,c)=>v.box(x,y,z,x+w-1,y+l-1,z+t-1,c);
 box(10,10,7,16,17,9,m);box(11,9,12,14,17,6,a);
 box(12,7,11,12,3,5,m);box(14,6,12,8,2,2,gl);
 for(const x of [6,24]){
   if(k!==6){
     box(x,8,2,6,20,7,m);
     for(let y=9;y<=25;y+=5)box(x,y,5,6,3,5,b)
   }
   box(x,12,10,6,10,5,a);box(x+1,12,15,4,8,1,h)
 }
 if(k===1){
   box(14,1,17,8,26,6,m);box(16,2,20,4,21,4,metal);
   box(13,1,16,10,5,8,b);box(15,0,18,6,1,3,gl);
   box(20,18,22,4,8,5,a);box(21,17,23,3,1,3,gl)
 }else if(k===2){
   for(let s of [-1,1]){
     const x=s===1?27:4;
     box(x,9,8,5,15,11,b);box(x,6,16,5,11,6,a);
     for(let j=0;j<4;j++)box(x+j*s,3+j,18+j*2,4,6,4,h)
   }
   box(15,12,18,6,13,6,m);box(16,12,24,4,9,1,gl)
 }else if(k===3){
   for(let x of [2,22]){
     box(x,6,3,12,14,20,b);box(x+1,5,5,10,13,19,a);
     box(x+2,4,7,8,1,13,metal);box(x+4,4,8,4,1,10,gl);
     box(x+1,8,24,10,7,2,h)
   }
   box(15,19,16,6,8,11,m);box(16,20,27,4,6,3,gl)
 }else if(k===4){
   for(let s of [-1,1])for(let y of [4,15,26]){
     const x=s===1?29:2;
     box(x,y,1,5,5,10,m);box(s===1?24:3,y,9,9,5,4,a);box(x,y,13,5,5,2,h)
   }
   v.cyl(18,20,16,22,9,9,m).cyl(18,20,23,25,7,7,a).cyl(18,20,26,27,4,4,gl)
 }else if(k===5){
   box(6,14,10,24,16,14,m);box(7,16,21,22,15,4,b);
   for(let x of [8,19])for(let y of [16,24]){
     box(x,y,23,9,7,5,a);box(x+1,y+1,28,7,5,1,m);box(x+3,y+2,29,3,3,1,gl)
   }
 }else{
   for(let s of [-1,1])for(let j=0;j<4;j++){
     let x=s===1?22+j*3:9-j*3;
     box(x,8+3*j,8+j,5,13,5,m);box(x,9+3*j,13+j,5,10,3,a);box(x,9+3*j,16+j,4,3,1,h)
   }
   box(14,2,9,8,24,7,m);box(16,1,12,4,22,6,h);box(15,26,9,6,6,5,gl)
 }
 return v
}
function squadSprite(e){
 const k=e.role,d=Math.round(e.a*8/TAU)&7;
 return cachedArt('sq'+k+'-'+d,()=>miniature(cachedArt('sq'+k,()=>squadHull(k)),Math.PI/2-d*TAU/8,36))
}

