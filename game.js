import * as THREE from 'three';

const game = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91bdd1);
scene.fog = new THREE.Fog(0x91bdd1, 38, 95);

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 150);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
game.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xbfe2ff, 0x5a7540, 2.2));
const sun = new THREE.DirectionalLight(0xffefd2, 3.2);
sun.position.set(-25,35,18); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-35; sun.shadow.camera.right=35; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35;
scene.add(sun);

const mat = (color, rough=0.75) => new THREE.MeshStandardMaterial({color,roughness:rough});
const island = new THREE.Group(); scene.add(island);

const ground = new THREE.Mesh(new THREE.CylinderGeometry(27,31,2.2,18), mat(0x71a84f));
ground.position.y=-1.1; ground.receiveShadow=true; island.add(ground);
const beach = new THREE.Mesh(new THREE.CylinderGeometry(31,34,1.1,18), mat(0xd1bd82));
beach.position.y=-2.2; beach.receiveShadow=true; island.add(beach);

// Water
const waterMat = new THREE.MeshStandardMaterial({color:0x1e95b7,roughness:.25,metalness:.15,transparent:true,opacity:.92});
const water = new THREE.Mesh(new THREE.CircleGeometry(80,64),waterMat);
water.rotation.x=-Math.PI/2; water.position.y=-2.6; scene.add(water);

// Rocky paths
for(let i=0;i<35;i++){
  const angle=(i/35)*Math.PI*2;
  const r=3+(i%6)*3;
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.18+(i%3)*.08,0),mat(i%2?0x9e916d:0xb9aa84));
  rock.position.set(Math.cos(angle)*r + (Math.random()-.5)*1.2,-.05,Math.sin(angle)*r+(Math.random()-.5)*1.2);
  rock.scale.y=.35; rock.castShadow=true; island.add(rock);
}

function tree(x,z,s=1){
 const g=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25,.38,2.3*s,7),mat(0x71502f)); trunk.position.y=1.15*s; trunk.castShadow=true; g.add(trunk);
 const foliageMat=mat(0x2f7a42);
 for(let i=0;i<3;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry((1.5-i*.28)*s,1.8*s,8),foliageMat);cone.position.y=(2.2+i*.75)*s;cone.castShadow=true;g.add(cone)}
 g.position.set(x,-.1,z); island.add(g);
}
[[-21,-12,1],[-18,14,.9],[18,16,1.1],[22,-8,.85],[12,-21,1.05],[-10,-20,.9],[-24,4,.75],[4,22,.85],[24,5,1]].forEach(v=>tree(...v));

function bush(x,z){const g=new THREE.Group();for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.32+Math.random*.2,0),mat(0x4b9448));b.position.set((Math.random-.5)*.8,.25,(Math.random-.5)*.8);b.castShadow=true;g.add(b)}g.position.set(x,0,z);island.add(g)}
for(let i=0;i<30;i++){const a=Math.random()*Math.PI*2,r=8+Math.random()*20;bush(Math.cos(a)*r,Math.sin(a)*r)}

// Arena pillars and shrine
const shrine=new THREE.Group();
for(const x of [-3,3])for(const z of [-3,3]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,3.5,7),mat(0x9ba2a0));p.position.set(x,1.6,z);p.castShadow=true;shrine.add(p)}
const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.7,0),new THREE.MeshStandardMaterial({color:0x65bfe8,emissive:0x1f6c9a,emissiveIntensity:1.4,roughness:.2}));crystal.position.set(0,3.8,0);crystal.castShadow=true;shrine.add(crystal);shrine.position.set(0,0,-18);island.add(shrine);

