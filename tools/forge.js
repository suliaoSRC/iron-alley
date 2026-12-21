// Voxel armour for the mobile edition. All pieces face -Y, as in MA.buildMech.
// They use the owner's SS material shader, projection and key light in bake.js.
function forgeModels(MA) {
 const ids = ['iron','stove','apiary','gale','pointsman','hammer','loom','heron'];
 const pal = i => MA.mechs[ids[i]].pal;
 const vol = (x,y,z) => new SS.Vol(x,y,z);
 const light = MA.em;
 const iron = pal(0);
 const steel = {dark:0x202b40,main:0x465779,lite:0x8296ac,steel:0xabbccd,
                steelD:0x41516c,accent:0xf1983b,glow:0xffcd62};
 // A chamfered guard with a recessed battery, corner chops and a running light.
 function bulwark(p, style) {
   let v=vol(13,7,14);
   for(let z=0;z<14;z++){
     const cut=Math.max(0,3-z,z-11);
     v.box(cut,2,z,12-cut,4,z,p.dark);
     if(z>0&&z<13) v.box(cut+1,1,z,11-cut,3,z,z===12?p.lite:p.main);
   }
   v.box(2,3,9,10,5,12,p.lite).box(4,3,13,8,4,13,p.accent);
   v.box(3,0,9,9,0,10,p.accent).box(5,0,3,7,0,8,p.lite);
   v.box(5,0,5,7,0,7,p.dark).set(6,0,6,light(p.glow));
   for(let i of [1,9]){
     v.box(i,4,3,i+2,6,9,p.main).box(i,4,8,i+2,6,9,p.steelD)
      .box(i,5,4,i+2,6,5,p.dark).box(i,6,6,i+2,6,6,light(p.glow));
     v.box(i,1,4,i+2,1,5,p.steelD).box(i,1,8,i+2,1,8,p.steel);
     if(style===1)v.box(i,2,0,i+1,4,2,p.accent);
   }
   if(style===1){
     // Paired hazard stripes run over the top lip. The rear also has a
     // powered hinge, so the shield reads from either side of its orbit.
     v.box(2,1,11,10,4,12,p.main).box(3,2,13,9,4,13,p.lite)
      .box(2,0,10,10,0,10,light(p.glow))
      .box(3,0,9,9,0,9,p.accent).box(5,0,4,7,0,8,p.accent)
      .box(5,0,6,7,0,6,light(p.glow))
      .box(4,5,3,8,6,11,p.steelD).box(5,6,4,7,6,10,p.dark)
      .box(5,5,6,7,6,9,light(p.glow)).box(5,5,3,7,6,4,p.steel)
      .box(2,4,10,10,6,11,p.main).box(4,4,11,8,6,11,p.accent);
     for(let x of [2,9]){
       v.box(x,1,12,x+1,4,13,p.accent);
       v.box(x,2,13,x+1,3,13,light(p.glow));
     }
     for(let x of [0,12]){
       v.box(x,1,5,x,5,9,p.steelD).box(x,2,7,x,4,8,light(p.glow));
     }
   }
   if(style===2)v.box(1,0,6,11,0,7,p.steel).box(4,0,4,8,0,9,p.dark).box(5,0,5,7,0,8,light(p.glow));
   return v;
 }
 function pod(p,kind){
   const v=vol(11,12,11);
   v.box(1,2,1,9,10,8,p.dark).box(0,3,3,10,9,8,p.main)
    .box(1,3,9,9,9,9,p.lite).box(2,3,10,8,4,10,p.accent)
    .box(3,4,0,7,7,2,p.steelD).box(2,10,4,8,11,7,p.steelD)
    .box(3,11,6,7,11,6,light(p.glow));
   for(let i of [0,9])v.box(i,3,6,i+1,7,7,p.accent);
   if(kind===2){
     v.box(1,0,3,9,2,7,p.steelD).box(2,0,4,8,0,6,p.dark).box(3,0,5,7,0,5,light(p.glow));
     v.box(4,7,9,6,10,10,p.main);
   }else{
     for(let x of [3,7])for(let z of [3,7]){
       v.box(x-1,1,z-1,x+1,3,z+1,p.steelD).box(x-1,0,z-1,x+1,1,z+1,p.dark);
       if(kind===1)v.box(x-1,0,z,x+1,0,z,light(p.glow));
       else v.set(x,0,z,light(0xff6c35));
     }
   }
   return v;
 }
 function barrel(p,kind){
   let v=vol(9,19,10);
   v.box(2,9,2,6,17,8,p.dark).box(1,10,4,7,15,8,p.main).box(2,9,9,6,14,9,p.lite)
    .box(2,8,8,6,9,8,p.accent).box(3,14,1,5,17,3,p.steelD);
   for(let x of kind===1?[2,6]:[4]){
     v.box(x-1,0,4,x+1,10,6,p.steelD).box(x-1,1,6,x+1,8,6,p.steel)
      .box(x-1,0,4,x+1,1,6,p.dark).set(x,0,5,light(p.glow));
     if(kind===2)for(let i=3;i<=7;i+=2)v.box(x-2,i,3,x+2,i,7,p.accent);
     if(kind===3)for(let i=0;i<5;i++)v.box(x-i,2+i,5,x+i,3+i,5,p.lite);
   }
   return v;
 }
 function vane(p,kind){
   let v=vol(7,18,14);
   v.box(1,2,0,5,8,5,p.dark).box(1,2,4,5,6,6,p.main);
   for(let i=0;i<13;i++){
     const z=3+Math.floor(i*(kind===0?.7:.39)),h=kind===1?2:4;
     v.box(2,4+i,z,4,5+i,Math.min(z+h,13),p.main);
     v.box(2,4+i,Math.min(z+h,13),4,5+i,Math.min(z+h,13),p.lite);
     if(i>6)v.set(3,4+i,z,light(p.glow));
   }
   v.box(1,8,5,5,9,8,p.accent);
   if(kind===2)for(let i=0;i<3;i++)v.box(0,4+i*3,3+i*2,6,5+i*3,8+i*2,p.steel);
   return v;
 }
 function rotor(p,kind){
   const v=vol(15,15,8);
   v.cyl(7,7,1,4,6,7,p.dark).cyl(7,7,4,5,6,5,p.main).cyl(7,7,6,7,3,2,p.lite);
   v.cyl(7,7,7,7,1.5,1.5,light(p.glow));
   let count=kind===0?4:kind===1?8:3;
   for(let i=0;i<count;i++){
     let a=i*Math.PI*2/count;
     for(let j=3;j<=(kind?7:6);j++){
       let x=Math.round(7+Math.cos(a)*j),y=Math.round(7+Math.sin(a)*j);
       v.box(x-1,y-1,4,x+1,y+1,5,j>5?p.steel:p.accent);
     }
   }
   return v;
 }
 function drill(p,kind){
   let v=vol(11,19,11);
   v.box(1,11,2,9,17,9,p.main).box(2,12,9,8,16,10,p.lite).box(3,12,0,7,18,2,p.dark);
   for(let i=0;i<12;i++){
     let r=Math.min(5,Math.floor((i+1)*.43));
     v.box(5-r,i,5-r,5+r,i,5+r,i%3===0?p.steelD:kind===1?p.accent:p.steel);
   }
   v.box(1,11,7,9,12,8,p.accent);if(kind===2)v.box(3,17,3,7,18,7,light(p.glow));
   return v;
 }
 function piston(p,kind){
   let v=vol(13,14,14);
   v.box(3,5,0,9,13,9,p.dark).box(1,1,3,11,10,11,p.main).box(2,2,11,10,9,12,p.lite)
    .box(3,1,12,9,3,13,p.accent).box(3,0,4,9,1,9,p.steelD).box(4,0,6,8,0,7,p.accent);
   for(let i of [0,10])v.box(i,3,2,i+2,7,9,p.steelD).box(i,2,6,i+2,8,7,p.accent);
   if(kind===1)v.cyl(6,6,9,13,6,2,p.accent);
   if(kind===2)v.box(3,11,4,9,13,7,light(p.glow));
   return v;
 }
 function shoulder(){
   const v=vol(9,10,7),p=iron;
   v.box(1,1,0,7,8,4,p.dark).box(0,2,2,8,7,4,p.main)
    .box(1,2,4,7,7,5,p.lite).box(2,3,6,6,6,6,p.main)
    .box(2,0,2,6,1,4,p.main).box(3,0,3,5,1,3,light(p.glow))
    .box(1,2,5,7,3,5,p.accent).box(2,8,1,6,9,3,p.steelD);
   for(let i of [0,8])v.box(i,2,3,i,6,4,p.accent);
   return v
 }
 function rocket(){
   return vol(7,13,6).box(2,1,1,4,10,4,steel.main).box(2,2,4,4,8,5,steel.steel)
    .box(2,1,2,4,2,4,0xff742e).box(3,0,2,3,0,3,light(0xffd98b))
    .box(0,7,2,6,10,3,0xdf6b32).box(2,10,2,4,11,4,light(0xffac4c))
    .box(3,11,3,3,12,3,light(0xffefb0))
 }
 function spool(){
   const v=vol(11,11,9),p=pal(6);
   for(let z=0;z<9;z++)for(let x=0;x<11;x++)for(let y=0;y<11;y++){
     const r=(x-5)**2+(y-5)**2,end=z<2||z>6;
     if(r<=(end?24:12))v.set(x,y,z,end?(r<5?p.dark:r>14?p.steel:p.main):light(p.glow));
   }
   return v.box(4,5,8,6,5,8,light(p.glow))
 }
 function bonus(rare){
   const v=vol(7,7,9);
   for(let z=0;z<9;z++){
     const r=Math.min(3,Math.ceil((4.2-Math.abs(4-z))*.65));
     for(let x=3-r;x<=3+r;x++)for(let y=3-r;y<=3+r;y++)if(Math.abs(x-3)+Math.abs(y-3)<=r+1)
       v.set(x,y,z,z>6?light(0xf4ffff):z>3?(rare?light(0xffb52f):light(0x41ceef)):(rare?0xc5641d:0x1268b8));
   }
   return v;
 }
 function workshop(){
   const v=vol(18,14,16);
   v.box(0,0,0,17,13,3,steel.dark).box(1,1,4,16,12,4,steel.steelD)
    .box(3,3,5,14,10,8,0x18666e).box(5,4,8,12,9,9,light(0x72ffbb))
    .box(6,4,10,11,9,11,0x275e68).box(4,2,6,13,2,6,light(0x66ffcb));
   for(let x of [1,14])v.box(x,6,5,x+2,10,14,steel.main).box(x,6,12,x+2,10,13,steel.accent)
     .box(x,6,15,x+2,10,15,steel.steel).box(x,5,8,x+2,5,10,light(0x88ffba));
   return v
 }
 function sentinel(){
   const v=vol(13,15,11),p=iron;
   v.box(2,5,1,10,12,7,p.dark).box(1,6,4,11,11,8,p.main)
    .box(3,7,8,9,10,9,p.lite).box(5,6,9,7,11,10,p.accent)
    .box(3,4,3,9,5,7,p.main).box(4,4,6,8,4,6,light(p.glow))
    .box(4,12,3,8,13,5,p.steelD).box(5,13,4,7,13,4,light(0x8deaff));
   for(let i of [0,9]){
     v.box(i,5,2,i+3,11,7,p.dark).box(i,6,5,i+3,11,8,p.main)
      .box(i,6,8,i+3,7,8,p.accent).box(i,9,8,i+3,10,8,p.lite)
      .box(i+1,1,4,i+2,5,5,p.steel).box(i,0,3,i+3,2,6,p.dark)
      .box(i+1,0,4,i+2,0,5,light(p.glow));
   }
   return v;
 }
 function leg(){
   let v=vol(7,13,14);
   v.box(0,1,0,6,8,2,iron.dark).box(1,1,3,5,6,4,iron.main)
    .box(2,4,4,4,7,10,iron.steel).box(0,4,6,6,9,9,iron.main)
    .box(1,3,8,5,4,9,iron.accent).box(1,7,10,5,12,13,iron.dark);
   return v;
 }
 function supply(){
   let v=vol(15,12,11);
   v.box(0,0,0,14,11,9,0x163644).box(1,1,2,13,10,10,0x46b390)
    .box(2,0,2,12,0,8,0x1c796e).box(6,3,10,8,9,10,0xc4f9db)
    .box(4,5,10,10,7,10,0xc4f9db).box(6,0,3,8,0,7,0xc4f9db).box(5,0,4,9,0,6,0xc4f9db);
   for(let x of [1,12])v.box(x,0,0,x+1,11,10,0x214151);
   return v;
 }
 const shapes=[
   bulwark(iron,0),bulwark(iron,1),bulwark(iron,2),
   barrel(pal(1),2),rotor(pal(1),2),piston(pal(1),1),
   vane(pal(2),0),drill(pal(2),1),pod(pal(2),0),
   vane(pal(3),0),vane(pal(3),1),rotor(pal(3),2),
   drill(pal(4),0),drill(pal(4),1),drill(pal(4),2),
   piston(pal(5),0),piston(pal(5),1),piston(pal(5),2),
   rotor(pal(6),0),vane(pal(6),2),barrel(pal(6),1),
   barrel(pal(7),3),vane(pal(7),1),vane(pal(7),2),
   pod(steel,0),pod(steel,1),barrel(steel,0),barrel(steel,1),
   rotor(steel,1),rotor(steel,2),pod(steel,2),piston(steel,0),
   leg(),rotor(iron,0),supply(),shoulder(),sentinel(),
   rocket(),spool(),bonus(false),bonus(true),workshop()
 ];
 return shapes;
}
