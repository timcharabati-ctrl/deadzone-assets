
import * as B from '@babylonjs/core';
import '@babylonjs/loaders/glTF';

document.title = 'DEADZONE: QUARANTINE';

document.body.style.cssText = `
margin:0;
overflow:hidden;
background:#050708;
color:#ddd;
font-family:Arial,sans-serif;
`;

document.querySelector('#app')!.innerHTML = `
<style>
*{box-sizing:border-box}
canvas{
position:fixed;inset:0;width:100%;height:100%;
outline:none;touch-action:none
}
#menu{
position:fixed;inset:0;
background:radial-gradient(ellipse,#18201bee,#020303);
display:flex;flex-direction:column;
align-items:center;justify-content:center;
z-index:100
}
button{
padding:15px 40px;
border:1px solid #65746b;
background:#202a24;color:#ddd;
font-size:15px;letter-spacing:3px;
cursor:pointer
}
button:hover{background:#39463d}
#title{
font-size:clamp(35px,8vw,95px);
letter-spacing:10px;font-weight:900;
color:#bfc7bd;margin:0
}
#subtitle{
letter-spacing:14px;color:#a52d2d;
font-size:20px;margin:10px 0 45px
}
#hud{
position:fixed;bottom:30px;left:30px;
pointer-events:none
}
#health{
width:220px;height:7px;
background:#202020;border:1px solid #555
}
#healthFill{
height:100%;width:100%;background:#769878
}
#stamina{
width:160px;height:3px;
background:#202020;margin-top:8px
}
#staminaFill{
height:100%;width:100%;background:#c2c2a8
}
#ammo{
position:fixed;bottom:30px;right:35px;
font-size:42px;font-weight:bold;
text-shadow:0 2px 6px black
}
#ammo small{font-size:20px;color:#999}
#mission{
position:fixed;top:30px;left:30px;
text-shadow:0 2px 5px black
}
#crosshair{
position:fixed;left:50%;top:50%;
width:5px;height:5px;border-radius:50%;
background:#eee;transform:translate(-50%,-50%);
pointer-events:none
}
#prompt{
position:fixed;top:62%;width:100%;
text-align:center;letter-spacing:2px;
font-size:15px;text-shadow:0 2px 6px black;
pointer-events:none
}
#notice{
position:fixed;top:20%;width:100%;
text-align:center;color:#ddd;
letter-spacing:3px;pointer-events:none
}
#inventory{
display:none;position:fixed;
inset:10% 15%;z-index:50;
background:#101612f5;
border:1px solid #67736a;
padding:30px;overflow:auto
}
#items{
display:grid;
grid-template-columns:repeat(auto-fill,minmax(120px,1fr));
gap:10px
}
.item{
height:100px;border:1px solid #59645d;
background:#242d27;padding:12px;font-size:13px
}
.item strong{
display:block;font-size:25px;margin-bottom:12px
}
#vignette{
position:fixed;inset:0;pointer-events:none;
box-shadow:inset 0 0 180px 40px #000b
}
#flash{
position:fixed;inset:0;pointer-events:none;
background:#800000;opacity:0
}
#fps{
position:fixed;right:20px;top:20px;
font-size:11px;color:#999
}
#controls{
position:fixed;bottom:100px;right:30px;
text-align:right;font-size:11px;
line-height:1.8;color:#999;pointer-events:none
}
#killCount{
position:fixed;top:55px;right:20px;
font-size:12px;color:#aaa
}
#credits{
position:fixed;bottom:5px;left:50%;
transform:translateX(-50%);
font-size:10px;color:#888;z-index:110
}
</style>

<canvas id="game" tabindex="0"></canvas>

<div id="vignette"></div>
<div id="flash"></div>

<div id="menu">
<h1 id="title">DEADZONE</h1>
<div id="subtitle">AFTERMATH</div>
<p style="color:#888;letter-spacing:4px">
CHAPTER 01 · THE OUTBREAK
</p>
<button id="start" disabled>SPIEL STARTEN</button>
<p id="status" style="color:#777;font-size:12px">
Umgebung wird geladen ...
</p>
</div>

<div id="mission">
<small style="color:#b78a76;letter-spacing:3px">
PATIENT ZERO
</small>
<p id="objective">Durchsuche das Krankenhaus.</p>
</div>

<div id="fps"></div>
<div id="killCount">ELIMINIERUNGEN: 0</div>
<div id="crosshair"></div>
<div id="prompt"></div>
<div id="notice"></div>

<div id="hud">
<p style="font-size:11px;letter-spacing:3px">
VITALWERTE
</p>
<div id="health"><div id="healthFill"></div></div>
<div id="stamina"><div id="staminaFill"></div></div>
<p id="hpText" style="font-size:12px">100 HP</p>
</div>

<div id="ammo">6 <small>/ 18</small></div>

<div id="controls">
WASD · Bewegen<br>
SHIFT · Sprinten<br>
MAUS · Umsehen<br>
LINKSKLICK · Schießen<br>
RECHTSKLICK · Zielen<br>
R · Nachladen<br>
F · Taschenlampe<br>
E · Durchsuchen<br>
I · Inventar<br>
H · Heilen
</div>

<div id="inventory">
<h2 style="letter-spacing:5px">INVENTAR</h2>
<p style="color:#999">Überlebensausrüstung</p>
<div id="items"></div>
<p style="color:#777">I drücken zum Schließen</p>
</div>

<div id="credits">
DEADZONE 0.7 · Zombie-Assets: vinish.dev · CC BY 4.0 · Texturen: ambientCG (CC0)
</div>
`;

const el = (id:string) => document.getElementById(id)!;
const canvas = el('game') as HTMLCanvasElement;

