'use strict';
// Solids use the original renderer's local coordinates: origin at the base centre,
// -Y forward, +Z up. The articulated joints and deployment order live in fusion.js.
// A single pilot silhouette must survive being reduced to 80–100 CSS px.
// Separate shoulder shells, helmet, gauntlets and boots around dark hinges.
// Front faces are -Y. Large uninterrupted plates keep tiny joints legible.
const livery=[
 // enamel, brow, hard trim, energy
 [0x2449b8,0x5d88ed,0xffb62f,0x40f9ff],
 [0xc03829,0xf76d37,0xffc153,0xffe575],
 [0x327b42,0x83c960,0xffbe32,0xdfff45],
 [0xccedef,0xffffff,0x038cfa,0x33ecff],
 [0xe66416,0xffa43b,0xffc118,0x61ebff],
 [0xba1935,0xf9454e,0xffad22,0xffbb46],
 [0x6d40ab,0xbf82eb,0x39d8c9,0xff86ef],
 [0x255384,0x9bd5ff,0xe4fbff,0x72fcff]
];
// Every joint keeps its own volume so that the same armour can walk, aim,
// and stow inside the folded chassis. Local units are voxel centres.
function pilotRig(m){
 const [P,L,A,iris]=livery[m];
 const K=0x0a1125,D=0x1c2a43,G=0x425271,S=0x899cba,B=0xc2d4ed,W=0xf4fbff;
 const gold=0xffb524,sun=0xffe38a,brass=0x99491a,red=0x891b25,blue=0x2442a4;
 const light=c=>Object.assign([c>>16,c>>8&255,c&255],{em:1});
 const E=light(iris),ice=light(0xc5ffff),hot=light(0xff6b12),core=light(0xffe459),pink=light(0xff53eb),jade=light(0x53ffd6);
 const sides=[-1,1],flight=m===3||m===7,slim=flight||m===6,heavy=m===1||m===5||m===4;
 const abs=Math.abs,F=Math.floor;
 // Mirror a part in its own frame, including cylinders and bevels. Local -Y is forward.
 function part(w,h,n,side=1){
   const v=new SS.Vol(w,h,n),cx=(w-1)/2,cy=(h-1)/2;
   const b=(x,y,z,r,t,u,c)=>{
     const l=cx+x*side,j=cx+r*side;
     v.box(min(l,j),cy+y,z,max(l,j),cy+t,u,c)
   };
   function disc(x,y,z,r,len,c){
     v.rod(1,cy+y,cy+y+len-1,cx+.5+x*side,z+.5,r,c)
   }
   function post(x,y,z,r,len,c){v.rod(2,z,z+len-1,cx+.5+x*side,cy+.5+y,r,c)}
   function wheel(x,y,z,r,len,c){
     const l=cx+x*side,j=l+(len-1)*side;v.rod(0,min(l,j),max(l,j),cy+.5+y,z+.5,r,c)
   }
   function beam(x,y,z,r,t,u,width,c){
     const steps=max(1,abs(x-r),abs(y-t),abs(z-u));
     for(let j=0;j<=steps;j++){
       const mix=(a,b)=>Math.round(a+(b-a)*j/steps);
       const i=mix(x,r),k=mix(y,t),l=mix(z,u);
       b(i-width,k-width,l-width,i+width,k+width,l+width,c)
     }
   }
   function jewel(x,y,z,r,border,clr){
     for(let i=-r;i<=r;i++){
       const d=r-abs(i);
       b(x+i,y,z-d,x+i,y+1,z+d,border);
       if(d>0)b(x+i,y-1,z-d+1,x+i,y,z+d-1,clr)
     }
   }
   return {v,b,disc,post,wheel,beam,jewel}
 }
 function hips(){
   const {v,b,jewel}=part(29,21,14);
   b(-7,-4,5,7,4,12,D);b(-9,-5,7,9,5,10,G);
   b(-8,-6,7,8,-6,10,K);b(-3,-7,7,3,-5,11,A);b(-2,-8,8,2,-7,10,L);
   for(const s of sides){
     for(let i=0;i<8;i++){
       const x=s*(8+F(i*.46)),y=-5-F(i/3);
       b(x-2,y,8-i,x+2,y+7,8-i,i===7?A:i===0?L:P);
       if(i<6)b(s*(6+F(i*.5)),y-1,7-i,s*(6+F(i*.5)),y,7-i,slim?W:D)
     }
   }
   for(let z=0;z<7;z++){
     const w=1+(z>>2);
     b(-w,-8,z,w,-5,z,z===0?A:P)
   }
   if(m===6||m===7)jewel(0,-9,7,3,D,m===6?jade:E);
   return v
 }
 function leg(){
   const {v,b,wheel}=part(15,23,25);
   b(-3,-2,6,3,4,23,D);b(-2,2,13,2,5,22,G);
   b(-3,-4,16,3,0,21,flight?W:G);b(-3,-3,19,3,4,20,K);
   if(m===4){
     b(-6,-9,0,6,9,12,K);b(-5,-7,8,5,7,15,G);
     for(const s of sides)for(const y of [-5,4]){
       wheel(s>0?5:-7,y,5,4,3,A);wheel(s>0?7:-7,y,5,2,1,D)
     }
     for(let i=0;i<5;i++)b(-6,-10+F(i*i*.19),1+3*i,6,-7+F(i*i*.19),2+3*i,G);
     for(let i=0;i<4;i++)b(-6,8,i*3,6,10,i*3+1,D);
     b(-4,-11,0,4,-8,2,A);b(-4,-6,13,4,3,18,P);b(-3,-7,15,3,-5,18,A);
     return v
   }
   const w=slim?4:heavy?6:5;
   b(-w,-8,0,w,6,2,K);b(1-w,-10,1,w-1,-2,4,P);
   b(1-w,-8,3,w-1,5,6,P);b(-w,-5,4,w,5,6,m===0?W:L);
   b(-2,-10,3,2,-5,5,m===0?A:flight?E:P);
   if(m===7)for(let x of [-3,0,3])b(x-1,-11,0,x,-6,2,W);
   for(let h=6;h<=15;h++){
     const r=w-(h>13||h<9?1:0),clr=flight?W:P;
     b(-r,-5,h,r,5,h,h===6?D:clr);
     b(-r,-6,h,1-r,-4,h,flight?B:L);b(r-1,-6,h,r,-4,h,flight?B:L);
     b(-1,-6,h,1,-4,h,m===6?jade:m===0?A:flight?G:K)
   }
   b(-3,5,6,3,7,14,D);
   for(let i=0;i<3;i++)b(-2,8,7+i*2,2,8,7+i*2,i===0?E:G);
   const knee=m===0||flight?W:m===5?gold:m===1?L:P;
   for(let j=-4;j<=4;j++){
     const r=min(w,5-F(abs(j)*.5));
     b(-r,-7,14+j,r,-4,14+j,j>2?m===5?sun:L:knee)
   }
   if(m===6)for(const s of sides)for(let j=0;j<5;j++)b(s*j,-8,11+j,s*j,-7,13+j,jade);
   if(m===2||m===7)b(-1,-8,12,1,-6,16,m===7?E:A);
   return v
 }
 function body(){
   const {v,b,disc,jewel,beam}=part(31,29,22);
   const size=heavy?12:slim?9:11;
   b(-5,-4,0,5,5,13,D);
   for(let i=0;i<3;i++)b(-5,-5,i*2,5,-1,i*2,K);
   b(-14,-2,10,14,4,15,G);
   for(let z=3;z<=17;z++){
     const r=size-max(0,(10-z)>>1)-max(0,z-15);
     b(-r,-7,z,r,6,z,z===17?L:P);
     b(1-r,-8,z,r-1,-6,z,z===4?K:m===5?D:P)
   }
   b(-5,-4,16,5,5,21,K);b(-6,-3,17,6,4,18,G);
   if(m===1){
     disc(0,-10,10,9.6,7,K);disc(0,-12,10,8.7,4,gold);disc(0,-13,10,7.1,3,brass);
     disc(0,-13,10,6.2,2,hot);disc(0,-14,10,4,2,core);
     for(const x of [-4,0,4])b(x,-14,4,x+1,-13,16,D);
     for(const s of sides)b(8*s,-12,9,11*s,-7,11,brass);
   }else if(m===4){
     b(-10,-10,4,10,-3,16,A);b(-5,-11,5,5,-10,15,D);b(-4,-12,6,4,-9,14,K);
     for(let i=-3;i<=3;i+=2)b(i,-13,6,i,-10,14,S);
     b(-11,-12,3,11,-8,4,G);b(-5,-11,15,5,-10,16,0xffeb84);
     for(const s of sides){disc(s*8,-11,11,3.3,4,brass);disc(s*8,-12,11,2.2,2,light(0xfff8c7))}
   }else if(m===5){
     for(const s of sides){
       beam(s*4,-8,3,s*9,-8,12,1,S);b(3*s,-10,2,6*s,-6,5,A);b(8*s,-10,11,11*s,-5,13,A);
       beam(0,-9,13,s*10,-9,16,1,gold)
     }
     for(let j=0;j<8;j++){let w=2+(j>>2);b(-w,-11,4+j,w,-8,4+j,j%3?D:G)}
   }else{
     for(let i=0;i<11;i++)for(const s of sides){
       const h=5+F(i*.8),x=s*i,y=-11+F(i/4);
       b(x,y,h-1,x,-5,16,m===2?0x246445:m===7?0x315178:P);
       b(x,y-1,h,x,y,h+2,m===6?jade:m===2?A:m===3?blue:W);
       if(m===0||m===7)b(x,y-1,h-1,x,y,h-1,m===0?B:L);
       if(m===3||m===2)for(let j=0;j<2;j++)if(i>4&&i<10)b(x,y-2,h+j*3-2,x,y,h+j*3-1,m===2?A:E);
     }
     if(m===0||m===7){
       jewel(0,-12,11,5,m===0?A:W,E);
       b(-1,-14,11,1,-13,12,ice)
     }else if(m===6)jewel(0,-12,10,3,P,pink);
     else for(let i=0;i<10;i++){let r=1+(i>>2);b(-r,-12,6+i,r,-10,6+i,m===2?P:blue);b(-1,-13,8+i,1,-12,8+i,m===2?D:A)}
   }
   return v
 }
 function helmet(){
   const {v,b,post,disc,wheel,beam,jewel}=part(39,35,26);
   const base=m===3?W:m===7?0x23436b:m===4?A:P;
   const r=heavy?8:slim?6:7;
   for(let z=1;z<=15;z++){
     const w=r-max(0,z-11)-max(0,3-z);
     const t=z>11?z-11:0;
     b(-w,-5+t,z,w,5-t,z,z>13?m===4?sun:L:base);
     b(1-w,-6+t,z,w-1,6-t,z,base)
   }
   b(-r,-7,4,r,-4,10,K);b(-r+1,-8,5,r-1,-7,9,K);
   for(let s of sides){
     b(s*(r-1),-6,2,s*(r+1),4,9,base);
     b(s*r,-6,3,s*(r+1),-3,7,m===0||heavy?A:L);
     b(s*r,-4,2,s*(r+1),3,3,D);
     b(s*(r-1),-3,0,s*(r+1),5,1,base)
   }
   for(let z=0;z<=5;z++){
     let w=2+(z>>1);
     b(-w,-8,z,w,-4,z,m===2||m===7?D:m===1?G:z===0?G:B);
     b(-1,-9,z,1,-7,z,m===7?E:m===6?W:m===2?K:z?W:G)
   }
   // Angular brows leave a dark break between the luminous optics and crown.
   for(let i=0;i<r;i++)for(const s of sides){
     const lift=F(i*(m===2?.8:slim?.55:m===4?0:.27)),x=i*s;
     const z=6+lift;
     b(x,-9,z-1,x,-6,z+3,K);
     b(x,-10,z,x,-7,z+(m===2?3:m===5?2:1),m===5?core:E);
     if(!m||m===3||m===7)b(x,-10,z+1,x,-9,z+1,ice);
     b(x,-9,z+3,x,-5,z+4,m===0?gold:m===4?A:m===6?jade:m===7||m===3?W:base)
   }
   if(m===0){
     for(const s of sides){
       for(let i=0;i<=15;i++){
         const h=10+Math.round(i*.18+i*i*.037),w=i>10?1:2,y=-8+F(i*.37);
         b(i*s,y,h-(i>10?3:1),i*s,y+4,h+w,gold);b(i*s,y,h+w,i*s,y+4,h+w,sun);
         if(i<12)b(i*s,y+1,h-1,i*s,y+3,h-1,brass)
       }
       for(let j=0;j<3;j++)b(8*s,-1,2+j*3,10*s,6,3+j*3,j===0?A:blue)
     }
     for(let i=0;i<12;i++)b(-1,-8+i,11,1,-6+i,19-F(abs(4-i)*.85),i<9?gold:P);
     jewel(0,-10,12,2,brass,sun)
   }else if(m===1){
     post(0,0,10,9,2,red);post(0,0,12,7,2,P);
     b(-9,-9,10,9,-3,11,P);b(-8,-8,12,8,0,12,L);
     for(let i=0;i<12;i++){
       const x=Math.round(sin(i*.57)*1.4),w=i<7?2:i<10?1:0;
       b(x-w,-8+F(i*.4),10+i,x+w,0,10+i,i>7?sun:A)
     }
     b(-4,-9,2,4,-6,5,G);for(let i=-3;i<=3;i+=2)b(i,-10,2,i,-8,4,K)
   }else if(m===2){
     b(-1,-10,4,1,-7,14,D);
     for(const s of sides){
       beam(4*s,0,12,9*s,3,21,1,K);
       beam(8*s,3,20,10*s,4,23,1,A);
       beam(3*s,-7,2,7*s,-6,5,1,P)
     }
   }else if(m===3){
     for(let i=0;i<18;i++){
       const w=i>12?0:1;
       b(-w,-6+i,12+F(i*.48),w,-4+i,16+F(i*.32),i>13?A:blue)
     }
     for(const s of sides){
       beam(4*s,-8,10,9*s,-2,16,1,W);
       wheel(s<0?-8:5,0,7,3.7,4,blue);wheel(s<0?-9:6,0,7,2.2,4,E)
     }
     b(-1,-10,3,1,-9,6,D)
   }else if(m===4){
     post(0,0,10,9,3,A);post(0,0,13,7,2,A);
     b(-9,-10,10,9,-3,11,A);b(-7,-10,11,7,-4,11,sun);
     b(-2,-6,12,2,5,16,gold);disc(0,-10,14,4,6,D);disc(0,-11,14,3,2,E);disc(0,-12,14,1.6,2,ice);
     b(0,-10,5,0,-8,6,D);
     for(const s of sides)wheel(s<0?-10:7,0,6,4,4,G)
   }else if(m===5){
     for(const s of sides){
       for(let i=0;i<=12;i++){
         const w=i>10?1:2,dx=i<9?7+i:16-Math.round((i-9)*.6);
         const z=8+max(0,i-5)+max(0,i-8);
         b(dx*s-w,-4,z-w,dx*s+w,1,z+w,i<2?brass:i<7?0xffdb9a:0xfff3da)
       }
     }
     for(let j=0;j<11;j++){const w=1+(j>>2);b(-w,-10,9+j,w,-7,9+j,j===10?sun:A)}
     b(-2,-10,2,2,-8,5,G)
   }else if(m===6){
     for(const s of sides){
       wheel(s<0?-12:6,1,9,5,7,D);wheel(s<0?-11:8,1,9,5.5,3,P);
       wheel(s<0?-10:9,1,9,5.5,1,pink);wheel(s<0?-13:12,1,9,3,2,jade);
       wheel(s<0?-13:13,1,9,1.4,1,D);
       beam(s*3,-6,11,s*6,0,16,1,P)
     }
     b(-1,-10,6,1,-9,11,P);jewel(0,-10,11,2,D,jade)
   }else{
     for(const s of sides)beam(3*s,-9,10,10*s,-3,13,1,W);
     jewel(0,-9,13,4,W,E);
     for(let i=0;i<21;i++)for(let j=0;j<3;j++){
       const x=(j-1)*(2+(i>>2)),z=14+Math.round(4*sin(i*.23))-abs(j-1)*2;
       const w=i>16?0:1;
       b(x-w,i-4,z,x+w,i-3,z+w+1,j===1?W:B)
     }
     b(0,-11,1,0,-9,8,E)
   }
   return v
 }
 function arm(s){
   const {v,b,disc,wheel,beam}=part(23,33,31,s);
   b(-4,-2,5,3,9,20,K);b(-3,0,7,3,8,14,G);wheel(2,2,12,3,3,S);
   b(-4,-11,2,4,3,10,D);b(-4,-13,1,4,-6,8,G);
   // Shoulder silhouettes are different even when seen only as shadows.
   for(let i=-7;i<=9;i++){
     const h=heavy?25:slim?21:23;
     let top=h-F((i+1)**2/(heavy?12:10));
     if(slim)top=20+F((i+5)*.37);
     if(m===2)top=20-max(0,i>>1);
     const low=max(11,top-(slim?6:9));
     b(i,-4,low,i,10,top,flight?W:P);
     b(i,-5,top-3,i,9,top-1,flight?B:P);
     b(i,-2,top,i,7,top+1,m===0||flight?W:L);
     if(m===0||m===1||m===5)b(i,-6,top-7,i,8,top-6,A);
     if(m===0)b(i,-6,top-1,i,5,top,W);
     if(m===2)for(let j of [0,4])b(i,-6,top-4-j,i,-5,top-3-j,A);
     if(m===4)b(i,-6,top-6,i,-4,top-3,(i+32)%5<2?D:P)
   }
   if(m===0){
     for(let j=0;j<3;j++){
       b(j*3,-4,11,j*3+1,9,14,blue);
       b(j*3,-5,11,j*3+1,8,11,gold)
     }
   }else if(m===1){
     disc(-3,-6,19,4,2,brass);disc(-3,-7,19,3.4,2,gold);disc(-3,-8,19,1.9,1,D)
   }else if(m===5){
     beam(-7,-6,19,2,-6,17,1,gold);beam(2,-6,17,5,-6,22,1,gold)
   }else if(m===4){
     for(let j=0;j<3;j++)beam(j*4-4,-7,18,j*4-2,-7,22,0,K)
   }else if(slim){
     beam(-3,-5,18,8,2,24,1,m===6?L:W)
   }
   // Outside faces read in profile, particularly when firing across a street.
   if(!m){
     for(let y=-3;y<=7;y++){
       const d=5-abs(y-2);
       b(7,y,15-d,10,y,15+d,blue);
       if(d>1)b(8,y,17-d,10,y,13+d,A);
       if(d>3)b(8,y,19-d,10,y,11+d,ice)
     }
   }else if(m===1){
     wheel(6,2,16,5.7,5,brass);wheel(8,2,16,4.6,4,D);
     for(let z of [14,17])b(8,-1,z,11,5,z+1,hot)
   }else if(m===2){
     b(7,-3,12,10,8,16,D);
     for(let j=0;j<3;j++)b(8,-2+j*4,13,10,j*4,15,j===0?E:gold)
   }else if(m===4){
     wheel(6,3,15,5.5,5,D);wheel(8,3,15,4,4,A);wheel(8,3,15,2,4,G)
   }else if(m===5){
     for(let y=-3;y<=7;y++){
       const h=12+min(5,abs(y-2));
       b(8,y,h-1,10,y,h+3,red);b(8,y,h,10,y,h+1,gold)
     }
   }else{
     for(let i=0;i<10;i++){
       const z=19+F(i*.32);
       b(7,i-3,z-1,10,i-3,z+2,m===6?D:0x2b5085);
       b(8,i-3,z,10,i-3,z+1,m===6?jade:m===3?A:E)
     }
   }
   if(m===1){
     disc(0,-12,6,7,13,P);disc(0,-14,6,7,3,A);disc(0,-15,6,6,2,brass);
     for(const z of [-3,0,3])for(const x of (z?[-2,2]:[-4,0,4])){
       disc(x,-16,z+6,1.75,2,hot);disc(x,-16,z+6,1,1,core)
     }
     for(let i=0;i<15;i++)b(6+Math.round(3*sin(i*.22)),-1+i,6+(i>>1),8+Math.round(3*sin(i*.22)),i,8+(i>>1),i%4===0?G:K)
   }else if(m===5){
     b(-6,-11,2,6,1,12,P);b(-6,-12,9,6,-9,10,A);
     for(let x of [-5,-1,3])b(x,-15,2,x+2,-11,8,P);
     b(-5,-15,8,5,-13,9,L)
   }else if(m===3||m===6||m===7||m===2){
     b(-4,-12,3,4,1,10,flight?W:P);
     b(-3,-10,10,3,-3,11,flight?B:L);
     if(s===1||m===6||m===2){
       b(-4,-15,2,4,-7,10,D);b(-3,-16,3,3,-14,9,K);b(-1,-13,11,1,-6,11,E);
       if(m===6){for(const x of [-2,2])for(const z of [4,8])disc(x,-16,z,1.25,2,pink)}
       else disc(0,-16,6,2,2,E)
     }
     if(s===1&&m===7)for(let i=-8;i<=8;i++){
       let x=7-F(i*i*.07);
       b(x,-12,8+i,x+2,-5,8+i,abs(i)%4?E:W)
     }
   }
   return v
 }
 function pack(){
   const {v,b,post,disc,beam}=part(33,19,33);
   b(-7,-6,3,7,4,17,D);b(-5,1,8,5,6,16,P);
   for(const s of sides){
     if(m===0||m===3){
       const x=s*(m===0?11:6),h=m===0?24:16;
       b(x-4,-2,7,x+4,6,h,D);b(x-3,-3,9,x+3,6,h+1,P);
       b(x-4,5,h-8,x+4,7,h,K);b(x-3,7,h-7,x+3,8,h-1,G);
       if(!m)for(let j=0;j<3;j++)b(x-2,7,h-7+3*j,x+2,9,h-7+3*j,E);
       else{disc(x,7,h-4,3,2,E);disc(x,8,h-4,1.5,2,ice)}
       if(!m)for(let z=0;z<=11;z++){
         let l=1+F((11-z)*.26),r=11-F(z*.45);
         b(s*l,4-(z>>2),z,s*r,6-(z>>2),z,z===0?A:P);
         b(s*l,7-(z>>2),z,s*l,7-(z>>2),z,A)
       }
     }else if(m===1){
       b(s*7,2,5,s*12,5,14,K);
       beam(s*11,6,11,s*11,6,4,1,brass);
       beam(s*10,6,3,s*4,6,3,1,A)
     }else if(m===2){
       b(6*s,2,9,10*s,6,15,D);b(7*s,6,10,8*s,7,14,E)
     }else if(m===4){
       beam(s*3,0,12,s*13,0,29,1,G);beam(s*3,2,12,s*13,2,29,0,S);
       b(s*11,-2,28,s*15,2,30,A);b(s*6,3,2,s*11,6,14,G);b(s*7,6,3,s*10,7,5,hot)
     }else if(m===5){
       const x=s*7;post(x,3,2,4,18,G);post(x,3,5,3.2,14,S);
       for(let z of [3,15,22])post(x,3,z,4.5,4,A);
       post(x,3,19,3,3,D)
     }else if(m===6){
       const x=s*9;disc(x,-2,10,7,9,D);disc(x,4,10,6,4,jade);
       disc(x,7,10,4.8,2,P);for(let j=-1;j<=1;j++)b(x-3,9,10+j*2,x+3,9,10+j*2,pink)
     }else for(let j=0;j<3;j++){
       beam(s*2,7,17-4*j,s*(9-j),5,10-j*5,1,j?P:W);
       beam(s*2,8,17-4*j,s*(9-j),7,10-j*5,0,j?L:E)
     }
   }
   if(m===0)b(-1,6,10,1,7,17,A);
   if(m===7)for(let i=-3;i<=3;i++)b(i,6,11+abs(i),i,9,14-abs(i)+3,E);
   if(m===1){
     b(-7,3,7,7,7,18,K);
     for(let z=8;z<=16;z+=3){b(-6,6,z,6,9,z+1,hot);b(-3,6,z,3,9,z,core)}
   }
   if(m===2){
     for(let z=0;z<13;z++){
       const w=min(5,1+z,15-z);b(-w,3,z,w,9,z,z%4===0?D:gold)
     }
   }
   if(m===4)for(let j=0;j<6;j++)for(let i=-5;i<=5;i++)b(i,6,j+8,i,7,j+8,(i+7-j)%6<3?A:D);
   if(m===5)for(let i=1;i<22;i+=4){
     b(-1,5,i,1,7,i+2,S);b(0,6,i-1,0,8,i+1,K)
   }
   return v
 }
 function equipment(s){
   if(m===0&&s<0){
     const {v,b,jewel}=part(21,9,31);
     for(let z=0;z<30;z++){
       const r=min(10,1+F(z*.6),6+F((29-z)*.6));
       b(-r,-2,z,r,3,z,D);b(-r,-3,z,r,0,z,W);
       if(r>2)b(2-r,-3,z,r-2,-2,z,P);
       b(-1,-3,z,1,-2,z,A)
     }
     for(let i=-8;i<=8;i++)b(i,-4,10+abs(i),i,-3,12+abs(i),gold);
     jewel(0,-3,19,5,K,E);b(-1,-4,19,1,-4,20,ice);
     return v
   }
   if(m===0){
     const {v,b,disc}=part(15,31,16);
     disc(0,-11,7,5,24,D);disc(0,-8,7,5.7,14,P);
     disc(0,-13,7,5,5,K);disc(0,-14,7,3.3,3,G);disc(0,-14,7,2.4,2,E);
     b(-3,-8,11,3,8,13,blue);b(-1,-7,13,1,4,14,W);b(-3,2,13,3,5,14,A);
     for(const i of sides){
       b(i*5,-6,6,i*6,3,9,K);
       for(let j=-6;j<3;j+=3)b(i*6,j,7,i*6,j+1,9,E)
     }
     return v
   }
   if(m===1){
     const {v,post,b}=part(13,13,31);
     post(0,0,0,4.5,22,D);post(0,0,1,5,4,P);
     post(0,0,14,5.8,3,brass);post(0,0,17,5,6,hot);
     for(let i=-4;i<=4;i+=4)b(i,-4,17,i,4,22,D);
     post(0,0,22,5.8,2,K);post(0,0,24,4.5,1,brass);post(0,0,25,3.5,1,hot);
     return v
   }
   if(m===2){
     const {v,b,disc,wheel}=part(19,21,19,s);
     for(let j=-8;j<=8;j++){
       const r=min(8,13-abs(j));
       b(j,-8,8-r,j,9,8+r,P);b(j,-9,9-r,j,-8,7+r,G);
       b(j,-10,10-r,j,-8,6+r,K)
     }
     for(const x of [-3,3])for(const z of [5,11]){
       disc(x,-10,z,3.1,4,D);disc(x,-10,z,2.3,4,hot);disc(x,-10,z+1,1.35,4,core)
     }
     b(-6,7,4,6,10,13,0x204531);
     for(let z=6;z<13;z+=3)b(-4,8,z,4,10,z,z===12?A:G);
     wheel(6,1,9,5,4,D);wheel(7,1,9,3.4,3,0x5ca54e);
     wheel(7,1,9,1.8,3,E);
     for(let i=-6;i<=4;i+=5)beamStripe(i);
     function beamStripe(i){for(let j=0;j<4;j++)b(7,i+j,2,9,i+j+1,2+j,A)}
     b(-4,-4,0,4,4,3,D);
     return v
   }
   if(m===4&&s>0){
     const {v,disc}=part(17,31,18);
     disc(0,5,8,8,10,P);disc(0,4,8,8,3,A);disc(0,2,8,7,4,G);
     for(let i=0;i<18;i++){
       const r=.95+i*.36+(i%5===0?.65:0);
       disc(0,i-15,8,r,1,i%5===0?W:i%5===1?G:S);
       const a=i*.48;disc(Math.round(cos(a)*r*.74),i-15,8+Math.round(sin(a)*r*.74),min(1.4,r),1,i<6?D:A)
     }
     return v
   }
   if(m===4){
     const {v,b}=part(19,25,18);
     b(-7,-4,3,7,11,13,D);b(-8,-5,4,8,5,12,gold);
     for(let i=-7;i<7;i++)for(let z=6;z<12;z++)b(i,-6,z,i,-5,z,(i+18-z)%7<3?K:gold);
     for(let k=0;k<9;k++){
       let x=7-max(0,k-4);
       for(let j of sides)b(x*j-1,-4-k,5,x*j+1,-3-k,10,k>6?brass:A)
     }
     return v
   }
   if(m===5){
     const {v,b,post}=part(19,27,28);
     if(s<0){
       post(0,6,1,2.3,26,G);
       b(-6,-12,3,6,5,22,D);b(-7,-10,4,7,4,21,G);
       for(let x=-5;x<=5;x+=5)b(x,-12,4,x,1,23,K);
       for(let z of [1,20])b(-8,-13,z,8,6,z+3,gold);
       b(-6,-13,5,6,-12,19,D);
       for(let i=0;i<4;i++)b(-5,-13,7+3*i,5,-12,8+3*i,i%2?hot:core);
       b(-6,-11,0,6,4,1,hot);for(let i=-9;i<=2;i+=4)b(-5,i,0,5,i+1,0,core);
     }else{
       b(-6,-8,3,6,2,12,red);b(-6,-9,6,6,2,9,gold);
       for(let i=-5;i<=3;i+=4)b(i,-11,3,i+2,-7,11,P)
     }
     return v
   }
   if(m===3||m===7){
     const {v,b}=part(39,23,40,s);
     if(m===3)for(let i=0;i<35;i++){
       const x=i-17,y=F(i*.39)-7,z=3+F(i*.72),r=min(7,2+(i>>1),F((36-i)/3));
       b(x,y-2,z,x,y+2,z+r,blue);
       b(x,y-3,z+F(r*.6),x,y+2,z+r+1,W);
       if(r>1)b(x,y,z+1,x,y+3,z+F(r*.7),0x3976ea);
       if(i<19)b(x,y-2,z-2,x,y+3,z-1,B)
     }
     else for(let j=0;j<3;j++)for(let i=0;i<34-3*j;i++){
       const x=i-16,y=F(i*.28)+j-7,z=22-7*j+F(i*(.21-.22*j)),r=min(5,max(0,F((34-i-3*j)/2)));
       const edge=i>22-j*2;
       b(x,y-1,z,x,y+3,z+r,edge?0x4dc9fa:P);
       b(x,y-2,z+F(r*.32),x,y+2,z+r+1,edge?0x8cffff:W);
       b(x,y-3,z+r,x,y+2,z+r,edge?E:B)
     }
     return v
   }
   // The loom carries two folding cutters per reel. Preserve open space in the X.
   const {v,b,beam}=part(37,17,53,s);
   for(let j of [-1,1]){
     const z=24+6*j,u=24+14*j,t=j<0?12:46;
     beam(-17,0,z,-6,4,u,2,D);beam(-6,4,u,7,1,t,1,G);
     beam(-6,2,u,7,-1,t,0,jade);
     for(const [x,y,h] of [[-6,4,u],[7,1,t]]){
       b(x-2,y-2,h-2,x+2,y+2,h+2,P);b(x-1,y-3,h-1,x+1,y-3,h+1,L)
     }
     for(let k=0;k<12;k++){
       const x=7+F(k*.84),y=-F(k*.45),h=t-k,r=k>9?0:k>5?1:2;
       b(x-r,y-2,h,x+r,y+2,h+1,k<4?P:pink);
       if(k>3&&r)b(x-r,y-2,h,x-r,y+2,h+1,L)
     }
   }
   return v
 }
 const span=heavy?19:slim?13:16;
 const left=[[-21,-13,4],[-12,8,31],[-18,3,39],[-23,10,31],[-22,-12,12],[-22,-12,3],[-20,10,8],[-23,7,16]][m];
 const right=[[17,-13,11],[12,8,31],[18,3,39],[23,10,31],[22,-11,12],[20,-12,13],[20,10,8],[23,7,16]][m];
 const stance=slim?7:9;
 const shin=leg();
 return {core:[hips(),shin,shin,body(),pack(),arm(1),arm(-1),helmet(),equipment(-1),equipment(1)],
   rest:[[0,0,15],[-stance,-2,0],[stance,2,0],[0,-1,22],[0,8,20],[span,-4,16],[-span,-2,15],[0,-4,40],left,right]}
}
