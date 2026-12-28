(()=>{
'use strict';
const root=document.getElementById('app');
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function request(path,method='GET',payload,keepalive=false){
 const response=await fetch(path,{method,credentials:'same-origin',headers:payload===undefined?{}:{'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload),keepalive});
 let data;try{data=await response.json()}catch{throw new Error('Máy chủ trả về dữ liệu không hợp lệ.')}
 if(!response.ok){const e=new Error(data.error||'Yêu cầu thất bại.');e.status=response.status;throw e}
 return data;
}
let tail=Promise.resolve(), pending=0, syncError=false, lastProgress=null;
function setStatus(){
 const el=document.getElementById('sync-status');if(!el)return;
 el.textContent=document.documentElement.lang==='en'?(syncError?'Sync failed':pending?'Saving…':'Synced'):(syncError?'Lỗi đồng bộ':pending?'Đang lưu…':'Đã đồng bộ');
 el.classList.toggle('sync-failed',syncError);el.classList.toggle('sync-saving',!syncError&&pending>0);
}
function queue(work){
 pending++;setStatus();
 const result=tail.then(work);
 tail=result.catch(()=>{}).finally(()=>{pending--;setStatus()});
 return result.then(value=>{syncError=false;setStatus();return value},e=>{syncError=true;setStatus();throw e});
}
const API={
 user:null,initial:null,request,
 saveProgress(state){
  const keys=['lang','selected','courseVersion','lessons','courseRead','courseLab','flash','notes','plan','lessonActivity','studioSteps','studioResume'];
  lastProgress=Object.fromEntries(keys.map(k=>[k,state[k]]));
  const copy=JSON.parse(JSON.stringify(lastProgress));
  return queue(()=>request('/api/progress','PUT',copy,JSON.stringify(copy).length<30000));
 },
 answer(questionId,choice){return queue(()=>request('/api/answer','POST',{questionId,choice},true))},
 submitQuiz(payload){return queue(()=>request('/api/quiz/submit','POST',payload))},
 retry(){return lastProgress?queue(()=>request('/api/progress','PUT',lastProgress)):Promise.resolve()},
 async logout(){await tail;await request('/api/logout','POST',{});location.reload()},
 status:setStatus
};
window.HubAPI=API;
let mode='login',busy=false,authLang='vi';
function authScreen(message=''){
 const english=authLang==='en',t=(vi,en)=>escape(english?en:vi),register=mode==='register';
 document.documentElement.lang=authLang;
 root.innerHTML='<div class="auth-shell"><div class="auth-intro"><div class="auth-brand"><span class="brandmark">✓</span> CertHub</div><div><h1>'+t('Học chứng chỉ IT.','Study IT certifications.')+'<br>'+t('Thực hành để hiểu.','Practice to understand.')+'</h1><p>'+t('Học, thực hành và phát triển kỹ năng chuyên môn bằng tiếng Anh và tiếng Việt.','Learn, practice and build technical skills in English and Vietnamese.')+'</p><div class="auth-features"><div><b>26</b><span>'+t('Lộ trình chứng chỉ','Certification paths')+'</span></div><div><b>488+</b><span>'+t('Câu hỏi thực hành','Practice questions')+'</span></div><div><b>EN / VI</b><span>'+t('Học song ngữ','Bilingual learning')+'</span></div></div></div><p class="auth-foot">'+t('Dữ liệu học tập lưu trong tài khoản cá nhân trên máy chủ CertHub.','Your learning progress is saved to your personal account on the CertHub server.')+'</p></div><div class="auth-form-wrap"><div class="auth-form-card"><div class="auth-language seg"><button id="auth-vi" class="'+(!english?'active':'')+'">VI</button><button id="auth-en" class="'+(english?'active':'')+'">EN</button></div><div class="auth-title"><h2>'+(register?t('Tạo tài khoản','Create account'):t('Đăng nhập','Sign in'))+'</h2><p>'+(register?t('Bắt đầu lộ trình học của bạn.','Start your learning path.'):t('Tiếp tục tiến độ học tập của bạn.','Continue your learning progress.'))+'</p></div><form id="auth-form">'+(register?'<div class="field"><label for="auth-name">'+t('Họ và tên','Full name')+'</label><input id="auth-name" name="name" autocomplete="name" required maxlength="80" placeholder="'+t('Tên của bạn','Your name')+'"></div>':'')+'<div class="field"><label for="auth-email">Email</label><input id="auth-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com"></div><div class="field"><label for="auth-password">'+t('Mật khẩu','Password')+'</label><input id="auth-password" name="password" type="password" autocomplete="'+(register?'new-password':'current-password')+'" required '+(register?'minlength="8"':'')+' maxlength="128" placeholder="••••••••"></div>'+(message?'<div class="auth-error" role="alert">'+escape(message)+'</div>':'')+'<button class="btn auth-submit" type="submit" '+(busy?'disabled':'')+'>'+(busy?t('Đang xử lý…','Please wait…'):register?t('Tạo tài khoản','Create account'):t('Đăng nhập','Sign in'))+'</button></form><div class="auth-switch">'+(register?t('Đã có tài khoản?','Already have an account?'):t('Chưa có tài khoản?','No account yet?'))+' <button id="auth-switch" class="btn ghost">'+(register?t('Đăng nhập','Sign in'):t('Đăng ký','Register'))+'</button></div>'+(register?'<p class="footer-note">'+t('Tài khoản đầu tiên trên máy chủ local trở thành quản trị viên. Mật khẩu không lưu dạng văn bản.','The first account on the local server becomes the administrator. Passwords are not stored as plaintext.')+'</p>':'')+'</div></div></div>';
 for(const l of ['vi','en'])document.getElementById('auth-'+l).addEventListener('click',()=>{if(!busy){authLang=l;authScreen()}});
 document.getElementById('auth-switch').addEventListener('click',()=>{if(!busy){mode=register?'login':'register';authScreen()}});
 document.getElementById('auth-form').addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;const values=Object.fromEntries(new FormData(e.target));
  busy=true;const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;btn.textContent=english?'Please wait…':'Đang xử lý…';
  try{await request(register?'/api/register':'/api/login','POST',values);if(register)await request('/api/progress','PUT',{lang:authLang,selected:'ccna'});await start()}catch(e){busy=false;authScreen(e.message)}
 });
}
async function start(){
 try{
  const boot=await request('/api/bootstrap');API.user=boot.user;API.initial=boot.progress;window.CERTS=boot.certifications;
  const script=document.createElement('script');script.src='/app.js';script.onerror=()=>{root.innerHTML='<div class="boot-loading">Không thể tải giao diện. Hãy tải lại trang.</div>'};document.body.appendChild(script);
 }catch(e){if(e.status===401){busy=false;authScreen();return}throw e}
}
start().catch(e=>{root.innerHTML='<div class="boot-loading"><h2>Không kết nối được máy chủ</h2><p>'+escape(e.message)+'</p><p>Kiểm tra server CertHub và mở lại địa chỉ localhost.</p></div>'});
})();