async function start(){

const engine = new B.Engine(canvas,true,{
stencil:true
});

const scene = new B.Scene(engine);

scene.clearColor = new B.Color4(.025,.03,.035,1);

scene.fogMode = B.Scene.FOGMODE_EXP2;
scene.fogDensity = .034;
scene.fogColor = new B.Color3(.035,.045,.045);

scene.collisionsEnabled = true;

// KAMERA

const camera = new B.UniversalCamera(
'SurvivorCamera',
new B.Vector3(0,1.65,-9),
scene
);

camera.minZ = .03;
camera.fov = 1.05;
camera.angularSensibility = 2500;
camera.inertia = .2;

camera.checkCollisions = true;
camera.ellipsoid = new B.Vector3(.35,.8,.35);

camera.keysUp = [87];
camera.keysDown = [83];
camera.keysLeft = [65];
camera.keysRight = [68];

camera.speed = 0;
camera.inputs.removeByType("FreeCameraKeyboardMoveInput");
const body = B.MeshBuilder.CreateBox("PlayerCollision", {size: .1}, scene);
body.isVisible=false; body.isPickable=false;
body.position.copyFrom(camera.position);
body.ellipsoid=new B.Vector3(.32,.75,.32);
body.ellipsoidOffset=new B.Vector3(0,-.75,0);
camera.checkCollisions=false;

// LICHT

const ambient = new B.HemisphericLight(
'Ambient',
B.Vector3.Up(),
scene
);

ambient.intensity = .36;
ambient.diffuse = new B.Color3(.6,.72,.68);

const flashlight = new B.SpotLight(
'Flashlight',
camera.position.clone(),
new B.Vector3(0,0,1),
Math.PI/3,
3,
scene
);

flashlight.intensity = 45;
flashlight.range = 28;
flashlight.diffuse = new B.Color3(.9,.95,1);

const shadows = new B.ShadowGenerator(
2048,flashlight
);

shadows.usePercentageCloserFiltering = true;
shadows.bias = .001;
shadows.normalBias = .03;
shadows.darkness = .25;

scene.imageProcessingConfiguration.toneMappingEnabled = true;

scene.imageProcessingConfiguration.toneMappingType =
B.ImageProcessingConfiguration.TONEMAPPING_ACES;

scene.imageProcessingConfiguration.contrast = 1.23;
scene.imageProcessingConfiguration.exposure = 1.25;

const pipeline = new B.DefaultRenderingPipeline(
'Atmosphere',true,scene,[camera]
);

pipeline.fxaaEnabled = true;
pipeline.samples = 4;
pipeline.bloomEnabled = true;
pipeline.bloomThreshold = 1.5;
pipeline.bloomWeight = .025;
pipeline.bloomKernel = 32;
try {
 if(engine.webGLVersion>=2){
 const ao=new B.SSAO2RenderingPipeline('ContactShadows',scene,{ssaoRatio:.5,blurRatio:.5},[camera]);
 ao.radius=1.2; ao.totalStrength=.85; ao.samples=8;
 }
}catch(e){console.warn('Ambient occlusion unavailable',e);}


// MATERIALIEN

function surface(
name:string,
base:string,
kind:string
){

const texture = new B.DynamicTexture(
name+'_texture',
{width:1024,height:1024},
scene,true
);

const ctx = texture.getContext();

ctx.fillStyle = base;
ctx.fillRect(0,0,1024,1024);

for(let i=0;i<24000;i++){

const shade = Math.random()>.5?255:0;

ctx.fillStyle =
'rgba('+shade+','+shade+','+shade+','+
(Math.random()*.12)+')';

ctx.fillRect(
Math.random()*1024,
Math.random()*1024,
Math.random()*9+1,
Math.random()*9+1
);

}

if(kind==='tile'){

ctx.strokeStyle='#242824';
ctx.lineWidth=7;

for(let i=0;i<=1024;i+=256){

ctx.beginPath();
ctx.moveTo(i,0);
ctx.lineTo(i,1024);
ctx.stroke();

ctx.beginPath();
ctx.moveTo(0,i);
ctx.lineTo(1024,i);
ctx.stroke();

}

}

for(let i=0;i<150;i++){

ctx.fillStyle='rgba(20,25,19,.08)';

ctx.beginPath();

ctx.ellipse(
Math.random()*1024,
Math.random()*1024,
Math.random()*65+4,
Math.random()*25+3,
Math.random()*6.28,
0,Math.PI*2
);

ctx.fill();

}

if(kind==='wall'){

for(let i=0;i<35;i++){

let x=Math.random()*1024;
let y=Math.random()*1024;

ctx.strokeStyle='rgba(20,20,20,.25)';
ctx.lineWidth=1+Math.random()*2;
ctx.beginPath();
ctx.moveTo(x,y);

for(let j=0;j<8;j++){

x+=(Math.random()-.5)*35;
y+=Math.random()*30;

ctx.lineTo(x,y);

}

ctx.stroke();

}

}

texture.update();

const mat = new B.PBRMaterial(name,scene);

mat.albedoTexture=texture;
mat.roughness=.85;
mat.metallic=.05;

return mat;

}

const assetBase = 'https://raw.githubusercontent.com/timcharabati-ctrl/deadzone-assets/main/';
scene.environmentTexture = B.CubeTexture.CreateFromPrefilteredData('https://assets.babylonjs.com/environments/environmentSpecular.env', scene);
scene.environmentIntensity = .38;
function pbr(name:string, prefix:string, repeat:number, ao=false){
 const m=new B.PBRMaterial(name,scene);
 const tex=(suffix:string, linear=false)=>{
  const t=new B.Texture(assetBase+prefix+'_2K-JPG_'+suffix+'.jpg',scene);
  t.uScale=repeat; t.vScale=repeat; t.gammaSpace=!linear; return t;
 };
 m.albedoTexture=tex('Color');
 m.bumpTexture=tex('NormalGL',true); m.bumpTexture.level=.65;
 m.invertNormalMapY=true;
 m.metallicTexture=tex('Roughness',true);
 m.useRoughnessFromMetallicTextureAlpha=false;
 m.useRoughnessFromMetallicTextureGreen=true;
 m.useAmbientOcclusionFromMetallicTextureRed=false;
 m.useMetallnessFromMetallicTextureBlue=false;
 m.metallic=0; m.roughness=name==='DirtyTiles'?.55:.9;
 if(ao) m.ambientTexture=tex('AmbientOcclusion',true);
 return m;
}
const wallMat=pbr('OldPlaster','PaintedPlaster016',2,true);
const floorMat=pbr('DirtyTiles','Tiles140',12);
const ceilingMat=pbr('Ceiling','Concrete048',10,true);

const metalMat=surface(
'OldMetal','#4b5553','metal'
);

metalMat.metallic=.65;
metalMat.roughness=.48;

const woodMat=surface(
'Wood','#514a3b','wood'
);

const mattressMat=surface(
'Mattress','#a1a395','fabric'
);

const darkMat=new B.StandardMaterial(
'Dark',scene
);

darkMat.diffuseColor=new B.Color3(.06,.07,.07);

const lampMat=new B.StandardMaterial(
'Lamp',scene
);

lampMat.emissiveColor=new B.Color3(.18,.24,.21);

const stainMat=new B.StandardMaterial(
'Stain',scene
);

stainMat.diffuseColor=new B.Color3(.075,.012,.008);
stainMat.disableLighting=false;
stainMat.emissiveColor=B.Color3.Black();
stainMat.specularColor=new B.Color3(.1,.05,.05);

const bloodTexture=new B.DynamicTexture('BloodDecal',{width:256,height:256},scene,false);
const bc=bloodTexture.getContext();bc.clearRect(0,0,256,256);
for(let i=0;i<180;i++){
 const a=Math.random()*Math.PI*2,r=Math.random()**.7*105;
 bc.fillStyle='rgba(65,12,8,'+(.12+Math.random()*.55)+')';
 bc.beginPath();bc.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,3+Math.random()*18,2+Math.random()*12,a,0,Math.PI*2);bc.fill();
}
bloodTexture.hasAlpha=true;bloodTexture.update();
stainMat.diffuseTexture=bloodTexture;stainMat.diffuseColor=B.Color3.White();stainMat.useAlphaFromDiffuseTexture=true;stainMat.specularColor=B.Color3.Black();

// BAUSYSTEM

