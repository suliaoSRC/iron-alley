'use strict';
// Coordinates in this workshop are right, forward, up. Each volume is trimmed
// to its occupied bounds and keeps its own pivot, even outside the volume.
// Only three recent transformations stay resident when paging through the hangar.
const overdriveParts=(()=>{
 // Sprite vertices use the original visual math, independent of combat replay.
 const sin=Math.sin,cos=Math.cos;
 const cache=new Map(),sides=[-1,1],pi=Math.PI,abs=Math.abs,R=Math.round;
 const K=0x0b1021,D=0x222f4a,G=0x485d7d,T=0x8395ae,S=0xb3c8e2,W=0xf6fcff;
 const gold=0xffb525,sun=0xffe18b,bronze=0xa35718,red=0x86202b,blue=0x1f4bb8;
 const lamp=n=>Object.assign([n>>16,n>>8&255,n&255],{em:1});
 const hot=lamp(0xff6914),fire=lamp(0xffe152),ice=lamp(0xc7ffff),aqua=lamp(0x34f8ff),pink=lamp(0xff53e7),mint=lamp(0x49ffca);
 function forge(q,base){
   const m=q/3|0,[P,L,A,iris]=livery[m],E=lamp(iris),parts=[];
   let boxes,sign=1;
   function box(x,f,z,u,v,w,c){
     const l=R(x*sign),r=R(u*sign);
     boxes.push([min(l,r),R(min(f,v)),R(min(z,w)),max(l,r),R(max(f,v)),R(max(z,w)),c])
   }
   function b(x,f,z,w,d,h,c){box(x-w,f-d,z-h,x+w,f+d,z+h,c)}
   function line(x,f,z,X,F,Z,r,c){
     const n=max(1,Math.ceil(max(abs(X-x),abs(F-f),abs(Z-z))));
     for(let i=0;i<=n;i++)b(x+(X-x)*i/n,f+(F-f)*i/n,z+(Z-z)*i/n,r,r,r,c)
   }
   function disc(axis,x,f,z,r,half,c){
     for(let i=-Math.floor(r);i<=r;i++){
       const u=Math.floor(Math.sqrt(r*r-i*i));
       if(axis===0)b(x,f+i,z,half,0,u,c);
       if(axis===1)b(x+i,f,z,0,half,u,c);
       if(axis===2)b(x+i,f,z,0,u,half,c)
     }
   }
   const face=(x,f,z,r,d,c)=>disc(1,x,f,z,r,d,c);
   const hub=(x,f,z,r,d,c)=>disc(0,x,f,z,r,d,c);
   const cap=(x,f,z,r,d,c)=>disc(2,x,f,z,r,d,c);
   function jewel(x,f,z,r,c=E){
     for(let i=-r;i<=r;i++){
       const h=r-abs(i);
       b(x+i,f,z,0,2,h,m===7?W:m===6?mint:gold);if(h>1)b(x+i,f+2,z,0,1,h-2,K);
       if(h>2)b(x+i,f+3,z,0,1,h-3,c)
     }
   }
   function shell(x,f,z,w,d,h,c,top=c){
     for(let k=-h;k<=h;k++){
       const cut=max(0,abs(k)-Math.floor(.58*h));
       b(x,f,z+k,max(0,w-cut),max(0,d-cut),0,k===h?top:c)
     }
   }
   function pivot(x,f,z,draw,opt={}){
     boxes=[];sign=opt.s||1;draw();
     let l=100,r=-100,t=100,y=-100,g=100,h=-100;
     for(const [i,j,k,u,v,w] of boxes){
       l=min(l,i);r=max(r,u);t=min(t,j);y=max(y,v);g=min(g,k);h=max(h,w)
     }
     const vol=new SS.Vol(r-l+1,y-t+1,h-g+1);
     for(const [i,j,k,u,v,w,c] of boxes)vol.box(i-l,y-v,k-g,u-l,y-j,w-g,c);
     parts.push({vol,x,f,z,offset:[(r+l)/2,-(t+y)/2,g],...opt});
     boxes=null;sign=1
   }
   function host(i,x,f,z,scale=1,opt={}){
     parts.push({vol:base.core[i],offset:[0,0,0],x,f,z,scale,from:i,...opt})
   }
   function head(f,z,k=1,opt={}){host(7,0,f,z,k,{stage:1,...opt})}
   function pack(f,z,k=1){host(4,0,f,z,k,{stage:1})}
   function pair(fn){for(const s of sides)fn(s)}
   function shoulder(x,f,z,s,k=.82){host(s<0?6:5,s*x,f,z,k,{s,stage:1})}
   // Distinctive tools and chassis joints shared within families.
   function leg(s,x,f,w=6,h=22){
     pivot(s*x,f,h,()=>{
       line(-5,-Math.sign(f)*5,-1,0,0,-8,3,D);
       shell(-1,0,-5,w,6,6,P,L);
       hub(w,0,-6,4,1,gold);hub(w+1,0,-6,2,1,G);
       b(0,1,-h+10,w-2,4,5,D);b(0,1,-h+8,w-1,5,2,P);
       shell(0,2,-h+4,w,8,4,m===0?W:P,L);
       b(0,3,-h+1,w,8,1,K);
       for(let i of [-1,0,1])b(i*4,10,-h+3,1,2,2,q===0?S:gold)
     },{s,stage:1,hinge:[0,Math.sign(f)*1.04,s*.36],motion:(p,t,run)=>{
       const stride=sin(t*9+s*1.57+(f<0?pi:0))*run;p[1]+=stride*3;p[2]+=max(0,stride)*3;p[4]=stride*.13
     }})
   }
   function tracks(s,x,f,len=20,h=8,w=6){
     pivot(s*x,f,h,()=>{
       for(let j=-h;j<=h;j++){
         const d=len-max(0,abs(j)-h*.48);
         b(0,0,j,w,d,0,abs(j)>=h-1?G:K);
         for(let a of sides)b(0,d*a,j,w,1,0,(j+h)%4<2?D:G)
       }
       const r=h-2;
       for(let i=-1;i<2;i++){
         let f=i*(len-r-1);
         hub(w,f,0,r,1,D);hub(w+1,f,0,r-1,1,m===0?gold:T);
         hub(w+2,f,0,r-3,1,G)
       }
       b(0,0,h+2,w+1,len-2,2,P);b(0,0,h+4,w,len-4,1,m===0?W:A);
       if(m===4)for(let j=3-len;j<=len-3;j+=8)line(-3,j+3,h+5,3,j,h+5,1,K);
       b(0,-len+2,h+1,3,2,1,m===0?aqua:hot)
     },{s,stage:1,hinge:[0,0,s*1.48]})
   }
   function gun(x,f,z,len=21,emit='gun'){
     pivot(x,f,z,()=>{
       shell(0,-2,0,7,7,6,P,L);b(0,2,4,6,2,2,gold);
       face(0,len/2,0,3.7,len/2,K);face(0,6,0,4.3,2,gold);
       face(0,len-2,0,5,3,P);face(0,len+1,0,4,1,D);face(0,len+2,0,2.6,1,aqua);
       for(let r of sides)for(let i=9;i<len-5;i+=3)b(4*r,i,0,1,1,1,aqua)
     },{stage:2,hinge:[0,1.28,0],emit:[emit,0,len+3,0],act:'cannon'})
   }
   function jets(s,x,f,z){
     pivot(s*x,f,z,()=>{
       shell(0,0,0,5,5,8,P,L);b(0,-4,0,4,2,6,K);
       for(let i=-4;i<=4;i+=4)b(0,-6,i,3,1,0,aqua);
       b(0,0,-8,6,5,2,G)
     },{s,stage:1,angle:[0,-.26,0],hinge:[0,1.3,0]})
   }
   function kiteShield(s,x,f,z,w,h,angle){
     pivot(s*x,f,z,()=>{
       for(let i=-h;i<=h;i++){
         const r=min(w,1+.68*(i+h),w+3-max(0,i-h*.64));
         b(0,0,i,r,3,0,D);b(0,3,i,r,2,0,W);
         if(r>=3)b(0,4,i,r-2,2,0,P)
       }
       b(0,6,0,1,1,h-2,gold);
       for(let j of sides)line(0,6,-5,j*(w-2),6,2,1,gold);
       jewel(0,6,4,min(7,w-1),aqua)
     },{s,stage:2,act:'shield',angle:[s*angle,-.22,0],hinge:[s*1.52,.44,0]})
   }
   function maw(f,z,dragon){
     pivot(0,f,z,()=>{
       shell(0,1,3,dragon?7:6,7,3,dragon?P:W);
       b(0,8,3,3,2,1,K);b(0,6,0,6,3,1,D);
       for(let s of sides)b(5*s,7,-1,1,1,3,dragon?fire:W);
       face(0,6,-2,3,2,dragon?hot:aqua)
     },{stage:2,emit:[dragon?'gun':'mouth',0,9,-2],hinge:[0,1.32,0]});
     pivot(0,f-4,z-2,()=>{
       b(0,6,-2,6,7,1,dragon?P:G);b(0,7,0,5,5,1,dragon?hot:K);
       for(let s of sides)for(let j=5;j<13;j+=4)b(s*5,j,1,1,1,1,dragon?fire:W)
     },{stage:2,hinge:[0,1.32,0],act:'jaw',motion:(p,t)=>p[4]=.12+.05*sin(8*t)})
   }
   // Retracting weapons feed a pair of live coupling ports while both
   // arms are busy. Their connecting rods telescope into the new chassis.
   pair(s=>pivot(s*10,12,19,()=>{
     b(0,0,0,4,5,6,D);b(0,4,0,4,3,5,P);b(0,6,1,4,2,1,A);
     face(0,7,0,3.5,2,K);face(0,9,0,2.3,1,E);
     line(0,0,0,4,-8,8,1,T);b(4,-8,8,2,3,2,A)
   },{s,bridge:true,emit:[s<0?'jackL':'jackR',0,10,0]}));
   if(m===0||q===3){
     const lion=q===1,dragon=q===3;
     pivot(0,-1,22,()=>{
       shell(0,0,0,14,20,10,D,P);shell(0,0,5,15,16,8,P,L);
       for(let x of [-9,-5,5,9]){b(x,0,13,1,13,1,G);b(x,-7,14,1,3,1,A)}
       b(0,19,4,9,2,7,D);jewel(0,21,5,7,E);
       pair(s=>{
         b(13*s,0,2,2,10,3,m===0?W:gold);b(12*s,-13,2,3,2,6,A);
         b(s*7,-20,1,4,2,4,K);b(s*7,-22,1,2,1,2,E);
         b(s*7,-16,11,4,3,1,G);b(s*7,-16,12,2,2,0,L)
       })
     });
     if(q===2){
       head(5,26,1.04);gun(0,6,42,32);
       kiteShield(1,0,27,14,11,14,0);
       pair(s=>{tracks(s,18,0,24,9,7);kiteShield(s,16,21,17,9,11,.54);jets(s,12,-14,32)})
     }else{
       pair(s=>{leg(s,15,-14);leg(s,19,13,7,25);if(m===0)jets(s,12,-11,36)});
       if(!q){
         head(5,29,1);
         pair(s=>{kiteShield(s,8,22,14,10,14,.35);shoulder(20,5,12,s,.86)});
         pivot(0,20,25,()=>{
           shell(0,0,2,10,7,6,P);b(0,6,1,9,3,4,D);
           pair(s=>{line(2*s,8,2,9*s,6,7,1,aqua);line(1*s,8,5,8*s,5,10,1,W)});
           for(let i=0;i<24;i++){
             const w=max(0,5-i*.23);b(0,9+i*.34,4+i,w,w,0,i%4?gold:sun)
           }
           face(0,10,0,3,2,K);face(0,12,0,2,1,E)
         },{stage:2,hinge:[0,1.65,0],emit:['gun',0,13,0]})
       }else{
         head(19,27,1.02);
         maw(dragon?28:25,24,dragon);
         if(lion){
           for(let j=0;j<12;j++){
             const a=(j+.5)*pi/6;
             pivot(9*sin(a),17,27+9*cos(a),()=>{
               for(let i=0;i<14;i++){
                 const r=min(4,(15-i)*.48);
                 b(0,4-i*.35,i,r,4,0,bronze);b(0,7-i*.28,i,r,2,0,gold);
                 b(-1,9-i*.28,i,1,1,0,sun)
               }
             },{stage:2,act:'mane',angle:[0,0,a],hinge:[0,-1.4,0]})
           }
           pair(s=>kiteShield(s,23,11,23,9,13,.82));
           gun(0,-10,43,24)
         }
         for(let j=0;j<5;j++){
           const r=4-.4*j;
           pivot(0,-19-5*j,21-j*2+max(0,j-2)**2*1.8,()=>{
             b(0,0,0,r,4,r,P);b(0,-1,0,r+1,1,r+1,gold);
             if(j===4)jewel(0,-2,1,4,E);
             if(j>1)line(0,0,0,0,5,-(j===4?5:2),2,P)
           },{stage:1,hinge:[0,-1,0],motion:(p,t)=>{p[0]=j*2*sin(t*3-j*.26);p[2]+=j*.85*cos(t*4-j*.19)}})
         }
       }
     }
   }
   if(m===1){
     const dragon=q===3,wheel=q===4;
     pair(s=>{
       host(s<0?8:9,s*(wheel?8:15),-9,dragon?22:wheel?18:24,.92,{s,stage:1});
       pivot(9*s,2,19,()=>{
         line(0,8,-6,5,-2,-5,2,bronze);line(5,-2,-5,5,-10,8,2,gold);
         line(0,8,-6,4,5,-6,1,sun)
       },{s})
     });
     pivot(0,dragon?12:wheel?5:11,20,()=>{
       face(0,0,0,10,6,D);face(0,5,0,9,3,gold);face(0,8,0,7,2,hot);
       face(0,10,0,5,1,fire);
       for(let x of [-5,-1,3])b(x,12,0,0,2,7,K)
     },{stage:1,emit:!dragon?['gun',0,13,0]:null});
     if(dragon){
       pair(s=>{
         pivot(s*9,-4,23,()=>{
           line(0,0,0,12,1,23,2,gold);line(12,1,23,34,-6,30,2,gold);
           for(let i=0;i<27;i++){
             const r=10+i,z=21+i*.32,y=1-i*.32;
             const bot=4+.3*i-8*((i%9)/9);
             b(r,y,(z+bot)/2,0,2,(z-bot)/2,i%6===0?red:P);b(r,y,z,0,2,1,L)
           }
           for(let j of [16,25,36])line(12,1,23,j,4-j*.32,j===36?5:1,1,gold)
         },{s,stage:2,hinge:[s*1.45,0,s*.8],motion:(p,t)=>p[5]=s*.13*sin(t*5),
           emit:['route'+s,-s*4,29,0]});
         pivot(s*6,15,36,()=>{line(0,0,0,6,-5,11,2,gold);line(6,-5,11,8,-11,15,1,sun)},{s,stage:2});
       })
     }else if(wheel){
       head(9,22,.86);
       pivot(0,0,19,()=>shell(0,0,0,15,13,10,P,L));
       pair(s=>{
         pivot(s*20,0,21,()=>{
           hub(0,0,0,21,6,K);hub(5,0,0,19,3,P);hub(7,0,0,16,2,hot);
           for(let i=0;i<12;i++){
             const a=i*pi/6,c=cos(a),u=sin(a);
             line(9,c*6,u*6,9,c*15,u*15,1,red);
             b(0,20*c,20*u,6,1,1,i%3===0?gold:G)
           }
           hub(9,0,0,8,2,gold);hub(11,0,0,5,1,D);hub(12,0,0,3,1,hot)
         },{s,stage:1,hinge:[0,0,s*1.4],act:'wheel',motion:(p,t,run)=>p[4]=t*2+run*2*sin(t*5)});
         pivot(8*s,16,11,()=>{
           face(0,0,0,6,6,red);face(0,5,0,5,2,gold);face(0,7,0,4,2,D);
           for(let i=0;i<6;i++)face(3*cos(i*pi/3),9,3*sin(i*pi/3),1.4,1,fire)
         },{s,stage:2,emit:[s<0?'left':'right',0,10,0]})
       })
     }else{
       pivot(0,0,23,()=>{
         cap(0,0,0,18,10,red);cap(0,0,-6,19,2,gold);
         cap(0,0,-11,14,3,D);cap(0,0,-13,10,2,hot);
         b(0,-17,0,7,2,6,K);
         for(let x=-5;x<=5;x+=5)b(x,-19,0,1,2,5,hot)
       });
       pair(s=>{
         leg(s,14,-10,5,16);leg(s,14,10,5,16);
         pivot(16*s,0,25,()=>{
           line(1,-5,5,10,-5,4,2,bronze);line(10,-5,4,10,3,-3,2,gold);line(10,3,-3,0,5,-3,2,bronze)
         },{s,stage:1,hinge:[0,0,s*1.2]})
       });
       pivot(0,-10,30,()=>{
         for(let z=0;z<14;z++)cap(0,10,z,20-Math.floor(z*z/14),0,z<3?gold:z%5?P:red);
         for(let j=0;j<8;j++)b(cos(j*pi/4)*19,10+sin(j*pi/4)*19,1,2,2,3,gold);
         cap(0,10,13,5,1,bronze)
       },{stage:2,act:'lid',hinge:[0,-1.42,0],motion:(p,t)=>p[4]=-.06*max(0,sin(t*7))});
       pivot(0,0,45,()=>{cap(0,0,1,2,4,K);cap(0,0,4,7,1,D);b(0,0,5,7,1,1,gold);b(0,0,5,1,7,1,gold)},
         {stage:2,emit:['vent',0,0,6],motion:(p,t)=>p[3]=t*4})
     }
   }
   if(m===2){
     const carrier=q===6,lance=q===7;
     pivot(0,0,18,()=>{
       shell(0,0,0,11,16,8,D,P);
       for(let i=0;i<21;i++){
         const r=max(1,Math.floor(10-((i-7)**2)*.058));
         face(0,-10-i,0,r,0,i%8<3?K:gold)
       }
       pair(s=>line(0,14,-3,s*8,12,1,1,A))
     });
     head(carrier?12:lance?9:15,carrier?21:lance?22:13,.93);
     if(carrier||lance)pair(s=>{
       host(s<0?8:9,s*(carrier?21:13),carrier?17:1,carrier?10:24,carrier?1:.79,{s,stage:1,emit:[s<0?'left':'right',-s*3,11,10]});
       if(carrier){
         pivot(s*11,0,20,()=>{
           shell(10,-1,-4,11,25,6,P,L);b(10,1,5,11,27,2,G);
           b(10,0,7,10,26,1,D);for(let x of [8,12])b(x,0,8,1,26,0,gold);
           for(let j=-22;j<=24;j+=8)b(2,j,8,1,2,0,W);
           b(13,-15,11,4,4,4,K);b(13,-15,15,6,5,2,P);
           b(13,-10,14,4,1,1,E);b(13,-15,20,1,1,4,K);
           for(let i of [5,15]){face(i,-25,-1,5,3,K);face(i,-28,-1,3.6,2,E)}
           for(let i=0;i<9;i++)b(21,-9+i,1+i%4,1,1,1,A)
         },{s,stage:2,hinge:[0,0,-s*1.38],emit:['route'+s,s*10,27,8]})
       }else for(let j of sides){
         pivot(8*s,0,19,()=>{
           for(let i=0;i<30;i++){
             const w=min(5,(31-i)*.29),z=j*i*.59;
             b(i,-i*.38,z,0,w,2,D);b(i,-i*.38+1,z+1,0,w,2,i>23?E:i%12<3?gold:P)
           }
         },{s,stage:2,hinge:[s*1.24,0,s*j*.56],motion:(p,t)=>p[5]=s*j*.09*sin(t*12)})
       }
     });
     if(!carrier&&!lance){
       pair(s=>{leg(s,18,-11,5,19);leg(s,18,10,5,19)});
       pivot(0,0,29,()=>{cap(0,0,-3,8,7,G);cap(0,0,1,12,2,K);cap(0,0,4,22,2,G);cap(0,0,6,23,1,P);cap(0,0,8,11,2,D);cap(0,0,10,7,1,L);cap(0,0,11,4,1,E)});
       for(let j=-2;j<=2;j++){
         const theta=j*.73;
         pivot(0,0,36,()=>{
           shell(0,16,5,6,6,6,P,L);b(0,22,5,5,2,5,K);
           for(let x of [-3,3])for(let z of [2,8]){face(x,23,z,2,2,gold);face(x,25,z,1.2,1,fire)}
           b(0,10,6,4,2,1,gold);b(0,16,12,5,1,0,A);
           b(0,16,-3,4,6,1,E)
         },{stage:2,angle:[theta,0,0],hinge:[0,1.4,0],
           rack:j+2,motion:(p,t)=>p[3]+=.18*sin(t*3),
           outlet:['rack'+(j+2),j>0?-3:3,26,8],
           emit:j===0?['gun',0,26,5]:abs(j)===1?[j<0?'left':'right',0,26,5]:null})
       }
     }
   }
   if(m===3||q===21||q===22){
     const falcon=q===9,sword=q===10,fan=q===11,crane=q===22;
     const h=crane?34:21;
     pivot(0,0,h,()=>{
       shell(0,0,0,10,14,8,D,P);
       for(let i=-12;i<=13;i++)b(0,i,4,9-max(0,i-3)*.55,0,4,P);
       pair(s=>{
         line(0,15,-3,9*s,10,6,2,W);line(0,15,-6,6*s,13,1,1,A);
         face(6*s,-13,0,5.4,5,K);face(6*s,-17,0,4,3,G);face(6*s,-20,0,3,1,aqua)
       });
       if(m===7)jewel(0,15,0,8,E);
       for(let j=-11;j<=8;j++){let r=R(5-abs(j+3)/3);b(0,j,9,r,0,1,m===3?blue:D);b(0,j,10,1,0,1,j<-5?L:E)}
     });
     if(crane){
       pivot(0,4,36,()=>{
         line(0,8,0,0,-2,11,3,D);line(0,-2,11,0,3,21,3,P);
         for(let i=0;i<4;i++)b(0,6-i*2,3+i*3,3,3,1,i%2?0x91d8ff:W)
       },{stage:1,hinge:[0,1.25,0]});
       pair(s=>{
         pivot(s*6,0,31,()=>{
           line(0,0,0,2,-5,-14,2,D);line(2,-5,-14,3,0,-29,1,G);
           shell(2,-5,-14,3,4,4,W);hub(5,-5,-14,2,1,E);
           b(3,0,-27,3,3,2,W);
           for(let i of [-1,0,1])line(3,0,-29,3+i*3,7,-30,1,W)
         },{s,stage:1,hinge:[0,1.57,0],motion:(p,t,run)=>{p[4]=s*.22*sin(t*7)*run;p[2]+=max(0,s*cos(t*7))*run*3}})
       })
     }
     const faceZ=crane?54:falcon?22:19,f=crane?6:13;
     head(f,faceZ,.91);
     pivot(0,f+5,faceZ+5,()=>{
       for(let i=0;i<13;i++){
         const r=(13-i)*.34;
         b(0,i,-i*.46,r,1,r,m===7?P:W);
         b(0,i,-i*.46-r,1,1,1,m===7?E:K)
       }
     },{stage:2,hinge:[0,1.21,0],emit:['gun',0,13,-6]});
     pair(s=>{
       if(falcon||crane||q===21){
         const n=falcon?5:crane?4:3;
         for(let j=0;j<n;j++){
           const long=(falcon?35:crane?32:26)-j*(falcon?4:2);
           pivot(s*8,-4-j*2,h+3-j*2,()=>{
             for(let i=0;i<=long;i++){
               const r=min(5,1+i*.47,(long-i)*.38),z=i*((falcon?.74:crane?.61:.29)-j*(falcon?.206:.34));
               const y=-i*.35;
               b(i,y,z,0,r,r*.75,D);
               b(i,y+1,z+1,0,r,r*.75,i>long-(m===7?8:3)?E:W);
               if(i<long-4)b(i,y+1,z-r*.62,0,r,1,m===7?0x91d8ff:blue);
               if(falcon&&i>3&&i<long-4)b(i,y+2,z+r*.8,0,r,1,abs(i-15+j*2)<4?blue:W)
             }
           },{s,stage:2,delay:.032*j,hinge:[s*1.41,0,s*.73],
              motion:(p,t)=>{p[5]=s*(.11*sin(t*4-j*.22));p[3]=s*.08*cos(t*3)},
              act:'wing',emit:j===0&&(falcon||crane)?[s<0?'left':'right',s*long,1-long*.35,1+long*(crane?.61:.74)]:null})
         }
         if(falcon||crane)pivot(s*4,-11,h,()=>{
           for(let j=0;j<22;j++)b(j*.26,-j,-j*.68,min(4,(22-j)*.48),1,2,j>15?E:W);
           if(falcon){
             line(1,12,-2,7,24,-11,2,G);
             for(let j of [-1,0,1]){const x=7+j*5;line(7,24,-10,x,29,-12,1,G);line(x,29,-12,x+j,32,-17,1,D);b(x+j,32,-17,1,1,1,E)}
           }
         },{s,stage:1,hinge:[0,1.28,0]})
       }
       if(sword){
         pivot(8*s,-10,24,()=>{
           for(let i=0;i<48;i++){
             const x=1+Math.sqrt(i)*3.85,r=min(6,1+i*.42,(48-i)*.38),z=-.26*i;
             b(x,i,z, r,0,3,D);b(x,i,z+2,r,1,1,W);
             b(x-r,i,z,1,1,1,i>32?E:blue);b(x-r*.46,i,z+3,1,1,1,i>38?E:blue)
           }
           line(0,-4,0,5,-12,14,2,blue);line(2,-8,4,5,-14,11,1,W)
         },{s,stage:2,hinge:[-s*1.55,-.35,s*1.26],emit:[s<0?'left':'right',s*27,47,-10],motion:(p,t)=>p[3]=s*.1*cos(t*4)})
       }
       if(fan){
         pivot(22*s,-3,27,()=>{
           for(let j=0;j<8;j++){
             let a=j*pi/4;
             line(0,0,0,11*cos(a),0,11*sin(a),1,blue);
             line(6*cos(a),1,6*sin(a),11*cos(a+.25),1,11*sin(a+.25),1,E)
           }
           face(0,0,0,5,3,G);face(0,2,0,3,2,E)
         },{s,stage:2,hinge:[0,1.55,0],emit:[s<0?'left':'right',0,4,0],motion:(p,t)=>{p[4]=-.31;p[5]=s*t*6}});
         pivot(22*s,-3,27,()=>{
           for(let i=0;i<72;i++){
             const a=i*pi/36;
             b(13*cos(a),0,13*sin(a),1,3,1,i%18<4?blue:W)
           }
           line(-10,0,-8,-15,0,-9,2,G);
           line(-10,4,-12,2,8,-17,2,W)
         },{s,stage:2,angle:[0,-.31,0],hinge:[0,1.55,0]})
       }
       if(q===21)pivot(14*s,2,17,()=>{
         for(let j of sides){
           b(0,12,j*4,4,24,2,D);b(0,12,j*5,3,24,1,W);
           b(0,12,j*2,2,24,1,aqua)
         }
         b(0,-1,0,5,8,6,P);for(let j=0;j<3;j++){b(0,j*4,7,4,1,1,D);b(0,j*4,8,2,1,0,E)}b(0,19,7,1,13,0,0x91d8ff);b(0,35,0,4,2,4,K);b(0,37,0,3,1,2,E)
       },{s,stage:2,hinge:[s*1.35,0,s*1.25],emit:[s<0?'left':'right',0,38,0]})
     })
   }
   if(m===4||q===7){
     function drill(s,x,f,z,r,len){
       pivot(s*x,f,z,()=>{
         face(0,0,0,r+2,4,m===4?A:D);
         for(let i=1;i<=len;i++){
           const w=(len-i)*r/len+.5,a=i*.61;
           face(0,i,0,w,.25,q===7?(i%8<4?K:gold):i%6<2?G:T);
           if(q!==7)for(let d of sides){
             const x=d*w*cos(a),z=d*w*sin(a);
             b(x,i,z,i<len-4?1:0,1,1,S)
           }
         }
         if(q!==7)for(let i=0;i<10;i++){
           const a=i*pi/5;
           b((r+1)*sin(a),0,(r+1)*cos(a),1,3,1,K)
         }
       },{s,stage:2,hinge:[0,1.53,0],motion:(p,t)=>{p[5]=s*t*9;p[1]+=s*x*.12*sin(t*10)},
          emit:[x?'route'+s:'gun',0,len+1,0]})
     }
     if(q===7)drill(1,0,15,16,8,28);
     else{
       const train=q===14;
       head(train?25:0,train?21:30,1);
       pack(train?17:-11,train?12:19,1);
       pivot(0,train?23:0,train?16:22,()=>{
         shell(0,0,0,13,train?10:16,10,P,L);
         b(0,10,2,8,6,5,D);
         for(let j=-6;j<=6;j+=3)b(j,16,1,0,1,5,T);
         pair(s=>{
           face(s*10,15,4,4,2,A);face(s*10,17,4,2.8,2,ice);
           b(s*11,-3,0,4,10,5,P);b(s*15,-3,0,1,7,3,K);
           for(let j=-6;j<=3;j+=5)line(s*16,j,-3,s*16,j-3,2,1,A)
         })
       });
       if(q===12)pair(s=>{tracks(s,16,-3,20,8,7);drill(s,11,18,14,8,22)});
       if(q===13){
         pair(s=>{tracks(s,16,10,10,6,5);tracks(s,16,-12,10,6,5)});
         drill(1,0,14,18,15,29)
       }
       if(train){
         for(let j=0;j<5;j++){
           pivot(0,24-13*j,9,()=>{
             pair(s=>{
               shell(s*9,0,-4,4,6,4,K,G);hub(13*s,0,-4,3,1,A);hub(s*14,0,-4,1,1,G)
             });
             if(j){
               shell(0,0,4,11,6,8,P,L);b(0,5,3,12,1,7,D);
               line(0,1,10,0,-4,18,2,A);b(0,-5,6,9,2,3,G);
               for(let s of sides){b(s*10,0,3,2,4,1,K);b(s*11,0,0,1,4,1,gold)}
               for(let i=-3;i<=3;i+=3)b(0,i,12,9,0,0,D);
               if(j===4)for(let i=0;i<14;i++)face(0,-i-4,5,(14-i)*.51,1,i%4?T:G)
             }
           },{stage:1,act:'link',joint:j,emit:j===4?['tail',0,-18,5]:null,delay:.055*j,hinge:[0,.64,0],motion:(p,t)=>{
             p[0]=j*1.65*sin(t*4-j*.65);p[3]=j*.09*cos(t*4-j*.65)
           }})
         }
         pivot(0,31,19,()=>{
           b(0,4,0,11,6,2,A);
           for(let x=-8;x<=8;x+=4)b(x,9,-3,1,1,3,sun)
         },{stage:2,emit:['gun',0,11,-5]});
         pivot(0,26,9,()=>{
           b(0,6,0,10,10,2,A);
           for(let x=-8;x<=8;x+=4)b(x,14,3,1,1,2,sun)
         },{stage:2,hinge:[0,1.36,0],motion:(p,t)=>p[4]=.125+.23*sin(7*t)})
       }
     }
   }
   if(m===5){
     const bell=q===16,ape=q===17;
     head(bell?3:19,bell?39:ape?29:17,1.06);
     pivot(0,0,bell?38:24,()=>{
       shell(0,0,0,15,bell?10:14,bell?6:10,P,L);
       if(!bell){b(0,-1,10,7,9,1,D);for(let i=-7;i<=7;i+=4)b(0,i,11,5,1,1,i===1?hot:G)}
       b(0,12,0,10,4,7,D);
       for(let s of sides){
         line(0,17,-4,s*10,14,3,2,gold);
         line(s*9,-10,0,s*6,-9,-10,2,T)
       }
       face(0,17,0,4,2,K);face(0,19,0,2,2,fire)
     },{emit:['gun',0,21,0]});
     if(!bell)pivot(0,23,ape?30:17,()=>{
       shell(0,1,0,5,5,4,G,T);b(0,5,0,4,2,1,K);
       for(const s of sides)b(s*3,6,1,1,2,1,fire)
     },{stage:2,emit:['gun',0,8,1]});
     if(q===15){
       pair(s=>{
         for(let a of sides){
           pivot(20*s,14*a,19,()=>{
             b(-4,0,3,4,5,6,P);cap(0,0,6,6,19,T);b(0,5,6,2,1,19,S);
             for(let i of [-9,4,18,25])cap(0,0,i,7,2,gold);
             shell(0,0,-13,9,8,5,P,L);b(0,0,-17,9,9,2,D);
             b(0,8,-12,6,1,2,K);for(let j=-4;j<=4;j+=2)b(j,9,-12,0,2,2,hot)
           },{s,stage:1,delay:.04*(a+s+2),hinge:[0,0,s*1.25],
             emit:[(a>0?'route':'back')+s,0,9,-18]})
         }
         pivot(0,-11,42,()=>{
           for(let i=0;i<8;i++)b(i*3,-1,(i-3.5)**2*.38-7,2,i%2?1:2,i%2?2:1,i%2?G:D)
         },{s,stage:2})
       })
     }
     if(bell){
       pack(-7,26,.9);
       pivot(0,0,32,()=>{
         for(let i=0;i<24;i++){
           let r=13+R(i*i*.019);
           cap(0,0,-i,r,0,i%9===0?gold:i>15?bronze:red);
           if(i>19)cap(0,0,-i,r-3,0,i===20?hot:K);
           for(let j=0;j<10;j++)b(cos(j*pi/5)*r,sin(j*pi/5)*r,-i,1,1,0,gold)
         }
         cap(0,0,-21,24,1,gold);cap(0,0,-22,20,1,hot);cap(0,0,-23,15,0,K)
       },{stage:1,hinge:[0,1.32,0],emit:['bell',0,21,-21],motion:(p,t)=>p[5]=.045*sin(t*7)});
       pivot(0,0,15,()=>{cap(0,0,-4,2,6,G);cap(0,0,-10,5,4,bronze);cap(0,0,-10,6,1,gold)},
        {stage:2,act:'pendulum',motion:(p,t)=>p[5]=.27*cos(t*7)});
       pair(s=>{
         shoulder(18,0,23,s,.8);
         pivot(s*23,0,32,()=>{
           for(let j=0;j<6;j++)b(0,0,-j*3,j%2?1:2,1,2,j%2?G:T)
         },{s,stage:2,hinge:[0,0,-s*1.24],motion:(p,t)=>p[5]=s*(.11+.13*sin(t*7))})
       })
     }
     if(ape){
       pair(s=>{
         leg(s,12,-16,7,23);
         pivot(13*s,-9,25,()=>{
           cap(0,0,7,5,11,G);cap(0,0,-2,6,2,gold);cap(0,0,16,6,2,gold);
           b(0,-4,6,3,2,6,K);for(let z=2;z<=10;z+=3)b(0,-6,z,2,1,1,hot)
         },{s,stage:1,angle:[0,.46,s*.33]});
         pivot(19*s,3,28,()=>{
           shell(1,0,2,8,10,8,P,L);b(2,9,2,7,2,2,gold);
           line(3,1,-2,6,14,-15,5,D);
           for(let i of [1,7])line(i,7,-1,i+3,19,-15,2,S);
           b(6,16,-14,9,6,2,gold);b(6,11,-8,8,2,1,gold);shell(6,20,-20,9,7,6,P);
           for(let i=-1;i<=1;i++)b(6+i*6,26,-22,2,4,4,gold)
         },{s,stage:2,hinge:[s*1.27,0,s*.92],emit:['route'+s,s*6,30,-21]})
       })
     }
   }
   if(m===6){
     const loom=q===18,snip=q===19,kite=q===20;
     const h=kite?31:loom?23:14;
     head(kite?5:13,h,.95);
     pivot(0,0,h,()=>{
       shell(0,0,0,10,14,7,P,L);b(0,13,-1,6,3,4,D);
       for(let s of sides)line(0,16,-3,8*s,12,2,1,mint);
       jewel(0,16,-1,4,pink)
     },{emit:['gun',0,20,0]});
     pair(s=>{
       pivot(s*(loom?16:14),-5,h+(loom?18:8),()=>{
         hub(0,0,0,5,6,P);
         for(let i=-3;i<=3;i+=2)hub(i,0,0,6,0,pink);
         for(let x of [-5,5])hub(x,0,0,7,1,D);
         hub(6,0,0,6,1,mint);hub(7,0,0,3,1,K);
         if(loom)line(-1,0,-2,-7,0,-14,2,D)
       },{s,stage:1,emit:loom?[s<0?'left':'right',s*7,0,0]:null,hinge:[0,0,-s*1.47]});
       if(!kite)for(let j=-1;j<=1;j++){
         if(snip&&!j)continue;
         const size=loom?1:.68,n=R((j===0?24:19)*size),mid=R(n*.62),down=R((h-4)*.56);
         pivot(s*9,j*8,h-4,()=>{
           line(0,0,0,mid,6*j,5,2,D);
           line(mid,j*6,5,n,10*j,-down,2,P);
           for(const [x,f,z] of [[mid,6*j,5],[n,10*j,-down]]){
             b(x,f,z,3,3,3,G);hub(x+2,f,z,2,2,mint);face(x,f+2,z,2,2,mint)
           }
           for(let i=0;i<=h-down-4;i++){
             let r=(h-down-4-i)*.3;
             b(n+i*.5,j*(10+i*.35),-down-i,r,r,1,pink)
           }
         },{s,stage:1,delay:(j+1)*.066,hinge:[s*j*1.18,0,s*1.43],
            motion:(p,t,run)=>{const a=t*9+j*1.9+s*1.5;p[3]=.14*sin(a)*run;p[2]+=3*max(0,cos(a))*run}})
       }
       if(snip){
         pivot(11*s,12,12,()=>{
           face(0,0,0,7,3,D);face(0,3,0,6,2,mint);face(0,5,0,3,2,P);
           for(let j=0;j<27;j++){
             let h=j*.51+max(0,j-14)*.79,x=j*1.19-max(0,j-13)**2*.085,r=min(3,.29*(27-j));
             b(x,j*.41,h,r,2,r,P);b(x,j*.41+2,h,r,1,max(.5,r-1),pink);b(x-r,j*.41+3,h,0,1,1,L)
           }
           line(0,1,0,-21,15,-7,1,pink);line(0,2,2,-21,16,-7,1,0xff8acc)
         },{s,stage:2,hinge:[s*1.32,0,-s*1.32],motion:(p,t)=>p[3]=s*(.15-.08*sin(t*6)),
            emit:[s<0?'left':'right',s*17,13,23]})
       }
       if(kite){
         pivot(s*6,0,h,()=>{
           for(let j=0;j<31;j++){
             const r=R((31-j)*.68);
             b(j,0,0,0,1,r,0x38c5c0);b(j,2,0,0,1,r*.77,mint);
             for(let z of [-r,0,r])b(j,3,z,0,2,1,D)
           }
           line(28,0,0,37,1,-6,1,pink)
         },{s,stage:2,hinge:[s*1.53,0,0],motion:(p,t)=>p[3]=s*(.38+.11*sin(5*t))})
       }
     });
     if(loom)pivot(0,-10,24,()=>{
       face(0,0,0,13,10,P);face(0,-9,0,11,3,D);face(0,-12,0,9,2,mint);face(0,-14,0,6,2,pink);
       pair(s=>line(13*s,0,5,0,0,27,1,G));
       for(let j=0;j<4;j++)b(0,0,12+j*4,15,1,0,pink);
       cap(0,0,26,3,2,mint)
     },{stage:2,hinge:[0,-1.36,0]});
     if(kite)pivot(0,-2,h,()=>{
       b(0,0,-4,2,2,25,G);b(0,0,17,1,1,8,mint);
       for(let j of sides)line(0,0,j*23,0,2,j*30,1,pink);
       for(let j of [-17,-24]){hub(0,0,j,3,4,P);hub(0,0,j,4,1,pink)}
     },{stage:1,emit:['mast',0,2,30],hinge:[0,-1.36,0]})
   }
   if(q===23){
     pivot(0,0,36,()=>{
       face(0,0,0,12,5,D);face(0,0,0,10,7,E);face(0,0,0,8,8,P);
       face(0,-8,0,5,2,E);
       for(let j=0;j<6;j++){
         let a=j*pi/3;
         line(7*sin(a),0,7*cos(a),16*sin(a),0,16*cos(a),2,G)
       }
     });
     head(9,30,.89,{emit:['gun',0,11,5]});
     for(let j=0;j<6;j++){
       const a=j*pi/3;
       pivot(0,0,36,()=>{
         for(let i=9;i<=35;i++){
           const r=min(5,(i-6)*.5,(36-i)*.4);
           b(0,0,i,r,3,0,i>26?E:W);
           b(0,0,i,1,4,0,i>29?ice:0x90d1f6);
           if(i<25)for(let s of sides){
             let x=s*(i-5)*.4;
             b(x,0,i,2,2,0,i<18?P:i>24?E:W)
           }
         }
       },{stage:2,emit:['flake'+j,0,3,35],delay:.026*j,hinge:[0,-1.23,0],motion:(p,t,run,u)=>{p[5]=a+1.43*(t-.48);p[4]=-.18*(1-u)}})
     }
   }
   return parts
 }
 return (q,base)=>{
   if(!cache.has(q)){
     if(cache.size>=3)cache.delete(cache.keys().next().value);
     cache.set(q,forge(q,base))
   }
   return cache.get(q)
 }
})();
