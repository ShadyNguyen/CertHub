import prep from './exam-prep.json' with { type: 'json' };

const bilingual = (en, vi) => ({ en, vi });

export function reviewSecurity(cert) {
 const lessons = cert.curriculum.lessons.map(lesson => ({...lesson}));
 const vectors = lessons.find(lesson => lesson.objective === '2.3');
 const surfaces = lessons.find(lesson => lesson.objective === '2.4');

 vectors.title = bilingual('Threat vectors and initial access paths', 'Đường đe dọa và lối truy cập ban đầu');
 vectors.body = bilingual(
  'Classify how a threat reaches an asset: email and messaging, malicious files or links, browser use, removable media, third-party access, wired and wireless networks, and physical access. Identify the initial access path from evidence such as message records, device inventory, access logs and network telemetry. Distinguish the path from the weakness it exposed.',
  'Phân loại đường mối đe dọa đến tài sản: email và tin nhắn, tệp hoặc liên kết, trình duyệt, thiết bị lưu trữ rời, truy cập bên thứ ba, mạng có dây hoặc không dây và truy cập vật lý. Dựa vào bản ghi thư, danh mục thiết bị, nhật ký truy cập và telemetry mạng để xác định đường vào ban đầu. Phân biệt đường vào với điểm yếu bị bộc lộ.'
 );
 vectors.task = bilingual('Classify a contractor remote session and an unexpected physical port connection. State one evidence source for each.', 'Phân loại phiên truy cập từ xa của nhà thầu và kết nối vật lý bất thường. Nêu một nguồn bằng chứng cho mỗi trường hợp.');
 vectors.answer = bilingual('Classify the session as third-party access and the port as physical access to a wired network. Use VPN or identity logs for the first and switch or NAC telemetry for the second.', 'Phiên là truy cập bên thứ ba và cổng mạng là truy cập vật lý vào mạng có dây. Dùng log VPN hoặc định danh cho trường hợp đầu, telemetry switch hoặc NAC cho trường hợp sau.');
 surfaces.title = bilingual('Vulnerabilities and exposed attack surfaces', 'Lỗ hổng và bề mặt tấn công bị phơi lộ');
 surfaces.body = bilingual(
  'Identify unsupported or unpatched products, insecure configurations, excessive permissions, authorization flaws, publicly reachable management services, public repositories and object storage. A vulnerability is a weakness. An attack surface is a reachable place or interface where a threat could interact with the system. Verify scope and exposure before prioritizing mitigation.',
  'Nhận diện phần mềm hết hỗ trợ hoặc chưa vá, cấu hình không an toàn, quyền quá rộng, lỗi phân quyền, dịch vụ quản trị công khai, kho mã và lưu trữ đối tượng công khai. Lỗ hổng là điểm yếu. Bề mặt tấn công là vị trí hoặc giao diện mà mối đe dọa có thể tiếp cận. Xác minh phạm vi và mức phơi lộ trước khi ưu tiên khắc phục.'
 );
 surfaces.task = bilingual('A public host uses default credentials and exposes an unused management interface. Identify the weakness, attack surface and two verification steps.', 'Một máy public dùng thông tin xác thực mặc định và mở giao diện quản trị không cần thiết. Xác định điểm yếu, bề mặt tấn công và hai bước kiểm tra.');
 surfaces.answer = bilingual('Default credentials are a misconfiguration. The exposed interface contributes to the attack surface. Verify configured identities and who can reach the interface before and after remediation.', 'Thông tin xác thực mặc định là cấu hình sai. Giao diện bị lộ là một phần bề mặt tấn công. Xác minh danh tính được cấu hình và phạm vi tiếp cận giao diện trước và sau xử lý.');
 const attacks = lessons.find(lesson => lesson.objective === '2.5');
 const socialEngineering = bilingual('Social engineering indicators include impersonation, urgent workflow changes and QR codes pointing to unexpected login pages. Confirm high-risk requests through a trusted independent channel.', 'Chỉ báo kỹ nghệ xã hội gồm mạo danh, thay đổi quy trình khẩn cấp và mã QR trỏ tới trang đăng nhập lạ. Xác minh yêu cầu rủi ro cao qua kênh độc lập tin cậy.');
 attacks.body = bilingual(attacks.body.en.includes(socialEngineering.en) ? attacks.body.en : attacks.body.en+'\n\n'+socialEngineering.en, attacks.body.vi.includes(socialEngineering.vi) ? attacks.body.vi : attacks.body.vi+'\n\n'+socialEngineering.vi);

 const byObjective = new Map(lessons.map((lesson, topic) => [lesson.objective, {lesson, topic}]));
 const remap = {
  '2.3':'2.4', '2.4':'2.5', '4.7':'4.5', '4.8':'4.7',
  '5.1':'4.8', '5.2':'5.1', '5.3':'5.2', '5.4':'5.3', '5.5':'5.4', '5.6':'5.5'
 };
 const attach = (question, objective) => {
  const {lesson, topic} = byObjective.get(objective);
  return {...question, cert:cert.id, topic, lesson:lesson.id, objective};
 };
 const byId = new Map(cert.questions.map(question => [question.id, question]));
 const questions = lessons.flatMap((lesson, topic) => [0, 1].map(index => {
  const q = byId.get(lesson.id+'-q'+(index+1));
  const [answerEn, answerVi, whyEn, whyVi] = prep.securityAnswerRows[topic*2+index];
  const answer = bilingual(answerEn, answerVi);
  const reviewedIndex = q.options.findIndex(option => option.en === answer.en);
  const oldIntendedIndex = q.options.findIndex(option => q.explanation.en.startsWith(option.en+' best fits objective '));
  const correct = reviewedIndex >= 0 ? reviewedIndex : oldIntendedIndex;
  if (correct < 0) throw new Error('Security+ answer cannot be aligned: '+q.id);
  const options = q.options.map((option, i) => i === correct ? answer : option);
  return attach({...q, options, correct, explanation:bilingual(whyEn, whyVi)}, remap[lesson.objective] ?? lesson.objective);
 }));
 questions.push(...prep.securityAdditions.map(q => attach(q, q.objective)));
 for (const lesson of lessons) {
  lesson.checks = questions.filter(q => q.lesson === lesson.id).map(q => q.id);
  if (!lesson.checks.length) throw new Error('Uncovered Security+ objective: '+lesson.objective);
 }
 return {...cert, lessons:lessons.map(({title, body}) => ({title, body})), questions, curriculum:{...cert.curriculum, lessons}};
}