function box(
name:string,
w:number,h:number,d:number,
x:number,y:number,z:number,
mat:B.Material,
collision=true
){

const mesh=B.MeshBuilder.CreateBox(
name,
{width:w,height:h,depth:d},
scene
);
if(mat===wallMat || mat===floorMat || mat===ceilingMat){
 const uv=mesh.getVerticesData(B.VertexBuffer.UVKind);
 if(uv){const dims=[[w,h],[w,h],[d,h],[d,h],[w,d],[w,d]];const repeat=mat===wallMat?2:mat===floorMat?12:10;for(let f=0;f<6;f++)for(let j=0;j<4;j++){const k=(f*4+j)*2;uv[k]*=dims[f][0]/(repeat*2);uv[k+1]*=dims[f][1]/(repeat*2);}mesh.setVerticesData(B.VertexBuffer.UVKind,uv);}
}

mesh.position.set(x,y,z);
mesh.material=mat;
mesh.checkCollisions=collision;
mesh.receiveShadows=true;

shadows.addShadowCaster(mesh);

return mesh;

}

// KRANKENHAUS

box('Floor',22,.2,32,0,-.1,0,floorMat);
box('Ceiling',22,.2,32,0,3.4,0,ceilingMat);

box('OuterWallL',.25,3.4,32,-11,1.7,0,wallMat);
box('OuterWallR',.25,3.4,32,11,1.7,0,wallMat);

for(const side of [-1,1]) box('BackWall',8.5,3.4,.25,side*6.75,1.7,-16,wallMat);
box('WingFloor',22,.2,24,0,-.1,-28,floorMat);
box('WingCeiling',22,.2,24,0,3.4,-28,ceilingMat);
for(const side of [-1,1]){
 box('WingOuter',.25,3.4,24,side*11,1.7,-28,wallMat);
 for(const z of [-20,-30,-38]){
  box('WingPartition',7,3.4,.22,side*7.5,1.7,z,wallMat);
  box('WingColumn',.5,3.4,.5,side*3.8,1.7,z,wallMat);
  box('WingRail',.12,.15,7,side*10.8,1.1,z,metalMat,false);
 }
}
box('WingEnd',22,3.4,.25,0,1.7,-40,wallMat);
for(const z of [-19,-25,-31,-37]){
 box('WingLamp',.5,.1,1.5,0,3.23,z,lampMat,false);
 const l=new B.PointLight('WingLight',new B.Vector3(0,3,z),scene);l.diffuse=new B.Color3(.38,.57,.8);l.range=9;l.intensity=2.4;
}
for(const side of [-1,1]) for(const z of [-23,-33]){
 box('ReceptionDesk',2.8,1.05,.8,side*7,.525,z,woodMat);
 box('DeskTop',3,.12,1,side*7,1.1,z,metalMat);
}

box('FrontWall',22,3.4,.25,0,1.7,16,wallMat);

for(const side of [-1,1]){

const x=side*2.5;

for(const z of [-10,0,10]){

box(
'CorridorWall',
.22,3.4,6.8,
x,1.7,z-1.6,
wallMat
);

box(
'DoorHeader',
.22,1,3.2,
x,2.9,z+3.4,
wallMat
);

box(
'Baseboard',
.08,.14,6.8,
side*2.35,.07,z-1.6,
metalMat,false
);

}

for(const z of [-5,5]){

box(
'RoomDivider',
8.5,3.4,.22,
side*6.75,1.7,z,
wallMat
);

}

}

// Cinematic detail: wall rails, door frames and opening doors
const doors:{pivot:B.TransformNode, panel:B.Mesh, open:boolean, x:number,z:number,side:number}[]=[];
for(const side of [-1,1]) for(const z of [-10,0,10]){
 const x=side*2.5, dz=z+3.4;
 for(const edge of [-1,1]) box('DoorFrame',.32,2.4,.09,x,1.2,dz+edge*1.6,metalMat);
 box('DoorFrameTop',.32,.09,3.2,x,2.4,dz,metalMat);
 box('WallRail',.12,.16,6.6,side*2.32,1.05,z-1.6,metalMat,false);
 const pivot=new B.TransformNode('DoorHinge',scene);pivot.position.set(x,0,dz-1.52);
 const panel=box('SwingDoor',.10,2.32,1.48,0,0,0,woodMat);panel.parent=pivot;panel.position.set(0,1.16,.74);
 const handle=box('DoorHandle',.22,.05,.13,0,0,0,metalMat,false);handle.parent=pivot;handle.position.set(0,1.05,1.34);
 doors.push({pivot,panel,open:false,x,z:dz,side});
}
function toggleDoor(){const door=doors.find(d=>Math.hypot(d.x-camera.position.x,d.z-camera.position.z)<2.1);if(!door)return false;door.open=!door.open;return true;}
// KRANKENHAUSMODELLE
async function prop(file:string,x:number,z:number,size:number,rotation=0,y=0,collision=true){
 try{
  const imported=await B.SceneLoader.ImportMeshAsync('',assetBase,file,scene);
  const visual=new B.TransformNode(file+'_visual',scene);
  imported.meshes.filter(m=>!m.parent).forEach(m=>m.parent=visual);
  const min=new B.Vector3(Infinity,Infinity,Infinity),max=new B.Vector3(-Infinity,-Infinity,-Infinity);
  for(const m of imported.meshes){
   if(!m.getTotalVertices())continue;
   m.computeWorldMatrix(true); const bb=m.getBoundingInfo().boundingBox;
   min.minimizeInPlace(bb.minimumWorld);max.maximizeInPlace(bb.maximumWorld);
   m.receiveShadows=true; shadows.addShadowCaster(m); m.checkCollisions=collision;
  }
  const extent=max.subtract(min);const scale=size/Math.max(extent.x,extent.y,extent.z);
  if(!Number.isFinite(scale))throw Error('Ungültige Modellgröße');
  visual.scaling.setAll(scale);
  visual.position.set(-(min.x+max.x)*scale/2,-min.y*scale,-(min.z+max.z)*scale/2);
  const root=new B.TransformNode(file+'_placement',scene);visual.parent=root;
  root.position.set(x,y,z);root.rotation.y=rotation;
  return root;
 }catch(e){console.warn('Möbel nicht geladen',file,e);return undefined;}
}
el('status').textContent='Krankenhausmöbel werden geladen ...';
const furniture:Promise<unknown>[]=[];
for(const side of [-1,1]) for(const z of [-10,0,10]){
 furniture.push(prop('hospital-bed.glb',side*7,z,2.25,side*Math.PI/2));
 furniture.push(prop('bedside-cabinet.glb',side*9,z+1.6,.85));
 furniture.push(prop('iv-drip-stand.glb',side*8.6,z-1.6,1.8));
 furniture.push(prop('bedhead-panel.glb',side*10.65,z,1.5,side*Math.PI/2,1.25,false));
}
furniture.push(prop('wheelchair.glb',-4,-12,1.05,.5),prop('stretcher.glb',4,8,2.1,Math.PI/2),prop('crash-cart.glb',-8,3,1.1),prop('exam-light.glb',8,3,1.8),prop('patient-monitor.glb',-9,-8,.45,0,.85,false),prop('ventilator.glb',9,8,1.3),prop('overbed-table.glb',5.5,-8,1.1),prop('privacy-curtain.glb',-5,11,2.2,0,0,false));
furniture.push(prop('wheelchair.glb',-1.65,5,1.05,.75),prop('crash-cart.glb',1.65,-5,1.05,-.3),prop('stretcher.glb',-1.65,10,1.9,.18));
for(const side of [-1,1]) for(const z of [-25,-35]) furniture.push(prop('hospital-bed.glb',side*8,z,2.25,side*Math.PI/2),prop('patient-monitor.glb',side*9,z+1,.65),prop('iv-drip-stand.glb',side*6,z,1.8));
await Promise.all(furniture);
// Readable hospital wayfinding, generated locally without extra downloads.
function sign(text:string,x:number,y:number,z:number,rotation:number){
 const t=new B.DynamicTexture('Sign_'+text,{width:512,height:128},scene,true);
 t.drawText(text,null,83,'bold 48px Arial','#e2e8df','#29423f',true,true);
 const m=new B.StandardMaterial('SignMat_'+text,scene);m.diffuseTexture=t;m.emissiveColor=new B.Color3(.16,.18,.16);m.specularColor=B.Color3.Black();m.backFaceCulling=false;
 const p=B.MeshBuilder.CreatePlane('Sign_'+text,{width:1.35,height:.34},scene);p.material=m;p.position.set(x,y,z);p.rotation.y=rotation;p.isPickable=false;
}
for(const side of [-1,1]) for(const [i,z] of [-10,0,10].entries()) sign('STATION '+(i+1),side*2.30,2.65,z+3.4,side*Math.PI/2);
sign('NOTAUFNAHME',0,2.55,14.7,0);
sign('QUARANTAENE / LABOR',0,2.65,-39.7,Math.PI); 


