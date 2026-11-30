import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createRoom } from './room-scene.js';

/** A self-contained visual model. The host owns application state and accessible controls. */
export function createCabinetModel(container, { onDrawer = () => {}, onStart = () => {}, onSpeaker = () => {}, onModeChange = () => {}, onHotspotMove = () => {} } = {}) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
  const closeCamera = new THREE.Vector3(5.7, 4.8, 3.65);
  const roomCamera = new THREE.Vector3(12, 9, 25);
  const initialCamera = roomCamera.clone();
  const roomTarget = new THREE.Vector3(-2.3, 2.3, 0);
  const closeTarget = new THREE.Vector3(.9, 2.475, -3.7);
  let focusMode = false, cameraMoving = false;
  camera.position.copy(initialCamera);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  container.prepend(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false;
  controls.minPolarAngle = Math.PI * 0.17; controls.maxPolarAngle = Math.PI * 0.53;
  controls.target.copy(roomTarget);
  controls.enabled = true;
  controls.minAzimuthAngle = -0.6; controls.maxAzimuthAngle = 1.0;
  const room = createRoom(THREE); scene.add(room);
  scene.add(new THREE.HemisphereLight(0xe8ffff, 0x293f59, 2.1));
  const key = new THREE.DirectionalLight(0xffffff, 3.1); key.position.set(4, 8, 9); scene.add(key);
  const fill = new THREE.DirectionalLight(0x88d8df, 1.4); fill.position.set(-6, 3, 5); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xaac7ff, 1.8); rim.position.set(-3, 7, -5); scene.add(rim);

  const material = (color, roughness = .45, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const shell = material('#e6eef0', .3), edge = material('#bacbd1', .38), navy = material('#243e58', .42), inset = material('#102a3b', .55);
  const drawerWhite = material('#f7fbf9', .32), inner = material('#cbdedc', .46), dark = material('#34525f', .4), silver = material('#a9bfc1', .3, .5);
  const cabinet = new THREE.Group(); cabinet.scale.setScalar(.75); cabinet.position.set(.9,.9,-3.7); scene.add(cabinet);
  const targets = [];
  function box(parent, size, pos, mat, radius = .08, action = null) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 4, radius), mat);
    mesh.position.set(...pos); parent.add(mesh); if (action) { mesh.userData.action = action; targets.push(mesh); } return mesh;
  }
  function cylinder(parent, radius, depth, pos, mat, action = null) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 32), mat);
    mesh.rotation.x = Math.PI / 2; mesh.position.set(...pos); parent.add(mesh);
    if (action) { mesh.userData.action = action; targets.push(mesh); } return mesh;
  }
  // Layered cabinet enclosure: front lip, dark inner frame, and display panel.
  box(cabinet,[4.9,4.25,2.32],[0,2.3,0],navy,.30,'cabinet');
  box(cabinet,[4.76,4.14,.32],[0,2.3,1.12],shell,.26);
  box(cabinet,[4.4,3.00,.16],[0,1.90,1.31],inset,.18);
  box(cabinet,[4.36,1.0,.18],[0,3.77,1.33],navy,.17);
  box(cabinet,[.48,.18,.58],[-1.75,.08,0],inset,.07);
  box(cabinet,[.48,.18,.58],[1.75,.08,0],inset,.07);

  const screenCanvas = document.createElement('canvas'); screenCanvas.width=1024; screenCanvas.height=256;
  const screenContext = screenCanvas.getContext('2d');
  const screenTexture = new THREE.CanvasTexture(screenCanvas); screenTexture.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
  box(cabinet,[1.98,.67,.08],[.03,3.8,1.47],inset,.09,'start');
  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(1.78,.48),screenMat);
  screenFace.position.set(.03,3.80,1.525);screenFace.userData.action='start';cabinet.add(screenFace);targets.push(screenFace);
  const screenLED = material('#50ded2');screenLED.emissive.set('#30c1b9');screenLED.emissiveIntensity=.35;
  cylinder(cabinet,.17,.08,[1.69,3.8,1.5],silver,'start');
  cylinder(cabinet,.115,.10,[1.69,3.8,1.55],shell,'start');
  // Raised perforations and a subtle speaker ring create a clearly identifiable target.
  cylinder(cabinet,.33,.045,[-1.54,3.8,1.455],inset,'speaker');
  const speakerHit = cylinder(cabinet,.28,.025,[-1.54,3.8,1.49],navy,'speaker');
  for (let row=-2;row<=2;row++) for(let col=-2;col<=2;col++) {
    if (row*row+col*col>6) continue;
    cylinder(cabinet,.022,.012,[-1.54+col*.075,3.8+row*.075,1.51],inset,'speaker');
  }
  const speakerRingMat=new THREE.MeshBasicMaterial({color:'#56e3d7',transparent:true,opacity:.2});
  const speakerRing=new THREE.Mesh(new THREE.RingGeometry(.34,.37,48),speakerRingMat);speakerRing.position.set(-1.54,3.8,1.52);cabinet.add(speakerRing);

  const drawers=[],lamps=[],lampMaterials=[],lampHalos=[];
  const numberCanvases=[];
  function numberTexture(number) {
    const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');
    x.fillStyle='#315368';x.font='700 70px Segoe UI, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(number),64,67);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;numberCanvases.push(t);return t;
  }
  for(let i=0;i<3;i++) {
    const group = new THREE.Group();group.position.set(0,2.9-i*.88,1.37);cabinet.add(group);drawers.push(group);
    // Tray base, back and side walls move together with the fascia.
    box(group,[4.0,.10,1.55],[0,-.31,-.72],inner,.04,`drawer:${i+1}`);
    box(group,[.09,.51,1.48],[-1.94,-.03,-.72],inner,.035,`drawer:${i+1}`);
    box(group,[.09,.51,1.48],[1.94,-.03,-.72],inner,.035,`drawer:${i+1}`);
    box(group,[3.9,.51,.09],[0,-.03,-1.43],inner,.035,`drawer:${i+1}`);
    box(group,[4.08,.73,.24],[0,0,0],drawerWhite,.11,`drawer:${i+1}`);
    box(group,[.90,.085,.055],[.1,.21,.15],dark,.03,`drawer:${i+1}`);
    const numeral=new THREE.Mesh(new THREE.PlaneGeometry(.30,.30),new THREE.MeshBasicMaterial({map:numberTexture(i+1),transparent:true,depthWrite:false}));
    numeral.position.set(-1.44,0,.132);numeral.userData.action=`drawer:${i+1}`;group.add(numeral);targets.push(numeral);
    cylinder(group,.12,.07,[-1.80,0,.15],inset,`drawer:${i+1}`);
    const ledMat=material('#87b9b5',.35);ledMat.emissive.set('#125c58');ledMat.emissiveIntensity=.08;lampMaterials.push(ledMat);
    const led=cylinder(group,.085,.08,[-1.80,0,.20],ledMat,`drawer:${i+1}`);lamps.push(led);
    const haloMat=new THREE.MeshBasicMaterial({color:'#58fff0',transparent:true,opacity:.08,depthWrite:false});
    const halo=new THREE.Mesh(new THREE.RingGeometry(.115,.17,40),haloMat);halo.position.set(-1.8,0,.25);group.add(halo);lampHalos.push(haloMat);
  }
  let modelState={state:'explore',openDrawer:0,soundEnabled:false};
  function drawScreen() {
    const ctx=screenContext;ctx.fillStyle='#d4f0e9';ctx.fillRect(0,0,1024,256);
    ctx.fillStyle='#1c5260';ctx.font='700 41px Segoe UI, sans-serif';ctx.fillText('TỦ TRỢ NĂNG',42,65);
    ctx.font='600 62px Segoe UI, sans-serif';
    const lines={explore:'CHẠM ĐỂ NHẮC',reminder:'NHẮC NGĂN 2',wrong:'CHỌN NGĂN 2',opened:'ĐÃ MỞ NGĂN 2',overdue:'CHƯA MỞ NGĂN',offline:'MẤT KẾT NỐI'};
    ctx.fillText(lines[modelState.state] || lines.explore,42,146);
    ctx.font='400 30px Segoe UI, sans-serif';ctx.fillText(modelState.soundEnabled?'ÂM THANH: BẬT':'ÂM THANH: TẮT',42,210);
    screenTexture.needsUpdate=true;
  }
  function updateState(next){modelState={...modelState,...next};drawScreen();}
  drawScreen();
  let audioContext=null;
  function playTone(kind='reminder') {
    if (!modelState.soundEnabled) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now=audioContext.currentTime;
      const notes=kind==='wrong'?[420,330]:[660,880];
      notes.forEach((frequency,i)=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
        oscillator.type='sine';oscillator.frequency.value=frequency;const at=now+i*.18;
        gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.09,at+.025);gain.gain.exponentialRampToValueAtTime(.0001,at+.15);
        oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(at);oscillator.stop(at+.16);});
    } catch(error){console.warn('Audio unavailable',error);}
  }
  const ray=new THREE.Raycaster(), pointer=new THREE.Vector2(); let down=null;
  function hit(e){const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(targets)[0]?.object;}
  function onDown(e){down={x:e.clientX,y:e.clientY};}
  function onUp(e){if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return;}const action=hit(e)?.userData.action;down=null;if(!action)return;if(!focusMode){setFocus(true);return;}if(action.startsWith('drawer:'))onDrawer(Number(action.split(':')[1]));else if(action==='speaker')onSpeaker();else if(action==='start')onStart();}
  function onMove(e){if(e.pointerType==='mouse')renderer.domElement.style.cursor=hit(e)?'pointer':'grab';}
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointermove',onMove);
  function resize(){const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<0.9?62:33;camera.updateProjectionMatrix();}
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(container);resize();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let frame=0,visible=true;const clock=new THREE.Clock();
  const roomMaterials=[];room.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m&&!roomMaterials.includes(m)){m.transparent=true;roomMaterials.push(m);}});}});
  function setFocus(value){focusMode=value;cameraMoving=true;controls.enabled=false;onModeChange(value);}

  function draw(){frame=requestAnimationFrame(draw);if(!visible)return;const time=clock.getElapsedTime();if(cameraMoving){const dest=focusMode?closeCamera:roomCamera;const target=focusMode?closeTarget:roomTarget;camera.position.lerp(dest,reduced?1:.075);controls.target.lerp(target,reduced?1:.075);if(camera.position.distanceTo(dest)<.03&&controls.target.distanceTo(target)<.03){camera.position.copy(dest);controls.target.copy(target);cameraMoving=false;controls.enabled=true;}}controls.update();
    roomMaterials.forEach(m=>{const dest=focusMode?.20:1;m.opacity=reduced?dest:THREE.MathUtils.lerp(m.opacity,dest,.075);m.depthWrite=m.opacity>.98;});
    drawers.forEach((drawer,i)=>{const target=modelState.openDrawer===i+1?2.65:1.37;drawer.position.z=reduced?target:THREE.MathUtils.lerp(drawer.position.z,target,.11);
      const active=i===1&&['reminder','wrong','overdue','offline'].includes(modelState.state);const pulse=active?(reduced?1:.7+.3*Math.sin(time*4)):0;
      lampMaterials[i].emissive.set(active?'#3dfff0':'#125c58');lampMaterials[i].emissiveIntensity=active?1.4+pulse*2:.08;lampHalos[i].opacity=active?.35+pulse*.4:.04;});
    speakerRingMat.opacity=modelState.soundEnabled?.75:.15;renderer.render(scene,camera);
    if(!focusMode){const point=cabinet.localToWorld(new THREE.Vector3(0,4.4,1.2)).project(camera);onHotspotMove({x:(point.x+1)*50,y:(1-point.y)*50,visible:point.z<1&&Math.abs(point.x)<.96&&Math.abs(point.y)<.94});}}
  const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:0});visibility.observe(container);draw();
  return { updateState, playTone, enter(){setFocus(true);}, exit(){setFocus(false);},
    resetView(){setFocus(focusMode);},
    rotate(direction){const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),direction==='left'?.25:-.25);camera.position.copy(controls.target).add(offset);controls.update();},
    dispose(){cancelAnimationFrame(frame);visibility.disconnect();resizeObserver.disconnect();controls.dispose();renderer.dispose();screenTexture.dispose();numberCanvases.forEach(t=>t.dispose());audioContext?.close();renderer.domElement.remove();}
  };
}