// Character builder
function humanoid(className){
 const g=new THREE.Group();
 const armor=className==='paladin'?0x9eb1c2:0x697b89;
 const cloth=className==='paladin'?0xede5d2:0x4b5d68;
 const skin=mat(0xd2a17d); const armormat=mat(armor,.45); const clothmat=mat(cloth,.75);
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.45,.65),armormat);body.position.y=2.15;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.48,12,8),skin);head.position.y=3.42;head.castShadow=true;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI*.55),mat(className==='paladin'?0xb59a65:0x49372d));hair.position.y=3.56;hair.castShadow=true;g.add(hair);
 function limb(x,y,z,w,h,d,material){const m=new THREE.Mesh(new THREE.CapsuleGeometry(w,h,4,8),material);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
 const leftArm=limb(-.78,2.05,0,.18,1, .18,armormat),rightArm=limb(.78,2.05,0,.18,1,.18,armormat);
 const leftLeg=limb(-.34,.75,0,.22,1,.22,clothmat),rightLeg=limb(.34,.75,0,.22,1,.22,clothmat);
 const cape=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.45),clothmat);cape.position.set(0,2.05,-.42);cape.rotation.x=-.08;g.add(cape);
 if(className==='paladin'){
   const sword=limb(.98,1.3,.05,.07,1.65,.07,mat(0xe6e8e8,.25));sword.rotation.z=-.12;
   const guard=new THREE.Mesh(new THREE.BoxGeometry(.55,.08,.12),mat(0xd6b56a));guard.position.set(.98,.48,.05);g.add(guard);
   const shield=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.09,12),mat(0xd3b36d));shield.position.set(-1.08,1.65,.35);shield.rotation.x=Math.PI/2;shield.castShadow=true;g.add(shield);
 }else{
   const axe=new THREE.Group();const handle=limb(.98,1.25,.05,.07,1.75,.07,mat(0x6f4b2d));handle.rotation.z=-.12;const blade=new THREE.Mesh(new THREE.BoxGeometry(.75,.55,.12),mat(0xbfc6c8,.35));blade.position.set(1.05,.38,.05);blade.castShadow=true;axe.add(blade);g.add(axe);
 }
 g.userData={leftArm,rightArm,leftLeg,rightLeg}; g.scale.setScalar(.9); return g;
}

let selected='paladin';
let player;
let enemies=[];
let defeated=0;
let playing=false;

for(const card of document.querySelectorAll('.class-card'))card.addEventListener('click',()=>{document.querySelector('.class-card.active').classList.remove('active');card.classList.add('active');selected=card.dataset.class});

document.getElementById('play').addEventListener('click',()=>{document.body.classList.add('playing');createPlayer();playing=true});

function createPlayer(){
 player=humanoid(selected); player.position.set(0,.1,8); scene.add(player);
 document.getElementById('class-name').textContent=selected==='paladin'?'PALADÍN':'GUERRERO';
 spawnEnemies();
}

function enemy(){
 const g=new THREE.Group();
 const dark=mat(0x4a3b50,.8),fur=mat(0x80656c,.9);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.1,5,8),dark);body.position.y=1.55;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),fur);head.position.y=2.65;head.castShadow=true;g.add(head);
 for(const x of [-.45,.45]){const horn=new THREE.Mesh(new THREE.ConeGeometry(.11,.55,7),mat(0xd0b98c));horn.position.set(x,3.05,0);horn.rotation.z=x>0?-0.25:.25;g.add(horn)}
 const lh=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.9,4,6),dark);lh.position.set(-.72,1.45,.1);lh.castShadow=true;g.add(lh);const rh=lh.clone();rh.position.x=.72;g.add(rh);
 g.userData.hp=50;g.userData.maxHp=50;g.userData.alive=true;g.userData.attackCd=0;
 const hp=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.09),new THREE.MeshBasicMaterial({color:0x8f3a45,side:THREE.DoubleSide}));hp.position.y=3.75;g.add(hp);g.userData.hpBar=hp;
 g.scale.setScalar(.85);return g;
}

function spawnEnemies(){
 const positions=[[11,3],[18,-10],[-12,-8],[-16,12],[6,-17]];
 positions.slice(0,3).forEach(p=>{const e=enemy();e.position.set(p[0],.1,p[1]);scene.add(e);enemies.push(e)});
}

const keys={};let pointerLocked=false, yaw=0,pitch=.28,vertical=0,onGround=true;
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'||e.code==='Digit1')attack();if(e.code==='Digit2'||e.code==='KeyQ')special();if(e.code==='Space'&&onGround){vertical=7.2;onGround=false}});
document.addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{renderer.domElement.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>pointerLocked=document.pointerLockElement===renderer.domElement);
document.addEventListener('mousemove',e=>{if(!pointerLocked)return;yaw-=e.movementX*.0025;pitch=Math.max(.05,Math.min(.85,pitch-e.movementY*.0018))});

