(()=>{const start=()=>{
// ---------- renderer / scene ----------
const host=document.getElementById('gl');if(!host||!window.THREE)return;
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;
host.appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x050912);
scene.fog=new THREE.FogExp2(0x070e1a,0.032);
const camera=new THREE.PerspectiveCamera(40,16/9,0.1,100);
camera.position.set(-0.35,0.5,9.7);camera.lookAt(0.5,-0.2,0);

// deterministic rng
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const rr=(a,b)=>a+rnd()*(b-a);

// ---------- canvas textures ----------
function ctex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}

// wet mutant skin: blotches, veins, speckles, pores
const skinTex=ctex(1024,1024,(g,w,h)=>{
 g.fillStyle='#3a5b96';g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,r=rr(24,150);
  const gr=g.createRadialGradient(x,y,0,x,y,r);
  const cols=['rgba(24,49,92,','rgba(74,160,102,','rgba(18,70,46,','rgba(110,190,120,','rgba(38,110,74,'];
  const col=cols[(rnd()*cols.length)|0];
  gr.addColorStop(0,col+rr(.18,.5)+')');gr.addColorStop(1,col+'0)');
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 // veins
 g.lineCap='round';
 for(let i=0;i<90;i++){let x=rnd()*w,y=rnd()*h;g.strokeStyle=`rgba(16,33,64,${rr(.25,.55)})`;g.lineWidth=rr(1.5,4);
  g.beginPath();g.moveTo(x,y);const n=4+(rnd()*5|0);
  for(let j=0;j<n;j++){x+=rr(-70,70);y+=rr(-40,70);g.lineTo(x,y)}g.stroke()}
 for(let i=0;i<40;i++){let x=rnd()*w,y=rnd()*h;g.strokeStyle=`rgba(30,158,255,${rr(.06,.2)})`;g.lineWidth=rr(1,2.5);
  g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=rr(-50,50);y+=rr(-30,50);g.lineTo(x,y)}g.stroke()}
 // speckles + pores
 for(let i=0;i<5200;i++){g.fillStyle=rnd()<.12?'rgba(30,158,255,.5)':(rnd()<.5?'rgba(10,22,44,.55)':'rgba(170,195,230,.35)');
  g.beginPath();g.arc(rnd()*w,rnd()*h,rr(.8,3.2),0,7);g.fill()}
});
skinTex.wrapS=skinTex.wrapT=THREE.RepeatWrapping;skinTex.repeat.set(2,2);
const skinBump=ctex(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h,r=rr(4,42);const gr=g.createRadialGradient(x,y,0,x,y,r);
  const v=rnd()<.5?'rgba(40,40,40,':'rgba(215,215,215,';gr.addColorStop(0,v+rr(.2,.6)+')');gr.addColorStop(1,v+'0)');
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 for(let i=0;i<6000;i++){g.fillStyle=rnd()<.5?'rgba(30,30,30,.7)':'rgba(230,230,230,.7)';
  g.beginPath();g.arc(rnd()*w,rnd()*h,rr(.6,2),0,7);g.fill()}});
skinBump.wrapS=skinBump.wrapT=THREE.RepeatWrapping;

