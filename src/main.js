import './style.css';
import { createCabinetModel } from './cabinet-model.js';
const title=document.querySelector('#status-title'), detail=document.querySelector('#status-detail');
let state='explore', openDrawer=0, soundEnabled=false, sceneApi=null;
function message(t,d){title.textContent=t;detail.textContent=d;sync();}
function sync(){document.querySelector('#overdue').disabled=!['reminder','wrong'].includes(state);document.querySelector('#offline').disabled=state!=='overdue';const b=document.querySelector('#speaker-toggle');b.setAttribute('aria-pressed',String(soundEnabled));b.textContent=soundEnabled?'Tắt âm thanh':'Bật âm thanh';}
function updateModel(){sceneApi?.updateState({state,openDrawer,soundEnabled});}
function open(i){if(state==='reminder'||state==='wrong'){openDrawer=i;state=i===2?'opened':'wrong';message(state==='opened'?'Đã mở ngăn 2':'Ngăn chưa khớp',state==='opened'?'Chỉ ghi nhận thao tác mở ngăn; không xác nhận đã uống.':'Ngăn đang được nhắc là ngăn 2.');updateModel();if(state==='wrong')sceneApi?.playTone('wrong');}else {openDrawer=openDrawer===i?0:i;message(openDrawer?`Đã mở ngăn ${i}`:`Đã đóng ngăn ${i}`,'Chạm màn hình trên tủ để thử nhắc cữ mẫu.');updateModel();}}
function start(){state='reminder';openDrawer=0;message('Đến cữ mẫu',`Ngăn 2 đang sáng. Chạm trực tiếp vào ngăn để thử.${soundEnabled?'':' Chạm loa để bật âm thanh.'}`);updateModel();sceneApi?.playTone('reminder');}
function toggleSound(){soundEnabled=!soundEnabled;message(soundEnabled?'Đã bật âm thanh mô phỏng':'Đã tắt âm thanh mô phỏng',soundEnabled?'Chạm màn hình tủ để thử âm báo cữ mẫu.':'Bạn có thể chạm loa trên tủ để bật lại.');updateModel();if(soundEnabled)sceneApi?.playTone('reminder');}
function reset(){state='explore';openDrawer=0;message('Sẵn sàng khám phá','Chạm ngăn để mở, màn hình để nhắc cữ hoặc loa để bật âm thanh.');updateModel();}
document.querySelectorAll('[data-drawer]').forEach(b=>b.addEventListener('click',()=>open(Number(b.dataset.drawer))));document.querySelector('#start').addEventListener('click',start);document.querySelector('#reset').addEventListener('click',reset);document.querySelector('#speaker-toggle').addEventListener('click',toggleSound);
document.querySelector('#overdue').addEventListener('click',()=>{if(!['reminder','wrong'].includes(state))return;state='overdue';openDrawer=0;message('Chưa ghi nhận mở ngăn','Đã quá thời gian chờ trong mô phỏng; thông báo chỉ là giả lập.');updateModel();});
document.querySelector('#offline').addEventListener('click',()=>{if(state!=='overdue')return;state='offline';message('Không gửi được (mô phỏng)','Mạng giả lập bị ngắt. Không có thông báo thực nào được gửi.');updateModel();});sync();
try {
 const wrap=document.querySelector('#canvas-wrap');
 sceneApi=createCabinetModel(wrap,{onDrawer:open,onStart:start,onSpeaker:toggleSound,onHotspotMove:point=>{const hint=document.querySelector('#scene-hotspot');hint.style.left=`${point.x}%`;hint.style.top=`${point.y}%`;hint.style.visibility=point.visible?'visible':'hidden';},onModeChange:focused=>{
 document.querySelector('#scene-hotspot').hidden=focused;document.querySelector('#enter-cabinet').hidden=focused;document.querySelector('#back-room').hidden=!focused;
 document.querySelector('.stage').classList.toggle('focused',focused);
 document.querySelector('#scene-hint').textContent=focused?'Chạm ngăn, màn hình hoặc loa trên tủ.':'Kéo để xoay phòng, chạm tủ thuốc trên tường để khám phá.';
 if(focused)message('Đã chọn tủ thuốc','Chạm ngăn, màn hình hoặc loa để trải nghiệm.');else message('Sẵn sàng khám phá','Chọn tủ thuốc để bắt đầu.');
 }});updateModel();
 document.querySelector('#enter-cabinet').addEventListener('click',()=>sceneApi.enter());document.querySelector('#scene-hotspot').addEventListener('click',()=>sceneApi.enter());
 document.querySelector('#back-room').addEventListener('click',()=>sceneApi.exit());
 document.querySelector('#reset-view').addEventListener('click',()=>sceneApi.resetView());document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>sceneApi.rotate(b.dataset.view)));
 window.addEventListener('pagehide',event=>{if(!event.persisted)sceneApi?.dispose();},{once:true});
} catch(error){console.error('3D unavailable:',error);document.querySelector('#fallback').hidden=false;document.querySelector('#reset-view').disabled=true;document.querySelectorAll('[data-view]').forEach(x=>x.disabled=true);document.querySelector('details').open=true;document.querySelector('#enter-cabinet').hidden=true;document.querySelector('#scene-hotspot').hidden=true;}
const revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');revealObserver.unobserve(entry.target);}});},{threshold:.15});
document.querySelectorAll('.principle-intro, .steps article, .survey-copy, .survey-panel').forEach(element=>revealObserver.observe(element));
