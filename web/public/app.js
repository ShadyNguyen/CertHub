(()=>{
'use strict';
const root=document.getElementById('app');
const defaults={lang:'both',selected:'ccna',lessons:{},courseRead:{},courseLab:{},lessonActivity:{},studioSteps:{},studioResume:{},courseVersion:'v2',answers:{},flash:{},history:[],notes:{},plan:null};
let data;
data={...defaults,...(window.HubAPI.initial||{})};
let courseLessonId=null,courseSolution=false,scheduleOpen=false;
let studioView=null;
let studioUnitId=null,studioTab='learn',studioConcept=0,studioCheck=0,studioChoice=null,studioChecked=false,studioSim={},studioCLI={},studioHint=false,studioModelOpen=true,labChoice=null;
let bankCert='all',bankTopic='all',bankQuery='',bankPage=0,questionLimit='all';
let page='dashboard',filter='All',query='',certId=data.selected,quiz=null,flashIndex=0,flashFlipped=false,flashCert='all',flashMode='all',mobileOpen=false,toastTimer=null,timer=null;
const C=id=>CERTS.find(c=>c.id===id)||CERTS[0];
const allQuestions=CERTS.flatMap(c=>c.questions);
function persist(){window.HubAPI.saveProgress(data).catch(()=>toast(tr('Không thể đồng bộ tiến độ. Nhấn trạng thái đồng bộ để thử lại.','Progress sync failed. Click sync status to retry.')))}
function esc(value){return String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))}
function tr(vi,en){return esc(data.lang==='en'?en:vi)}
function val(x){return esc(data.lang==='en'?x.en:x.vi)}
function title(vi,en){return '<h1>'+tr(vi,en)+'</h1>'+(data.lang==='both'&&vi!==en?'<p class="sub">'+esc(en)+'</p>':'')}
function pair(x){if(data.lang==='both')return '<div class="bilingual"><div class="lang-block"><div class="lang-label">ENGLISH</div><p>'+esc(x.en)+'</p></div><div class="lang-block"><div class="lang-label">TIẾNG VIỆT</div><p>'+esc(x.vi)+'</p></div></div>';return '<p>'+val(x)+'</p>'}
function opt(x){if(data.lang==='both'&&x.vi!==x.en)return esc(x.en)+'<small>'+esc(x.vi)+'</small>';return val(x)}
const nav=[
['dashboard','◉','Tổng quan','Overview'],
['catalog','▤','Chứng chỉ','Certifications'],
['plan','▦','Lộ trình học','Study path'],
['studio','▣','Khu học tập','Learning studio'],
['practice','✎','Luyện câu hỏi','Practice questions'],
['bank','▦','Ngân hàng câu hỏi','Question bank'],
['exams','◷','Thi thử','Mock exams'],
['flashcards','▣','Flashcards','Flashcards'],
['mistakes','↺','Ôn câu sai','Review mistakes'],
['notes','☷','Ghi chú','My notes'],
['history','▥','Kết quả học tập','Learning history']
];
if(window.HubAPI.user.role==='admin')nav.push(['admin','⚙','Quản trị nội dung','Content studio']);
function icon(c){return '<div class="cert-icon" style="background:'+c.bg+';color:'+c.color+'">'+esc(c.symbol)+'</div>'}
function statIcon(symbol,bg,color){return '<div class="stat-icon" style="background:'+bg+';color:'+color+'">'+symbol+'</div>'}
function lessonCount(c){return c.curriculum?c.curriculum.lessons.length:c.lessons.length}
function readCount(c){return c.curriculum?c.curriculum.lessons.filter(l=>data.courseRead[l.id]).length:c.lessons.filter((_,i)=>data.lessons[c.id+'-'+i]).length}
function progress(c){const units=Studio.units(c,courseVersion()).filter(u=>!u.supplement);return units.length?Math.round(units.filter(u=>!pathPhase(u,c)).length/units.length*100):0}
function getStats(){const ans=allQuestions.map(q=>data.answers[q.id]).filter(Boolean);return {lessons:CERTS.reduce((a,c)=>a+readCount(c),0),answered:ans.length,correct:ans.filter(a=>a.correct).length,wrong:ans.filter(a=>!a.correct).length,known:Object.values(data.flash).filter(Boolean).length,completed: CERTS.filter(c=>progress(c)===100).length}}
function bar(p){return '<div class="bar"><span style="width:'+Math.max(0,Math.min(100,p))+'%"></span></div>'}
function btn(v,e,act,cls='',attr=''){return '<button class="btn '+cls+'" data-action="'+act+'" '+attr+'>'+tr(v,e)+'</button>'}
function head(vi,en,subVi,subEn,action=''){return '<div class="pagehead"><div>'+title(vi,en)+(subVi?'<p class="sub">'+tr(subVi,subEn)+'</p>':'')+'</div>'+action+'</div>'}
function section(v,e,extra='',sv='',se=''){return '<div class="section-title"><div><h2>'+tr(v,e)+'</h2>'+(sv?'<div class="desc">'+tr(sv,se)+'</div>':'')+'</div>'+extra+'</div>'}
let ccnaExamVersion = new Date() < new Date('2027-02-03T00:00:00') ? 'v1' : 'v2';
let practical = null;

function examPlan(c, limit, version) {
 const profile = c.examProfile;
 const versioned = !!profile?.weights?.[version];
 const pool = versioned ? c.questions.filter(q => q[version]?.length) : c.questions;
 const capacity = profile?.maxQuestions ?? pool.length;
 const count = Math.min(pool.length, capacity, limit==='all' ? capacity : Number(limit));
 const minutes = !profile ? count : limit==='all' ? profile.minutes : Math.ceil(profile.minutes*count/Math.max(1,capacity));
 return {pool,count,minutes,weights:versioned ? profile.weights[version] : profile?.weights,version:versioned ? version : null};
}

function examQuestions(c, plan) {
 if (!plan.weights) return shuffled(plan.pool).slice(0,plan.count);
 const buckets=plan.weights.map(()=>[]);
 const uncategorized=[];
 for (const q of shuffled(plan.pool)) {
  const code=plan.version ? q[plan.version][0] : q.objective;
  const group=code ? Number(code.split('.')[0])-1 : c.examProfile.topics?.[q.topic];
  (buckets[group] ?? uncategorized).push(q);
 }
 const used=buckets.map(()=>0);
 const selected=[];
 while (selected.length < plan.count) {
  const step=selected.length+1;
  const next=buckets.reduce((best,bucket,i)=>{
   if (!bucket.length) return best;
   const need=step*plan.weights[i]/100-used[i];
   return best<0 || need>step*plan.weights[best]/100-used[best] ? i : best;
  },-1);
  if (next<0) {
   selected.push(...uncategorized.slice(0,plan.count-selected.length));
   break;
  }
  selected.push(buckets[next].pop());
  used[next]++;
 }
 return selected;
}

