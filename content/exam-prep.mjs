import prep from './exam-prep.json' with { type: 'json' };

const bilingual=(en,vi)=>({en,vi});

function reviewSecurity(cert){
 const lessons=cert.curriculum.lessons.map(lesson=>({...lesson}));
 const objectives=new Map(lessons.map((lesson,topic)=>[lesson.objective,{lesson,topic}]));
 const questions=cert.questions.map(question=>({...question,objective:lessons[question.topic].objective}));
 for(const question of prep.securityAdditions){
  const {lesson,topic}=objectives.get(question.objective);
  questions.push({...question,cert:cert.id,topic,lesson:lesson.id});
  lesson.checks=[...lesson.checks,question.id];
 }
 return {...cert,questions,curriculum:{...cert.curriculum,lessons}};
}

export function examCertifications(seed){
 const ccna=seed.find(cert=>cert.id==='ccna');
 const security=seed.find(cert=>cert.id==='security');
 const clickhouse=seed.find(cert=>cert.id==='clickhouse');
 const labs=prep.clickhouse.labs.map(lab=>({...lab,answer:bilingual(lab.answer,lab.answer)}));
 const foundations=prep.certifications.map(cert=>({...cert,lessons:cert.lessons.map(lesson=>
  lesson.domain!==undefined&&!lesson.chapter?{...lesson,chapter:bilingual('Exam scenarios','Tình huống luyện thi')}:lesson
 )}));
 const profiled=[{...ccna,questions:[...ccna.questions,...prep.ccnaQuestions]},reviewSecurity(security),...foundations]
  .map(cert=>({...cert,examProfile:prep.profiles[cert.id],handsOn:{tasks:prep.labs[cert.id]}}));
 return [...profiled,{...clickhouse,handsOn:{minutes:prep.clickhouse.timeMinutes,tasks:labs,
  setup:bilingual(
   'Use clickhouse-client and a fresh sandbox. Tasks build on certhub_ch. For the S3 task, use your own readable test object. The SQL solutions appear after finishing.',
   'Dùng clickhouse-client và môi trường lab mới. Các nhiệm vụ dùng chung database certhub_ch. Với bài S3, dùng đối tượng thử nghiệm bạn có quyền đọc. Lời giải SQL hiển thị sau khi hoàn thành.'
  )
 }}];
}
