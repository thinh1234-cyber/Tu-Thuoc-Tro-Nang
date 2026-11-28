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
const chapters=[['01 / 03','Một chiếc tủ,<br>ba ngăn theo cữ.','Người thân chuẩn bị từng ngăn trước. Bạn có thể xoay và chạm trực tiếp vào tủ để khám phá.'],['02 / 03','Một tín hiệu<br>đến đúng lúc.','Chạm màn hình tủ để thử nhắc cữ mẫu; chạm loa để bật âm thanh mô phỏng.'],['03 / 03','Theo dõi thao tác,<br>giữ nguyên giới hạn.','Mở ngăn chỉ ghi nhận thao tác. Đây không phải bằng chứng người dùng đã uống thuốc.']];
const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){const i=Number(entry.target.dataset.chapter);document.querySelector('#chapter-number').textContent=chapters[i][0];document.querySelector('#chapter-title').innerHTML=chapters[i][1];document.querySelector('#chapter-text').textContent=chapters[i][2];document.querySelectorAll('.chapter-dots i').forEach((x,n)=>x.classList.toggle('active',n===i));}}},{rootMargin:'-40% 0px -40% 0px',threshold:0});document.querySelectorAll('[data-chapter]').forEach(x=>observer.observe(x));
try {
 const wrap=document.querySelector('#canvas-wrap');
 sceneApi=createCabinetModel(wrap,{onDrawer:open,onStart:start,onSpeaker:toggleSound});updateModel();
 const canvas=wrap.querySelector('canvas');const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function scrollReveal(){const box=document.querySelector('.experience').getBoundingClientRect();const progress=Math.max(0,Math.min(1,-box.top/(window.innerHeight*.65)));canvas.style.opacity=String(reduced?1:.45+progress*.55);canvas.style.transform=reduced?'none':`scale(${.88+progress*.12})`;}
 window.addEventListener('scroll',scrollReveal,{passive:true});scrollReveal();
 document.querySelector('#reset-view').addEventListener('click',()=>sceneApi.resetView());document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>sceneApi.rotate(b.dataset.view)));
 window.addEventListener('pagehide',()=>{window.removeEventListener('scroll',scrollReveal);sceneApi?.dispose();},{once:true});
} catch(error){console.error('3D unavailable:',error);document.querySelector('#fallback').hidden=false;document.querySelector('#reset-view').disabled=true;document.querySelectorAll('[data-view]').forEach(x=>x.disabled=true);document.querySelector('details').open=true;}