function certCard(c,mode='study') {
 const p=progress(c);
 const plan=mode==='exam' ? examPlan(c,questionLimit,ccnaExamVersion) : null;
 const practicalOnly=!!c.handsOn?.minutes;
 const attr='data-id="'+c.id+'"';
 const versionPicker=plan?.version ? '<label for="ccna-exam-version">'+tr('Phiên bản CCNA','CCNA version')+'</label> <select id="ccna-exam-version">'+Object.entries(c.curriculum.versions).map(([key,v])=>'<option value="'+key+'"'+(key===plan.version?' selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select>' : '';
 const counts=mode==='study'
  ? '<div><div class="progress-label"><span>'+tr('Tiến độ','Progress')+'</span><b>'+p+'%</b></div>'+bar(p)+'</div>'
  : '<div class="chips"><span class="chip">'+(plan&&practicalOnly ? c.handsOn.tasks.length+' '+tr('nhiệm vụ','tasks') : (plan?.count??c.questions.length)+' '+tr('câu luyện tập','practice questions'))+'</span>'+
   (plan?'<span class="chip">'+(practicalOnly?c.handsOn.minutes:plan.minutes)+' '+tr('phút','min')+'</span>':'')+'</div>';
 const action=mode==='study' ? btn('Xem lộ trình','View path','open-path','',attr)
  : mode==='practice' ? btn('Luyện ngay','Practice now','start-practice','',attr)
  : practicalOnly ? btn('Bắt đầu đề thực hành','Start practical mock','start-practical','',attr)
  : btn('Thi thử','Start exam','start-exam','',attr);
 const extra=plan&&c.handsOn&&!practicalOnly ? btn('Bài tập tình huống','Scenario tasks','start-practical','secondary',attr) : '';
 const smaller=plan&&c.examProfile?.maxQuestions>plan.pool.length
  ? '<small>'+tr('Ngân hàng hiện có','Current bank')+' '+plan.pool.length+' / '+c.examProfile.maxQuestions+' '+tr('câu tối đa','maximum questions')+'</small>' : '';
 return '<article class="cert-card"><div class="cert-top">'+icon(c)+'<div class="cert-info"><div class="cert-code">'+esc(c.code)+' · '+esc(c.vendor)+'</div><h3>'+esc(c.name)+'</h3></div></div>'+
 '<div class="chips"><span class="chip blue">'+esc(c.category)+'</span><span class="chip">'+val(c.level)+'</span>'+(c.curriculum?'<span class="chip green">'+tr('Giáo trình chuyên sâu','Detailed curriculum')+'</span>':'')+'</div><p>'+val(c.desc)+'</p>'+versionPicker+counts+smaller+
 '<div class="cert-bottom"><small>'+(mode==='study'?lessonCount(c)+' '+tr('bài học','lessons')+' · '+c.questions.length+' '+tr('câu hỏi','questions'):tr('Bài luyện tự biên soạn','Original practice'))+'</small>'+action+'</div>'+extra+'</article>';
}
function quick(symbol,vi,en,sv,se,target,bg='#eaf1ff',col='#2563eb'){return '<button class="action-tile" data-page="'+target+'">'+statIcon(symbol,bg,col)+'<div class="txt"><strong>'+tr(vi,en)+'</strong><small>'+tr(sv,se)+'</small></div></button>'}
function renderDashboard(){const s=getStats(),active=C(data.selected),p=progress(active),acc=s.answered?Math.round(s.correct/s.answered*100):0;return '<div class="hero"><div class="copy"><div class="eyebrow">'+tr('LỘ TRÌNH HỌC CÁ NHÂN','YOUR PERSONAL LEARNING PATH')+'</div><h1>'+tr('Chinh phục chứng chỉ IT','Master your IT certifications')+'</h1><p>'+tr('Học kiến thức chuyên môn bằng Anh–Việt, luyện tập mỗi ngày và chuẩn bị tự tin hơn cho kỳ thi chứng chỉ.','Study technical concepts in English and Vietnamese, practice daily, and prepare confidently for certification exams.')+'</p>'+btn('Xem lộ trình '+active.code,'View '+active.code+' study path','open-path','light','data-id="'+active.id+'"')+'</div><div class="hero-visual" aria-hidden="true"><div class="visual-card"><b>'+esc(active.code)+' · '+tr('Học tập','Learning')+'</b><div class="bar"><span style="width:85%"></span></div><div class="bar"><span style="width:65%"></span></div><div class="bar"><span style="width:45%"></span></div></div><div class="visual-check">✓</div><div class="visual-float">EN / VI</div></div></div><div class="stats"><div class="stat">'+statIcon('▤','#eaf1ff','#2563eb')+'<div><strong>'+s.lessons+'/'+CERTS.reduce((a,c)=>a+lessonCount(c),0)+'</strong><label>'+tr('Bài đã học lý thuyết','Lessons studied')+'</label></div></div><div class="stat">'+statIcon('✎','#ecfdf5','#059669')+'<div><strong>'+s.answered+'</strong><label>'+tr('Câu đã luyện','Questions practiced')+'</label></div></div><div class="stat">'+statIcon('◎','#fff5e5','#b45309')+'<div><strong>'+(s.answered?acc+'%':'—')+'</strong><label>'+tr('Độ chính xác gần nhất','Latest answer accuracy')+'</label></div></div><div class="stat">'+statIcon('▣','#f3edff','#7c3aed')+'<div><strong>'+s.known+'</strong><label>'+tr('Flashcard đã nhớ','Flashcards mastered')+'</label></div></div></div>'+section('Lộ trình chứng chỉ','Certification paths',btn('Xem tất cả','View all','navigate','ghost','data-target="catalog"'),CERTS.length+' chứng chỉ · '+allQuestions.length+' câu luyện tập',CERTS.length+' certifications · '+allQuestions.length+' practice questions')+'<div class="cert-grid">'+[C(data.selected),...CERTS.filter(c=>c.id!==data.selected)].slice(0,6).map(c=>certCard(c)).join('')+'</div><div class="two-col"><div class="card">'+section('Luyện tập hôm nay','Practice today')+quick('✎','Luyện câu hỏi','Practice questions','Câu hỏi Anh–Việt và giải thích đáp án','Bilingual questions and answer explanations','practice')+quick('▣','Không gian học tập','Learning studio','Học từng khái niệm, mô phỏng, thực hành và kiểm tra','Learn concepts, simulate, practice and check','studio','#e1f2ff','#0875a5')+quick('▦','Ngân hàng câu hỏi','Question bank',allQuestions.length+' câu hỏi · '+CERTS.length+' chứng chỉ',allQuestions.length+' questions · '+CERTS.length+' certifications','bank','#e8e7ff','#6941c6')+quick('◷','Thi thử ngắn','Mini mock exam','Làm bài có thời gian, xem điểm sau khi nộp','Timed practice with a score after submission','exams','#fff3df','#b45309')+quick('↺','Ôn lại câu sai','Review mistakes',s.wrong+' '+(data.lang==='en'?'questions to revisit':'câu cần luyện lại'),s.wrong+' questions to revisit','mistakes','#fee2e2','#b91c1c')+'</div><div class="card">'+section('Chứng chỉ đang học','Current certification')+'<div class="cert-top" style="margin:16px 0">'+icon(active)+'<div><h3>'+esc(active.name)+'</h3><small>'+esc(active.code)+'</small></div></div><div class="progress-label"><span>'+tr('Tiến độ','Progress')+'</span><b>'+p+'%</b></div>'+bar(p)+'<p class="sub" style="font-size:14px;margin-bottom:16px">'+tr('Một bài hoàn thành khi đã học, thực hành và trả lời đúng các câu kiểm tra hiện có.','A lesson is complete after studying, practicing, and answering its available checks correctly.')+'</p>'+btn('Xem bước tiếp theo','See your next step','open-path','','data-id="'+active.id+'"')+'</div></div><p class="footer-note">'+tr('CertHub là công cụ tự học độc lập. Không phải nền tảng tổ chức thi chính thức; câu hỏi luyện tập không phải đề thi thật.','CertHub is an independent study tool, not an official exam provider. Practice questions are not actual exam questions.')+'</p>'}
function renderCatalog(mode='study'){let labels={study:['Danh mục chứng chỉ','Certification library','Chọn lộ trình học và kiến thức cần ôn.','Choose your study path and topics.'],practice:['Luyện câu hỏi','Practice questions','Luyện từng câu với phản hồi và giải thích ngay.','Practice at your pace with immediate feedback.'],exam:['Thi thử','Mock exams','Chọn lượt luyện ngắn hoặc toàn bộ ngân hàng. Lượt toàn bộ dùng thời lượng đề thật khi chứng chỉ có cấu hình. Bài tập tình huống có lời giải tự đối chiếu.','Choose a short session or the full bank. The full bank uses official time limits for configured certifications. Scenario tasks include self-review solutions.']};const [vi,en,sv,se]=labels[mode];let categories=['All',...new Set(CERTS.map(c=>c.category))], visible=CERTS.filter(c=>(filter==='All'||c.category===filter)&&(!query||[c.name,c.code,c.vendor,c.category,c.desc.vi,c.desc.en].join(' ').toLowerCase().includes(query.toLowerCase())));return head(vi,en,sv,se)+(mode!=='study'?'<div class="card bank-setup"><div><strong>'+tr('Số lượng câu mỗi lượt','Questions per session')+'</strong><small>'+tr('Câu hỏi được lấy theo tỉ trọng lĩnh vực khi có dữ liệu ánh xạ.','Questions follow published domain weights where topic mapping is available.')+'</small></div><select id="question-limit" aria-label="'+tr('Số câu','Question count')+'">'+[['5','5'],['10','10'],['15','15'],['20','20'],['all',tr('Toàn bộ ngân hàng','Full bank')]].map(([v,l])=>'<option value="'+v+'" '+(v===questionLimit?'selected':'')+'>'+l+'</option>').join('')+'</select></div>':'')+(query?'<p class="sub" style="margin:0 0 14px">'+tr('Kết quả tìm kiếm:','Search results:')+' <b>'+esc(query)+'</b> '+btn('Xóa','Clear','clear-search','ghost')+'</p>':'')+'<div class="filterbar">'+categories.map(x=>'<button class="'+(x===filter?'active':'')+'" data-filter="'+x+'">'+(x==='All'?tr('Tất cả','All'):x)+'</button>').join('')+'</div>'+(visible.length?'<div class="cert-grid">'+visible.map(c=>certCard(c,mode)).join('')+'</div>':'<div class="card empty"><h3>'+tr('Không tìm thấy chứng chỉ','No certifications found')+'</h3><p>'+tr('Thử từ khóa khác hoặc chọn tất cả danh mục.','Try another keyword or select all categories.')+'</p></div>')}
function renderStudy(){const c=C(certId),p=progress(c);if(c.curriculum)return renderCourse();return head('Lộ trình học','Study path','','','<button class="btn secondary" data-page="catalog">'+tr('Về danh mục','Back to library')+'</button>')+'<div class="card"><div class="study-header">'+icon(c)+'<div><div class="cert-code">'+esc(c.vendor)+' · '+esc(c.code)+'</div><h1>'+esc(c.name)+'</h1><p class="sub">'+val(c.desc)+'</p></div></div><div class="study-actions">'+btn('Luyện '+c.questions.length+' câu','Practice '+c.questions.length+' questions','start-practice','','data-id="'+c.id+'"')+btn('Thi thử','Mock exam','start-exam','secondary','data-id="'+c.id+'"')+btn('Flashcards','Flashcards','open-flash','secondary','data-id="'+c.id+'"')+'</div><div style="margin-top:22px"><div class="progress-label"><span>'+tr('Tiến độ lộ trình','Path progress')+'</span><b>'+p+'%</b></div>'+bar(p)+'</div></div><div class="two-col sectiongap"><div class="card">'+section('Bài học nhập môn','Introductory lessons')+'<div class="course-warning">'+tr('Lộ trình này đang ở mức ôn tập nền tảng và chưa được xây dựng đầy đủ theo từng mục tiêu thi chính thức.','This path contains introductory review material and is not yet mapped to all official exam objectives.')+'</div>'+c.lessons.map((l,i)=>'<article class="lesson"><div class="lesson-title"><h3>'+val(l.title)+(data.lang==='both'?'<small style="display:block;margin-top:4px;font-weight:500">'+esc(l.title.en)+'</small>':'')+'</h3><button class="btn '+(data.lessons[c.id+'-'+i]?'secondary':'ghost')+'" data-action="toggle-lesson" data-id="'+c.id+'-'+i+'">'+(data.lessons[c.id+'-'+i]?tr('✓ Đã học','✓ Completed'):tr('Đánh dấu đã học','Mark completed'))+'</button></div><div style="margin-top:13px">'+pair(l.body)+'</div><div style="margin-top:10px">'+btn('Luyện chủ đề','Practice topic','start-topic','ghost','data-id="'+c.id+'" data-topic="'+i+'"')+'</div></article>').join('')+'</div><div><div class="card">'+section('Tài liệu chính thức','Official resources')+'<p class="sub">'+tr('Đọc mục tiêu và tài liệu từ đơn vị cấp chứng chỉ trước khi đăng ký thi.','Review objectives and resources from the certification provider before registering.')+'</p><div class="linklist"><a target="_blank" rel="noopener noreferrer" href="'+c.source+'">'+esc(c.vendor)+' · '+tr('Thông tin chứng chỉ','Certification information')+'</a></div><p class="footer-note">'+tr('Nội dung trên CertHub chỉ là kiến thức khởi đầu; phạm vi thi có thể thay đổi.','CertHub content is an introductory starting point; exam scope may change.')+'</p></div><div class="card">'+section('Ghi chú của bạn','Your notes')+'<p class="sub">'+tr('Lưu thuật ngữ hoặc những nội dung cần xem lại.','Save key terms and areas to revisit.')+'</p><div class="action-row" style="margin-top:14px">'+btn('Mở ghi chú','Open notes','open-notes','secondary','data-id="'+c.id+'"')+'</div></div></div></div>'}
function shuffled(array){const a=array.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function openQuiz(ids,mode='practice',label='',minutes=null){if(!ids.length){toast(tr('Không có câu hỏi để luyện.','No questions to practice.'));return}let questions=shuffled(ids.map(id=>allQuestions.find(q=>q.id===id)).filter(Boolean)).map(q=>{let order=shuffled(q.options.map((_,i)=>i));return {...q,options:order.map(i=>q.options[i]),original:order,correct:order.indexOf(q.correct)}});quiz={questions,mode,label,index:0,answers:{},checked:{},start:Date.now(),deadline:Date.now()+(minutes??questions.length)*60000,minutes,finished:false,flagged:new Set(),id:(window.crypto?.randomUUID?.()||('quiz-'+Date.now()+'-'+Math.random().toString(36).slice(2)))};page='quiz';render();clearInterval(timer);if(mode==='exam')timer=setInterval(updateTimer,1000)}
function startCert(id,mode,topic) {
 const c=C(id);
 if (mode==='exam'&&c.handsOn?.minutes) return startPractical(id);
 data.selected=id;
 persist();
 if (mode==='exam') {
  const plan=examPlan(c,questionLimit,ccnaExamVersion);
  const version=plan.version ? ' · '+c.curriculum.versions[plan.version].name : '';
  openQuiz(examQuestions(c,plan).map(q=>q.id),mode,c.name+version,plan.minutes);
  return;
 }
 let ids=shuffled(c.questions.filter(q=>topic==null||q.topic===topic).map(q=>q.id));
 if (topic==null&&questionLimit!=='all') ids=ids.slice(0,Number(questionLimit));
 openQuiz(ids,mode,c.name);
}

function startPractical(id) {
 const cert=C(id);
 if (!cert?.handsOn?.tasks.length) return;
 clearInterval(timer);
 practical={cert, finished:false, expired:false, checked:new Set(), deadline:cert.handsOn.minutes ? Date.now()+cert.handsOn.minutes*60000 : null};
 page='practical';
 render();
 window.scrollTo({top:0,behavior:'instant'});
 if (practical.deadline) timer=setInterval(updatePracticalTimer,1000);
}

function updatePracticalTimer() {
 if (page!=='practical'||!practical||practical.finished) return clearInterval(timer);
 const seconds=Math.max(0,Math.ceil((practical.deadline-Date.now())/1000));
 if (!seconds) {
  practical.expired=true;
  return finishPractical();
 }
 const clock=document.getElementById('practical-timer');
 if (clock) clock.textContent=formatTime(seconds);
}

function finishPractical() {
 clearInterval(timer);
 practical.finished=true;
 render();
 window.scrollTo({top:0,behavior:'instant'});
}

function renderPractical() {
 if (!practical) return renderCatalog('exam');
 const {cert,finished,expired,checked,deadline}=practical;
 const {tasks,setup}=cert.handsOn;
 const timerText=!finished&&deadline ? '<span id="practical-timer" class="timer">'+formatTime(Math.max(0,Math.ceil((deadline-Date.now())/1000)))+'</span>' : '';
 const status=finished
  ? '<strong>'+tr(expired?'Hết giờ · ':'Đã kết thúc · ',expired?'Time expired · ':'Finished · ')+checked.size+'/'+tasks.length+' '+tr('nhiệm vụ tự đánh dấu','tasks self-marked')+'</strong>'
  : '<span>'+checked.size+'/'+tasks.length+' '+tr('nhiệm vụ đã đánh dấu','tasks marked')+'</span>';
 return '<div class="query-wrap">'+head('Đề thực hành','Practical mock',cert.name,cert.name,btn('Về danh sách đề','Back to exams','navigate','secondary','data-target="exams"'))+
 '<div class="card"><div class="quiz-head">'+status+timerText+'</div>'+
 (setup?'<p>'+val(setup)+'</p>':'')+'<p>'+tr('Thực hiện trong môi trường lab. Tự đánh dấu nhiệm vụ đã làm và xem lời giải sau khi kết thúc.','Use a lab environment. Mark completed tasks and review the solutions after finishing.')+'</p>'+
 tasks.map((task,index)=>'<article class="studio-task sectiongap"><h3>'+(index+1)+'. '+val(task.title)+'</h3><p>'+val(task.task)+'</p>'+
 (finished?'<details><summary>'+tr('Xem lời giải','Review solution')+'</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+val(task.answer)+'</pre></details>'
 : '<label><input type="checkbox" data-practical-task="'+index+'" '+(checked.has(index)?'checked':'')+'> '+tr('Đã thực hiện','Done')+'</label>')+'</article>').join('')+
 (finished?'':'<div class="action-row sectiongap">'+btn('Kết thúc và đối chiếu','Finish and review','finish-practical')+'</div>')+'</div></div>';
}
function timeleft(){return Math.max(0,Math.ceil((quiz.deadline-Date.now())/1000))}
function formatTime(s){return Math.floor(s/60).toString().padStart(2,'0')+':'+(s%60).toString().padStart(2,'0')}
function updateTimer(){if(!quiz||quiz.mode!=='exam'||quiz.finished){clearInterval(timer);return}const left=timeleft(), el=document.getElementById('timer');if(el){el.textContent=formatTime(left);el.classList.toggle('low',left<60)}if(left===0)finishQuiz()}
function record(q,option){if(option==null)return;data.answers[q.id]={correct:option===q.correct,option:q.original[option],at:Date.now()};window.HubAPI.answer(q.id,q.original[option]).then(r=>{data.answers[q.id]=r.answer}).catch(()=>toast(tr('Không lưu được đáp án.','Could not save answer.')))}
function examNavigator(quiz){
 const answered=Object.keys(quiz.answers).length;
 const questions=quiz.questions.map((q,i)=>{
  const done=quiz.answers[q.id]!=null, flag=quiz.flagged.has(q.id);
  const status=(done?tr("Đã trả lời","Answered"):tr("Chưa trả lời","Unanswered"))+(flag?", "+tr("Đã đánh dấu","Flagged"):"");
  return '<button class="exam-number '+(done?"answered":"")+'" aria-current="'+(i===quiz.index?"step":"false")+'" aria-label="'+tr("Câu","Question")+' '+(i+1)+', '+status+'" data-action="exam-jump" data-i="'+i+'">'+(i+1)+(flag?'<span aria-hidden="true"> ⚑</span>':"")+'</button>';
 }).join("");
 return '<nav class="exam-navigator" aria-label="'+tr("Điều hướng bài thi","Exam navigation")+'"><div class="exam-status"><strong>'+answered+'/'+quiz.questions.length+' '+tr("đã trả lời","answered")+'</strong><span>'+quiz.flagged.size+' '+tr("đã đánh dấu","flagged")+'</span></div><div class="exam-grid">'+questions+'</div></nav>';
}
function renderQuiz(){if(!quiz)return renderCatalog('practice');if(quiz.finished)return renderResult();if(quiz.saving)return '<div class="card empty"><span class="loading-spinner"></span><h3>'+tr('Đang chấm bài trên máy chủ','Grading on server')+'</h3></div>';if(quiz.saveError)return '<div class="card empty"><h3>'+tr('Chưa nộp được bài','Submission failed')+'</h3><p>'+esc(quiz.saveError)+'</p><div style="margin-top:16px">'+btn('Thử nộp lại','Retry submission','retry-submit')+'</div></div>';let q=quiz.questions[quiz.index],choice=quiz.answers[q.id],checked=!!quiz.checked[q.id],exam=quiz.mode==='exam',total=quiz.questions.length,answered=Object.keys(quiz.answers).length;const showExplain=!exam&&checked;return '<div class="query-wrap">'+head(exam?'Thi thử':'Luyện tập',exam?'Mock exam':'Practice session',quiz.label,quiz.label,btn('Thoát','Exit','quit-quiz','secondary'))+'<div class="card"><div class="quiz-head"><div class="quiz-meta"><span class="chip blue">'+esc(C(q.cert).code)+'</span><span class="chip">'+tr('Câu','Question')+' '+(quiz.index+1)+' / '+total+'</span></div>'+(exam?'<span id="timer" class="timer">'+formatTime(timeleft())+'</span>':'<small>'+answered+'/'+total+' '+tr('đã chọn','selected')+'</small>')+'</div>'+bar(answered/total*100)+(exam?examNavigator(quiz):'')+'<div class="question">'+pair(q.question)+'</div><div class="options" role="group" aria-label="'+tr('Đáp án','Answers')+'">'+q.options.map((o,i)=>{let cls=(choice===i?' selected':'')+(showExplain&&i===q.correct?' correct':'')+(showExplain&&choice===i&&i!==q.correct?' wrong':'');return '<button class="option'+cls+'" data-action="choose" data-i="'+i+'" '+(showExplain?'disabled':'')+' aria-pressed="'+(choice===i)+'"><span class="opt-letter">'+String.fromCharCode(65+i)+'</span><span class="opttext">'+opt(o)+'</span>'+(showExplain&&i===q.correct?'<b style="color:#15924f">✓</b>':showExplain&&choice===i?'<b style="color:#b91c1c">×</b>':'')+'</button>'}).join('')+'</div>'+(showExplain?'<div class="explain '+(choice===q.correct?'good':'bad')+'"><h3>'+(choice===q.correct?tr('✓ Chính xác!','✓ Correct!'):tr('✕ Chưa chính xác','✕ Not quite right'))+'</h3>'+pair(q.explanation)+'</div>':'')+'<div class="quiz-actions">'+btn('Câu trước','Previous','prev-question','secondary',quiz.index===0?'disabled':'')+(exam?(btn(quiz.flagged.has(q.id)?'Bỏ đánh dấu':'Đánh dấu xem lại',quiz.flagged.has(q.id)?'Unflag':'Flag for review','exam-flag','secondary','aria-pressed="'+quiz.flagged.has(q.id)+'"')+btn('Tiếp theo','Next','next-question','secondary',quiz.index===total-1?'disabled':'')+btn('Nộp bài','Submit exam','submit-quiz')):checked?(quiz.index===total-1?btn('Xem kết quả','View results','submit-quiz'):btn('Câu tiếp theo','Next question','next-question')):'<span class="academy-answer-hint">'+tr('Chọn đáp án để xem phản hồi','Select an answer for feedback')+'</span>')+'</div>'+(exam?'<div class="footer-note">'+tr('Đã trả lời','Answered')+' '+answered+'/'+total+' · '+tr('Đáp án sẽ hiện sau khi nộp bài.','Answers are revealed after submission.')+'</div>':'')+'</div></div>'}
async function finishQuiz(){
 if(!quiz||quiz.finished||quiz.saving)return;const run=quiz;clearInterval(timer);run.saving=true;run.saveError=null;render();
 try{
  const r=await window.HubAPI.submitQuiz({id:run.id,label:run.label,mode:run.mode,duration:Math.max(1,Math.round((Date.now()-run.start)/1000)),items:run.questions.map(q=>({id:q.id,choice:run.answers[q.id]==null?null:q.original[run.answers[q.id]]}))});
  run.score=r.correct;run.finished=true;run.saving=false;data.answers=r.progress.answers;data.history=r.progress.history;if(quiz===run)render();
 }catch(e){run.saving=false;run.saveError=e.message;if(quiz===run)render()}
}
function reviewLesson(q){
 const c=C(q.cert);
 return Studio.units(c,courseVersion()).find(u=>u.checks.includes(q.id));
}
function renderResult(){let total=quiz.questions.length,p=Math.round(quiz.score/total*100),wrong=quiz.questions.filter(q=>quiz.answers[q.id]!==q.correct);return '<div class="query-wrap">'+head(quiz.mode==='exam'?'Kết quả thi thử':'Kết quả luyện tập',quiz.mode==='exam'?'Mock exam results':'Practice results',quiz.label,quiz.label)+'<div class="card"><div class="result"><div class="score-circle" style="--percent:'+p+'%"><div>'+p+'%</div></div><h2>'+(p>=75?tr('Làm tốt lắm!','Well done!'):tr('Tiếp tục cố gắng!','Keep going!'))+'</h2><p>'+quiz.score+'/'+total+' '+tr('câu trả lời đúng','correct answers')+'</p><p class="sub">'+tr('Điểm luyện tập này không phải kết quả của kỳ thi chứng chỉ chính thức.','This practice score is not an official certification exam result.')+'</p><div class="action-row">'+btn('Luyện lại','Retry','retry-quiz')+(wrong.length?btn('Luyện câu chưa đúng','Review missed questions','retry-missed','secondary'):'')+(quiz.returnCourse?btn('Về giáo trình','Back to curriculum','return-course','secondary'):btn('Về tổng quan','Dashboard','navigate','secondary','data-target="dashboard"'))+'</div></div></div><div class="card">'+section('Xem lại câu hỏi','Review questions')+quiz.questions.map((q,i)=>{let correct=quiz.answers[q.id]===q.correct,a=quiz.answers[q.id],unit=!correct&&reviewLesson(q);return '<div class="lesson"><div class="chips"><span class="chip '+(correct?'green':'red')+'">'+(correct?tr('Đúng','Correct'):a==null?tr('Chưa trả lời','Unanswered'):tr('Sai','Incorrect'))+'</span><span class="chip">'+tr('Câu','Question')+' '+(i+1)+'</span></div><h3 style="margin:12px 0">'+val(q.question)+'</h3><p><strong>'+tr('Đáp án đúng:','Correct answer:')+'</strong> '+val(q.options[q.correct])+'</p>'+(a!=null&&!correct?'<p><strong>'+tr('Bạn đã chọn:','Your answer:')+'</strong> '+val(q.options[a])+'</p>':'')+'<div style="margin-top:12px">'+pair(q.explanation)+'</div>'+(unit?'<div class="action-row">'+btn('Ôn bài liên quan','Review related lesson','review-lesson','secondary','data-id="'+unit.id+'" data-cert="'+q.cert+'"')+'</div>':'')+'</div>'}).join('')+'</div></div>'}
function getFlash(){return CERTS.filter(c=>flashCert==='all'||c.id===flashCert).flatMap(c=>c.flashcards).filter(f=>flashMode==='all'||!data.flash[f.id])}
function selectCert(id,current,all=false){return (all?'<option value="all" '+(current==='all'?'selected':'')+'>'+tr('Tất cả chứng chỉ','All certifications')+'</option>':'')+CERTS.map(c=>'<option value="'+c.id+'" '+(c.id===current?'selected':'')+'>'+esc(c.code+' · '+c.name)+'</option>').join('')}
function renderFlash(){let arr=getFlash(),num=arr.length,known=Object.values(data.flash).filter(Boolean).length;flashIndex=Math.max(0,Math.min(flashIndex,num-1));let f=arr[flashIndex];return '<div class="query-wrap">'+head('Flashcards chuyên ngành','Technical flashcards','Ghi nhớ thuật ngữ tiếng Anh và định nghĩa song ngữ.','Memorize English technical terms with bilingual definitions.')+'<div class="card"><div class="two-col"><div class="field"><label for="flash-cert">'+tr('Chứng chỉ','Certification')+'</label><select id="flash-cert">'+selectCert('flash-cert',flashCert,true)+'</select></div><div class="field"><label for="flash-mode">'+tr('Hiển thị','Show')+'</label><select id="flash-mode"><option value="all" '+(flashMode==='all'?'selected':'')+'>'+tr('Tất cả thẻ','All cards')+'</option><option value="unlearned" '+(flashMode==='unlearned'?'selected':'')+'>'+tr('Chưa nhớ','Not mastered')+'</option></select></div></div>'+(f?'<div class="quiz-head"><span class="chip blue">'+esc(C(f.cert).code)+'</span><small>'+tr('Thẻ','Card')+' '+(flashIndex+1)+'/'+num+' · '+known+' '+tr('đã nhớ','mastered')+'</small></div>'+bar((flashIndex+1)/num*100)+'<div class="flashcard" tabindex="0" role="button" data-action="flip-flash" aria-label="'+tr('Lật flashcard','Flip flashcard')+'" style="margin-top:16px">'+(flashFlipped?'<div class="back"><span class="lang-label">'+tr('ĐỊNH NGHĨA','DEFINITION')+'</span><h3>'+esc(f.term)+'</h3>'+pair(f.definition)+'</div>':'<div class="front"><span class="lang-label">'+tr('THUẬT NGỮ','TERM')+'</span><div class="term">'+esc(f.term)+'</div><small>'+tr('Nhấn để xem định nghĩa','Click to reveal the definition')+'</small></div>')+'</div><div class="quiz-actions">'+btn('Trước','Previous','prev-flash','secondary',flashIndex===0?'disabled':'')+btn(flashFlipped?'Xem thuật ngữ':'Lật thẻ',flashFlipped?'Show term':'Flip card','flip-flash')+btn('Tiếp','Next','next-flash','secondary',flashIndex===num-1?'disabled':'')+'</div><div class="action-row" style="justify-content:center;margin-top:18px">'+btn(data.flash[f.id]?'✓ Đã nhớ — bỏ đánh dấu':'Đánh dấu đã nhớ',data.flash[f.id]?'✓ Mastered — unmark':'Mark as mastered','mark-flash','secondary','data-id="'+f.id+'"')+'</div>':'<div class="empty"><h3>'+tr('Bạn đã nhớ hết các thẻ này!','You have mastered these cards!')+'</h3><p>'+tr('Chọn tất cả thẻ nếu muốn ôn lại.','Show all cards to review them again.')+'</p></div>')+'</div></div>'}
function renderMistakes(){let qs=allQuestions.filter(q=>data.answers[q.id]&&!data.answers[q.id].correct);return '<div class="query-wrap">'+head('Ôn lại câu sai','Review mistakes','Các câu trả lời sai gần nhất được tự động lưu tại đây.','Your most recently incorrect answers are saved here.',qs.length?btn('Luyện tất cả','Practice all','review-all'):'')+'<div class="card">'+(qs.length?qs.map(q=>'<div class="lesson"><div class="chips"><span class="chip blue">'+esc(C(q.cert).code)+'</span><span class="chip red">'+tr('Cần ôn lại','Needs review')+'</span></div><h3 style="margin:12px 0">'+val(q.question)+'</h3><p><b>'+tr('Bạn đã chọn:','Your answer:')+'</b> '+val(q.options[data.answers[q.id].option])+'</p><div class="action-row" style="margin-top:10px">'+btn('Học lại câu này','Retry question','review-one','secondary','data-id="'+q.id+'"')+'</div></div>').join(''):'<div class="empty"><div style="font-size:36px;margin-bottom:12px">✓</div><h3>'+tr('Chưa có câu sai','No mistakes yet')+'</h3><p>'+tr('Hãy làm một bộ câu hỏi. Các câu sai sẽ được lưu tự động.','Try a practice set. Incorrect answers will be saved automatically.')+'</p><div style="margin-top:18px">'+btn('Bắt đầu luyện','Start practice','navigate','','data-target="practice"')+'</div></div>')+'</div></div>'}
const PATH_PHASES=[
 ['read','learn','Học lý thuyết','Study concepts'],
 ['lab','practice','Làm bài thực hành','Do the lab'],
 ['check','check','Kiểm tra kiến thức','Check your knowledge']
];
function pathPhase(u,c,status=studioStatus(u,c.id)){
 return PATH_PHASES.find(([key])=>!status[key]);
}
function studioGroups(c,units,version=courseVersion()){
 if(c.curriculum){
  const groups=c.curriculum.versions[version].groups.map(([vi,en,weight],i)=>({
   title:{vi,en},weight,units:units.filter(u=>Number(u[version]?.[0]?.split('.')[0])===i+1)
  }));
  groups.push({title:{vi:'Kiến thức bổ sung',en:'Additional foundations'},units:units.filter(u=>u.supplement),extra:true});
  return groups.filter(group=>group.units.length);
 }
 const groups=new Map();
 for(const u of units){
  const title=u.chapter||{vi:'Các bài học',en:'Lessons'};
  if(!groups.has(title.en))groups.set(title.en,{title,units:[]});
  groups.get(title.en).units.push(u);
 }
 return [...groups.values()];
}
function pathLessonButton(c,u,labelVi,labelEn,cls='',attr=''){
 return btn(labelVi,labelEn,'path-lesson',cls,'data-cert="'+esc(c.id)+'" data-id="'+esc(u.id)+'" '+attr);
}
const EXAM_GUIDANCE={
 ccna:['Làm các ca WLAN, OSPFv3, DHCP và đọc gói mẫu. Sau đó tự cấu hình và xử lý lỗi trên Packet Tracer hoặc Cisco Modeling Labs theo phiên bản đã chọn.','Work through the WLAN, OSPFv3, DHCP and packet cases. Then configure and troubleshoot in Packet Tracer or Cisco Modeling Labs for your exam version.'],
 security:['Làm phần phân tích dữ kiện ở từng mục. Sau đó làm PBQ độc lập với nhật ký và dữ kiện chưa từng gặp.','Complete each objective’s evidence exercise, then attempt independent PBQs with unfamiliar logs and facts.'],
 networkplus:['Làm các ca CRC, PoE, Wi-Fi và DNS. Sau đó luyện xử lý lỗi có bấm giờ với sơ đồ và kết quả đo mới.','Work through the CRC, PoE, Wi-Fi and DNS cases, then do timed troubleshooting with unfamiliar diagrams and measurements.'],
 cysa:['Phân tích gói tin, log và finding trong các ca mẫu. Sau đó tự phân loại cảnh báo và viết báo cáo với bộ dữ liệu mới.','Analyze packets, logs and findings in the sample cases, then triage and report on a fresh evidence set.'],
 clickhouse:['Dùng clickhouse-client trên máy chủ lab. Sau bài tổng hợp, thử làm lại với dữ liệu mới trong giới hạn thời gian của kỳ thi.','Use clickhouse-client on a lab server. After the capstone, repeat with fresh data within the exam time limit.']
};
function renderStudyPath(){
 const c=C(data.selected),version=courseVersion(),meta=c.curriculum?.versions[version];
 const groups=studioGroups(c,Studio.units(c,version),version);
 const units=groups.filter(g=>!g.extra).flatMap(g=>g.units);
 const statuses=new Map(groups.flatMap(g=>g.units.map(u=>[u.id,studioStatus(u,c.id)])));
 const next=units.find(u=>pathPhase(u,c,statuses.get(u.id)));
 const phase=next&&pathPhase(next,c,statuses.get(next.id));
 const completed=units.filter(u=>!pathPhase(u,c,statuses.get(u.id))).length;
 const pct=units.length?Math.round(completed/units.length*100):0;
 const active=groups.find(g=>g.units.includes(next));
 const guidance=EXAM_GUIDANCE[c.id]||['Đối chiếu đề cương chính thức, tự thực hành và làm bài có bấm giờ với câu hỏi mới.','Check the official objectives, practice independently, and take a timed assessment with fresh questions.'];
 const source=meta?.source||c.source;
 const row=u=>{
  const phase=pathPhase(u,c,statuses.get(u.id)),isNext=u===next;
  return '<li class="path-lesson'+(isNext?' next':'')+'">'+
   '<span class="path-lesson-icon" aria-hidden="true">'+(phase?'○':'✓')+'</span>'+
   '<div><strong>'+val(u.title)+'</strong><small>'+(phase?tr(phase[2],phase[3]):tr('Đã hoàn thành','Completed'))+'</small></div>'+
   pathLessonButton(c,u,isNext?'Tiếp tục':phase?'Mở bài':'Ôn lại',isNext?'Continue':phase?'Open':'Review','secondary',
    'aria-label="'+(phase?tr('Mở bài','Open lesson'):tr('Ôn lại','Review'))+' '+val(u.title)+'"')+'</li>';
 };
 return '<div class="study-path">'+
  '<header class="path-header"><div>'+title('Lộ trình học','Study path')+
  '<div class="path-cert">'+icon(c)+'<div><strong>'+esc(c.name)+'</strong><small>'+esc(c.vendor)+' · '+esc(c.code)+(meta?' · '+esc(meta.name):'')+'</small></div></div></div>'+
  '<div class="path-controls"><div class="field"><label for="path-cert">'+tr('Chứng chỉ','Certification')+'</label><select id="path-cert">'+selectCert('path-cert',c.id)+'</select></div>'+
  (c.id==='ccna'?'<div class="field"><label for="path-version">'+tr('Phiên bản thi','Exam version')+'</label><select id="path-version">'+Object.entries(c.curriculum.versions).map(([key,m])=>'<option value="'+key+'" '+(version===key?'selected':'')+'>'+esc(m.name)+' · '+val(m.date)+'</option>').join('')+'</select></div>':'')+'</div></header>'+
  '<div class="path-overview"><section class="path-next card" aria-labelledby="path-next-title"><div class="path-kicker">'+tr('Bước tiếp theo','Next step')+'</div>'+
  (next?'<h2 id="path-next-title">'+tr(phase[2],phase[3])+'</h2><p class="path-next-lesson">'+val(next.title)+'</p><p class="path-next-group">'+val(active.title)+'</p>'+
   pathLessonButton(c,next,'Vào bài học','Open lesson','light'):'<h2 id="path-next-title">'+tr('Chuyển sang luyện thi','Move on to exam prep')+'</h2><p>'+tr('Bạn đã hoàn thành các bài trong lộ trình. Hãy kiểm tra khả năng vận dụng bằng bài tập mới.','You have finished the lessons on this path. Test your skills on unfamiliar exercises.')+'</p>'+
   btn('Luyện câu hỏi','Practice questions','start-practice','light','data-id="'+esc(c.id)+'"'))+'</section>'+
  '<section class="card path-progress" aria-labelledby="path-progress-title"><h2 id="path-progress-title">'+tr('Tiến độ lộ trình','Path progress')+'</h2>'+
   '<div class="path-total"><strong>'+completed+' / '+units.length+'</strong><span>'+tr('bài hoàn thành','lessons complete')+'</span></div>'+bar(pct)+
   '<dl class="path-metrics">'+PATH_PHASES.map(([key,,vi,en])=>{
    const eligible=key==='check'?units.filter(u=>u.checks.length):units;
    return '<div><dt>'+tr(vi,en)+'</dt><dd>'+eligible.filter(u=>statuses.get(u.id)[key]).length+'/'+eligible.length+'</dd></div>';
   }).join('')+'</dl></section></div>'+
  '<div class="path-body"><section aria-labelledby="path-modules-title"><h2 id="path-modules-title">'+tr('Nội dung theo chặng','Learning modules')+'</h2>'+
  groups.map(g=>{
   const done=g.units.filter(u=>!pathPhase(u,c,statuses.get(u.id))).length;
   return '<details class="card path-module" '+(g===active||(!active&&g===groups[0])?'open':'')+'><summary>'+
    '<strong>'+val(g.title)+'</strong><span>'+done+'/'+g.units.length+' '+tr('bài','lessons')+(g.weight?' · '+g.weight+'% '+tr('đề thi','exam weight'):'')+'</span></summary>'+
    '<ul>'+g.units.map(row).join('')+'</ul></details>';
  }).join('')+'</section>'+
  '<aside class="path-side"><section class="card path-exam" aria-labelledby="path-exam-title"><h2 id="path-exam-title">'+tr('Trước khi đăng ký thi','Before booking the exam')+'</h2><p>'+tr(...guidance)+'</p>'+
   '<a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">'+tr('Xem đề cương chính thức','Official exam objectives')+'</a>'+
   (c.curriculum?btn('Xem đối chiếu chương trình','View curriculum mapping','navigate','secondary','data-target="course"'):'')+
   btn(c.handsOn?.minutes?'Thi thử thực hành':'Luyện đề có bấm giờ',c.handsOn?.minutes?'Practical mock':'Timed question practice',c.handsOn?.minutes?'start-practical':'start-exam','secondary','data-id="'+esc(c.id)+'"')+
   '</section>'+renderStudySchedule()+'</aside></div></div>';
}
function renderStudySchedule(){
 const p=data.plan;
 return '<details class="card path-schedule" '+(scheduleOpen?'open':'')+'><summary>'+tr('Lịch học 7 ngày','7-day study schedule')+(p?' <span>'+p.done.filter(Boolean).length+'/7</span>':'')+'</summary>'+
 '<p class="sub">'+tr('Đánh dấu từng ngày bạn hoàn thành thời lượng học đã đặt.','Check off each day you meet your study time goal.')+'</p>'+
 '<div class="field"><label for="plan-cert">'+tr('Chứng chỉ mục tiêu','Target certification')+'</label><select id="plan-cert">'+selectCert('plan-cert',p?.cert||data.selected)+'</select></div>'+
 '<div class="field"><label for="plan-min">'+tr('Thời lượng mỗi ngày','Daily study time')+'</label><select id="plan-min">'+[15,30,45,60,90].map(n=>'<option value="'+n+'" '+(n===(p?.minutes||30)?'selected':'')+'>'+n+' '+tr('phút','min')+'</option>').join('')+'</select></div>'+
 btn(p?'Tạo lại lịch học':'Tạo lịch học',p?'Reset schedule':'Create schedule','create-plan','secondary')+
 (p?'<p class="path-schedule-goal">'+esc(C(p.cert).name)+' · '+p.minutes+' '+tr('phút/ngày','min/day')+'</p><div class="path-days">'+p.done.map((done,i)=>'<label><input type="checkbox" data-day="'+i+'" '+(done?'checked':'')+'>'+tr('Ngày','Day')+' '+(i+1)+'</label>').join('')+'</div>':'')+'</details>';
}
function renderNotes(){let c=C(certId);return '<div class="query-wrap">'+head('Ghi chú cá nhân','Personal notes','Ghi lại kiến thức, thuật ngữ và những phần cần xem lại.','Record concepts, vocabulary and topics to review.')+'<div class="card"><div class="field"><label for="note-cert">'+tr('Chứng chỉ','Certification')+'</label><select id="note-cert">'+selectCert('note-cert',c.id)+'</select></div><div class="field"><label for="note-text">'+tr('Nội dung ghi chú','Note content')+'</label><textarea id="note-text" placeholder="'+tr('Viết ghi chú Anh–Việt của bạn...','Write your English–Vietnamese notes...')+'">'+esc(data.notes[c.id]||'')+'</textarea></div><div class="action-row">'+btn('Lưu ghi chú','Save notes','save-note')+'<small id="note-status">'+tr('Lưu trên trình duyệt hiện tại.','Saved on this browser.')+'</small></div></div></div>'}
function renderHistory(){let s=getStats();return '<div class="query-wrap">'+head('Kết quả học tập','Learning history','Theo dõi các lần luyện tập và thi thử đã hoàn thành.','Track completed practice sessions and mock exams.')+'<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="stat"><div><strong>'+data.history.length+'</strong><label>'+tr('Bài đã làm','Sessions')+'</label></div></div><div class="stat"><div><strong>'+s.answered+'</strong><label>'+tr('Câu đã luyện','Questions practiced')+'</label></div></div><div class="stat"><div><strong>'+(s.answered?Math.round(s.correct/s.answered*100)+'%':'—')+'</strong><label>'+tr('Độ chính xác','Accuracy')+'</label></div></div></div><div class="card">'+section('Lịch sử luyện tập','Session history')+(data.history.length?data.history.map(h=>'<div class="history-row"><div><h3>'+esc(h.label)+'</h3><small>'+new Intl.DateTimeFormat(data.lang==='en'?'en-US':'vi-VN',{dateStyle:'medium',timeStyle:'short'}).format(h.date)+' · '+(h.mode==='exam'?tr('Thi thử','Mock exam'):tr('Luyện tập','Practice'))+' · '+Math.ceil(h.duration/60)+' '+tr('phút','min')+'</small></div><div class="chips"><span class="chip '+(h.correct/h.total>=.75?'green':'blue')+'">'+h.correct+'/'+h.total+' · '+Math.round(h.correct/h.total*100)+'%</span></div></div>').join(''):'<div class="empty"><h3>'+tr('Chưa có kết quả','No results yet')+'</h3><p>'+tr('Hoàn thành một bài luyện tập để xem kết quả tại đây.','Complete a practice session to see results here.')+'</p><div style="margin-top:18px">'+btn('Luyện tập','Practice','navigate','','data-target="practice"')+'</div></div>')+'</div></div>'}
function bankFiltered(){
 let text=bankQuery.toLocaleLowerCase().trim();
 return allQuestions.filter(q=>(bankCert==='all'||q.cert===bankCert)&&(bankTopic==='all'||q.topic===Number(bankTopic))&&(!text||[q.question.vi,q.question.en,q.explanation.vi,q.explanation.en,q.options.map(o=>o.vi+' '+o.en).join(' '),C(q.cert).code,C(q.cert).name].join(' ').toLocaleLowerCase().includes(text)));
}
function renderBank(){
 const qs=bankFiltered(),per=15, pages=Math.max(1,Math.ceil(qs.length/per));bankPage=Math.min(bankPage,pages-1);
 let slice=qs.slice(bankPage*per,(bankPage+1)*per);
 let topics=bankCert==='all'?[]:C(bankCert).lessons;
 return head('Ngân hàng câu hỏi','Question bank',allQuestions.length+' câu hỏi luyện tập tự biên soạn, '+CERTS.length+' lộ trình chứng chỉ. Tìm theo chứng chỉ, chủ đề hoặc từ khóa.',allQuestions.length+' original practice questions across '+CERTS.length+' certification paths. Filter by certification, topic or keyword.')+
 '<div class="card"><div class="bank-filters"><div class="field"><label for="bank-cert">'+tr('Chứng chỉ','Certification')+'</label><select id="bank-cert">'+selectCert('bank-cert',bankCert,true)+'</select></div><div class="field"><label for="bank-topic">'+tr('Chủ đề','Topic')+'</label><select id="bank-topic" '+(!topics.length?'disabled':'')+'><option value="all">'+tr('Tất cả chủ đề','All topics')+'</option>'+topics.map((t,i)=>'<option value="'+i+'" '+(String(i)===bankTopic?'selected':'')+'>'+val(t.title)+'</option>').join('')+'</select></div></div>'+
 '<form id="bank-search-form"><div class="field"><label for="bank-query">'+tr('Tìm từ khóa Anh hoặc Việt','Search English or Vietnamese keywords')+'</label><div class="bank-search"><input id="bank-query" placeholder="'+tr('Ví dụ: IAM, Kubernetes, mã hóa','E.g. IAM, Kubernetes, encryption')+'" value="'+esc(bankQuery)+'"><button class="btn" type="submit">'+tr('Tìm','Search')+'</button>'+btn('Xóa','Reset','bank-reset','secondary','type="button"')+'</div></div></form>'+
 '<div class="bank-setup"><div><strong>'+qs.length+' '+tr('câu phù hợp','matching questions')+'</strong><small>'+tr('Luyện ngẫu nhiên từ danh sách đã lọc.','Random practice from the filtered list.')+'</small></div><div class="bank-search"><select id="bank-count" aria-label="'+tr('Số câu luyện','Practice question count')+'"><option value="5">5</option><option value="10">10</option><option value="20" selected>20</option><option value="50">50</option><option value="all">'+tr('Tất cả','All')+'</option></select>'+btn('Luyện ngay','Practice now','bank-practice','',qs.length?'':'disabled')+'</div></div></div>'+
 '<div class="card">'+(slice.length?slice.map(q=>'<article class="lesson"><div class="chips"><span class="chip blue">'+esc(C(q.cert).code)+'</span><span class="chip">'+(q.lesson?val(C(q.cert).curriculum.lessons.find(l=>l.id===q.lesson).title):val(C(q.cert).lessons[q.topic].title))+'</span>'+(data.answers[q.id]?'<span class="chip '+(data.answers[q.id].correct?'green':'red')+'">'+(data.answers[q.id].correct?tr('Đã đúng','Correct'):tr('Cần ôn','Review'))+'</span>':'')+'</div><div style="margin:12px 0;font-weight:650">'+pair(q.question)+'</div>'+btn('Luyện câu này','Practice this question','bank-one','secondary','data-id="'+q.id+'"')+'</article>').join(''):'<div class="empty"><h3>'+tr('Không tìm thấy câu hỏi','No matching questions')+'</h3><p>'+tr('Thử thay đổi chứng chỉ, chủ đề hoặc từ khóa.','Try a different certification, topic or keyword.')+'</p></div>')+
 '<div class="quiz-actions">'+btn('Trang trước','Previous page','bank-prev','secondary',bankPage===0?'disabled':'')+'<small style="align-self:center">'+tr('Trang','Page')+' '+(bankPage+1)+' / '+pages+'</small>'+btn('Trang sau','Next page','bank-next','secondary',bankPage>=pages-1?'disabled':'')+'</div></div>';
}
function courseVersion(){return data.courseVersion==='v1'?'v1':'v2'}
function coursePair(x){
 const part=(lang,label)=>'<div class="lang-block course-prose">'+(label?'<div class="lang-label">'+label+'</div>':'')+x[lang].split('\n').map(p=>'<p>'+esc(p)+'</p>').join('')+'</div>';
 return data.lang==='both'?'<div class="bilingual">'+part('en','ENGLISH')+part('vi','TIẾNG VIỆT')+'</div>':part(data.lang==='en'?'en':'vi','');
}
function courseReadiness(l){let read=!!data.courseRead[l.id],lab=!!data.courseLab[l.id],check=l.checks.every(id=>data.answers[id]?.correct);return {read,lab,check}}
function courseLessonRow(l,version){
 const state=courseReadiness(l),mapping=l[version];
 return '<button class="course-lesson-row" data-action="course-open-lesson" data-id="'+l.id+'"><div class="lesson-check-icon '+(state.read?'done':'')+'">'+(state.read?'✓':'▤')+'</div><div class="course-row-copy"><div class="course-row-title">'+val(l.title)+'</div>'+(data.lang==='both'?'<small>'+esc(l.title.en)+'</small>':'')+'<div class="chips"><span class="chip">'+(mapping.length?tr('Mục','Objectives')+' '+mapping.join(' · '):tr('Kiến thức bổ sung','Extra foundations'))+'</span>'+(state.lab?'<span class="chip green">'+tr('Đã thực hành','Practice done')+'</span>':'')+(state.check?'<span class="chip green">'+tr('Kiểm tra đúng','Check passed')+'</span>':'')+'</div></div><span class="course-open-label">'+tr('Mở bài','Open')+'</span></button>'
}
function renderCourse(){
 let cert=C(certId==='security'?'security':'ccna'),course=cert.curriculum,version=courseVersion(),meta=course.versions[version],mapped=course.lessons.filter(l=>l[version].length),extra=course.lessons.filter(l=>!l[version].length),current=course.lessons.find(l=>l.id===courseLessonId);
 if(current)return renderCourseLesson(current,course,version);
 let complete=mapped.filter(l=>data.courseRead[l.id]).length,lab=mapped.filter(l=>data.courseLab[l.id]).length,check=mapped.filter(l=>courseReadiness(l).check).length;
 let unique=new Set(mapped.flatMap(l=>l[version])).size,expected=meta.expected.reduce((a,n)=>a+n,0),versionCards=cert.id==='security'?'<div class="course-version active"><strong>'+meta.name+'</strong><span>'+val(meta.date)+'</span></div>':Object.entries(course.versions).map(([v,m])=>'<button class="course-version '+(v===version?'active':'')+'" data-action="course-version" data-id="'+v+'"><strong>'+m.name+'</strong><span>'+val(m.date)+'</span></button>').join('');
 return head(cert.name+' '+cert.code,cert.name+' '+cert.code,'Học theo mục tiêu thi, đọc hiểu, thực hành và tự đánh giá.','Study objectives, understand, practice and self-assess.',btn('Về danh mục','Back to library','navigate','secondary','data-target="catalog"'))+
 '<div class="course-hero"><div class="course-hero-copy"><span class="chip green">'+tr('Giáo trình song ngữ','Bilingual curriculum')+'</span><h2>'+esc(cert.name)+' · '+esc(cert.code)+'</h2><p>'+val(course.summary)+'</p><div class="action-row">'+btn('Bắt đầu / tiếp tục học','Start / continue learning','course-open-lesson','light','data-id="'+(mapped.find(l=>!data.courseRead[l.id])||mapped[0]).id+'"')+btn('Kiểm tra tổng hợp','Comprehensive check','course-exam','secondary')+'</div></div><div class="course-hero-stat"><strong>'+course.lessons.length+'</strong><span>'+tr('bài học trong thư viện','lessons in library')+'</span><strong>'+cert.questions.length+'</strong><span>'+tr('câu hỏi luyện tập','practice questions')+'</span></div></div>'+
 (course.exam?'<div class="course-stats"><div class="card"><span class="progress-label">'+tr('Số câu tối đa','Maximum questions')+'</span><strong>'+course.exam.maxQuestions+'</strong></div><div class="card"><span class="progress-label">'+tr('Thời lượng','Time limit')+'</span><strong>'+course.exam.timeMinutes+' '+tr('phút','minutes')+'</strong></div><div class="card"><span class="progress-label">'+tr('Điểm đạt','Passing score')+'</span><strong>'+course.exam.passingScore+'/900</strong></div></div><p class="footer-note">'+val(course.exam.questionTypes)+'</p>':'<p class="sub">'+tr('Thời lượng kỳ thi Cisco là 120 phút.','The Cisco exam lasts 120 minutes.')+'</p>')+
 '<div class="card"><div class="section-title"><div><h2>'+tr('Đề cương bài thi','Exam objectives')+'</h2><div class="desc">'+tr('Phiên bản đang học được ánh xạ theo đề cương chính thức.','The selected curriculum is mapped to the official exam objectives.')+'</div></div></div><div class="course-versions">'+versionCards+'</div><div class="course-coverage"><strong>'+unique+'/'+expected+' '+tr('mục chính đã được ánh xạ','main numbered objectives mapped')+'</strong><p>'+tr('Mốc này đo việc giáo trình có bài học gắn với từng mục chính trong đề cương, không phải dự đoán điểm thi. Hãy tự thực hành và kiểm tra khả năng vận dụng.','This counts numbered objectives mapped to lessons; it is not a predicted exam score. Complete practice and verify your ability to apply the material.')+'</p><a target="_blank" rel="noopener noreferrer" href="'+meta.source+'">'+tr('Đề cương chính thức '+cert.vendor+' '+meta.name,'Official '+cert.vendor+' '+meta.name+' exam objectives')+'</a></div></div>'+
 '<div class="course-stats">'+[['Đã đọc','Read',complete],['Đã thực hành','Practiced',lab],['Kiểm tra đúng','Checks passed',check]].map(([vi,en,n])=>'<div class="card"><div class="progress-label"><span>'+tr(vi,en)+'</span><strong>'+n+'/'+mapped.length+'</strong></div>'+bar(n/mapped.length*100)+'</div>').join('')+'</div>'+
 '<div class="section-title sectiongap"><div><h2>'+tr('Chương trình học theo đề cương','Curriculum by exam domain')+'</h2><p class="sub">'+mapped.length+' '+tr('bài trong lộ trình '+meta.name,'lessons in '+meta.name)+'</p></div></div>'+
 meta.groups.map((g,i)=>{let group=mapped.filter(l=>Number(l[version][0].split('.')[0])===i+1),covered=mapped.filter(l=>l[version].some(o=>o.startsWith((i+1)+'.'))),done=group.filter(l=>data.courseRead[l.id]).length;return '<details class="course-domain" '+(i===0?'open':'')+'><summary><span class="domain-chevron">⌄</span><div><strong>'+tr(g[0],g[1])+'</strong><small>'+group.length+' '+tr('bài · ','lessons · ')+done+'/'+group.length+' '+tr('đã học','read')+'</small></div><span class="domain-weight">'+g[2]+'%</span></summary><div class="domain-content"><div class="domain-controls">'+btn('Luyện câu hỏi của lĩnh vực','Practice domain questions','course-domain-quiz','secondary','data-group="'+(i+1)+'"')+'</div>'+group.map(l=>courseLessonRow(l,version)).join('')+(group.length!==covered.length?'<p class="footer-note">'+tr('Một số mục được học trong bài liên ngành ở chương khác.','Some objectives are also taught in cross-domain lessons elsewhere.')+'</p>':'')+'</div></details>'}).join('')+
 (extra.length?'<details class="course-domain"><summary><span class="domain-chevron">⌄</span><div><strong>'+tr('Kiến thức bổ sung','Additional foundations')+'</strong><small>'+extra.length+' '+tr('bài học','lessons')+'</small></div></summary><div class="domain-content">'+extra.map(l=>courseLessonRow(l,version)).join('')+'</div></details>':'')+
 '<div class="card sectiongap"><h2>'+tr('Tài liệu chính thức và cách dùng giáo trình','Official resources and study guidance')+'</h2><p class="sub">'+tr('Học theo mục tiêu, tự làm bài tập tình huống rồi mới xem đáp án. Các câu hỏi trên CertHub được biên soạn mới, không phải câu hỏi bị rò rỉ hay đề thi thật.','Study each objective, attempt the scenario exercise, then reveal the answer. CertHub questions are newly authored practice items, not leaked or actual exam questions.')+'</p><div class="linklist"><a target="_blank" rel="noopener noreferrer" href="'+meta.source+'">'+tr('Mở đề cương chính thức','Open official exam objectives')+'</a></div><p class="footer-note">'+tr('Rà soát theo đề cương '+cert.vendor+' cập nhật ngày '+course.updated+'. Hãy đối chiếu đề cương cho phiên bản bạn dự thi.','Curriculum checked against '+cert.vendor+' objectives as of '+course.updated+'. Check the objectives for your booked version.')+'</p></div>';
}
function renderCourseLesson(l,course,version){
 const inPath=course.lessons.filter(x=>x[version].length),ordered=inPath.includes(l)?inPath:course.lessons,index=ordered.indexOf(l),state=courseReadiness(l),other=version==='v1'?'v2':'v1';
 const cert=C(certId==='security'?'security':'ccna');
 return '<div class="course-detail">'+head(l.title.vi,l.title.en,cert.code+' · '+course.versions[version].name,cert.code+' · '+course.versions[version].name,btn('Về giáo trình','Back to curriculum','course-overview','secondary'))+
 '<div class="card lesson-meta"><div class="chips"><span class="chip blue">'+tr('Mục đề cương','Objectives')+' '+(l[version].join(', ')||'—')+'</span>'+(l[other].length?'<span class="chip">'+course.versions[other].name+': '+l[other].join(', ')+'</span>':'')+'<span class="chip '+(state.read?'green':'')+'">'+(state.read?tr('✓ Đã đọc','✓ Read'):tr('Chưa đọc','Unread'))+'</span><span class="chip '+(state.lab?'green':'')+'">'+(state.lab?tr('✓ Đã thực hành','✓ Practiced'):tr('Chưa thực hành','Not practiced'))+'</span></div><small>'+tr('Đọc bài, tự làm bài tập rồi làm câu hỏi kiểm tra.','Read, complete the task, then take the knowledge check.')+'</small></div>'+
 '<div class="card"><h2>'+tr('Kiến thức trọng tâm','Core lesson')+'</h2><div style="margin-top:16px">'+coursePair(l.body)+'</div><div class="action-row" style="margin-top:17px">'+btn(state.read?'✓ Đã đọc — bỏ đánh dấu':'Đánh dấu đã đọc',state.read?'✓ Read — unmark':'Mark as read','course-read',state.read?'secondary':'','data-id="'+l.id+'"')+'</div></div>'+
 '<div class="card"><h2>'+tr('Bài tập thực hành','Practice exercise')+'</h2><p class="sub">'+tr('Tự làm trong lab hoặc trên giấy trước khi mở lời giải.','Try this in the lab or on paper before revealing the solution.')+'</p><div style="margin-top:16px">'+coursePair(l.task)+'</div><div class="action-row" style="margin-top:16px">'+btn(courseSolution?'Ẩn lời giải':'Xem đáp án và kỳ vọng',courseSolution?'Hide solution':'Reveal solution and expected result','course-reveal','secondary')+btn(state.lab?'✓ Đã thực hành — bỏ đánh dấu':'Đã tự thực hành',state.lab?'✓ Practiced — unmark':'Mark practice done','course-lab',state.lab?'secondary':'','data-id="'+l.id+'"')+'</div>'+(courseSolution?'<div class="explain good"><h3>'+tr('Kết quả mong đợi','Expected result')+'</h3>'+coursePair(l.answer)+'</div>':'')+'</div>'+
 '<div class="card"><div class="section-title"><div><h2>'+tr('Kiểm tra kiến thức','Knowledge check')+'</h2><p class="sub">'+l.checks.length+' '+tr('câu gắn với bài học; có giải thích khi trả lời.','questions mapped to this lesson, with answer explanations.')+'</p></div>'+(state.check?'<span class="chip green">'+tr('Đã trả lời đúng','Passed')+'</span>':'')+'</div>'+btn('Làm câu kiểm tra','Take knowledge check','course-lesson-quiz','','data-id="'+l.id+'"')+'</div>'+
 '<div class="quiz-actions">'+btn('Bài trước','Previous lesson','course-open-lesson','secondary',index>0?'data-id="'+ordered[index-1].id+'"':'disabled')+btn('Danh sách bài','Lesson list','course-overview','secondary')+btn('Bài tiếp theo','Next lesson','course-open-lesson','',index<ordered.length-1?'data-id="'+ordered[index+1].id+'"':'disabled')+'</div></div>';
}
function rememberStudio(){data.studioResume[certId]={id:currentStudioUnit().id,tab:studioTab,concept:studioConcept,check:studioCheck};persist()}
function restoreStudio(){resetStudio();const r=data.studioResume[certId];studioUnitId=r?.id||null;if(r){studioTab=r.tab||'learn';studioConcept=r.concept||0;studioCheck=r.check||0;}}
function resetStudio(){studioTab='learn';studioConcept=0;studioCheck=0;studioChoice=null;studioChecked=false;studioHint=false;courseSolution=false;studioModelOpen=true;labChoice=null}
function currentStudioUnit(){const us=studioPathUnits(C(certId));let u=us.find(x=>x.id===studioUnitId)||us[0];studioUnitId=u.id;return u}
function studioKey(){return certId+':'+currentStudioUnit().id}
function studioState(){return studioSim[studioKey()]||(studioSim[studioKey()]=Object.create(null))}
function cliState(){return studioCLI[studioKey()]||(studioCLI[studioKey()]={})}
function studioQuestion(u){return C(certId).questions.find(q=>q.id===u.checks[studioCheck])}
function markStudio(phase){const c=C(certId),u=currentStudioUnit(),key=studioKey();data.studioSteps[key+':'+phase]=true;if(phase==='learn'){if(u.detailed)data.courseRead[u.id]=true;else data.lessons[c.id+'-'+u.topic]=true;}if(phase==='practice'){if(u.detailed)data.courseLab[u.id]=true;else data.lessonActivity[key]=true;}persist()}
function studioStatus(u,owner=certId){let key=owner+':'+u.id;return {read:!!data.studioSteps[key+':learn']||(u.detailed?!!data.courseRead[u.id]:!!data.lessons[owner+'-'+u.topic]),lab:!!data.studioSteps[key+':practice']||(u.detailed?!!data.courseLab[u.id]:!!data.lessonActivity[key]),check:u.checks.every(id=>data.answers[id]?.correct)}}
function studioPathUnits(c){
 return studioGroups(c,Studio.units(c,courseVersion())).flatMap(group=>group.units);
}
function studioNavList(c,us,current){
 const row=u=>{const status=studioStatus(u);return '<button class="studio-nav-item '+(current.id===u.id?'active':'')+'" data-action="studio-unit" data-id="'+esc(u.id)+'" '+(current.id===u.id?'aria-current="step"':'')+'><span class="studio-nav-dot '+(!pathPhase(u,c,status)?'done':status.read?'started':'')+'">'+(!pathPhase(u,c,status)?'✓':'')+'</span><span>'+val(u.title)+'</span></button>'};
 const groups=studioGroups(c,us);
 if(!c.curriculum&&groups.length===1&&!us[0]?.chapter)return us.map(row).join('');
 return groups.map(group=>'<details class="studio-nav-group" '+(group.units.includes(current)?'open':'')+'><summary>'+val(group.title)+' <span>'+group.units.length+'</span></summary>'+group.units.map(row).join('')+'</details>').join('');
}
function renderStudioLegacy(){
 const c=C(certId),us=studioPathUnits(c),u=currentStudioUnit(),status=studioStatus(u),required=us.filter(x=>!x.supplement),completed=required.filter(x=>!pathPhase(x,c)).length,pos=us.findIndex(x=>x.id===u.id),steps=[['learn','▤','Bài giảng tương tác','Interactive lesson',status.read],['practice','◫','Bài lab thực hành','Guided lab',status.lab],['check','✓','Kiểm tra kiến thức','Knowledge check',status.check],['summary','◎','Ôn tập & ghi chú','Review & notes',status.read&&status.lab&&status.check]];
 const stage=steps.find(x=>x[0]===studioTab)||steps[0];
 return '<div class="coursebar"><div class="coursebar-title"><button class="back-course" data-action="navigate" data-target="plan">'+tr('‹ Lộ trình học','‹ Study path')+'</button>'+icon(c)+'<div><span class="course-kicker">'+esc(c.vendor)+' · '+esc(c.code)+'</span><h1>'+esc(c.name)+'</h1></div></div><div class="coursebar-progress"><span>'+completed+'/'+required.length+' '+tr('bài trong lộ trình đã hoàn thành','path lessons complete')+'</span>'+bar(required.length?completed/required.length*100:0)+'</div></div>'+
 '<div class="course-room"><aside class="syllabus"><div class="syllabus-top"><h2>'+tr('Nội dung khóa học','Course content')+'</h2><div class="field"><select id="studio-cert" aria-label="'+tr('Đổi chứng chỉ','Switch certification')+'">'+selectCert('studio-cert',c.id)+'</select></div>'+(c.curriculum&&c.id!=='security'?'<div class="field"><select id="studio-version" aria-label="'+tr('Phiên bản đề cương','Exam version')+'"><option value="v1" '+(courseVersion()==='v1'?'selected':'')+'>'+esc(c.curriculum.versions.v1.name)+'</option><option value="v2" '+(courseVersion()==='v2'?'selected':'')+'>'+esc(c.curriculum.versions.v2.name)+'</option></select></div>':'')+'</div><details class="studio-nav-mobile" open><summary>'+tr('Chương & bài học','Modules & lessons')+'</summary><div class="studio-nav-list">'+studioNavList(c,us,u)+'</div></details><a class="studio-resource" target="_blank" rel="noopener noreferrer" href="'+esc(c.source)+'">'+tr('Tài liệu chính thức','Official resources')+'</a>'+(c.handsOn?.minutes?btn('Thi thử thực hành','Practical mock','start-practical','secondary','data-id="'+c.id+'"'):btn('Thi thử '+c.code,'Mock exam '+c.code,'start-exam','secondary','data-id="'+c.id+'"'))+(c.curriculum?btn('Đề cương kỳ thi','Exam objectives','navigate','secondary','data-target="course"'):'')+'</aside>'+
 '<section class="lesson-player"><div class="lesson-top"><div class="lesson-breadcrumb">'+tr('Bài học','Lesson')+' '+(pos+1)+' / '+us.length+' · '+tr(stage[2],stage[3])+'</div><h2>'+val(u.title)+'</h2>'+(data.lang==='both'?'<p class="lesson-en-title">'+esc(u.title.en)+'</p>':'')+'<div class="lesson-meta"><span>'+tr(u.detailed?'Giáo trình chi tiết':c.id==='clickhouse'?'Luyện thi thực hành':'Kiến thức nền tảng',u.detailed?'Detailed curriculum':c.id==='clickhouse'?'Hands-on exam preparation':'Foundations')+'</span><span>'+u.checks.length+' '+tr('câu kiểm tra','knowledge checks')+'</span><span>'+(c.id==='clickhouse'?tr('Lab với ClickHouse','ClickHouse lab'):u.task&&!u.detailed?tr('Bài tập tình huống','Scenario exercise'):tr('Mô phỏng tại trình duyệt','In-browser simulation'))+'</span></div></div><div class="lesson-flow">'+steps.map(([id,sym,vi,en,isDone],i)=>'<button aria-current="'+(studioTab===id?'step':'false')+'" class="activity-tab '+(studioTab===id?'active':'')+'" data-action="studio-tab" data-id="'+id+'"><span class="activity-number '+(isDone?'done':'')+'">'+(isDone?'✓':i+1)+'</span><span>'+tr(vi,en)+'</span></button>').join('')+'</div><div class="lesson-body">'+(studioTab==='learn'?renderStudioLearn(c,u):studioTab==='practice'?renderStudioPractice(c,u):studioTab==='check'?renderStudioCheck(c,u):renderStudioSummary(c,u))+'</div><div class="lesson-bottom"><button class="btn secondary" data-action="studio-unit" data-id="'+(us[pos-1]?.id||u.id)+'" '+(pos===0?'disabled':'')+'>'+tr('‹ Bài trước','‹ Previous lesson')+'</button><button class="btn secondary" data-action="studio-unit" data-id="'+(us[pos+1]?.id||u.id)+'" '+(pos===us.length-1?'disabled':'')+'>'+tr('Bài tiếp theo ›','Next lesson ›')+'</button></div></section></div>';
}
function labValidation(c,u){
 const key=c.id+':'+u.id, cli=c.id==='ccna'?CLITrainer.get(u.id):null;
 const required=[...(u.lab?['evidence']:[]),...(cli?['cli']:[])];
 return {required,verified:required.length>0&&required.every(type=>data.studioSteps[key+':'+type]===true)};
}
function renderStudio(){
 if(!window.CertHubWorkspace)return renderStudioLegacy();
 const c=C(certId),us=studioPathUnits(c),u=currentStudioUnit(),status=studioStatus(u),required=us.filter(x=>!x.supplement),position=us.findIndex(x=>x.id===u.id);
 const validation=labValidation(c,u),mode=validation.required.length?{vi:'Bài phân tích hoặc CLI có kiểm tra kết quả trong mô hình. Đây không phải hệ thống thực tế.',en:'Evidence or CLI checks are validated within the simulation, not on real infrastructure.'}:u.task?{vi:'Thực hành theo nhiệm vụ. Tự đối chiếu kết quả với lời giải; chưa có môi trường thực thi trực tiếp.',en:'Complete the assignment and compare your result with the solution; no live execution environment yet.'}:{vi:'Mô hình tương tác trong trình duyệt; tự xác nhận hoạt động.',en:'Interactive browser model; activity is self-marked.'};
 const objectives=u.objective||u[courseVersion()]?.join(', ')||u.lab?.objective||'';
 studioView={lang:data.lang,cert:c,certs:CERTS.map(({id,name})=>({id,name})),version:courseVersion(),unit:u,unitId:u.id,position,total:us.length,previous:us[position-1]?.id,next:us[position+1]?.id,required:required.length,completed:required.filter(x=>!pathPhase(x,c)).length,tab:studioTab,objective:objectives,scenario:lessonScenario(c,u),status:{...status,verified:validation.verified},labMode:mode,checkCount:u.checks.length,checksCorrect:u.checks.filter(id=>data.answers[id]?.correct).length,
  groups:studioGroups(c,us).map(group=>({...group,units:group.units.map(x=>{const st=studioStatus(x,c.id);return {id:x.id,title:x.title,objectives:x.objective||x[courseVersion()]?.join(' ')||'',supplement:x.supplement,complete:!pathPhase(x,c,st),started:st.read||st.lab};})})),
  steps:[{id:'learn',symbol:'▤',vi:'Khám phá',en:'Explore',hintVi:'Hiểu & quan sát',hintEn:'Understand & observe',done:status.read},{id:'practice',symbol:'⌘',vi:'Thực hành',en:'Practice',hintVi:'Giải quyết nhiệm vụ',hintEn:'Solve a task',done:status.lab},{id:'check',symbol:'✓',vi:'Kiểm tra',en:'Check',hintVi:'Phản hồi tức thì',hintEn:'Instant feedback',done:u.checks.length>0&&status.check},{id:'summary',symbol:'◎',vi:'Tổng kết',en:'Review',hintVi:'Ôn tập & ghi chú',hintEn:'Review & notes',done:status.read&&status.lab&&status.check}],
  body:studioTab==='learn'?renderStudioLearn(c,u):studioTab==='practice'?renderStudioPractice(c,u):studioTab==='check'?renderStudioCheck(c,u):renderStudioSummary(c,u)};
 return '<div id="academy-workspace"></div>';
}
function lessonScenario(c,u){
 if(u.lab?.prompt)return u.lab.prompt;
 if(u.exercise?.task||u.task){const task=u.exercise?.task||u.task;return {vi:task.vi.split('\n')[0],en:task.en.split('\n')[0]};}
 const m=Missions.get(c,u);return {vi:m[0],en:m[1]};
}
function renderScenarioIntro(c,u){
 return '<section class="academy-scenario"><div class="academy-scenario-label">'+tr('Tình huống áp dụng','Applied scenario')+'</div><h3>'+val(lessonScenario(c,u))+'</h3><div class="academy-scenario-actions">'+btn('Thử giải quyết','Try the task','studio-tab','secondary','data-id="practice"')+'</div></section>';
}
function renderMission(c,u){
 const m=Missions.get(c,u),key=studioKey()+':mission:';
 return '<div class="mission-card"><div class="mission-label">'+tr('Tình huống thực tế','Workplace scenario')+'</div><h3>'+tr(m[0],m[1])+'</h3><div class="mission-checklist">'+[0,1].map(i=>'<button class="mission-step '+(data.studioSteps[key+i]?'done':'')+'" data-action="mission-toggle" data-i="'+i+'" aria-pressed="'+!!data.studioSteps[key+i]+'"><span class="mission-tick">'+(data.studioSteps[key+i]?'✓':'○')+'</span><span>'+tr(m[2+i*2],m[3+i*2])+'</span></button>').join('')+'</div><small>'+tr('Tự đánh dấu sau khi hoàn thành từng nhiệm vụ.','Self-check a task after completing it.')+'</small></div>';
}
function lessonBilingual(text,markup){
 if(data.lang==='en')return markup(text.en||text.vi,text.en?'en':'vi');
 if(!text.vi)return markup(text.en,'en');
 const primary=markup(text.vi,'vi');
 return primary+(data.lang==='both'&&text.en&&text.en!==text.vi?
  '<details class="lesson-translation"><summary>Xem bản tiếng Anh</summary><div lang="en">'+markup(text.en,'en')+'</div></details>':'');
}
function conceptPoints(text,lang){
 return '<ul class="concept-points" lang="'+lang+'">'+Studio.points(text,lang).map(point=>{
  const definition=point.match(/^([^:;.!?]{1,45}):\s+(.+)$/);
  return '<li>'+(definition?'<strong>'+esc(definition[1])+'</strong><span>'+esc(definition[2])+'</span>':esc(point))+'</li>';
 }).join('')+'</ul>';
}
function renderLessonDiagram(c,u){
 if(u.lab)return '<figure class="lesson-diagram"><figcaption>'+tr('Quy trình thực hành','Lab workflow')+'</figcaption><ol>'+
  u.lab.flow.map(node=>'<li>'+val(node)+'</li>').join('')+'</ol></figure>';
 const nodes=Studio.diagram(c,u);
 if(!nodes)return '';
 return '<figure class="lesson-diagram"><figcaption>'+tr('Quy trình qua ví dụ','Example workflow')+'</figcaption><ol>'+
  nodes.map(([vi,en])=>'<li>'+tr(vi,en)+'</li>').join('')+'</ol></figure>';
}
function renderStudioLearn(c,u){
 const chunks=Studio.concepts(c,u);
 studioConcept=Math.max(0,Math.min(studioConcept,chunks.length-1));
 const chunk=chunks[studioConcept],last=studioConcept===chunks.length-1;
 const exercise=u.exercise||u;
 const preview=u.lab?.prompt||(exercise.task&&{vi:Studio.points(exercise.task.vi.split('\n')[0],'vi')[0],en:Studio.points(exercise.task.en.split('\n')[0],'en')[0]});
 const model=(!u.task||u.detailed)&&(!u.lab||c.id==='ccna');
 return renderScenarioIntro(c,u)+renderLessonDiagram(c,u)+
 '<section class="lesson-concepts" aria-labelledby="lesson-concept-title"><header><h3 id="lesson-concept-title" tabindex="-1">'+
  (chunk.question?tr('Ví dụ có giải thích','Worked example'):tr('Ý chính cần nắm','Key ideas'))+'</h3>'+
  (chunks.length>1?'<span>'+tr('Phần','Part')+' '+(studioConcept+1)+' / '+chunks.length+'</span>':'')+'</header>'+
  (chunks.length>1?'<nav class="lesson-concept-nav" aria-label="'+tr('Các phần trong bài','Lesson sections')+'">'+chunks.map((item,i)=>
   btn(item.question?'Ví dụ '+i:'Phần '+(i+1),item.question?'Example '+i:'Part '+(i+1),'studio-concept-select','secondary',
    'data-i="'+i+'" '+(i===studioConcept?'aria-current="step"':''))
  ).join('')+'</nav>':'')+
  (chunk.question?'<div class="lesson-example-question">'+lessonBilingual(chunk.question,(text,lang)=>'<p lang="'+lang+'">'+esc(text)+'</p>')+'</div>':'')+
  lessonBilingual(chunk,conceptPoints)+
  '<div class="studio-learn-actions">'+
   (studioConcept>0?btn('Phần trước','Previous section','studio-concept-prev','secondary'):'')+
   (last?btn('Hoàn thành và vào bài lab','Finish reading and open lab','studio-mark-learn'):btn('Phần tiếp theo','Next section','studio-concept-next'))+'</div></section>'+
 (model?'<details class="lesson-sandbox" '+(studioModelOpen?'open':'')+'><summary>'+tr('Thử trên mô hình tương tác','Try the interactive model')+'</summary>'+
  Studio.render(c,u,studioState(),{tr,esc,val})+'</details>':'')+
 (preview?'<aside class="lesson-preview"><h3>'+tr('Áp dụng trong bài lab','Apply it in the lab')+'</h3><p>'+val(preview)+'</p>'+
  btn('Mở bài lab','Open lab','studio-tab','secondary','data-id="practice"')+'</aside>':'');
}
function renderClickHouseGuide(task,answer){
 const locales=data.lang==='both'?['en','vi']:[data.lang];
 const panels=locales.map(lang=>{
  const taskBlocks=Studio.labBlocks(task[lang]),answerBlocks=Studio.labBlocks(answer[lang]);
  const intro=taskBlocks.filter(block=>!block.type).map(block=>block.text).join(' ');
  const steps=[...taskBlocks,...answerBlocks].filter(block=>block.type).flatMap(block=>block.type==='SQL'||block.type==='PowerShell'?block.text.split('\n').filter(Boolean).map(text=>({type:block.type,text})): [{type:block.type,text:block.text}]);
  const checks=answerBlocks.filter(block=>!block.type).map(block=>block.text).join(' ');
  const action=(type,text)=>type==='PowerShell'?(/docker run/i.test(text)?['Khởi động ClickHouse','Start ClickHouse']:/docker exec -it .*clickhouse-client$/i.test(text)?['Mở clickhouse-client','Open clickhouse-client']:/Get-Content .*events\.csv/i.test(text)?['Nạp tệp CSV vào staging','Load the CSV into staging']:/docker exec .*--query/i.test(text)?['Nạp dòng TSV vào staging','Load the TSV row into staging']:['Chạy lệnh PowerShell','Run the PowerShell command']):type==='CSV'?['Chuẩn bị dữ liệu đầu vào','Prepare input data']:text.match(/^CREATE DATABASE/i)?['Tạo database','Create the database']:text.match(/^USE\s/i)?['Chọn database để làm việc','Select the working database']:text.match(/^CREATE TABLE/i)?['Tạo bảng','Create the table']:text.match(/^CREATE (?:MATERIALIZED )?VIEW/i)?['Tạo view','Create the view']:text.match(/^CREATE DICTIONARY/i)?['Tạo dictionary','Create the dictionary']:text.match(/^INSERT/i)?['Nạp dữ liệu','Load data']:text.match(/^DELETE/i)?['Xóa dữ liệu theo điều kiện','Delete matching data']:text.match(/^EXPLAIN/i)?['Kiểm tra kế hoạch truy vấn','Inspect the query plan']:text.match(/^DESCRIBE/i)?['Xem cấu trúc nguồn','Inspect the source schema']:text.match(/^SELECT/i)?['Chạy truy vấn và đọc kết quả','Run the query and inspect results']:['Chạy lệnh ClickHouse','Run the ClickHouse command'];
  return '<section class="clickhouse-walkthrough" lang="'+lang+'">'+(intro?'<div class="lesson-lab-intro"><b>'+tr('Mục tiêu bài lab','Lab goal')+'</b>'+conceptPoints(intro,lang)+'</div>':'')+'<ol class="lesson-lab-steps">'+steps.map(({type,text},i)=>{const [vi,en]=action(type,text);return '<li class="lesson-lab-step"><div class="lesson-lab-step-head"><span class="lesson-lab-step-number">'+(i+1)+'</span><div><b>'+tr(vi,en)+'</b><small>'+(type==='PowerShell'?tr('Chạy trong PowerShell','Run in PowerShell'):type==='CSV'?tr('Tạo tệp events.csv trong thư mục làm việc','Create events.csv in your working folder'):tr('Chạy trong clickhouse-client','Run in clickhouse-client'))+'</small></div></div><figure class="lesson-code"><figcaption><span>'+type+'</span>'+btn('Sao chép','Copy','studio-copy-code','secondary')+'</figcaption><pre tabindex="0" aria-label="'+type+'"><code>'+esc(text)+'</code></pre></figure></li>'}).join('')+'</ol>'+(checks?'<div class="lesson-lab-check"><b>'+tr('Kiểm tra kết quả','Check your result')+'</b>'+conceptPoints(checks,lang)+'</div>':'')+'</section>';
 });
 return '<div class="clickhouse-walkthrough-panels">'+panels.join('')+'</div>';
}
function renderEvidenceLab(lab){
 const correct=labChoice===lab.correct;
 const prior=data.studioSteps[studioKey()+':evidence'];
 return '<section class="evidence-lab lesson-assignment" aria-labelledby="evidence-title"><header><h3 id="evidence-title">'+tr('Phân tích dữ kiện','Analyze the evidence')+'</h3><small>'+esc(lab.objective)+'</small>'+(prior?'<span class="chip green">'+tr('Đã xác minh','Validated')+'</span>':'')+'</header>'+
  '<figure class="lesson-diagram evidence-flow"><figcaption>'+tr('Trình tự thực hiện','Work through these steps')+'</figcaption><ol>'+lab.flow.map(item=>'<li>'+val(item)+'</li>').join('')+'</ol></figure>'+
  '<dl class="evidence-grid">'+lab.evidence.map(row=>'<div><dt>'+val(row.label)+'</dt><dd>'+val(row.value)+'</dd></div>').join('')+'</dl>'+
  '<fieldset><legend>'+val(lab.prompt)+'</legend><div class="options">'+lab.options.map((option,i)=>
  '<button class="option '+(labChoice===i?(correct?'correct':'wrong'):'')+'" data-action="lab-decision" data-i="'+i+'" aria-pressed="'+(i===labChoice)+'">'+val(option)+'</button>'
 ).join('')+'</div></fieldset><div id="lab-feedback" tabindex="-1" '+(labChoice===null?'':'class="explain '+(correct?'good':'bad')+'"')+'>'+
  (labChoice===null?'':correct?'<h4>'+tr('Lời giải và bước xác minh','Solution and validation')+'</h4>'+lessonBilingual(lab.answer,conceptPoints):
  '<p>'+tr('Dữ kiện chưa ủng hộ lựa chọn này. Đối chiếu từng dòng rồi thử lại.','The evidence does not support this choice. Review the rows and try again.')+'</p>')+'</div></section>';
}
function renderStudioPractice(c,u){
 const exercise=u.exercise||u,lab=c.id==='ccna'?CLITrainer.get(u.id):null;
 const clickhouse=c.id==='clickhouse',validation=labValidation(c,u);
 const showAssignment=exercise.task&&(!u.lab||c.id==='ccna'||c.id==='clickhouse'||u.exercise);
 return (u.lab?renderEvidenceLab(u.lab):'')+
 (showAssignment?'<section class="lesson-assignment"><h3>'+tr('Nhiệm vụ thực hành','Lab assignment')+'</h3>'+
  (clickhouse?'<p class="sub">'+tr('Chạy lệnh theo thứ tự. Lệnh PowerShell mở hoặc điều khiển Docker; câu SQL chạy trong clickhouse-client.','Run the steps in order. PowerShell commands start or control Docker; SQL statements run in clickhouse-client.')+'</p>'+renderClickHouseGuide(exercise.task,exercise.answer):lessonBilingual(exercise.task,conceptPoints)+
  '<div class="action-row">'+btn(courseSolution?'Ẩn lời giải':'Xem lời giải',courseSolution?'Hide solution':'Reveal solution','studio-reveal-solution','secondary','aria-expanded="'+courseSolution+'" aria-controls="lesson-lab-solution"')+'</div>'+
  '<div id="lesson-lab-solution" '+(courseSolution?'class="lesson-solution"':'hidden')+'>'+
  (courseSolution?'<h4>'+tr('Lời giải và kết quả mong đợi','Solution and expected result')+'</h4>'+lessonBilingual(exercise.answer,conceptPoints):'')+'</div>')+'</section>':'')+
 (lab?'<div class="studio-sectiongap">'+renderCLI(lab)+'</div>':'')+
 ((!u.task||u.detailed)&&(!u.lab||c.id==='ccna')?'<div class="lesson-practice-model">'+renderMission(c,u)+Studio.render(c,u,studioState(),{tr,esc,val})+'</div>':'')+
 '<div class="studio-learn-actions">'+btn('Quay lại kiến thức','Back to concepts','studio-tab','secondary','data-id="learn"')+(validation.required.length&&!validation.verified?'<p class="academy-validation-note">'+tr('Hoàn thành phần kiểm tra dữ kiện hoặc CLI trước khi đánh dấu đã xác minh.','Complete the evidence or CLI validation before marking as validated.')+'</p>':'')+btn(validation.verified?'Đã xác minh, sang kiểm tra':'Tự xác nhận và sang kiểm tra',validation.verified?'Validated, continue to check':'Self-mark and continue','studio-mark-practice')+'</div>';
}
function renderCLI(lab){
 let state=cliState(),idx=state.index||0,step=lab.steps[idx],done=!step,logs=state.log||[];
 return '<div class="studio-cli"><div class="studio-section-title"><div><h3>'+esc(lab.title)+'</h3><p>'+tr('Luyện gõ lệnh theo từng bước. Đây là trình huấn luyện kịch bản, không phải Cisco IOS thật.','Type commands step by step. This is a scripted trainer, not real Cisco IOS.')+'</p></div><span class="chip blue">'+idx+'/'+lab.steps.length+'</span></div>'+bar(idx/lab.steps.length*100)+
 '<div class="cli-instruction">'+(step?'<b>'+tr(step.vi,step.en)+'</b>'+(studioHint?'<code>'+esc(step.cmd)+'</code>':''):'<b>'+tr('Đã hoàn thành trình tự lệnh.','Command sequence completed.')+'</b>')+'</div><div class="terminal-box"><div class="terminal-toolbar"><span>● ● ●</span><b>IOS-style training console</b></div><pre class="terminal-log">'+esc(logs.length?logs.join('\n'):'CertHub CLI Trainer\nFollow the instruction above. Type ? for the expected command.')+'</pre>'+(step?'<form id="studio-cli-form" class="terminal-input"><span>'+esc(step.prompt)+'</span><input name="command" aria-label="IOS command" autocomplete="off"><button type="submit" class="btn">'+tr('Enter','Enter')+'</button></form>':'')+'</div><div class="action-row" style="margin-top:12px">'+(step?btn(studioHint?'Ẩn gợi ý':'Gợi ý lệnh',studioHint?'Hide hint':'Command hint','studio-cli-hint','secondary'):'')+btn('Làm lại','Reset exercise','studio-cli-reset','secondary')+'</div></div>';
}
function renderStudioCheck(c,u){
 studioCheck=Math.max(0,Math.min(studioCheck,u.checks.length-1));let q=studioQuestion(u);if(!q)return '<div class="card empty"><p>'+tr('Chưa có câu kiểm tra cho bài này.','No questions for this lesson yet.')+'</p>'+btn('Tổng kết bài','Review lesson','studio-summary','secondary')+'</div>';
 let correct=studioChoice===q.correct,known=u.checks.filter(id=>data.answers[id]?.correct).length;
 return '<div class="studio-section-title"><div><h3>'+tr('Kiểm tra ngay','Check understanding')+'</h3><p>'+tr('Chọn một đáp án, nhận phản hồi và giải thích ngay.','Choose an answer, then get feedback and explanation.')+'</p></div><span class="chip blue">'+(studioCheck+1)+' / '+u.checks.length+'</span></div>'+bar((studioCheck+1)/u.checks.length*100)+
 '<div class="question studio-question">'+pair(q.question)+'</div><div class="options">'+q.options.map((o,i)=>'<button class="option '+(i===studioChoice?'selected ':'')+(studioChecked&&i===q.correct?'correct':'')+(studioChecked&&i===studioChoice&&!correct?'wrong':'')+'" data-action="studio-answer" data-i="'+i+'" '+(studioChecked?'disabled':'')+'><span class="opt-letter">'+String.fromCharCode(65+i)+'</span><span class="opttext">'+opt(o)+'</span></button>').join('')+'</div>'+
 (studioChecked?'<div class="explain '+(correct?'good':'bad')+'" role="status" tabindex="-1"><h3>'+tr(correct?'Chính xác!':'Chưa chính xác',correct?'Correct!':'Not quite right')+'</h3>'+pair(q.explanation)+'</div>':'')+
 '<div class="studio-learn-actions">'+btn('Câu trước','Previous question','studio-check-prev','secondary',studioCheck===0?'disabled':'')+(studioChecked?((correct?'':btn('Làm lại','Retry','studio-check-retry','secondary'))+(studioCheck<u.checks.length-1?btn('Câu tiếp','Next question','studio-check-next'):btn('Tổng kết bài','Review lesson','studio-summary'))):'<span class="academy-answer-hint">'+tr('Chọn đáp án để kiểm tra ngay','Select an answer for instant feedback')+'</span>')+'</div><p class="footer-note">'+known+'/'+u.checks.length+' '+tr('câu đã trả lời đúng gần nhất.','questions most recently answered correctly.')+'</p>';
}
function renderStudioSummary(c,u){
 let status=studioStatus(u),validation=labValidation(c,u),all=studioPathUnits(c),pos=all.findIndex(x=>x.id===u.id);
 return '<div class="studio-section-title"><div><h3>'+tr('Tóm tắt mức độ hoàn thành','Lesson completion summary')+'</h3><p>'+tr('Tiến độ đọc, thực hành và câu đúng được ghi riêng trong database.','Reading, practice and correct checks are tracked separately in the database.')+'</p></div></div>'+
 '<div class="summary-grid">'+[['Khám phá','Explore',status.read,'learn'],[validation.verified?'Thực hành đã xác minh':'Thực hành tự xác nhận',validation.verified?'Validated practice':'Self-marked practice',status.lab,'practice'],[u.checks.length?'Kiểm tra đúng':'Không có câu kiểm tra',u.checks.length?'Checks passed':'No checks for this lesson',status.check,'check']].map(([vi,en,ok,id])=>'<button class="summary-status '+(ok?'done':'')+'" data-action="studio-tab" data-id="'+id+'"><span>'+ (ok?'✓':'○')+'</span><b>'+tr(vi,en)+'</b><small>'+tr(ok?'Hoàn thành':'Cần làm tiếp',ok?'Completed':'Needs attention')+'</small></button>').join('')+'</div>'+
 '<div class="studio-task sectiongap"><h3>'+tr('Ôn lại khái niệm cần nhớ','Review key concepts')+'</h3><div style="margin-top:12px">'+lessonBilingual(Studio.concepts(c,u)[0],conceptPoints)+'</div><div class="action-row sectiongap">'+btn('Flashcards '+c.code,'Flashcards '+c.code,'open-flash','secondary','data-id="'+c.id+'"')+btn('Ghi chú','Notes','open-notes','secondary','data-id="'+c.id+'"')+'</div></div>'+
 '<div class="studio-learn-actions">'+btn('Quay lại kiểm tra','Return to checks','studio-tab','secondary','data-id="check"')+btn('Bài tiếp theo','Next lesson','studio-next-unit','',pos>=all.length-1?'disabled':'')+'</div>';
}
function renderAdmin(){
 if(window.HubAPI.user.role!=='admin')return '<div class="empty">'+tr('Bạn không có quyền quản trị.','Administrator access required.')+'</div>';
 return head('Quản trị nội dung','Content studio','Nhập thêm câu hỏi song ngữ vào PostgreSQL. Dữ liệu mới được lưu trên server và dùng cho mọi tài khoản.','Import bilingual questions into PostgreSQL. New content is stored on the server for all accounts.')+
 '<div class="card"><div class="section-title"><h2>'+tr('Nhập ngân hàng câu hỏi','Import question bank')+'</h2>'+btn('Xem JSON mẫu','Load sample JSON','admin-example','secondary')+'</div><p class="sub">'+tr('Mỗi lần nhập tối đa 1.000 câu. Hệ thống kiểm tra mã chứng chỉ, chỉ số chủ đề, hai ngôn ngữ và đáp án đúng. Chỉ sử dụng nội dung tự biên soạn hoặc có quyền sử dụng.','Import up to 1,000 questions at a time. The server validates certification IDs, topic indexes, both languages and correct choices. Only use content you own or are authorized to use.')+'</p><form id="admin-import-form"><div class="field" style="margin-top:18px"><label for="admin-file">'+tr('Chọn tệp JSON (tùy chọn)','Choose JSON file (optional)')+'</label><input type="file" accept=".json,application/json" id="admin-file"></div><div class="field"><label for="admin-json">JSON</label><textarea id="admin-json" class="json-editor" placeholder="{&quot;questions&quot;: [...]}" required></textarea></div><button class="btn" type="submit" id="admin-submit">'+tr('Nhập vào database','Import into database')+'</button><p id="admin-import-status" class="sub" role="status"></p></form></div>'+
 '<div class="card"><h2>'+tr('Mã chứng chỉ và chủ đề','Certification IDs and topics')+'</h2><div class="sim-table-wrap"><table class="sim-table"><thead><tr><th>ID</th><th>'+tr('Chứng chỉ','Certification')+'</th><th>'+tr('Chủ đề (index)','Topics (index)')+'</th></tr></thead><tbody>'+CERTS.map(c=>'<tr><td><code>'+esc(c.id)+'</code></td><td>'+esc(c.name)+'</td><td>'+c.lessons.map((l,i)=>i+': '+val(l.title)).join('<br>')+'</td></tr>').join('')+'</tbody></table></div></div>';
}
async function importQuestions(){
 const button=document.getElementById('admin-submit'),status=document.getElementById('admin-import-status');button.disabled=true;
 try{const payload=JSON.parse(document.getElementById('admin-json').value);const result=await window.HubAPI.request('/api/admin/questions/import','POST',payload);status.textContent='Đã nhập '+result.imported+' câu hỏi. Đang tải dữ liệu mới…';location.reload()}catch(e){status.textContent=e.message;button.disabled=false}
}
function content(){switch(page){case 'dashboard':return renderDashboard();case 'catalog':return renderCatalog();case 'study':return renderStudio();case 'studio':return renderStudio();case 'course':return renderCourse();case 'admin':return renderAdmin();case 'practice':return renderCatalog('practice');case 'bank':return renderBank();case 'exams':return renderCatalog('exam');case 'quiz':return renderQuiz();case 'practical':return renderPractical();case 'flashcards':return renderFlash();case 'mistakes':return renderMistakes();case 'plan':return renderStudyPath();case 'notes':return renderNotes();case 'history':return renderHistory();default:return renderDashboard()}}
function render(){window.CertHubWorkspace?.unmount();studioView=null;let actual=page==='practical'?'exams':page==='study'||page==='course'?'studio':page==='quiz'?(quiz?.mode==='exam'?'exams':'practice'):page;let label=nav.find(n=>n[0]===actual)||nav[0];document.documentElement.lang=data.lang==='en'?'en':'vi';root.innerHTML='<div class="shell '+(page==='studio'?'course-mode':'')+'"><aside class="sidebar '+(mobileOpen?'open':'')+'"><div class="brand" role="button" tabindex="0" data-page="dashboard"><span class="brandmark">✓</span><div>CertHub<small>IT CERTIFICATION</small></div></div><div class="navgroup"><div class="navlabel">'+tr('Học tập','Learning')+'</div>'+nav.map(n=>'<button class="nav '+(n[0]===actual?'active':'')+'" data-page="'+n[0]+'" aria-label="'+tr(n[2],n[3])+'" title="'+tr(n[2],n[3])+'"><span class="ico">'+n[1]+'</span><span>'+tr(n[2],n[3])+'</span></button>').join('')+'</div><div class="sidebar-bottom"><strong>EN + VI</strong><p>'+tr('Học song ngữ, hiểu sâu kiến thức chuyên môn.','Learn bilingually and understand technical concepts deeply.')+'</p></div></aside><div class="main"><header class="topbar"><button class="mobile-menu" data-action="toggle-menu" aria-label="'+tr('Menu','Menu')+'">☰</button><span class="breadcrumb">'+tr(label[2],label[3])+'</span><div class="topcontrols"><form id="search-form" class="search"><span>⌕</span><input name="search" aria-label="'+tr('Tìm chứng chỉ','Search certifications')+'" placeholder="'+tr('Tìm chứng chỉ...','Search certifications...')+'" value="'+esc(query)+'"></form><div class="seg" aria-label="'+tr('Ngôn ngữ','Language')+'">'+[['vi','VI'],['en','EN'],['both','EN + VI']].map(([id,n])=>'<button class="'+(data.lang===id?'active':'')+'" data-lang="'+id+'">'+n+'</button>').join('')+'</div><button id="sync-status" class="sync-status" data-action="sync-retry" title="'+tr('Nhấn để thử đồng bộ lại','Click to retry sync')+'">'+tr('Đã đồng bộ','Synced')+'</button><div class="account-summary"><div class="avatar">'+esc(window.HubAPI.user.name.slice(0,1).toUpperCase())+'</div><div><b>'+esc(window.HubAPI.user.name)+'</b><button class="btn ghost logout-button" data-action="logout">'+tr('Đăng xuất','Sign out')+'</button></div></div></div></header><main class="content">'+content()+'</main></div></div>';if(studioView){const host=document.getElementById('academy-workspace');if(host)window.CertHubWorkspace.mount(host,studioView)}window.HubAPI.status()}
function navigate(p,keepQuery=false,lessonId){if(((page==='quiz'&&quiz&&!quiz.finished)||(page==='practical'&&practical&&!practical.finished))&&!confirm(tr('Thoát bài luyện tập hiện tại? Bài thi chưa nộp sẽ không được lưu.','Leave this session? An unsubmitted exam will not be saved.')))return;clearInterval(timer);page=p;mobileOpen=false;filter='All';if(p==='studio'){certId=data.selected;restoreStudio();if(lessonId){const resume=data.studioResume[certId];studioUnitId=lessonId;const unit=currentStudioUnit();const phase=pathPhase(unit,C(certId));const tab=phase?.[1]||'summary';if(resume?.id!==unit.id||resume.tab!==tab)resetStudio();studioTab=tab;if(tab==='check')studioCheck=unit.checks.findIndex(id=>!data.answers[id]?.correct);rememberStudio();}}if(p==='course'){courseLessonId=null;courseSolution=false;certId=C(data.selected)?.curriculum?data.selected:'ccna';data.selected=certId;persist()}if(!keepQuery)query='';if(p==='flashcards'){flashIndex=0;flashFlipped=false}render();window.scrollTo({top:0,behavior:'instant'})}
function toast(message){document.querySelector('.feedback')?.remove();let div=document.createElement('div');div.className='feedback';div.setAttribute('role','status');div.textContent=message;document.body.appendChild(div);clearTimeout(toastTimer);toastTimer=setTimeout(()=>div.remove(),2500)}
root.addEventListener('click',ev=>{let el=ev.target.closest('[data-page],[data-action],[data-lang],[data-filter]');if(!el||el.disabled)return;if(el.dataset.lang){data.lang=el.dataset.lang;persist();render();return}if(el.dataset.page){navigate(el.dataset.page);return}if(el.dataset.filter){filter=el.dataset.filter;render();return}let id=el.dataset.id,act=el.dataset.action,q=quiz?.questions[quiz.index];switch(act){case 'navigate':navigate(el.dataset.target);break;case 'toggle-menu':mobileOpen=!mobileOpen;render();break;case 'clear-search':query='';render();break;case 'open-cert':certId=id;data.selected=id;persist();navigate('studio');break;case 'open-path':data.selected=id;persist();navigate('plan');break;case 'path-lesson':data.selected=el.dataset.cert;navigate('studio',false,id);break;case 'start-practice':startCert(id,'practice');break;case 'start-topic':startCert(id,'practice',Number(el.dataset.topic));break;case 'start-exam':startCert(id,'exam');break;case 'start-practical':startPractical(id);break;case 'finish-practical':finishPractical();break;case 'course-version':data.courseVersion=id;courseLessonId=null;courseSolution=false;studioUnitId=null;resetStudio();persist();render();break;
case 'course-open-lesson':studioUnitId=id;resetStudio();page='studio';rememberStudio();render();window.scrollTo({top:0});break;
case 'course-overview':courseLessonId=null;courseSolution=false;render();window.scrollTo({top:0});break;
case 'course-read':data.courseRead[id]=!data.courseRead[id];persist();render();break;
case 'course-lab':data.courseLab[id]=!data.courseLab[id];persist();render();break;
case 'course-reveal':courseSolution=!courseSolution;render();break;
case 'course-lesson-quiz':{let l=C(certId).curriculum.lessons.find(l=>l.id===id);openQuiz(l.checks,'practice',l.title[data.lang==='en'?'en':'vi']);quiz.returnCourse=id;break;}
case 'course-domain-quiz':{let cert=C(certId),version=courseVersion(),group=Number(el.dataset.group),lessons=cert.curriculum.lessons.filter(l=>l[version].some(o=>o.split('.')[0]===String(group)));openQuiz(lessons.flatMap(l=>l.checks),'practice',cert.curriculum.versions[version].groups[group-1][data.lang==='en'?1:0]);quiz.returnCourse='overview';break;}
case 'course-exam':{if(certId==='ccna')ccnaExamVersion=courseVersion();startCert(certId,'exam');if(page==='quiz')quiz.returnCourse='overview';break;}
case 'return-course':{let rid=quiz?.returnCourse;page='course';courseLessonId=rid&&rid!=='overview'?rid:null;courseSolution=false;clearInterval(timer);render();window.scrollTo({top:0});break;}
case 'logout':if(confirm(tr('Đăng xuất tài khoản?','Sign out?')))window.HubAPI.logout().catch(e=>toast(e.message));break;
case 'sync-retry':window.HubAPI.retry().then(()=>toast(tr('Đã đồng bộ.','Synced.'))).catch(()=>toast(tr('Vẫn chưa kết nối được máy chủ.','Still unable to reach the server.')));break;
case 'mission-toggle':{const k=studioKey()+':mission:'+Number(el.dataset.i);data.studioSteps[k]=!data.studioSteps[k];persist();render();break;}
case 'studio-unit':studioUnitId=id;resetStudio();rememberStudio();render();window.scrollTo({top:0});break;
case 'studio-tab':studioTab=id;studioChoice=null;studioChecked=false;rememberStudio();render();break;
case 'lab-decision':{labChoice=Number(el.dataset.i);const u=currentStudioUnit();if(u.lab&&labChoice===u.lab.correct){data.studioSteps[studioKey()+':evidence']=true;persist();}render();document.getElementById('lab-feedback')?.focus();break;}
case 'studio-concept-next':case 'studio-concept-prev':case 'studio-concept-select':{studioConcept=act==='studio-concept-select'?Number(el.dataset.i):studioConcept+(act==='studio-concept-next'?1:-1);rememberStudio();render();document.getElementById('lesson-concept-title')?.focus();break;}
case 'studio-copy-code':{
 const code=el.closest('.lesson-code').querySelector('code').textContent;
 const unavailable=()=>toast(tr('Hãy chọn đoạn mã để sao chép.','Select the code to copy it.'));
 if(!navigator.clipboard){unavailable();break;}
 navigator.clipboard.writeText(code).then(()=>toast(tr('Đã sao chép.','Copied.')),unavailable);
 break;
}
case 'studio-mark-learn':markStudio('learn');studioTab='practice';rememberStudio();render();break;
case 'studio-mark-practice':markStudio('practice');studioTab='check';rememberStudio();render();break;
case 'studio-answer':{if(studioChecked)break;studioChoice=Number(el.dataset.i);const u=currentStudioUnit(),q=studioQuestion(u);if(q&&studioChoice!==null&&!studioChecked){studioChecked=true;data.answers[q.id]={correct:studioChoice===q.correct,option:studioChoice,at:Date.now()};window.HubAPI.answer(q.id,studioChoice).then(r=>{data.answers[q.id]=r.answer}).catch(()=>toast(tr('Chưa lưu được đáp án lên máy chủ.','Answer was not saved to the server.')));render();root.querySelector('.explain')?.focus()}break;}
case 'studio-check-next':studioCheck++;studioChoice=null;studioChecked=false;rememberStudio();render();break;
case 'studio-check-prev':studioCheck--;studioChoice=null;studioChecked=false;rememberStudio();render();break;
case 'studio-check-retry':studioChoice=null;studioChecked=false;render();break;
case 'studio-summary':studioTab='summary';rememberStudio();render();break;
case 'studio-next-unit':{const us=studioPathUnits(C(certId)),i=us.findIndex(x=>x.id===studioUnitId);if(i<us.length-1){studioUnitId=us[i+1].id;resetStudio();rememberStudio();render();window.scrollTo({top:0})}break;}
case 'studio-sim-action':{const st=studioState();if(el.dataset.key==='reset'){studioSim[studioKey()]=Object.create(null)}else st[el.dataset.key]=el.dataset.value;render();break;}
case 'studio-cli-hint':studioHint=!studioHint;render();break;
case 'studio-cli-reset':studioCLI[studioKey()]={};studioHint=false;render();break;
case 'studio-reveal-solution':courseSolution=!courseSolution;render();root.querySelector('[data-action="studio-reveal-solution"]')?.focus();break;
case 'admin-example':document.getElementById('admin-json').value=JSON.stringify({questions:[{cert:'ccna',topic:0,question:{vi:'Cổng nào dùng để kết nối trực tiếp với host?',en:'Which port commonly connects directly to a host?'},options:[{vi:'Access port',en:'Access port'},{vi:'Trunk port',en:'Trunk port'},{vi:'Console port',en:'Console port'},{vi:'Loopback',en:'Loopback'}],correct:0,explanation:{vi:'Access port thường kết nối host trong một VLAN dữ liệu.',en:'An access port commonly connects a host in one data VLAN.'}}]},null,2);break;
case 'toggle-lesson':data.lessons[id]=!data.lessons[id];persist();render();break;case 'review-lesson':certId=el.dataset.cert;data.selected=certId;studioUnitId=id;resetStudio();rememberStudio();page='studio';render();window.scrollTo({top:0});break;
case 'exam-jump':quiz.index=Number(el.dataset.i);render();root.querySelector('[data-action="exam-jump"][aria-current="step"]')?.focus();break;
case 'exam-flag':if(quiz.flagged.has(q.id))quiz.flagged.delete(q.id);else quiz.flagged.add(q.id);render();root.querySelector('[data-action="exam-flag"]')?.focus();break;
case 'choose':if(!quiz.checked[q.id]){quiz.answers[q.id]=Number(el.dataset.i);if(quiz.mode!=='exam'){quiz.checked[q.id]=true;record(q,quiz.answers[q.id]);}render();root.querySelector('.explain')?.setAttribute('tabindex','-1');if(quiz.mode!=='exam')root.querySelector('.explain')?.focus();}break;case 'next-question':if(quiz.index<quiz.questions.length-1){quiz.index++;render()}break;case 'prev-question':if(quiz.index>0){quiz.index--;render()}break;case 'retry-submit':void finishQuiz();break;case 'submit-quiz':{const unanswered=quiz.questions.length-Object.keys(quiz.answers).length;if(quiz.mode!=='exam'||confirm(tr('Nộp bài? Còn '+unanswered+' câu chưa trả lời và '+quiz.flagged.size+' câu đánh dấu.','Submit exam? '+unanswered+' unanswered and '+quiz.flagged.size+' flagged.')))finishQuiz();}break;case 'quit-quiz':if(quiz.returnCourse){if(quiz.finished||confirm(tr('Thoát bài luyện hiện tại?','Exit this practice session?'))){page='course';courseLessonId=quiz.returnCourse==='overview'?null:quiz.returnCourse;courseSolution=false;clearInterval(timer);render();}}else navigate(quiz.mode==='exam'?'exams':'practice');break;case 'retry-quiz':{let r=quiz.returnCourse;openQuiz(quiz.questions.map(q=>q.id),quiz.mode,quiz.label,quiz.minutes);quiz.returnCourse=r;break;}case 'retry-missed':{let r=quiz.returnCourse;openQuiz(quiz.questions.filter(q=>quiz.answers[q.id]!==q.correct).map(q=>q.id),'practice',tr('Ôn câu chưa đúng','Review missed questions'));quiz.returnCourse=r;break;}case 'bank-practice':{let ids=shuffled(bankFiltered().map(q=>q.id));let count=document.getElementById('bank-count')?.value||'20';if(count!=='all')ids=ids.slice(0,Number(count));openQuiz(ids,'practice',tr('Luyện ngân hàng câu hỏi','Question bank practice'));break;}case 'bank-one':openQuiz([id],'practice',C(allQuestions.find(q=>q.id===id).cert).name);break;case 'bank-prev':bankPage=Math.max(0,bankPage-1);render();break;case 'bank-next':bankPage++;render();break;case 'bank-search':bankQuery=document.getElementById('bank-query').value.trim();bankPage=0;render();break;case 'bank-reset':bankCert='all';bankTopic='all';bankQuery='';bankPage=0;render();break;case 'review-all':openQuiz(allQuestions.filter(q=>data.answers[q.id]&&!data.answers[q.id].correct).map(q=>q.id),'practice',tr('Ôn câu sai','Review mistakes'));break;case 'review-one':openQuiz([id],'practice',tr('Ôn câu sai','Review mistakes'));break;case 'open-flash':flashCert=id;navigate('flashcards');break;case 'flip-flash':flashFlipped=!flashFlipped;render();break;case 'prev-flash':flashIndex--;flashFlipped=false;render();break;case 'next-flash':flashIndex++;flashFlipped=false;render();break;case 'mark-flash':data.flash[id]=!data.flash[id];persist();flashFlipped=false;render();break;case 'create-plan':{let c=document.getElementById('plan-cert').value,m=+document.getElementById('plan-min').value;if(data.plan&&!confirm(tr('Tạo lại kế hoạch sẽ xóa trạng thái ngày đã hoàn thành. Tiếp tục?','Creating a new plan resets completed days. Continue?')))return;data.plan={cert:c,minutes:m,done:Array(7).fill(false)};scheduleOpen=true;persist();render();toast(tr('Đã tạo kế hoạch học.','Study plan created.'));break;}case 'open-notes':certId=id;navigate('notes');break;case 'save-note':data.notes[certId]=document.getElementById('note-text').value;persist();toast(tr('Đã lưu ghi chú.','Note saved.'));break;}});
root.addEventListener('toggle',ev=>{if(!ev.target.isConnected)return;if(ev.target.matches('.path-schedule'))scheduleOpen=ev.target.open;if(ev.target.matches('.lesson-sandbox'))studioModelOpen=ev.target.open;},true);
root.addEventListener('change',ev=>{let el=ev.target;if(el.id==='path-cert'||el.id==='path-version'){if(el.id==='path-cert')data.selected=el.value;else data.courseVersion=el.value;persist();render();document.getElementById(el.id)?.focus();}else if(el.id==='studio-cert'){certId=el.value;data.selected=el.value;restoreStudio();persist();render()}else if(el.id==='studio-version'){data.courseVersion=el.value;studioUnitId=null;resetStudio();persist();render()}else if(el.dataset.studioParam){studioState()[el.dataset.studioParam]=el.value;studioState().checked='0';render()}else if(el.id==='admin-file'){const file=el.files?.[0];if(file)file.text().then(txt=>{document.getElementById('admin-json').value=txt}).catch(()=>toast(tr('Không đọc được file.','Could not read file.')))}else if(el.id==='question-limit'){questionLimit=el.value;render()}else if(el.id==='ccna-exam-version'){ccnaExamVersion=el.value;render()}else if(el.dataset.practicalTask!=null&&practical&&!practical.finished){const n=Number(el.dataset.practicalTask);if(el.checked)practical.checked.add(n);else practical.checked.delete(n);render();root.querySelector('[data-practical-task="'+n+'"]').focus()}else if(el.id==='bank-cert'){bankCert=el.value;bankTopic='all';bankPage=0;render()}else if(el.id==='bank-topic'){bankTopic=el.value;bankPage=0;render()}else if(el.id==='flash-cert'){flashCert=el.value;flashIndex=0;flashFlipped=false;render()}else if(el.id==='flash-mode'){flashMode=el.value;flashIndex=0;flashFlipped=false;render()}else if(el.id==='note-cert'){certId=el.value;render()}else if(el.dataset.day!=null&&data.plan){data.plan.done[Number(el.dataset.day)]=el.checked;scheduleOpen=true;persist();render();root.querySelector('[data-day="'+el.dataset.day+'"]')?.focus()}});
root.addEventListener('submit',ev=>{if(ev.target.id==='studio-terminal-form'){ev.preventDefault();Studio.terminalCommand(studioState(),ev.target.elements.command.value);render();document.querySelector('#studio-terminal-form input')?.focus();return}
if(ev.target.id==='studio-cli-form'){ev.preventDefault();const u=currentStudioUnit(),lab=CLITrainer.get(u.id);if(lab){CLITrainer.execute(lab,cliState(),ev.target.elements.command.value);if((cliState().index||0)>=lab.steps.length){data.studioSteps[studioKey()+':cli']=true;persist();}}render();document.querySelector('#studio-cli-form input')?.focus();return}
if(ev.target.id==='admin-import-form'){ev.preventDefault();void importQuestions();return}
if(ev.target.id==='bank-search-form'){ev.preventDefault();bankQuery=document.getElementById('bank-query').value.trim();bankPage=0;render();return}if(ev.target.id==='search-form'){ev.preventDefault();let next=ev.target.elements.search.value.trim();if(((page==='quiz'&&quiz&&!quiz.finished)||(page==='practical'&&practical&&!practical.finished))&&!confirm(tr('Thoát bài luyện tập hiện tại?','Leave the current session?')))return;query=next;clearInterval(timer);page='catalog';filter='All';mobileOpen=false;render();window.scrollTo({top:0})}});
root.addEventListener('input',ev=>{if(ev.target.dataset.studioInput)studioState()[ev.target.dataset.studioInput]=ev.target.value;});
root.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role="button"]')){e.preventDefault();e.target.click()}if(e.key==='Escape'&&mobileOpen){mobileOpen=false;render()}});
render();
})();