let attackT=0,specialT=0,moveTime=0,health=100;
function attack(){if(!playing||attackT>0)return;attackT=.55;showToast(selected==='paladin'?'GOLPE DIVINO':'CORTE PODEROSO');
 for(const e of enemies){if(!e.userData.alive)continue;const d=e.position.distanceTo(player.position);if(d<3){e.userData.hp-=selected==='paladin'?18:22;if(e.userData.hp<=0)kill(e);else e.userData.hpBar.scale.x=Math.max(.05,e.userData.hp/e.userData.maxHp)}}}
function special(){if(!playing||specialT>0)return;specialT=2;showToast(selected==='paladin'?'LUZ SAGRADA':'EMBESTIDA');
 for(const e of enemies){if(!e.userData.alive)continue;if(e.position.distanceTo(player.position)<5){e.userData.hp-=selected==='paladin'?28:32;if(e.userData.hp<=0)kill(e);else e.userData.hpBar.scale.x=Math.max(.05,e.userData.hp/e.userData.maxHp)}}
}
function kill(e){e.userData.alive=false;defeated++;let t=0;const id=setInterval(()=>{t+=.1;e.rotation.z+=.12;e.scale.y*=.9;if(t>0.8){clearInterval(id);scene.remove(e)}},16);document.querySelector('#objective span').textContent=`Derrota 3 enemigos (${defeated}/3)`;if(defeated>=3)setTimeout(()=>showToast('¡ISLA ASEGURADA!'),300)}
function showToast(text){const t=document.getElementById('toast');t.textContent=text;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),900)}

function animate(){requestAnimationFrame(animate);const dt=Math.min(.033,clock.getDelta());
 if(playing&&player){
  let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0),mz=(keys.KeyS?1:0)-(keys.KeyW?1:0);
  if(mx||mz){const len=Math.hypot(mx,mz);mx/=len;mz/=len;const sin=Math.sin(yaw),cos=Math.cos(yaw);const dx=mx*cos-mz*sin,dz=mx*sin+mz*cos;const speed=keys.ShiftLeft?8:5.2;player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;const radius=Math.sqrt(player.position.x**2+player.position.z**2);if(radius>29){player.position.x*=29/radius;player.position.z*=29/radius}player.rotation.y=Math.atan2(dx,dz);moveTime+=dt*10}
  vertical-=18*dt;player.position.y+=vertical*dt;if(player.position.y<.1){player.position.y=.1;vertical=0;onGround=true}
  const ud=player.userData;if(moveTime>0){const swing=Math.sin(moveTime)*.45;if(mx||mz){ud.leftLeg.rotation.x=swing;ud.rightLeg.rotation.x=-swing;ud.leftArm.rotation.x=-swing*.55;ud.rightArm.rotation.x=swing*.55}}
  attackT=Math.max(0,attackT-dt);specialT=Math.max(0,specialT-dt);if(attackT>.28){ud.rightArm.rotation.x=-2;ud.rightArm.rotation.z=-.3}else if(attackT>0){ud.rightArm.rotation.x=1}else ud.rightArm.rotation.x=0;
  for(const e of enemies){if(!e.userData.alive)continue;const d=e.position.distanceTo(player.position);e.lookAt(player.position.x,e.position.y,player.position.z);if(d<12&&d>2.2){const dir=player.position.clone().sub(e.position).normalize();e.position.addScaledVector(dir,dt*1.35)}if(d<2.1){e.userData.attackCd-=dt;if(e.userData.attackCd<=0){e.userData.attackCd=1.2;health-=e===e?6:6;health=Math.max(0,health);document.getElementById('health-fill').style.width=health+'%';document.getElementById('health-text').textContent=`${health} / 100`;if(health<=0){health=100;player.position.set(0,.1,8);showToast('HAS CAÍDO · RESSURRECCIÓN')}}}e.userData.hpBar.quaternion.copy(camera.quaternion)}
 }
 updateCamera(dt);water.position.y=-2.6+Math.sin(performance.now*.001)*.03;crystal.rotation.y+=dt;crystal.position.y=3.8+Math.sin(performance.now*.002)*.2;renderer.render(scene,camera);
}
function updateCamera(){if(!player){camera.position.set(11,10,18);camera.lookAt(0,0,-4);return}const dist=8.5;const target=player.position.clone().add(new THREE.Vector3(0,2.4,0));camera.position.set(target.x-Math.sin(yaw)*dist*Math.cos(pitch),target.y+dist*Math.sin(pitch)+2,target.z-Math.cos(yaw)*dist*Math.cos(pitch));camera.lookAt(target)}
const clock=new THREE.Clock();animate();

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
