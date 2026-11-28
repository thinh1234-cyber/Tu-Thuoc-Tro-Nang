import './style.css';
import { GOOGLE_FORM_URL } from './config.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const title=document.querySelector('#status-title'), detail=document.querySelector('#status-detail');
let state='idle', openDrawer=0, sceneApi=null;
function renderState(heading, description){title.textContent=heading;detail.textContent=description; syncControls();}
function syncControls(){const waiting=['reminder','wrong'].includes(state);document.querySelectorAll('[data-drawer]').forEach(button=>button.disabled=!waiting);document.querySelector('#overdue').disabled=!waiting;document.querySelector('#offline').disabled=state!=='overdue';}
function reset(){state='idle';openDrawer=0;sceneApi?.update();renderState('Đang chờ','Bắt đầu để xem tủ nhắc đến cữ mẫu.');}
document.querySelector('#start').addEventListener('click',()=>{state='reminder';openDrawer=0;sceneApi?.update();renderState('Đến cữ mẫu','Ngăn 2 đang được nhắc. Hãy thử mở một ngăn.');});
document.querySelectorAll('[data-drawer]').forEach(button=>button.addEventListener('click',()=>{if(!['reminder','wrong'].includes(state)){renderState('Chưa có cữ đang nhắc','Hãy bắt đầu nhắc cữ trước khi mở ngăn.');return;}openDrawer=Number(button.dataset.drawer);state=openDrawer===2?'opened':'wrong';sceneApi?.update();if(state==='opened')renderState('Đã mở ngăn 2','Chỉ ghi nhận thao tác mở ngăn; không xác nhận đã uống.');else renderState('Ngăn chưa khớp','Đây không phải ngăn được nhắc. Hãy thử ngăn 2.');}));
document.querySelector('#overdue').addEventListener('click',()=>{if(!['reminder','wrong'].includes(state)){renderState('Không có cữ đang chờ','Bắt đầu nhắc cữ để thử tình huống quá hạn.');return;}state='overdue';openDrawer=0;sceneApi?.update();renderState('Chưa ghi nhận mở ngăn','Đã quá thời gian chờ trong mô phỏng. Thông báo cho người thân chỉ là giả lập.');});
document.querySelector('#offline').addEventListener('click',()=>{if(state!=='overdue'){renderState('Chưa đến bước gửi','Hãy bắt đầu nhắc cữ và tua đến quá hạn trước.');return;}state='offline';sceneApi?.update();renderState('Không gửi được (mô phỏng)','Mạng giả lập bị ngắt. Không có thông báo thực nào được gửi.');});
document.querySelector('#reset').addEventListener('click',reset);
syncControls();
try {
 const url=new URL(GOOGLE_FORM_URL);if(!['docs.google.com','forms.gle'].includes(url.hostname)||url.protocol!=='https:')throw Error('Invalid form URL');
 const a=document.querySelector('#survey-link');a.href=url.href;a.hidden=false;document.querySelector('#survey-description').textContent='Mở biểu mẫu để chia sẻ ý kiến tự nguyện với nhóm.';
 if(url.hostname==='docs.google.com'&&/^\/forms\/d\/e\//.test(url.pathname)){url.searchParams.set('embedded','true');const frame=document.createElement('iframe');frame.src=url.href;frame.title='Biểu mẫu khảo sát trải nghiệm';frame.loading='lazy';document.querySelector('#survey-embed').append(frame);}
} catch { /* Form is not configured yet. */ }
try {
 const wrap=document.querySelector('#canvas-wrap');const scene=new THREE.Scene();scene.background=new THREE.Color('#edf5f3');
 const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(5.8,4.3,8.3);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;wrap.prepend(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=5;controls.maxDistance=15;controls.maxPolarAngle=Math.PI*.52;controls.target.set(0,1.7,0);
 scene.add(new THREE.HemisphereLight(0xffffff,0x98abb4,2.2));const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.position.set(4,8,8);scene.add(sun);
 const mat=(color,roughness=.5)=>new THREE.MeshStandardMaterial({color,roughness});const white=mat('#e6eeee'),dark=mat('#233c58'),screen=mat('#a3d6de'),slot=mat('#f6f9f8'),teal=mat('#36c8bf');
 function cube(w,h,d,material,x,y,z,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m;}
 const cabinet=new THREE.Group();scene.add(cabinet);cube(4.6,3.7,2.1,dark,0,2,0,cabinet);cube(4.4,3.5,.16,white,0,2,1.08,cabinet);cube(4.15,.83,.13,dark,0,3.35,1.2,cabinet);cube(1.7,.48,.08,screen,0,3.35,1.29,cabinet);
 const knob=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.14,32),mat('#e3efed'));knob.rotation.x=Math.PI/2;knob.position.set(1.65,3.35,1.34);cabinet.add(knob);
 const drawers=[],lights=[];for(let i=0;i<3;i++){const g=new THREE.Group();g.position.set(0,2.62-i*.82,1.22);cabinet.add(g);cube(4,.7,.28,slot,0,0,0,g);cube(.8,.09,.05,dark,0,.2,.16,g);const light=new THREE.Mesh(new THREE.SphereGeometry(.085,20,16),teal.clone());light.position.set(-1.7,0,.17);g.add(light);lights.push(light);drawers.push(g);}
 cube(.5,.15,.6,dark,-1.7,.08,0,cabinet);cube(.5,.15,.6,dark,1.7,.08,0,cabinet);
 const update=()=>{drawers.forEach((d,i)=>{d.position.z=openDrawer===i+1?1.62:1.22;lights[i].material.emissive.set(i===1&&['reminder','wrong','overdue','offline'].includes(state)?'#17a9a0':'#000000');lights[i].material.emissiveIntensity=1.5;});};
 function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(wrap);resize();
 let frame;function animate(){controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(animate);}animate();window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
 document.querySelector('#reset-view').addEventListener('click',()=>{camera.position.set(5.8,4.3,8.3);controls.target.set(0,1.7,0);controls.update();});
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{const angle=b.dataset.view==='left'?.25:-.25;const x=camera.position.x,z=camera.position.z;camera.position.x=x*Math.cos(angle)-z*Math.sin(angle);camera.position.z=x*Math.sin(angle)+z*Math.cos(angle);controls.update();}));sceneApi={update};update();
} catch(error){console.error('3D unavailable:',error);document.querySelector('#fallback').hidden=false;document.querySelector('#reset-view').disabled=true;document.querySelectorAll('[data-view]').forEach(x=>x.disabled=true);}