// ROHRE UND DETAILS

for(const side of [-1,1]){

for(let i=0;i<2;i++){

const pipe=B.MeshBuilder.CreateCylinder(
'CeilingPipe',
{height:30,diameter:.075,tessellation:12},
scene
);

pipe.rotation.x=Math.PI/2;

pipe.position.set(
side*(1.9+i*.2),
3.12,
0
);

pipe.material=metalMat;

shadows.addShadowCaster(pipe);

}

}

// LICHTQUELLEN

const emergencyLights:B.PointLight[]=[];

for(const z of [-12,-4,4,12]){

box(
'CeilingLamp',.4,.08,1.2,
0,3.24,z,lampMat,false
);

const light=new B.PointLight(
'CeilingLight',
new B.Vector3(0,3,z),
scene
);

light.intensity=2.2;
light.range=8;
light.diffuse=new B.Color3(.55,.75,.65);

emergencyLights.push(light);

}

const redLight=new B.PointLight(
'Emergency',
new B.Vector3(0,2.8,14),
scene
);

redLight.diffuse=new B.Color3(1,.05,.02);
redLight.intensity=6;
redLight.range=8;

// Secondary emergency lighting
for(const z of [-7,7]){const l=new B.PointLight('EmergencyWall',new B.Vector3(2.1,2.5,z),scene);l.diffuse=new B.Color3(1,.12,.045);l.intensity=3;l.range=5;}
// Floating dust, softly illuminated by the corridor lights
const dustTexture=new B.DynamicTexture('DustSprite',{width:32,height:32},scene,false);
const dc=dustTexture.getContext();const dg=dc.createRadialGradient(16,16,0,16,16,15);dg.addColorStop(0,'rgba(255,255,255,0.65)');dg.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=dg;dc.fillRect(0,0,32,32);dustTexture.hasAlpha=true;dustTexture.update();
const dust=new B.ParticleSystem('Dust',350,scene);dust.particleTexture=dustTexture;dust.emitter=new B.Vector3(0,1.5,0);dust.minEmitBox=new B.Vector3(-2,-1.3,-14);dust.maxEmitBox=new B.Vector3(2,1.3,14);dust.minSize=.012;dust.maxSize=.035;dust.minLifeTime=5;dust.maxLifeTime=12;dust.emitRate=30;dust.direction1=new B.Vector3(-.03,.01,-.03);dust.direction2=new B.Vector3(.03,.04,.03);dust.minEmitPower=.2;dust.maxEmitPower=.6;dust.color1=new B.Color4(.65,.72,.68,.18);dust.color2=new B.Color4(.8,.75,.65,.1);dust.colorDead=new B.Color4(.5,.5,.5,0);dust.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;dust.start();
// UNORDNUNG

for(let i=0;i<65;i++){

const x=(Math.random()-.5)*18;
const z=(Math.random()-.5)*28;

const debris=box(
'Debris',
.1+Math.random()*.3,
.02,
.1+Math.random()*.4,
x,.015,z,
Math.random()>.5?woodMat:mattressMat,
false
);

debris.rotation.y=Math.random()*6.28;

}

for(let i=0;i<18;i++){

const stain=B.MeshBuilder.CreateDisc(
'FloorStain',
{radius:.12+Math.random()*.35,tessellation:24},
scene
);

stain.rotation.x=Math.PI/2;

stain.position.set(
(Math.random()-.5)*4,
.006,
(Math.random()-.5)*26
);

stain.scaling.x=.5+Math.random();
stain.material=stainMat;
stain.isPickable=false;

}

// LOOT

type Loot={
mesh:B.Mesh;
opened:boolean;
name:string;
};

const containers:Loot[]=[];

function crate(
x:number,z:number,name:string
){

const mesh=box(
'LootContainer',
.75,.48,.55,
x,.24,z,metalMat
);

box(
'CrateHandle',.23,.06,.06,
x,.3,z+.3,darkMat,false
);

containers.push({
mesh,opened:false,name
});

}

crate(-1.5,-6,'Medizinischer Koffer');
crate(7,-8,'Versorgungskiste');
crate(-7,2,'Notfallausrüstung');
crate(7,12,'Militärkiste');
crate(-1.5,12,'Werkzeugkoffer');
crate(7,-26,'Laborversorgung');
crate(-7,-36,'Quarantaene-Depot');

const lootTable=[
{name:'Pistolenmunition',icon:'▥',rarity:'Gewöhnlich',color:'#aaa'},
{name:'Verband',icon:'✚',rarity:'Gewöhnlich',color:'#aaa'},
{name:'Medikit',icon:'✚',rarity:'Ungewöhnlich',color:'#63b67a'},
{name:'Taktische Weste',icon:'▣',rarity:'Selten',color:'#6398de'},
{name:'Waffenaufsatz',icon:'⊕',rarity:'Episch',color:'#a875db'},
{name:'NIGHTFALL',icon:'✦',rarity:'Legendär',color:'#dfb65e'}
];

const inventory:typeof lootTable=[];

let ammo=6;
let reserve=42;
let hp=100;
let stamina=100;
let opened=0;
let kills=0;
let inventoryOpen=false;
let running=false;
let playerDead=false;
let flashlightOn=true;
let noticeTimer=0;
let fireCooldown=0;
let reloadTime=0;
let recoil=0;
let aiming=false;

