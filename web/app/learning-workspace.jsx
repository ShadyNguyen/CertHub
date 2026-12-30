'use client';
import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';

const label=(lang,vi,en)=>lang==='en'?en:vi;
const localized=(lang,value)=>value?.[lang==='en'?'en':'vi']||value?.en||'';
const Fold=({children,...props})=><details {...props}>{children}</details>;
function Action({action,id,target,children,className='btn secondary',disabled=false,...rest}){
 return <button type="button" className={className} data-action={action} data-id={id} data-target={target} disabled={disabled} {...rest}>{children}</button>;
}
function CourseOutline({view}){
 const {lang,cert,certs,version,groups,unitId}=view;
 const t=(vi,en)=>label(lang,vi,en), v=x=>localized(lang,x);
 const [search,setSearch]=useState('');
 const [expanded,setExpanded]=useState(false);
 const term=search.trim().toLocaleLowerCase();
 const filtered=groups.map(group=>({...group,units:group.units.filter(u=>!term||[u.title.vi,u.title.en,u.objectives].join(' ').toLocaleLowerCase().includes(term))})).filter(g=>g.units.length);
 return <aside className="academy-outline">
  <div className="academy-outline-header"><h2>{t('Nội dung khóa học','Course outline')}</h2><button className="academy-outline-toggle" aria-expanded={expanded} onClick={()=>setExpanded(x=>!x)}>{expanded?t('Thu gọn','Collapse'):t('Mở danh sách','Show lessons')}</button></div>
  <div className={'academy-outline-content '+(expanded?'expanded':'')}>
   <label className="academy-field">{t('Chứng chỉ','Certification')}<select id="studio-cert" defaultValue={cert.id}>{certs.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
   {cert.id==='ccna'&&<label className="academy-field">{t('Phiên bản thi','Exam version')}<select id="studio-version" defaultValue={version}>{Object.entries(cert.curriculum.versions).map(([id,v])=><option key={id} value={id}>{v.name}</option>)}</select></label>}
   <label className="academy-field">{t('Tìm bài học','Find a lesson')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('Tên bài hoặc mục tiêu…','Title or objective…')}/></label>
   <div className="academy-module-list">{filtered.length?filtered.map((group,index)=><Fold className="academy-module" key={group.title.en} open={!!term||group.units.some(u=>u.id===unitId)||index===0}>
    <summary><span>{v(group.title)}</span><small>{group.units.filter(u=>u.complete).length}/{group.units.length}</small></summary>
    {group.units.map(u=><Action key={u.id} className={'academy-lesson-link '+(u.id===unitId?'active':'')} action="studio-unit" id={u.id} aria-current={u.id===unitId?'step':undefined}><span className={'academy-lesson-indicator '+(u.complete?'complete':u.started?'started':'')}>{u.complete?'✓':u.started?'◐':'○'}</span><span>{v(u.title)}{u.supplement&&<small>{t('Bổ sung','Supplement')}</small>}</span></Action>)}
   </Fold>):<p className="academy-empty">{t('Không tìm thấy bài học.','No matching lessons.')}</p>}</div>
   <a className="academy-resource" href={cert.source} target="_blank" rel="noreferrer">{t('Tài liệu chính thức','Official resources')} ↗</a>
   <Action action={cert.handsOn?.minutes?'start-practical':'start-exam'} id={cert.id}>{t('Thi thử','Mock exam')} · {cert.code}</Action>
  </div>
 </aside>;
}
function LessonSteps({view}){
 const t=(vi,en)=>label(view.lang,vi,en);
 return <nav className="academy-steps" aria-label={t('Hoạt động trong bài','Lesson activities')}>{view.steps.map((s,i)=><Action key={s.id} action="studio-tab" id={s.id} className={'academy-step '+(s.id===view.tab?'active':'')} aria-current={s.id===view.tab?'step':undefined}><span className={'academy-step-symbol '+(s.done?'done':'')}>{s.done?'✓':s.symbol}</span><span><b>{t(s.vi,s.en)}</b><small>{t(s.hintVi,s.hintEn)}</small></span></Action>)}</nav>;
}
function LessonContext({view}){
 const {lang,objective,scenario,unit,labMode,status,checkCount,checksCorrect}=view;
 const t=(vi,en)=>label(lang,vi,en),v=x=>localized(lang,x);
 return <aside className="academy-context">
  <section className="academy-context-card"><h3>{t('Mục tiêu bài học','Learning goals')}</h3>{objective&&<span className="academy-objective">{objective}</span>}<p>{v(scenario)||v(unit.title)}</p><div className="academy-context-meta"><span>{t('Kiến thức','Concepts')}</span><b>{status.read?'✓':t('Chưa xong','Open')}</b></div><div className="academy-context-meta"><span>{t('Thực hành','Practice')}</span><b>{status.verified?t('Đã xác minh','Validated'):status.lab?t('Tự xác nhận','Self-marked'):t('Chưa xong','Open')}</b></div><div className="academy-context-meta"><span>{t('Kiểm tra','Checks')}</span><b>{checksCorrect}/{checkCount}</b></div></section>
  <section className="academy-context-card academy-lab-note"><h3>{t('Môi trường thực hành','Lab environment')}</h3><p>{t(labMode.vi,labMode.en)}</p><Action action="studio-tab" id="practice">{t('Mở bài thực hành','Open practice')}</Action></section>
  <Action action="open-notes" id={view.cert.id}>{t('Ghi chú của tôi','My notes')}</Action>
 </aside>;
}
export function LearningWorkspace({view}){
 const {lang,cert,unit,position,total,completed,required,previous,next,body}=view;
 const t=(vi,en)=>label(lang,vi,en),v=x=>localized(lang,x);
 const percent=required?Math.round(completed/required*100):0;
 return <div className="academy-workspace">
  <header className="academy-course-header"><div><Action action="navigate" target="plan" className="academy-back">← {t('Lộ trình học','Study path')}</Action><div className="academy-course-identity"><span className="academy-cert-mark" style={{background:cert.bg,color:cert.color}}>{cert.symbol}</span><div><div className="academy-course-code">{cert.vendor} · {cert.code}</div><h1>{cert.name}</h1></div></div></div><div className="academy-course-progress"><div><b>{percent}%</b><span>{completed}/{required} {t('bài hoàn thành','lessons complete')}</span></div><progress value={completed} max={required||1} aria-label={t('Tiến độ khóa học','Course progress')}/></div></header>
  <div className="academy-grid"><CourseOutline view={view}/><section className="academy-main"><header className="academy-lesson-header"><div className="academy-breadcrumb">{t('Bài','Lesson')} {position+1} / {total} {unit.supplement?' · '+t('Bổ sung','Supplement'):''}</div><h2>{v(unit.title)}</h2>{lang==='both'&&unit.title.en!==unit.title.vi&&<p className="academy-translation">{unit.title.en}</p>}</header><LessonSteps view={view}/><div className="academy-lesson-body lesson-body" dangerouslySetInnerHTML={{__html:body}}/><footer className="academy-footer"><Action action="studio-unit" id={previous} disabled={!previous}>← {t('Bài trước','Previous lesson')}</Action><Action action="studio-unit" id={next} disabled={!next}>{t('Bài tiếp theo','Next lesson')} →</Action></footer></section><LessonContext view={view}/></div>
 </div>;
}
let root=null;
export function installLearningWorkspace(){
 window.CertHubWorkspace={mount(element,view){root=createRoot(element);flushSync(()=>root.render(<LearningWorkspace view={view}/>));},unmount(){if(root){root.unmount();root=null;}}};
}