// chamber wall panels
const wallTex=ctex(1024,512,(g,w,h)=>{
 g.fillStyle='#172238';g.fillRect(0,0,w,h);
 for(let i=0;i<500;i++){g.fillStyle=`rgba(${10+rnd()*30|0},${40+rnd()*40|0},${30+rnd()*30|0},.25)`;
  g.fillRect(rnd()*w,rnd()*h,rr(10,120),rr(6,60))}
 g.strokeStyle='rgba(0,0,0,.75)';g.lineWidth=4;
 for(let x=0;x<=w;x+=170){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 for(let y=0;y<=h;y+=128){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.strokeStyle='rgba(140,169,220,.14)';g.lineWidth=1.5;
 for(let x=3;x<=w;x+=170){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 // rivets
 g.fillStyle='rgba(180,195,220,.5)';
 for(let x=14;x<w;x+=170)for(let y=14;y<h;y+=128){g.beginPath();g.arc(x,y,3.4,0,7);g.fill();
  g.beginPath();g.arc(x+142,y,3.4,0,7);g.fill()}
 // grime streaks
 for(let i=0;i<70;i++){const x=rnd()*w;const gr=g.createLinearGradient(x,0,x,h);
  gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${rr(.15,.45)})`);
  g.fillStyle=gr;g.fillRect(x,rnd()*h*.4,rr(3,16),h)}
});
wallTex.wrapS=wallTex.wrapT=THREE.RepeatWrapping;

// floor: wet metal plates
const floorTex=ctex(1024,1024,(g,w,h)=>{
 g.fillStyle='#121a29';g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){g.fillStyle=`rgba(${14+rnd()*26|0},${44+rnd()*36|0},${34+rnd()*26|0},.3)`;
  g.fillRect(rnd()*w,rnd()*h,rr(8,90),rr(4,40))}
 g.strokeStyle='rgba(0,0,0,.85)';g.lineWidth=5;
 for(let x=0;x<=w;x+=256){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 for(let y=0;y<=h;y+=256){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.strokeStyle='rgba(160,186,230,.12)';g.lineWidth=2;
 for(let x=4;x<=w;x+=256){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 // serum puddle glows
 for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=rr(20,110);
  const gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,`rgba(30,158,255,${rr(.05,.16)})`);gr.addColorStop(1,'rgba(30,158,255,0)');
  g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r,r*.4,0,0,7);g.fill()}
});
floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat.set(3,3);

// cracked glass, crack origin near hand contact (u .40, v .30 from bottom)
const crackTex=ctex(1600,900,(g,w,h)=>{
 g.clearRect(0,0,w,h);
 const cx=w*0.47,cy=h*0.565;
 // faint tint + condensation
 const tg=g.createLinearGradient(0,0,w,h);
 tg.addColorStop(0,'rgba(190,212,255,.055)');tg.addColorStop(.5,'rgba(190,212,255,.015)');tg.addColorStop(1,'rgba(160,196,255,.07)');
 g.fillStyle=tg;g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle=`rgba(220,232,255,${rr(.03,.13)})`;
  g.beginPath();g.arc(rnd()*w,rnd()*h,rr(.7,2.6),0,7);g.fill()}
 for(let i=0;i<46;i++){const x=rnd()*w,y=rnd()*h*.7;g.strokeStyle=`rgba(220,232,255,${rr(.05,.14)})`;g.lineWidth=rr(1,2.4);
  g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-4,4),y+rr(24,110));g.stroke()}
 // radial cracks
 g.lineCap='round';
 const rays=20;
 for(let i=0;i<rays;i++){const a=(i/rays)*Math.PI*2+rr(-.09,.09);const len=rr(110,380)*(i%4===0?1.3:1);
  let x=cx,y=cy;const steps=7;g.strokeStyle=`rgba(235,242,255,${rr(.28,.62)})`;g.lineWidth=rr(1,2.4);
  g.beginPath();g.moveTo(x,y);
  for(let s=1;s<=steps;s++){const d=len*s/steps;const wob=rr(-14,14)*(s/steps);
   x=cx+Math.cos(a)*d-Math.sin(a)*wob;y=cy+Math.sin(a)*d*.82+Math.cos(a)*wob;g.lineTo(x,y)}
  g.stroke();
  // branch
  if(rnd()<.75){const bx=cx+Math.cos(a)*len*rr(.3,.6),by=cy+Math.sin(a)*len*rr(.3,.6)*.82;
   const ba=a+rr(-.8,.8);g.strokeStyle='rgba(235,242,255,.45)';g.lineWidth=1.3;
   g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(ba)*rr(50,150),by+Math.sin(ba)*rr(50,150)*.82);g.stroke()}}
 // concentric fracture rings
 for(let r=26;r<250;r+=rr(26,52)){g.strokeStyle=`rgba(235,242,255,${Math.max(.1,.75-r/480)})`;g.lineWidth=rr(1,2.4);
  g.beginPath();const seg=26;for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2;const rad=r*rr(.88,1.12);
   const x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad*.8;s===0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}
 // impact core
 const cg=g.createRadialGradient(cx,cy,0,cx,cy,64);
 cg.addColorStop(0,'rgba(255,255,255,.95)');cg.addColorStop(.35,'rgba(230,239,255,.55)');cg.addColorStop(1,'rgba(230,239,255,0)');
 g.fillStyle=cg;g.beginPath();g.arc(cx,cy,64,0,7);g.fill();
 // diagonal reflection streaks
 g.save();g.translate(w*.62,-h*.2);g.rotate(.5);
 const sg=g.createLinearGradient(0,0,240,0);
 sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.10)');sg.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=sg;g.fillRect(0,0,240,h*1.8);g.restore();
 g.save();g.translate(w*.16,-h*.2);g.rotate(.5);
 const sg2=g.createLinearGradient(0,0,120,0);
 sg2.addColorStop(0,'rgba(30,158,255,0)');sg2.addColorStop(.5,'rgba(30,158,255,.07)');sg2.addColorStop(1,'rgba(30,158,255,0)');
 g.fillStyle=sg2;g.fillRect(0,0,120,h*1.8);g.restore();
});

// soft mist sprite
const mistTex=ctex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(128,128,0,128,128,128);
 gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.55,'rgba(255,255,255,.32)');gr.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=gr;g.fillRect(0,0,w,h)});

// ---------- materials ----------
const skinMat=new THREE.MeshPhysicalMaterial({map:skinTex,bumpMap:skinBump,bumpScale:.55,
 roughness:.46,metalness:0,clearcoat:.55,clearcoatRoughness:.42,sheen:.4,sheenColor:new THREE.Color(0x70ade8)});
const skinDark=new THREE.MeshPhysicalMaterial({map:skinTex,color:0x9da8b8,bumpMap:skinBump,bumpScale:.5,
 roughness:.42,clearcoat:.8,clearcoatRoughness:.4});
const boneMat=new THREE.MeshStandardMaterial({color:0xc8dde9,roughness:.38,metalness:.05});
const metalMat=new THREE.MeshStandardMaterial({color:0x2a303d,roughness:.42,metalness:.85});
const darkMetal=new THREE.MeshStandardMaterial({color:0x141923,roughness:.5,metalness:.8});

// ---------- chamber ----------
const chamber=new THREE.Group();scene.add(chamber);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,20),
 new THREE.MeshStandardMaterial({map:floorTex,roughness:.16,metalness:.72,envMapIntensity:1}));
floor.rotation.x=-Math.PI/2;floor.position.y=-2.62;floor.receiveShadow=true;chamber.add(floor);

const back=new THREE.Mesh(new THREE.PlaneGeometry(30,13),
 new THREE.MeshStandardMaterial({map:wallTex,roughness:.62,metalness:.55}));
back.position.set(0,2.4,-4.6);back.receiveShadow=true;chamber.add(back);
wallTex.repeat.set(2,1);

for(const sx of[-1,1]){const side=new THREE.Mesh(new THREE.PlaneGeometry(16,13),
  new THREE.MeshStandardMaterial({map:wallTex,roughness:.66,metalness:.5,color:0xb9c0cd}));
 side.position.set(sx*8.4,2.4,1.5);side.rotation.y=sx>0?-Math.PI/2.35:Math.PI/2.35;chamber.add(side)}

const ceil=new THREE.Mesh(new THREE.PlaneGeometry(30,16),
 new THREE.MeshStandardMaterial({color:0x0a0f1a,roughness:.7,metalness:.6}));
ceil.rotation.x=Math.PI/2;ceil.position.y=5.4;chamber.add(ceil);

// ceiling light strips
const stripMat=new THREE.MeshBasicMaterial({color:0xd8e7ff});
for(let i=-1;i<=1;i++){const strip=new THREE.Mesh(new THREE.BoxGeometry(7.5,.09,.42),stripMat);
 strip.position.set(i*0.4,5.32,-2.4+i*2.5);chamber.add(strip);
 const housing=new THREE.Mesh(new THREE.BoxGeometry(7.7,.14,.6),darkMetal);
 housing.position.set(i*0.4,5.42,-2.4+i*2.5);chamber.add(housing)}
// blue strip above glass line
const blueStrip=new THREE.Mesh(new THREE.BoxGeometry(15,.07,.16),new THREE.MeshBasicMaterial({color:0x1e9eff}));
blueStrip.position.set(0,3.34,3.2);chamber.add(blueStrip);

// pipes along back + sides
function pipe(x,y,z,len,rad,rotZ,rotX){const p=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,len,20),metalMat);
 p.position.set(x,y,z);p.rotation.z=rotZ||0;p.rotation.x=rotX||0;p.castShadow=true;chamber.add(p);return p}
pipe(-5.6,1.4,-4.25,8.4,.21);pipe(-5.05,1.4,-4.25,8.4,.13);pipe(6.4,1.4,-4.25,8.4,.17);
pipe(0,4.55,-4.25,17,.15,Math.PI/2);pipe(0,-2.15,-4.25,17,.19,Math.PI/2);
for(let i=0;i<7;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.23,.045,10,24),darkMetal);
 ring.position.set(-5.6,-1.8+i*1.15,-4.25);ring.rotation.x=Math.PI/2;chamber.add(ring)}
// valve wheel vermilion
const valve=new THREE.Group();valve.position.set(-5.6,2.15,-3.95);
const vrim=new THREE.Mesh(new THREE.TorusGeometry(.42,.06,12,36),
 new THREE.MeshStandardMaterial({color:0xd3e5ff,roughness:.45,metalness:.5}));
valve.add(vrim);
for(let i=0;i<3;i++){const spoke=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.8,8),vrim.material);
 spoke.rotation.z=i*Math.PI/3;valve.add(spoke)}
chamber.add(valve);

// vents on back wall
for(const vx of[-3.4,4.6]){const vent=new THREE.Group();vent.position.set(vx,3.55,-4.5);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(1.7,1.05,.12),darkMetal);vent.add(frame);
 for(let i=0;i<5;i++){const slat=new THREE.Mesh(new THREE.BoxGeometry(1.5,.09,.06),metalMat);
  slat.position.set(0,-.36+i*.18,.09);slat.rotation.x=.5;vent.add(slat)}
 chamber.add(vent)}

// specimen tanks in background depth (left far, right far)
function tank(x,z,s,glow){const t=new THREE.Group();t.position.set(x,-2.62,z);t.scale.setScalar(s);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.85,.95,.5,28),darkMetal);base.position.y=.25;t.add(base);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.95,.85,.42,28),darkMetal);cap.position.y=3.35;t.add(cap);
 const tube=new THREE.Mesh(new THREE.CylinderGeometry(.78,.78,2.75,28,1,true),
  new THREE.MeshPhysicalMaterial({color:0xbfd6ff,transparent:true,opacity:.16,roughness:.08,metalness:0,side:THREE.DoubleSide}));
 tube.position.y=1.85;t.add(tube);
 const fluid=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,2.5,24),
  new THREE.MeshStandardMaterial({color:glow,transparent:true,opacity:.34,roughness:.2,emissive:glow,emissiveIntensity:.55}));
 fluid.position.y=1.78;t.add(fluid);
 // silhouette blob inside
 const blob=new THREE.Mesh(new THREE.SphereGeometry(.42,24,18),
  new THREE.MeshStandardMaterial({color:0x0d182c,roughness:.6}));
 blob.position.y=1.75;blob.scale.set(1,1.35,.85);t.add(blob);
 const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10),new THREE.MeshBasicMaterial({color:0x1e9eff}));
 eye.position.set(.14,2.05,.34);t.add(eye);
 const eye2=eye.clone();eye2.position.x=-.16;eye2.scale.setScalar(.7);t.add(eye2);
 chamber.add(t);return t}
// glowing wall panels for chamber depth
for(const wp of[[-6.9,2.2,0x14233d],[-6.9,.2,0x0f1a2e],[7.3,2.5,0x34383d],[7.3,.5,0x26282c]]){
 const panel=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.7,.1),
  new THREE.MeshStandardMaterial({color:wp[2],emissive:wp[2],emissiveIntensity:.5,roughness:.4,metalness:.4}));
 panel.position.set(wp[0],wp[1],-4.45);chamber.add(panel);
 const pframe=new THREE.Mesh(new THREE.BoxGeometry(1.66,1.86,.06),darkMetal);
 pframe.position.set(wp[0],wp[1],-4.52);chamber.add(pframe)}
tank(-6.9,-3.9,.78,0x3f6bae);

// floor drain + hazard ring under mutant
const drain=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,.06,48),
 new THREE.MeshStandardMaterial({color:0x0d1320,roughness:.3,metalness:.8}));
drain.position.set(1.9,-2.58,-.4);chamber.add(drain);
const hazardTex=ctex(512,64,(g,w,h)=>{g.fillStyle='#1e9eff';g.fillRect(0,0,w,h);g.fillStyle='#0a0e15';
 for(let x=-h;x<w+h;x+=64){g.beginPath();g.moveTo(x,h);g.lineTo(x+32,0);g.lineTo(x+64,0);g.lineTo(x+32,h);g.fill()}});
hazardTex.wrapS=THREE.RepeatWrapping;hazardTex.repeat.set(6,1);
const hazard=new THREE.Mesh(new THREE.CylinderGeometry(2.62,2.62,.09,64,1,true),
 new THREE.MeshStandardMaterial({map:hazardTex,roughness:.5,metalness:.3}));
hazard.position.set(1.9,-2.55,-.4);chamber.add(hazard);

// ---------- mutant: hulking ape-brute, anatomy readable at a glance ----------
const mutant=new THREE.Group();mutant.position.set(2.05,-.16,-.7);mutant.rotation.y=-.18;mutant.scale.setScalar(.97);scene.add(mutant);

// distinct material zones so parts separate visually
const bellyMat=new THREE.MeshPhysicalMaterial({color:0x7ea4c4,bumpMap:skinBump,bumpScale:.35,
 roughness:.5,clearcoat:.45,clearcoatRoughness:.5});
const backMat=new THREE.MeshPhysicalMaterial({map:skinTex,color:0x5a667a,bumpMap:skinBump,bumpScale:.7,
 roughness:.55,clearcoat:.35,clearcoatRoughness:.5});

function blobGeo(r,amp,freq,seedOff){
 const geo=new THREE.SphereGeometry(r,72,52);const pos=geo.attributes.position;const v=new THREE.Vector3();
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);const n=v.clone().normalize();
  const d=1+amp*(Math.sin(n.x*freq+seedOff)*.45+Math.sin(n.y*freq*1.3+seedOff*2)*.35+
    Math.sin(n.z*freq*.8+seedOff*3)*.4+Math.sin((n.x+n.y)*freq*2.1)*.18);
  v.multiplyScalar(d);pos.setXYZ(i,v.x,v.y,v.z)}
 geo.computeVertexNormals();return geo}
function blob(r,amp,freq,mat,x,y,z,sx,sy,sz,parent){
 const m=new THREE.Mesh(blobGeo(r,amp,freq,rr(0,9)),mat||skinMat);
 m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);
 m.castShadow=true;m.receiveShadow=true;(parent||mutant).add(m);return m}
// tapered limb segment between two points, with joint spheres: reads as arm/leg, never a tube blob
function limb(a,b,r0,r1,mat,parent){
 const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);
 const dir=B.clone().sub(A),len=dir.length();
 const geo=new THREE.CylinderGeometry(r1,r0,len,24,1);
 const m=new THREE.Mesh(geo,mat||skinMat);
 m.position.copy(A).add(B).multiplyScalar(.5);
 m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
 m.castShadow=true;m.receiveShadow=true;(parent||mutant).add(m);
 blob(r0,.03,4,mat||skinMat,A.x,A.y,A.z,1,1,1,parent);
 blob(r1,.03,4,mat||skinMat,B.x,B.y,B.z,1,1,1,parent);
 return m}
function spike(x,y,z,len,rad,rx,rz,parent){const s=new THREE.Mesh(new THREE.ConeGeometry(rad,len,14),boneMat);
 s.position.set(x,y,z);s.rotation.x=rx||0;s.rotation.z=rz||0;s.castShadow=true;(parent||mutant).add(s);return s}

// ---- torso: broad shoulders tapering to hips, pale belly plate, pecs ----
const torsoGeo=new THREE.SphereGeometry(1.55,72,52);
{const pos=torsoGeo.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);const t=(v.y/1.55+1)/2; // 0 bottom,1 top
  v.x*=0.82+0.38*t;            // shoulders wider than waist
  v.z*=0.78+0.16*t;
  if(v.z>0)v.z*=1.12;          // chest forward
  pos.setXYZ(i,v.x,v.y,v.z)}
 torsoGeo.computeVertexNormals()}
const torso=new THREE.Mesh(torsoGeo,skinMat);
torso.position.set(0,-.55,0);torso.scale.set(1.18,1.28,.95);
torso.castShadow=true;torso.receiveShadow=true;mutant.add(torso);
// pale belly plate, clearly a belly
blob(1.0,.025,3.4,bellyMat,0,-1.22,1.08,.98,1.15,.5);
// belly segment lines
for(let i=0;i<3;i++){const fold=new THREE.Mesh(new THREE.TorusGeometry(.82-i*.07,.045,10,44),skinDark);
 fold.position.set(0,-1.78+i*.5,1.5-i*.05);fold.rotation.x=Math.PI/2.15;fold.scale.set(1.05,.72,1);
 mutant.add(fold)}
// pecs
blob(.62,.03,3.8,skinMat,-.72,.28,.95,1.15,.72,.62);
blob(.62,.03,3.8,skinMat,.72,.28,.95,1.15,.72,.62);
// shoulder deltoids, big and separate
blob(.72,.035,3.6,skinMat,-1.62,.42,.18,1,1.08,1);
blob(.72,.035,3.6,skinMat,1.62,.42,.18,1,1.08,1);
// trapezius hump behind neck (ape silhouette)
blob(.95,.04,3.2,backMat,0,.72,-.62,1.35,.85,.85);
// back spikes down spine
for(const s of[[0,1.25,-1.05,.8],[0,.62,-1.32,.95],[0,-.05,-1.42,.9],[0,-.72,-1.34,.72],[0,-1.35,-1.12,.55]])
 spike(s[0],s[1],s[2],s[3],.24,-.8,0);

// ---- neck + head: skull, brow, muzzle, jaw all distinct ----
limb([0,.55,.28],[0,1.12,.42],.58,.5,skinMat);
const head=new THREE.Group();head.position.set(0,1.72,.5);head.rotation.set(.14,-.34,-.04);mutant.add(head);
// cranium: elongated, taller than wide
blob(.92,.03,3.4,skinMat,0,.22,-.08,.94,1.1,1.02,head);
// brow ridge: heavy bar over eyes
const browL=blob(.3,.03,4,skinMat,-.42,.4,.78,1.3,.42,.55,head);browL.rotation.z=.34;
const browR=blob(.3,.03,4,skinMat,.42,.4,.78,1.3,.42,.55,head);browR.rotation.z=-.34;
// muzzle / snout protruding forward-down
blob(.58,.03,3.8,skinMat,0,-.28,.72,1.08,.78,.95,head);
// nose bridge
blob(.3,.03,4.5,skinMat,0,.02,1.05,.8,1.15,.7,head);
// nostrils on muzzle front
for(const nx of[-.2,.2]){const nos=new THREE.Mesh(new THREE.SphereGeometry(.095,14,10),
  new THREE.MeshStandardMaterial({color:0x070b13,roughness:.9}));
 nos.position.set(nx,-.14,1.34);nos.scale.set(1,.82,.5);head.add(nos)}
// cheekbones
blob(.34,.03,4,skinMat,-.68,-.22,.55,1,.85,.85,head);
blob(.34,.03,4,skinMat,.68,-.22,.55,1,.85,.85,head);
// lower jaw: separate pale mass, dropped open
const jaw=new THREE.Group();jaw.position.set(0,-.62,.42);jaw.rotation.x=.34;head.add(jaw);
blob(.55,.03,3.8,bellyMat,0,-.12,.28,1.12,.62,1.05,jaw);
blob(.3,.03,4,bellyMat,0,-.3,.72,1.2,.55,.8,jaw);   // chin
// mouth cavity between muzzle and jaw
const cavity=new THREE.Mesh(new THREE.SphereGeometry(.6,36,24),
 new THREE.MeshStandardMaterial({color:0x15171a,roughness:.95}));
cavity.position.set(0,-.52,.86);cavity.scale.set(1.12,.55,.6);head.add(cavity);
const gumMat=new THREE.MeshPhysicalMaterial({color:0xb3c2d8,roughness:.3,clearcoat:.8,clearcoatRoughness:.3});
blob(.5,.03,4,gumMat,0,-.36,.88,1.12,.3,.5,head);
// tongue on jaw
blob(.34,.04,4,new THREE.MeshPhysicalMaterial({color:0x9ca8b8,roughness:.22,clearcoat:1,clearcoatRoughness:.18}),
 0,.02,.55,1.3,.38,1.1,jaw);
function tooth(x,y,z,len,down,tilt,parent){const t=new THREE.Mesh(new THREE.ConeGeometry(.07,len,10),boneMat);
 t.position.set(x,y,z);t.rotation.x=down?Math.PI:0;t.rotation.z=tilt||0;t.castShadow=true;(parent||head).add(t);return t}
// upper teeth hanging from muzzle
for(let i=0;i<7;i++){const a=-.78+i*.26;tooth(Math.sin(a)*.62,-.52-Math.abs(a)*.05,1.12-Math.abs(a)*.12,rr(.26,.4),true,rr(-.1,.1))}
tooth(-.68,-.44,.98,.58,true,.22);tooth(.68,-.44,.98,.58,true,-.22);   // big fangs
// lower teeth rising from jaw
for(let i=0;i<6;i++){const a=-.65+i*.26;tooth(Math.sin(a)*.55,.08,0.78-Math.abs(a)*.1,rr(.2,.32),false,rr(-.1,.1),jaw)}
tooth(-.6,.12,.66,.44,false,.18,jaw);tooth(.6,.12,.66,.44,false,-.18,jaw);

// eyes: two main under brow, looking at viewer; one small third on forehead
function eye(x,y,z,r,irisColor){
 const e=new THREE.Group();e.position.set(x,y,z);
 const white=new THREE.Mesh(new THREE.SphereGeometry(r,36,26),
  new THREE.MeshPhysicalMaterial({color:0x9ac2e0,roughness:.12,clearcoat:1,clearcoatRoughness:.08}));
 white.castShadow=true;e.add(white);
 const iris=new THREE.Mesh(new THREE.SphereGeometry(r*.86,28,20),
  new THREE.MeshStandardMaterial({color:irisColor,roughness:.25,emissive:irisColor,emissiveIntensity:1.2}));
 iris.position.set(-r*.14,0,r*.72);iris.scale.set(1,1,.42);e.add(iris);
 const pupil=new THREE.Mesh(new THREE.SphereGeometry(r*.34,22,16),
  new THREE.MeshStandardMaterial({color:0x050608,roughness:.15}));
 pupil.position.set(-r*.14,0,r*1.02);pupil.scale.set(.8,1.12,.5);e.add(pupil);
 const glint=new THREE.Mesh(new THREE.SphereGeometry(r*.13,12,10),new THREE.MeshBasicMaterial({color:0xffffff}));
 glint.position.set(-r*.4,r*.4,r*.9);e.add(glint);
 const lid=new THREE.Mesh(new THREE.TorusGeometry(r*.98,r*.15,12,36,Math.PI*1.1),skinMat);
 lid.rotation.z=Math.PI*.95;lid.position.z=r*.16;lid.castShadow=true;e.add(lid);
 head.add(e);return e}
eye(-.4,.1,.88,.245,0x007ce0);
eye(.4,.1,.88,.245,0x007ce0);
eye(0,.66,.82,.11,0xb6c7e0);
// ears: pointed, at skull sides
spike(-.92,.42,-.05,.62,.2,0,1.15,head);
spike(.92,.42,-.05,.62,.2,0,-1.15,head);
// crown horns swept back
spike(-.52,1.08,-.35,.95,.24,-.65,.38,head);
spike(.52,1.08,-.35,.95,.24,-.65,-.38,head);

// ---- LEFT ARM: shoulder -> elbow -> forearm -> flat palm on glass ----
// crack centre world approx (-0.85,-1.05,3.05); mutant at (2.05,-.55,-.7) rotY -.18
const armL=new THREE.Group();mutant.add(armL);
limb([-1.62,.42,.25],[-2.5,-.55,1.35],.56,.44,skinMat,armL);       // upper arm
limb([-2.5,-.55,1.35],[-2.78,-.42,2.95],.46,.36,skinMat,armL);     // forearm reaching glass
// palm: flat, fingers spread in glass plane, thumb apart
const palmC=[-2.82,-.4,3.62];
blob(.52,.03,4.2,bellyMat,palmC[0],palmC[1],palmC[2],1.18,1.28,.34,armL);
const fingerDirs=[[-.58,.72],[-.2,.92],[.24,.9],[.62,.6],[.86,-.12]];
for(const fd of fingerDirs){
 const base=[palmC[0]+fd[0]*.42,palmC[1]+fd[1]*.5,palmC[2]+.1];
 const mid=[palmC[0]+fd[0]*.78,palmC[1]+fd[1]*.92,palmC[2]+.14];
 const tip=[palmC[0]+fd[0]*1.08,palmC[1]+fd[1]*1.28,palmC[2]+.12];
 limb(base,mid,.14,.115,skinMat,armL);
 limb(mid,tip,.115,.085,skinMat,armL);
 const claw=new THREE.Mesh(new THREE.ConeGeometry(.075,.4,12),boneMat);
 claw.position.set(tip[0]+fd[0]*.16,tip[1]+fd[1]*.2,tip[2]+.05);
 claw.rotation.z=Math.atan2(fd[1],fd[0])-Math.PI/2;claw.rotation.x=.3;claw.castShadow=true;armL.add(claw)}
// thumb low-left
limb([palmC[0]-.42,palmC[1]-.34,palmC[2]+.08],[palmC[0]-.82,palmC[1]-.72,palmC[2]+.12],.15,.1,skinMat,armL);

// ---- RIGHT ARM: planted on floor, knuckles down, bracing ----
const armR=new THREE.Group();mutant.add(armR);
limb([1.62,.42,.25],[2.35,-.85,.75],.56,.45,skinMat,armR);
limb([2.35,-.85,.75],[2.5,-2.05,1.25],.47,.38,skinMat,armR);
// fist on floor
blob(.5,.035,4,skinMat,2.52,-2.18,1.42,1.12,.72,1.3,armR);
for(let i=0;i<4;i++){blob(.16,.03,4.5,skinMat,2.2+i*.22,-2.3,1.95,1,.8,1.1,armR);
 const claw=new THREE.Mesh(new THREE.ConeGeometry(.07,.36,12),boneMat);
 claw.position.set(2.2+i*.22,-2.34,2.22);claw.rotation.x=Math.PI/2.1;claw.castShadow=true;armR.add(claw)}

// ---- legs: crouched thighs, shins, feet flat with toes ----
for(const sx of[-1,1]){
 limb([sx*.95,-1.85,.25],[sx*1.72,-1.95,1.05],.62,.48,skinMat);   // thigh out-forward
 limb([sx*1.72,-1.95,1.05],[sx*1.66,-2.32,1.55],.44,.34,skinMat); // shin down
 blob(.42,.035,4,skinMat,sx*1.66,-2.42,1.85,1.05,.5,1.5);         // foot
 for(let tI=0;tI<3;tI++){blob(.14,.03,4.5,skinMat,sx*1.66-.24+tI*.24,-2.46,2.42,1,.72,1.2);
  const nail=new THREE.Mesh(new THREE.ConeGeometry(.07,.3,12),boneMat);
  nail.position.set(sx*1.66-.24+tI*.24,-2.42,2.68);nail.rotation.x=Math.PI/2.15;nail.castShadow=true;mutant.add(nail)}}

// tail curling on floor behind right leg
const tailPts=[new THREE.Vector3(.7,-2.0,-1.1),new THREE.Vector3(2.2,-2.42,-1.0),
 new THREE.Vector3(3.0,-2.48,.35),new THREE.Vector3(2.6,-2.45,1.5)];
const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts),32,.26,14),skinDark);
tail.castShadow=true;mutant.add(tail);
spike(2.6,-2.18,1.68,.5,.15,.9,0);

// sparse warts on shoulders/back only, silhouette stays clean
for(let i=0;i<26;i++){const a=rr(-.4,Math.PI+.4);
 const wart=new THREE.Mesh(new THREE.SphereGeometry(rr(.035,.08),12,10),skinDark);
 wart.position.set(Math.cos(a)*1.75,rr(-.4,1.0),Math.sin(a)*1.05-.35);mutant.add(wart)}


// ---------- glass + frame (foreground) ----------
const glass=new THREE.Mesh(new THREE.PlaneGeometry(15.6,8.8),
 new THREE.MeshBasicMaterial({map:crackTex,transparent:true,depthWrite:false}));
glass.position.set(0,.45,3.32);scene.add(glass);
// metal frame around glass
const frameMat=new THREE.MeshStandardMaterial({color:0x333e54,roughness:.34,metalness:.88});
function bar(w,h,x,y){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.34),frameMat);
 b.position.set(x,y,3.36);b.castShadow=true;scene.add(b);return b}
bar(14.6,.48,0,3.62);bar(14.6,.58,0,-3.02);bar(.48,7.2,-6.55,.3);bar(.48,7.2,6.55,.3);
// rivets on frame
const rivetGeo=new THREE.SphereGeometry(.075,12,10);
for(let i=0;i<17;i++){for(const ry of[3.62,-3.02]){const rv=new THREE.Mesh(rivetGeo,metalMat);
 rv.position.set(-6.2+i*.78,ry,3.56);scene.add(rv)}}
// hazard strip on bottom frame
const hz=new THREE.Mesh(new THREE.BoxGeometry(15.6,.3,.05),
 new THREE.MeshStandardMaterial({map:hazardTex,roughness:.5}));
hz.position.set(0,-2.76,3.55);scene.add(hz);

// ---------- mist + spores ----------
function mist(x,y,z,sx,sy,color,op){const sp=new THREE.Sprite(new THREE.SpriteMaterial({
 map:mistTex,color:color,transparent:true,opacity:op,depthWrite:false}));
 sp.position.set(x,y,z);sp.scale.set(sx,sy,1);scene.add(sp);return sp}
mist(-3.4,-2.1,-1.5,9,3.2,0x7fa0d8,.3);mist(3.8,-2.25,-2,10,3.4,0x5f86c8,.27);
mist(0,-2.45,1.6,13,2.6,0x9fbae8,.22);mist(-5.5,.6,-3.2,7,5,0x3f5a8a,.16);
mist(6.2,1.2,-3,7.5,5.4,0x78808a,.13);mist(1.6,3.4,-3.4,11,3.6,0x6f89b8,.12);
mist(-1,-1.2,2.2,6,2.4,0x9ed0ff,.1);mist(2.2,-2.55,.9,7.5,1.5,0x86ace8,.3);mist(-.8,-2.5,2.4,5,1.2,0x9ed0ff,.22);
const sporeGeo=new THREE.BufferGeometry();const sporePos=[];
for(let i=0;i<420;i++)sporePos.push(rr(-7.5,7.5),rr(-2.5,4.4),rr(-4,2.9));
sporeGeo.setAttribute('position',new THREE.Float32BufferAttribute(sporePos,3));
const spores=new THREE.Points(sporeGeo,new THREE.PointsMaterial({color:0x1e9eff,size:.045,
 transparent:true,opacity:.75,depthWrite:false}));
scene.add(spores);
const dustGeo=new THREE.BufferGeometry();const dustPos=[];
for(let i=0;i<500;i++)dustPos.push(rr(-7.5,7.5),rr(-2.5,4.6),rr(-4,3));
dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(dustPos,3));
scene.add(new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xd8e7ff,size:.028,
 transparent:true,opacity:.4,depthWrite:false})));

// dripping serum strands from ceiling
for(let i=0;i<9;i++){const dx=rr(-6.5,6.5),dz=rr(-3.6,.5),len=rr(.5,1.7);
 const strand=new THREE.Mesh(new THREE.CylinderGeometry(.016,.03,len,6),
  new THREE.MeshStandardMaterial({color:0x1e9eff,emissive:0x0e6eb8,emissiveIntensity:.7,transparent:true,opacity:.8}));
 strand.position.set(dx,5.35-len/2,dz);scene.add(strand);
 const drop=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),strand.material);
 drop.position.set(dx,5.35-len,dz);drop.scale.y=1.5;scene.add(drop)}

// ---------- lights ----------
scene.add(new THREE.AmbientLight(0x3a4b6a,1.35));
const key=new THREE.SpotLight(0xeaf2ff,3.1,40,.66,.55,1);
key.position.set(-4.5,6.5,7.5);key.target.position.set(1.8,-.4,0);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;
scene.add(key,key.target);
const blueGlow=new THREE.PointLight(0x1e9eff,1.7,17,1.6);
blueGlow.position.set(-1.1,-1.2,4.6);scene.add(blueGlow);       // crack / hand glow
const rim=new THREE.PointLight(0xd3e5ff,2.7,20,1.5);
rim.position.set(7.5,3.2,-2.6);scene.add(rim);                  // vermilion rim right
const backGlow=new THREE.PointLight(0x3f7ae0,2.0,18,1.6);
backGlow.position.set(-6,2.6,-3);scene.add(backGlow);
const topLight=new THREE.PointLight(0xbfd6ff,1.8,20,1.4);
topLight.position.set(.5,5.1,-.6);scene.add(topLight);
const faceFill=new THREE.PointLight(0xf6faff,1.15,16,1.7);
faceFill.position.set(-1.5,2.2,6.5);scene.add(faceFill);
const eyeGlow=new THREE.PointLight(0x1e9eff,.8,6,1.8);
eyeGlow.position.set(1.6,1.6,2.2);scene.add(eyeGlow);


let tx=0,ty=0,cx=0,cy=0,pulse=0,visible=true;
function size(){const w=host.clientWidth||800,h=host.clientHeight||500;renderer.setSize(w,h);camera.aspect=w/h;
 camera.position.z=w/h<1?13.5:9.7;camera.updateProjectionMatrix()}
size();addEventListener('resize',size);
host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();
 tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2});
host.addEventListener('pointerdown',()=>{pulse=1;host.classList.add('tapped');
 setTimeout(()=>host.classList.remove('tapped'),900)});
new IntersectionObserver(en=>{visible=en[0].isIntersecting}).observe(host);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock=new THREE.Clock();
function frame(){requestAnimationFrame(frame);if(!visible)return;
 const t=clock.getElapsedTime();cx+=(tx-cx)*.045;cy+=(ty-cy)*.045;pulse*=.94;
 camera.position.x=-0.35+cx*.85;camera.position.y=0.5-cy*.5+(reduced?0:Math.sin(t*.5)*.07);
 camera.lookAt(0.5,-0.2,0);spores.rotation.y=reduced?0:t*.012;
 blueGlow.intensity=1.7+pulse*3.2+(reduced?0:Math.sin(t*2.2)*.25);
 renderer.render(scene,camera)}
frame();window.__chamberReady=true;


};
if(window.requestIdleCallback)requestIdleCallback(start,{timeout:1200});else setTimeout(start,60);
})();