function notify(message:string){

el('notice').textContent=message;
noticeTimer=2.5;

}

function renderInventory(){

el('items').innerHTML=inventory.map(item=>`
<div class="item" style="border-color:${item.color}">
<strong style="color:${item.color}">
${item.icon}
</strong>
${item.name}<br>
<small style="color:${item.color}">
${item.rarity}
</small>
</div>
`).join('');

if(!inventory.length){

el('items').innerHTML=
'<p style="color:#888">Dein Rucksack ist leer.</p>';

}

}

function randomLoot(){

const roll=Math.random()*100;

return roll<35?lootTable[0]:
roll<60?lootTable[1]:
roll<78?lootTable[2]:
roll<93?lootTable[3]:
roll<99?lootTable[4]:
lootTable[5];

}

function collectLoot(){

const item=randomLoot();

inventory.push(item);

if(item.name==='Pistolenmunition'){

reserve+=12;

}

renderInventory();

notify(item.name+' GEFUNDEN');

}

function nearbyLoot(){

return containers.find(c=>
!c.opened &&
B.Vector3.Distance(
c.mesh.position,
camera.position
)<2.4
);

}

function searchLoot(){

const container=nearbyLoot();

if(!container)return;

container.opened=true;
opened++;

collectLoot();

container.mesh.rotation.z=.12;

el('objective').textContent=
'Versorgungskisten durchsucht: '+opened+' / '+containers.length;

if(opened===containers.length){

el('objective').textContent=
kills===zombies.length?'MISSION ABGESCHLOSSEN':'Versorgung gesichert. Eliminiere die Infizierten.';

}

}

// WAFFE

const weapon=new B.TransformNode(
'Weapon',scene
);

weapon.parent=camera;
weapon.position.set(.29,-.29,.62);

const gunMat=new B.PBRMaterial(
'GunMetal',scene
);

gunMat.albedoColor=new B.Color3(.075,.08,.085);
gunMat.metallic=.85;
gunMat.roughness=.35;

function gunPart(
name:string,
w:number,h:number,d:number,
x:number,y:number,z:number
){

const mesh=B.MeshBuilder.CreateBox(
name,{width:w,height:h,depth:d},scene
);

mesh.parent=weapon;
mesh.position.set(x,y,z);
mesh.material=gunMat;
mesh.isPickable=false;

return mesh;

}

const slide=gunPart(
'Slide',.09,.075,.29,0,0,.07
);

gunPart('Frame',.08,.06,.24,0,-.055,.035);

const grip=gunPart(
'Grip',.075,.15,.09,
0,-.13,-.04
);

grip.rotation.x=-.25;

gunPart('FrontSight',.014,.018,.02,0,.048,.19);
gunPart('RearSight',.045,.014,.025,0,.048,-.055);

for(let i=0;i<7;i++){

gunPart(
'SlideGroove',.095,.055,.005,
0,0,-.035+i*.012
);

}

// Importierte Pistole, vorhandenes Modell bleibt bei Ladefehler erhalten.
try{
 const oldParts=weapon.getChildMeshes();
 const imported=await B.SceneLoader.ImportMeshAsync('',assetBase,'pistol.glb',scene);
 const visual=new B.TransformNode('PistolVisual',scene);
 imported.meshes.filter(m=>!m.parent).forEach(m=>m.parent=visual);
 const min=new B.Vector3(Infinity,Infinity,Infinity),max=new B.Vector3(-Infinity,-Infinity,-Infinity);
 for(const m of imported.meshes){
  m.isPickable=false;
  if(!m.getTotalVertices())continue;
  m.computeWorldMatrix(true);const bb=m.getBoundingInfo().boundingBox;
  min.minimizeInPlace(bb.minimumWorld);max.maximizeInPlace(bb.maximumWorld);
 }
 const ext=max.subtract(min);const scale=.22/Math.max(ext.x,ext.y,ext.z);
 if(!Number.isFinite(scale))throw Error('Ungültige Pistolenabmessungen');
 const center=min.add(max).scale(.5);
 visual.scaling.setAll(scale);visual.position.copyFrom(center.scale(-scale));
 const mount=new B.TransformNode('PistolMount',scene);mount.parent=weapon;visual.parent=mount;
 if(ext.x>ext.z)mount.rotation.y=Math.PI/2;
 for(const m of imported.meshes){m.alwaysSelectAsActiveMesh=true; m.renderingGroupId=2;}
 oldParts.forEach(m=>m.setEnabled(false));
}catch(e){console.warn('Pistolenmodell nicht geladen',e);}

// Procedural first-person gloves and sleeves, attached to weapon rig.
const glove=new B.PBRMaterial('Glove',scene);glove.albedoColor=new B.Color3(.065,.075,.07);glove.roughness=.92;
const sleeve=new B.PBRMaterial('Sleeve',scene);sleeve.albedoColor=new B.Color3(.19,.22,.18);sleeve.roughness=1;
function limb(name:string,a:B.Vector3,b:B.Vector3,r:number,mat:B.Material){
 const d=b.subtract(a);const m=B.MeshBuilder.CreateCylinder(name,{height:d.length(),diameter:r*2,tessellation:12},scene);m.parent=weapon;m.position.copyFrom(a.add(b).scale(.5));const unit=d.normalize();const axis=B.Vector3.Cross(B.Vector3.Up(),unit);m.rotationQuaternion=B.Quaternion.RotationAxis(axis.lengthSquared()>.00001?axis.normalize():B.Vector3.Right(),Math.acos(B.Scalar.Clamp(unit.y,-1,1)));m.material=mat;m.isPickable=false;m.renderingGroupId=2;return m;
}
for(const side of [-1,1]){
 const wrist=new B.Vector3(side*.065,-.14,-.035);
 limb('Sleeve',new B.Vector3(side*.22,-.37,-.48),wrist,.047,sleeve);
 const palm=B.MeshBuilder.CreateSphere('GlovedPalm',{diameter:1,segments:12},scene);palm.parent=weapon;palm.position.copyFrom(wrist);palm.scaling.set(.065,.10,.065);palm.material=glove;palm.isPickable=false;palm.renderingGroupId=2;
 for(let i=0;i<4;i++)limb('GloveFinger',new B.Vector3(side*.06,-.085-i*.019,-.015),new B.Vector3(side*.018,-.085-i*.019,.035),.009,glove);
}
// Dedicated camera-relative weapon lighting.
const weaponLight=new B.HemisphericLight('WeaponFill',new B.Vector3(0,1,-1),scene);
weaponLight.intensity=.85;
weaponLight.includedOnlyMeshes=weapon.getChildMeshes();
const muzzle=new B.PointLight(
'MuzzleFlash',
B.Vector3.Zero(),
scene
);

muzzle.parent=weapon;
muzzle.position.set(0,0,.3);
muzzle.diffuse=new B.Color3(1,.55,.12);
muzzle.intensity=0;
muzzle.range=6;

