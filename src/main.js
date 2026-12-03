import * as THREE from 'three';
import './style.css';

const mount=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x080a0d);
scene.fog=new THREE.FogExp2(0x080a0d,0.038);
const camera=new THREE.PerspectiveCamera(82,innerWidth/innerHeight,.08,70);
camera.position.set(0,1.65,7.5);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x718094,0x15100d,.42));
const lamp=new THREE.PointLight(0xffd9a1,2.1,8,2);lamp.position.set(0,2.7,-1);scene.add(lamp);
const flashlight=new THREE.SpotLight(0xe4efff,34,19,Math.PI/7,.48,1.4);
camera.add(flashlight);flashlight.position.set(0,0,0);flashlight.target.position.set(0,0,-1);camera.add(flashlight.target);scene.add(camera);
const mats={
 wall:new THREE.MeshStandardMaterial({color:0x454746,roughness:1}),
 floor:new THREE.MeshStandardMaterial({color:0x292a28,roughness:1}),
 ceiling:new THREE.MeshStandardMaterial({color:0x303332,roughness:1}),
 door:new THREE.MeshStandardMaterial({color:0x302a25,roughness:.95}),
 trim:new THREE.MeshStandardMaterial({color:0x77766d,roughness:1}),
 metal:new THREE.MeshStandardMaterial({color:0x555b5d,metalness:.45,roughness:.7}),
};
function box(x,y,z,w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);scene.add(m);return m;}
box(0,-.12,-10,5,.24,42,mats.floor);
box(0,3.35,-10,5,.2,42,mats.ceiling);
box(-2.6,1.6,-10,.2,3.2,42,mats.wall);
box(2.6,1.6,-10,.2,3.2,42,mats.wall);
// Repeating apartment doors, frames and dim ceiling fixtures.
for(let z=5;z>-29;z-=5.2){
  for(const side of [-1,1]){
    const x=side*2.48;
    box(x,1.28,z, .08,2.55,1.55,mats.door);
    box(x-side*.055,1.3,z-.82,.13,2.7,.12,mats.trim);
    box(x-side*.055,1.3,z+.82,.13,2.7,.12,mats.trim);
    const knob=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),mats.metal);
    knob.position.set(side*2.36,1.15,z+.45);scene.add(knob);
  }
  const fixture=box(0,3.18,z-2.2,.65,.045,.85,new THREE.MeshStandardMaterial({color:0x9b9278,emissive:0x62563b,emissiveIntensity:.65}));
  if(Math.random()>.45){const glow=new THREE.PointLight(0xffd6a0,.6,5);glow.position.set(0,2.95,z-2.2);scene.add(glow);}
}
// Rubble and a service cart add depth without heavy geometry.
for(let i=0;i<13;i++){
 const x=(Math.random()-.5)*3.3,z=-Math.random()*28;
 const debris=box(x,.08,z,.12+Math.random()*.25,.12,.12+Math.random()*.25,mats.metal);
 debris.rotation.y=Math.random()*2;
}
box(-1.35,.48,-15,.7,.9,1.1,mats.metal);
box(-1.35,.96,-15,.74,.08,1.14,mats.trim);
// Exit door and sign.
box(0,1.35,-30,2.1,2.7,.16,mats.door);
box(0,2.95,-29.88,1.25,.25,.08,new THREE.MeshStandardMaterial({color:0x173b2b,emissive:0x0b301c,emissiveIntensity:1.3}));
const signCanvas=document.createElement('canvas');signCanvas.width=256;signCanvas.height=64;
const ctx=signCanvas.getContext('2d');ctx.fillStyle='#b8e4c4';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.fillText('ВЫХОД',128,44);
const signTex=new THREE.CanvasTexture(signCanvas);
const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.28),new THREE.MeshBasicMaterial({map:signTex}));sign.position.set(0,2.95,-29.78);scene.add(sign);
let running=false, flashlightOn=true, yaw=0, pitch=0, elapsed=0, found=false;
const keys={};let joy={x:0,y:0};let last=performance.now();
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function rotate(dx,dy){yaw-=dx*.0032;pitch=clamp(pitch-dy*.0032,-1.15,1.15);}
function update(dt){
 if(!running)return;
 elapsed+=dt;
 document.querySelector('#clock').textContent=new Date(elapsed*1000).toISOString().slice(11,19);
 const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
 const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 const speed=2.25*dt;
 const dx=(Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed;
 const dz=(-Math.cos(yaw)*forward+Math.sin(yaw)*side)*speed;
 camera.position.x=clamp(camera.position.x+dx,-1.9,1.9);
 camera.position.z=clamp(camera.position.z+dz,-29.1,7.8);
 camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
 flashlight.intensity=flashlightOn?34:0;
 const sway=Math.sin(elapsed*8)*Math.min(1,Math.abs(forward)+Math.abs(side))*.012;
 camera.position.y=1.65+Math.abs(sway);
 if(camera.position.z < -27.8 && !found){
  found=true;document.querySelector('#hint').textContent='ВЫХОД НАЙДЕН · ЗАПИСЬ ЗАВЕРШЕНА';
  document.querySelector('#mission span').textContent='Задача выполнена';
 }
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;update(dt);renderer.render(scene,camera);}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));});
addEventListener('keydown',e=>keys[e.code]=true);
addEventListener('keyup',e=>keys[e.code]=false);
const stickZone=document.querySelector('#stick-zone'),stick=document.querySelector('#stick');
let stickId=null,origin=null;
stickZone.addEventListener('pointerdown',e=>{stickId=e.pointerId;origin={x:e.clientX,y:e.clientY};stickZone.setPointerCapture(stickId);});
stickZone.addEventListener('pointermove',e=>{if(e.pointerId!==stickId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;const len=Math.hypot(dx,dy),k=Math.min(1,len/48);joy.x=dx/(len||1)*k;joy.y=dy/(len||1)*k;stick.style.transform=`translate(${joy.x*34}px,${joy.y*34}px)`;});
function resetStick(e){if(e.pointerId!==stickId)return;stickId=null;joy={x:0,y:0};stick.style.transform='translate(0,0)';}
stickZone.addEventListener('pointerup',resetStick);stickZone.addEventListener('pointercancel',resetStick);
const look=document.querySelector('#look-zone');let lookId=null,prev=null;
look.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;lookId=e.pointerId;prev={x:e.clientX,y:e.clientY};look.setPointerCapture(lookId);});
look.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;rotate(e.clientX-prev.x,e.clientY-prev.y);prev={x:e.clientX,y:e.clientY};});
look.addEventListener('pointerup',()=>lookId=null);look.addEventListener('pointercancel',()=>lookId=null);
document.querySelector('#light').addEventListener('pointerdown',e=>{e.stopPropagation();flashlightOn=!flashlightOn;document.querySelector('#light').classList.toggle('off',!flashlightOn);});
document.querySelector('#interact').addEventListener('pointerdown',e=>{e.stopPropagation();document.querySelector('#hint').textContent='ДВЕРИ ЗАПЕРТЫ · ИЩИТЕ ВЫХОД';});
document.querySelector('#start-btn').addEventListener('click',()=>{running=true;document.querySelector('#start').classList.add('hidden');});