function clickhouseCertification() {
 const {source, timeMinutes, checks} = prep.clickhouse;
 const labs=prep.clickhouse.labs.map(lab=>({...lab,answer:bilingual(lab.answer,lab.answer)}));
 const groups = [
  ['M', 'Modeling data', 'Mô hình dữ liệu'],
  ['I', 'Inserting data', 'Nạp dữ liệu'],
  ['A', 'Analyzing data', 'Phân tích dữ liệu'],
  ['O', 'Optimizing queries', 'Tối ưu truy vấn'],
  ['D', 'Deduplication and mutations', 'Khử trùng lặp và cập nhật']
 ];
 const lessons = labs.map((lab, index) => ({
  ...lab, checks:[checks[index].id],
  v1:lab.objectives.map(code => (groups.findIndex(([prefix]) => prefix === code[0])+1)+'.'+code.slice(1)),
  v2:lab.objectives.map(code => (groups.findIndex(([prefix]) => prefix === code[0])+1)+'.'+code.slice(1))
 }));
 const counts = groups.map(([prefix]) => new Set(labs.flatMap(lab => lab.objectives).filter(code => code.startsWith(prefix))).size);
 const version = {
  name:'ClickHouse Certified Developer',
  date:bilingual('Practical exam · 120 minutes','Thi thực hành · 120 phút'), source,
  expected:counts, groups:groups.map(([,en,vi]) => [vi,en,0])
 };
 const desc = bilingual(
  'Practice ClickHouse SQL for modeling, ingestion, analysis, query performance and data changes.',
  'Thực hành SQL ClickHouse cho mô hình dữ liệu, nạp dữ liệu, phân tích, tối ưu truy vấn và thay đổi dữ liệu.'
 );
 return {
  id:'clickhouse', code:'CH Developer', name:'ClickHouse Certified Developer', vendor:'ClickHouse',
  category:'Data', level:bilingual('Intermediate','Trung cấp'), symbol:'CH', color:'#6d5500',
  bg:'#fff1ad', desc, source, lessons, questions:checks, flashcards:[],
  curriculum:{name:'ClickHouse Certified Developer', defaultVersion:'v2', summary:desc, versions:{v1:version,v2:version}, lessons},
  handsOn:{minutes:timeMinutes, tasks:labs,
   setup:bilingual(
    'Use clickhouse-client and a fresh sandbox. Tasks build on certhub_ch. For the S3 task, use your own readable test object. The SQL solutions appear after finishing.',
    'Dùng clickhouse-client và môi trường lab mới. Các nhiệm vụ dùng chung database certhub_ch. Với bài S3, dùng đối tượng thử nghiệm bạn có quyền đọc. Lời giải SQL hiển thị sau khi hoàn thành.'
   )
  }
 };
}

export function examCertifications(seed) {
 const ccna = seed.find(cert => cert.id === 'ccna');
 const security = seed.find(cert => cert.id === 'security');
 const improvedCcna = {...ccna, questions:[...ccna.questions, ...prep.ccnaQuestions]};
 return [improvedCcna, reviewSecurity(security), ...prep.certifications].map(cert => ({
  ...cert, examProfile:prep.profiles[cert.id], handsOn:{tasks:prep.labs[cert.id]}
 })).concat(clickhouseCertification());
}