// SOUND

let audio:AudioContext|undefined;

function sound(
duration:number,
volume:number,
frequency:number
){

if(!audio)return;

const count=Math.floor(
audio.sampleRate*duration
);

const buffer=audio.createBuffer(
1,count,audio.sampleRate
);

const data=buffer.getChannelData(0);

for(let i=0;i<count;i++){

data[i]=(Math.random()*2-1)*
Math.exp(-i/count*7);

}

const source=audio.createBufferSource();
source.buffer=buffer;

const filter=audio.createBiquadFilter();

filter.type='lowpass';
filter.frequency.value=frequency;

const gain=audio.createGain();
gain.gain.value=volume;

source.connect(filter);
filter.connect(gain);
gain.connect(audio.destination);

source.start();

}

// ZOMBIE SYSTEM

type Zombie={
root:B.TransformNode;
animations:B.AnimationGroup[];
current?:B.AnimationGroup;
hp:number;
speed:number;
alive:boolean;
cooldown:number;
action:number;
name:string;
fallback:boolean;
limbs:B.TransformNode[];
};

const zombies:Zombie[]=[];

const zombieAssets=
'https://raw.githubusercontent.com/timcharabati-ctrl/deadzone-assets/main/';

function zombieAnimation(
zombie:Zombie,
name:string,
loop=true
){

const animation=zombie.animations.find(a=>
a.name.toLowerCase().includes(name.toLowerCase())
);

if(!animation)return;

if(
zombie.current===animation &&
animation.isPlaying
)return;

zombie.current?.stop();

animation.enableBlending=true;
animation.blendingSpeed=.12;
animation.start(loop);

zombie.current=animation;

}

// ERSATZMODELL BEI LADEFEHLER

function fallbackZombie(root:B.TransformNode){

const skin=new B.StandardMaterial(
root.name+'_Skin',scene
);

skin.diffuseColor=new B.Color3(.36,.39,.29);

const clothes=new B.StandardMaterial(
root.name+'_Clothes',scene
);

clothes.diffuseColor=new B.Color3(.18,.22,.20);

function part(
name:string,
w:number,h:number,d:number,
x:number,y:number,z:number,
mat:B.Material
){

const mesh=B.MeshBuilder.CreateSphere(
name,
{diameter:1,segments:12},
scene
);

mesh.scaling.set(w,h,d);
mesh.position.set(x,y,z);
mesh.parent=root;
mesh.material=mat;

shadows.addShadowCaster(mesh);

return mesh;

}

part('Torso',.49,.65,.29,0,1.25,0,clothes);
part('Head',.23,.29,.24,0,1.75,0,skin);
part('Pelvis',.38,.25,.25,0,.91,0,clothes);

const limbs:B.TransformNode[]=[];

for(const side of [-1,1]){

const arm=new B.TransformNode(
'Arm',scene
);

arm.parent=root;
arm.position.set(side*.3,1.47,0);

const armMesh=part(
'ArmMesh',.15,.62,.16,0,0,0,skin
);

armMesh.parent=arm;
armMesh.position.set(0,-.26,0);

const leg=new B.TransformNode(
'Leg',scene
);

leg.parent=root;
leg.position.set(side*.13,.91,0);

const legMesh=part(
'LegMesh',.19,.87,.2,0,0,0,clothes
);

legMesh.parent=leg;
legMesh.position.set(0,-.44,0);

limbs.push(arm,leg);

}

return limbs;

}

async function spawnZombie(
file:string,
name:string,
x:number,
z:number,
health:number,
speed:number
){

const root=new B.TransformNode(name,scene);

let animations:B.AnimationGroup[]=[];
let fallback=false;
let limbs:B.TransformNode[]=[];

try{

const imported=await B.SceneLoader.ImportMeshAsync(
'',
zombieAssets,
file,
scene
);

const visual=new B.TransformNode(
name+'_Visual',scene
);

imported.meshes
.filter(mesh=>!mesh.parent)
.forEach(mesh=>mesh.parent=visual);

const min=new B.Vector3(
Infinity,Infinity,Infinity
);

const max=new B.Vector3(
-Infinity,-Infinity,-Infinity
);

imported.meshes.forEach(mesh=>{

if(mesh.getTotalVertices()===0)return;

mesh.computeWorldMatrix(true);

const bounds=mesh.getBoundingInfo().boundingBox;

min.minimizeInPlace(bounds.minimumWorld);
max.maximizeInPlace(bounds.maximumWorld);

mesh.receiveShadows=true;
shadows.addShadowCaster(mesh);

});

const height=max.y-min.y;

if(Number.isFinite(height)&&height>.001){

const scale=(name==='Runner'?1.66:name==='Walker'?1.86:1.75)/height;

visual.scaling.setAll(scale);

visual.position.set(
-(min.x+max.x)*.5*scale,
-min.y*scale,
-(min.z+max.z)*.5*scale
);

}

visual.parent=root;

animations=imported.animationGroups;

animations.forEach(a=>a.stop());

console.log(name,animations.map(a=>a.name));

}catch(error){

console.warn('Zombie-Modell nicht verfügbar:',file,error);

fallback=true;

limbs=fallbackZombie(root);

}

root.position.set(x,0,z);

const zombie:Zombie={
root,
animations,
hp:health,
speed,
alive:true,
cooldown:0,
action:0,
name,
fallback,
limbs
};

zombies.push(zombie);

zombieAnimation(zombie,'Idle');

}

// MODELLE LADEN

el('status').textContent=
'Infizierte werden geladen ...';

await Promise.all([
spawnZombie(
'zombie-nurse.glb',
'Walker',
0,0,100,.85
),
spawnZombie(
'zombie-nurse.glb',
'Infected Nurse',
-1,7,85,1.05
),
spawnZombie(
'zombie-nurse.glb',
'Runner',
1,13,65,2.5
),
spawnZombie('zombie-nurse.glb','Lab Walker',-6,-25,110,1.1),
spawnZombie('zombie-nurse.glb','Lab Runner',5,-34,70,2.7),
spawnZombie('zombie-nurse.glb','Guard',0,-38,150,.9)
]);

const fallbackCount=zombies.filter(z=>z.fallback).length;

// TREFFER UND KAMPF

const impactMaterial=new B.StandardMaterial(
'Impact',scene
);

impactMaterial.emissiveColor=
new B.Color3(.8,.65,.4);

function impact(position:B.Vector3){

const spark=B.MeshBuilder.CreateSphere(
'ImpactSpark',
{diameter:.07,segments:6},
scene
);

spark.position.copyFrom(position);
spark.material=impactMaterial;
spark.isPickable=false;

setTimeout(()=>spark.dispose(),80);

}

function shoot(){

if(!running||inventoryOpen||
fireCooldown>0||reloadTime>0||playerDead)return;

if(ammo<=0){

sound(.05,.15,1000);
notify('MAGAZIN LEER');
return;

}

ammo--;
fireCooldown=.3;
recoil=1;

muzzle.intensity=45;

sound(.25,.55,3500);

const ray=camera.getForwardRay(40);

const hit=scene.pickWithRay(ray,mesh=>
mesh.isPickable&&mesh.isEnabled()
);

if(!hit?.hit||!hit.pickedMesh)return;

const target=zombies.find(z=>
z.alive&&hit.pickedMesh!.isDescendantOf(z.root)
);

if(!target){

if(hit.pickedPoint)impact(hit.pickedPoint);

return;

}

const headshot=hit.pickedPoint
?hit.pickedPoint.y-target.root.position.y>1.48
:false;

target.hp-=headshot?100:35;

sound(.15,.2,450);

if(target.hp<=0){

target.alive=false;

kills++;

el('killCount').textContent=
'ELIMINIERUNGEN: '+kills;

zombieAnimation(target,'Death',false);

if(target.fallback){

target.root.rotation.x=-Math.PI/2;
target.root.position.y=.2;

}

notify(headshot
?'HEADSHOT'
:'INFIZIERTER ELIMINIERT'
);

setTimeout(()=>{

if(!playerDead)collectLoot();

},1000);

}else{

target.action=.4;

zombieAnimation(target,'Hit',false);

}

if(kills===zombies.length&&opened===containers.length){

el('objective').textContent=
'MISSION ABGESCHLOSSEN';

}

}

function reload(){

if(reloadTime>0||ammo===6||reserve<=0)return;

reloadTime=1.5;

notify('NACHLADEN ...');

sound(.15,.2,1500);

}

function heal(){

if(hp>=100)return;

const index=inventory.findIndex(item=>
item.name==='Medikit'||item.name==='Verband'
);

if(index<0){

notify('KEINE MEDIZIN VORHANDEN');
return;

}

hp=Math.min(
100,
hp+(inventory[index].name==='Medikit'?60:25)
);

inventory.splice(index,1);
renderInventory();

notify('WUNDEN VERSORGT');

}

function takeDamage(amount:number){

if(playerDead)return;

const armor=inventory.some(item=>
item.name==='Taktische Weste'
);

if(armor)amount=Math.round(amount*.65);

hp=Math.max(0,hp-amount);

el('flash').style.opacity='.45';

sound(.2,.3,250);

setTimeout(()=>{

el('flash').style.opacity='0';

},180);

if(hp<=0){

playerDead=true;
running=false;

document.exitPointerLock();

camera.detachControl();

el('menu').style.display='flex';

el('title').textContent='YOU DIED';
el('subtitle').textContent='INFEKTION';

el('start').textContent='NEUSTART';

}

}

// EINGABEN

const keys=new Set<string>();

el('start').addEventListener('click',()=>{

if(playerDead){

location.reload();
return;

}

running=true;

el('menu').style.display='none';

audio=new AudioContext();

audio.resume().catch(()=>{});

camera.attachControl(canvas,true);

canvas.requestPointerLock();

notify('ÜBERLEBE DEN AUSBRUCH');

});

canvas.addEventListener('pointerdown',e=>{

if(!running||inventoryOpen)return;

if(document.pointerLockElement!==canvas){

canvas.requestPointerLock();
return;

}

if(e.button===0)shoot();

if(e.button===2)aiming=true;

});

window.addEventListener('pointerup',e=>{

if(e.button===2)aiming=false;

});

canvas.addEventListener('contextmenu',e=>
e.preventDefault()
);

window.addEventListener('keydown',e=>{

const key=e.key.toLowerCase();

keys.add(key);

if(!running||e.repeat)return;

if(key==='i'){

inventoryOpen=!inventoryOpen;

el('inventory').style.display=
inventoryOpen?'block':'none';

if(inventoryOpen){

document.exitPointerLock();
camera.detachControl();
keys.clear();
aiming=false;
renderInventory();

}else{

camera.attachControl(canvas,true);
canvas.requestPointerLock();

}

return;

}

if(inventoryOpen)return;

if(key==='f'){

flashlightOn=!flashlightOn;

flashlight.setEnabled(flashlightOn);

sound(.05,.1,1200);

}

if(key==='e'){if(!toggleDoor())searchLoot();}
if(key==='r')reload();
if(key==='h')heal();

});

window.addEventListener('keyup',e=>
keys.delete(e.key.toLowerCase())
);

window.addEventListener('blur',()=>{

keys.clear();
aiming=false;

});

// GAME LOOP

let time=0;
let stepTimer=0;
let velocity=B.Vector3.Zero();
let gait=0, motion=0, sway=0;
let previousYaw=camera.rotation.y;
const controls=el('controls');
controls.style.display='none';
window.addEventListener('keydown',e=>{if(e.key==='F1'){e.preventDefault();controls.style.display=controls.style.display==='none'?'block':'none';}});


scene.onBeforeRenderObservable.add(()=>{

const dt=Math.min(
engine.getDeltaTime()/1000,.05
);

time+=dt;
for(const d of doors){d.pivot.rotation.y=B.Scalar.Lerp(d.pivot.rotation.y,d.open?d.side*Math.PI*.48:0,Math.min(1,dt*5));}


const enabled=running&&!inventoryOpen&&!playerDead&&document.pointerLockElement===canvas;
const forward=(keys.has('w')?1:0)-(keys.has('s')?1:0);
const side=(keys.has('d')?1:0)-(keys.has('a')?1:0);
const moving=enabled&&(forward!==0||side!==0);
const crouch=keys.has("c")||keys.has("control");
const sprint=!crouch&&moving&&forward>0&&keys.has('shift')&&stamina>1&&!aiming;
const yaw=camera.rotation.y;
const desired=new B.Vector3(Math.sin(yaw)*forward+Math.cos(yaw)*side,0,Math.cos(yaw)*forward-Math.sin(yaw)*side);
if(moving)desired.normalize().scaleInPlace(crouch?1.15:aiming?1.35:sprint?4.5:2.35);else desired.setAll(0);
velocity=B.Vector3.Lerp(velocity,desired,1-Math.exp(-dt*(moving?9:15)));
if(!enabled)velocity.setAll(0);
const before=body.position.clone();
body.moveWithCollisions(velocity.scale(dt));
body.position.y=1.65;
const actual=B.Vector3.Distance(before,body.position)/Math.max(dt,.001);
motion=B.Scalar.Lerp(motion,Math.min(1,actual/2.35),1-Math.exp(-dt*10));
gait+=actual*dt*(sprint?7:9);
camera.position.copyFrom(body.position);
camera.position.y-=crouch?.45:0;
camera.position.y+=Math.sin(gait)*.018*motion*(sprint?1.5:1);
const yawDelta=Math.atan2(Math.sin(yaw-previousYaw),Math.cos(yaw-previousYaw));
sway=B.Scalar.Lerp(sway,B.Scalar.Clamp(-yawDelta*1.6,-.06,.06),1-Math.exp(-dt*12));
previousYaw=yaw;
stamina=sprint
?Math.max(0,stamina-dt*20)
:Math.min(100,stamina+dt*12);

const direction=camera.getForwardRay().direction;

flashlight.position.copyFrom(camera.position);
flashlight.direction.copyFrom(direction);

fireCooldown=Math.max(0,fireCooldown-dt);

recoil=Math.max(0,recoil-dt*8);

muzzle.intensity=Math.max(
0,muzzle.intensity-dt*900
);

camera.fov=B.Scalar.Lerp(
camera.fov,
aiming?.75:sprint?1.12:1.05,
Math.min(1,dt*10)
);

weapon.position.x=B.Scalar.Lerp(
weapon.position.x,
(aiming?0:.13)+sway+Math.sin(gait*.5)*.012*motion,
Math.min(1,dt*10)
);

const bob=Math.sin(gait)*.012*motion+Math.sin(time*1.5)*.002;

weapon.position.y=
(aiming?-.055:sprint?-.29:-.21)+bob+recoil*.045;

weapon.position.z=.68-recoil*.07;
weapon.rotation.x=-recoil*.18+(sprint?.15:0)+Math.cos(gait)*.015*motion;

slide.position.z=.07-recoil*.045;

if(reloadTime>0){

reloadTime-=dt;

weapon.rotation.z=
Math.sin(reloadTime/1.5*Math.PI)*.7;

if(reloadTime<=0){

const amount=Math.min(6-ammo,reserve);

ammo+=amount;
reserve-=amount;

weapon.rotation.z=0;

}

}

if(enabled&&actual>.25){

stepTimer-=dt;

if(stepTimer<=0){

sound(.12,.07,250);

stepTimer=sprint?.28:.48;

}

}

emergencyLights.forEach((light,i)=>{

light.intensity=
(i===1?.65:2.6)+Math.sin(time*2+i)*.22;

if(i===2&&Math.random()<.018){

light.intensity=.1;

}

});

redLight.intensity=
5+Math.sin(time*3)*3;

// ZOMBIE KI

if(running&&!inventoryOpen&&!playerDead){

for(const zombie of zombies){

if(!zombie.alive)continue;

zombie.cooldown=Math.max(
0,zombie.cooldown-dt
);

zombie.action=Math.max(
0,zombie.action-dt
);

if(zombie.action>0)continue;

const delta=camera.position.subtract(
zombie.root.position
);

delta.y=0;

const distance=delta.length();

if(distance>22){

zombieAnimation(zombie,'Idle');

continue;

}

if(distance>.01)delta.normalize();
const zp=zombie.root.position, cp=camera.position;
const clear=(v:B.Vector3,len:number)=>!scene.pickWithRay(new B.Ray(zp.add(new B.Vector3(0,.8,0)),v,len),m=>m.checkCollisions&&!m.isDescendantOf(zombie.root))?.hit;
if(distance>1.4&&!clear(delta,Math.min(distance,2.2))){
 const candidates:B.Vector3[]=[];
 for(const a of [.55,-.55,1.1,-1.1,1.57,-1.57,2.35,-2.35]) candidates.push(new B.Vector3(delta.x*Math.cos(a)+delta.z*Math.sin(a),0,delta.z*Math.cos(a)-delta.x*Math.sin(a)));
 const viable=candidates.find(v=>clear(v,1.0));if(viable)delta.copyFrom(viable);
}
for(const d of doors)if(Math.hypot(d.x-zp.x,d.z-zp.z)<1.6)d.open=true;


const angle=Math.atan2(
delta.x,delta.z
);

const difference=Math.atan2(
Math.sin(angle-zombie.root.rotation.y),
Math.cos(angle-zombie.root.rotation.y)
);

zombie.root.rotation.y+=
difference*Math.min(1,dt*8);

if(distance>1.4){

zombieAnimation(
zombie,
zombie.speed>2?'Run':'Walk'
);
if(zombie.current)zombie.current.speedRatio=zombie.speed>2?zombie.speed/2.5:zombie.speed/.85;

const obstacleRay=new B.Ray(
zombie.root.position.add(
new B.Vector3(0,.8,0)
),
delta,
.45
);

const obstacle=scene.pickWithRay(
obstacleRay,
mesh=>
mesh.checkCollisions&&
!mesh.isDescendantOf(zombie.root)
);

if(!obstacle?.hit){
const separation=new B.Vector3(0,0,0);
for(const other of zombies){if(other===zombie||!other.alive)continue;const away=zombie.root.position.subtract(other.root.position);away.y=0;const gap=away.length();if(gap>.01&&gap<.85)separation.addInPlace(away.scale((.85-gap)/gap));}
const travel=delta.add(separation.scale(1.3));travel.normalize();
zombie.root.position.addInPlace(travel.scale(Math.min(zombie.speed*dt,Math.max(0,distance-1.25))));
}else{zombieAnimation(zombie,'Idle');}

if(zombie.fallback){

const swing=Math.sin(
time*(zombie.speed>2?10:4)
);

zombie.limbs.forEach((limb,i)=>{

limb.rotation.x=
i%2===0
?-.8+swing*.2
:swing*.5*(i<2?1:-1);

});

}

}else if(zombie.cooldown<=0){

zombie.cooldown=1.8;
zombie.action=.9;

zombieAnimation(zombie,'Attack',false);

if(zombie.fallback){

zombie.limbs.forEach((limb,i)=>{

if(i%2===0)limb.rotation.x=-1.5;

});

}

sound(.35,.13,160);

setTimeout(()=>{

if(!zombie.alive||playerDead||
inventoryOpen||!running)return;

const attackDistance=B.Vector3.Distance(
camera.position,
zombie.root.position.add(
new B.Vector3(0,1.65,0)
)
);

if(attackDistance<2 && clear(camera.position.subtract(zombie.root.position.add(new B.Vector3(0,.8,0))).normalize(),Math.max(.1,attackDistance-.35))){

takeDamage(15);

}

},450);

}else{

zombieAnimation(zombie,'Idle');

}

}

}

// HUD

if(noticeTimer>0){

noticeTimer-=dt;

if(noticeTimer<=0){

el('notice').textContent='';

}

}

const loot=nearbyLoot();

el('prompt').textContent=
running&&!inventoryOpen&&doors.some(d=>Math.hypot(d.x-camera.position.x,d.z-camera.position.z)<2.1)?'[ E ] Tuer bedienen':running&&!inventoryOpen&&loot
?'[ E ] '+loot.name+' durchsuchen'
:'';

el('ammo').innerHTML=
ammo+' <small>/ '+reserve+'</small>';

el('healthFill').style.width=hp+'%';

el('healthFill').style.background=
hp<30?'#b22c2c':'#769878';

el('staminaFill').style.width=stamina+'%';

el('hpText').textContent=hp+' HP';

});

el('status').textContent=
fallbackCount>0
?fallbackCount+' Zombie-Ersatzmodelle aktiv'
:'Alle Zombie-Modelle geladen';

(el('start') as HTMLButtonElement).disabled=false;

engine.runRenderLoop(()=>{

scene.render();

el('fps').textContent=
Math.round(engine.getFps())+' FPS';

});

window.addEventListener('resize',()=>
engine.resize()
);

}

start().catch(error=>{

el('status').textContent=
'Fehler: '+error.message;

console.error(error);

});
