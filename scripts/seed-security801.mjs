import { readFile, writeFile } from 'node:fs/promises';

const objectives = [
['1.1','Security concepts and controls','Khái niệm và biện pháp kiểm soát bảo mật','Explain security concepts and controls',
`Defense in depth layers controls so one failure does not expose an asset. CIA means confidentiality (prevent unauthorized disclosure), integrity (preserve accuracy and completeness), and availability (provide reliable access). AAA separates identity proof, permission decisions, and activity records. Non-repudiation supplies evidence that an action occurred. Zero Trust continuously evaluates identity, device, context, and resource; least privilege grants only the access needed for a task.

Classify controls along two axes. Categories describe who or what implements them: technical/logical, managerial/administrative, physical/environmental, and operational. Types describe their effect: preventive, deterrent, detective, corrective, compensating, or directive. A single control can belong to one category and several types. For example, a badge reader is physical, preventive, and detective when access events are logged.

In a scenario, identify the security outcome first, then select layered controls. A firewall may prevent a connection, alerting may detect a bypass, and an incident procedure may direct a response. Do not confuse authentication with authorization, or a policy category with its control type.`,
`Defense in depth xếp nhiều lớp kiểm soát để một lỗi đơn lẻ không làm lộ tài sản. CIA gồm tính bí mật (ngăn lộ dữ liệu), toàn vẹn (giữ dữ liệu chính xác, đầy đủ) và sẵn sàng (cung cấp quyền truy cập tin cậy). AAA tách việc xác minh danh tính, quyết định quyền và ghi nhận hoạt động. Non-repudiation tạo bằng chứng cho một hành động. Zero Trust liên tục đánh giá danh tính, thiết bị, ngữ cảnh và tài nguyên; least privilege chỉ cấp quyền cần cho nhiệm vụ.

Phân loại kiểm soát theo hai trục. Nhóm kiểm soát cho biết ai hoặc cái gì thực hiện: kỹ thuật/hệ thống, quản lý/hành chính, vật lý/môi trường và vận hành. Loại kiểm soát mô tả tác dụng: ngăn ngừa, răn đe, phát hiện, khắc phục, bù trừ hoặc chỉ đạo. Một biện pháp có thể thuộc một nhóm và nhiều loại. Ví dụ, đầu đọc thẻ là kiểm soát vật lý, ngăn ngừa và có thể phát hiện khi lưu nhật ký ra vào.

Trong tình huống, xác định kết quả bảo mật cần đạt trước, rồi chọn nhiều lớp kiểm soát. Firewall có thể ngăn kết nối, cảnh báo phát hiện việc vượt qua và quy trình sự cố hướng dẫn phản ứng. Đừng nhầm xác thực với cấp quyền, hoặc nhóm chính sách với loại kiểm soát.`],
['1.2','Change management and security','Quản lý thay đổi và bảo mật','Demonstrate the impact of change management processes on security',
`A secure change starts with an owner, business justification, scope, affected stakeholders, impact analysis, risk, and approval (often CAB). Record test evidence, implementation steps, a maintenance window, monitoring, and a backout plan. A fail-forward plan describes how to complete a safe change if rollback is no longer practical. Version control and updated diagrams, policies, and SOPs preserve the approved state.

Analyze dependencies before changing a firewall rule, allow/deny list, identity provider, or legacy application. Consider downtime, service and application restarts, restricted activities, data migration, and effects on logging or security agents. Test in a representative environment, validate security requirements after deployment, and retain a clear rollback trigger and responsible person.

For exam scenarios, choose the smallest approved change that meets the need. Emergency change procedures still require documentation and retrospective review. A technically successful change can still be insecure if it opens broad access, disables telemetry, or leaves documentation inaccurate.`,
`Một thay đổi an toàn bắt đầu bằng người chịu trách nhiệm, lý do nghiệp vụ, phạm vi, bên liên quan, phân tích tác động/rủi ro và phê duyệt (thường qua CAB). Lưu bằng chứng kiểm thử, các bước triển khai, khung bảo trì, giám sát và phương án quay lui. Kế hoạch fail-forward nói cách hoàn tất an toàn khi không còn khả năng rollback thực tế. Quản lý phiên bản và cập nhật sơ đồ, chính sách, SOP giúp giữ trạng thái đã phê duyệt.

Phân tích phụ thuộc trước khi sửa firewall, allow/deny list, nhà cung cấp định danh hoặc ứng dụng cũ. Xem xét downtime, khởi động lại dịch vụ/ứng dụng, hạn chế hoạt động, chuyển dữ liệu và ảnh hưởng đến logging hay security agent. Kiểm thử ở môi trường đại diện, xác thực lại yêu cầu bảo mật sau triển khai, xác định rõ điều kiện rollback và người phụ trách.

Trong tình huống thi, chọn thay đổi nhỏ nhất đã được phê duyệt mà vẫn đáp ứng nhu cầu. Thay đổi khẩn cấp vẫn cần ghi chép và đánh giá sau đó. Thay đổi thành công về kỹ thuật vẫn có thể mất an toàn nếu mở quyền quá rộng, tắt telemetry hoặc để tài liệu sai lệch.`],
['1.3','Cryptographic solutions','Giải pháp mật mã','Explain the importance of using appropriate cryptographic solutions',
`Cryptography supports confidentiality, integrity, authentication, and non-repudiation. Symmetric encryption uses one shared secret and is efficient for bulk data; asymmetric cryptography uses public/private key pairs for key establishment and signatures. Hashing is one-way integrity checking, not encryption. Salting adds unique random input before password hashing to resist precomputed tables. Digital signatures bind a private-key holder to a message hash; verify with the public key.

PKI binds a public key to an identity through a certificate issued by a CA. Know the root of trust, CSR, trust chain, key escrow, self-signed versus third-party certificates, wildcard scope, and revocation checks via CRL or OCSP. Select encryption at the needed layer: transport, full disk, partition, file, volume, database, or record. Evaluate protocol, algorithm, key length, lifecycle, recovery, and performance.

Protect keys separately from encrypted data, rotate and revoke them when needed, and use vetted modern algorithms and protocols. Obfuscation hides representation but does not provide strong cryptographic confidentiality. A certificate validates a binding; it does not itself encrypt every communication.`,
`Mật mã hỗ trợ tính bí mật, toàn vẹn, xác thực và chống chối bỏ. Mã hóa đối xứng dùng một bí mật chung, hiệu quả với dữ liệu lớn; mật mã bất đối xứng dùng cặp khóa công khai/riêng để thiết lập khóa và ký. Hash là phép kiểm tra một chiều, không phải mã hóa. Salt bổ sung dữ liệu ngẫu nhiên riêng trước khi băm mật khẩu để chống bảng tra dựng sẵn. Chữ ký số gắn người giữ khóa riêng với hash thông điệp; xác minh bằng khóa công khai.

PKI gắn khóa công khai với danh tính qua chứng thư do CA phát hành. Nắm vững root of trust, CSR, chuỗi tin cậy, lưu ký khóa, chứng thư tự ký và bên thứ ba, phạm vi wildcard, kiểm tra thu hồi qua CRL/OCSP. Chọn lớp mã hóa phù hợp: truyền tải, toàn ổ, phân vùng, tệp, volume, cơ sở dữ liệu hoặc bản ghi. Đánh giá giao thức, thuật toán, độ dài khóa, vòng đời, khôi phục và hiệu năng.

Bảo vệ khóa tách biệt dữ liệu mã hóa; luân chuyển và thu hồi khi cần; dùng thuật toán/giao thức hiện đại đã được kiểm chứng. Obfuscation che cách biểu diễn nhưng không tạo tính bí mật mật mã mạnh. Chứng thư xác nhận mối liên kết danh tính-khóa; bản thân nó không tự mã hóa mọi giao tiếp.`],
['2.1','Threats, vulnerabilities, and threat intelligence','Mối đe dọa, lỗ hổng và tình báo mối đe dọa','Compare and contrast common threat vectors and attack surfaces',
`Model exposure across people, processes, applications, devices, networks, cloud services, and supply chains. A threat is a potential cause of harm; a vulnerability is a weakness; risk combines likelihood and impact. Threat intelligence adds context such as indicators, tactics, techniques, procedures, and source confidence. Validate freshness and relevance before acting on an indicator.

Use CVE identifiers to refer to publicly tracked vulnerabilities and CVSS to communicate technical severity; neither alone determines organizational priority. Consider exploitability, exposure, asset criticality, compensating controls, and business impact. Attack surfaces include internet-facing services, remote access, APIs, email, removable media, wireless, and human workflows.

Build a repeatable triage: identify affected assets and versions, confirm exposure, assess credible exploitation and impact, prioritize remediation, and track verification. Avoid treating every feed item as an incident or assuming a high CVSS score automatically outranks a known exploited weakness on a critical system.`,
`Mô hình hóa điểm phơi lộ ở con người, quy trình, ứng dụng, thiết bị, mạng, dịch vụ đám mây và chuỗi cung ứng. Threat là nguyên nhân tiềm tàng gây hại; vulnerability là điểm yếu; risk kết hợp khả năng xảy ra và tác động. Tình báo mối đe dọa bổ sung bối cảnh như chỉ dấu, chiến thuật, kỹ thuật, quy trình và độ tin cậy nguồn. Kiểm tra tính mới và liên quan trước khi hành động theo một chỉ dấu.

Dùng mã CVE để tham chiếu lỗ hổng công khai và CVSS để diễn đạt mức nghiêm trọng kỹ thuật; riêng từng yếu tố không quyết định ưu tiên nội bộ. Cân nhắc khả năng khai thác, mức phơi lộ, độ quan trọng tài sản, kiểm soát bù trừ và tác động nghiệp vụ. Bề mặt tấn công gồm dịch vụ công khai, truy cập từ xa, API, email, thiết bị rời, Wi-Fi và quy trình con người.

Triage lặp lại được: xác định tài sản/phiên bản bị ảnh hưởng, xác nhận phơi lộ, đánh giá khai thác và tác động, ưu tiên khắc phục, theo dõi xác minh. Đừng coi mọi mục trong feed là sự cố, hoặc giả định CVSS cao luôn phải xếp trước lỗ hổng đang bị khai thác trên hệ thống trọng yếu.`],
['2.2','Threat actors and motivations','Tác nhân và động cơ','Explain common threat actor types and attributes',
`Profile actors by capability, resources, access, patience, and motivation rather than by a single label. Categories include nation-state, organized crime, hacktivist, insider, unskilled attacker, and competitor. Motivations may include financial gain, espionage, disruption, ideology, coercion, revenge, or notoriety. The same observed technique can be used by actors with different goals.

Assess insider risk with context: authorized access can be misused intentionally, through negligence, or after account compromise. External actors may exploit public services, stolen credentials, suppliers, or social engineering. Attribution is uncertain; prioritize evidence and defensive action over unsupported claims about identity.

For scenarios, infer likely motivation and capability from target selection, persistence, requested data, timing, and behavior. Then choose proportionate controls: least privilege and monitoring for insider risk, resilience and segmentation for disruption, and identity protections against credential theft. Avoid assuming every incident is a sophisticated nation-state operation.`,
`Lập hồ sơ tác nhân theo năng lực, nguồn lực, quyền truy cập, mức kiên nhẫn và động cơ thay vì một nhãn duy nhất. Nhóm thường gặp gồm quốc gia, tội phạm có tổ chức, hacktivist, nội gián, kẻ tấn công ít kỹ năng và đối thủ cạnh tranh. Động cơ có thể là lợi ích tài chính, gián điệp, phá hoại, ý thức hệ, cưỡng ép, trả đũa hoặc danh tiếng. Cùng một kỹ thuật có thể được nhiều nhóm dùng vì các mục tiêu khác nhau.

Đánh giá rủi ro nội gián theo bối cảnh: quyền hợp lệ có thể bị lạm dụng cố ý, do bất cẩn hoặc sau khi tài khoản bị chiếm. Tác nhân bên ngoài có thể khai thác dịch vụ công khai, thông tin xác thực bị đánh cắp, nhà cung cấp hay kỹ nghệ xã hội. Quy kết nguồn gốc thường không chắc chắn; ưu tiên bằng chứng và phòng vệ thay vì khẳng định thiếu căn cứ.

Trong tình huống, suy luận động cơ/năng lực từ mục tiêu, tính dai dẳng, dữ liệu bị yêu cầu, thời điểm và hành vi. Chọn kiểm soát tương xứng: least privilege và giám sát rủi ro nội gián, khả năng phục hồi/phân đoạn trước phá hoại, bảo vệ định danh trước đánh cắp thông tin. Đừng mặc định mọi sự cố là chiến dịch quốc gia tinh vi.`],
['2.3','Vulnerability and exposure types','Các loại lỗ hổng và phơi lộ','Explain various types of vulnerabilities',
`Vulnerabilities can arise from insecure design, coding errors, misconfiguration, unsupported software, weak identity controls, exposed services, poor physical protection, and supply-chain weaknesses. Distinguish a flaw from an exploit (a method that uses it) and from an indicator that may suggest exploitation. Zero-day describes a vulnerability exploited before a fix is broadly available, not simply any new bug.

Map a finding to affected components, prerequisites, privileges, impact, and reachable attack path. Common weaknesses include injection, memory errors, insecure deserialization, broken access control, weak cryptography, default credentials, excessive permissions, and missing patches. Environment-specific configuration can turn a theoretical defect into material risk.

Select a response by cause: patch or upgrade, secure configuration, remove exposure, limit privileges, add compensating controls, or retire the asset. Verify remediation with rescanning and functional checks. Preserve evidence if exploitation is suspected; do not erase logs during routine cleanup.`,
`Lỗ hổng có thể phát sinh từ thiết kế không an toàn, lỗi lập trình, cấu hình sai, phần mềm hết hỗ trợ, kiểm soát định danh yếu, dịch vụ phơi lộ, bảo vệ vật lý kém và điểm yếu chuỗi cung ứng. Phân biệt lỗi với exploit (cách tận dụng lỗi) và chỉ dấu có thể gợi ý đã bị khai thác. Zero-day là lỗ hổng bị khai thác trước khi bản vá được phổ biến rộng, không phải mọi lỗi mới phát hiện.

Liên kết phát hiện với thành phần bị ảnh hưởng, điều kiện tiên quyết, quyền cần có, tác động và đường tấn công khả dụng. Điểm yếu thường gặp: injection, lỗi bộ nhớ, deserialize không an toàn, lỗi kiểm soát truy cập, mật mã yếu, mật khẩu mặc định, quyền thừa và thiếu bản vá. Cấu hình theo môi trường có thể biến lỗi lý thuyết thành rủi ro thật.

Chọn xử lý theo nguyên nhân: vá/nâng cấp, cấu hình an toàn, gỡ phơi lộ, giới hạn quyền, thêm kiểm soát bù trừ hoặc loại bỏ tài sản. Xác minh bằng quét lại và kiểm tra chức năng. Nếu nghi bị khai thác, giữ bằng chứng; không xóa log khi dọn dẹp thông thường.`],
['2.4','Social engineering and human attack vectors','Kỹ nghệ xã hội và đường tấn công con người','Given a scenario, analyze indicators of malicious activity',
`Social engineering manipulates people or workflows. Recognize phishing, spear phishing, whaling, smishing, vishing, quishing, impersonation, pretexting, baiting, tailgating, shoulder surfing, and business email compromise. Deepfakes and AI-generated messages can raise scale and plausibility; verify through a separate trusted channel rather than relying on polished language or familiar voice.

Indicators include unusual urgency, secrecy, payment or credential requests, lookalike domains, unexpected attachments, QR redirection, MFA fatigue, and deviations from normal approval. A message can be malicious without obvious spelling errors. Validate sender identity, destination, context, and requested action; report suspicious artifacts through the approved process.

Use layered email and identity controls, user reporting, phishing-resistant MFA where appropriate, payment verification, and rehearsed escalation. Do not shame reporters. In a scenario, contain the risky interaction, preserve the message and headers, and verify any claimed request independently.`,
`Kỹ nghệ xã hội thao túng con người hoặc quy trình. Nhận biết phishing, spear phishing, whaling, smishing, vishing, quishing, giả danh, dựng cớ, nhử mồi, bám đuôi vào khu vực, nhìn trộm màn hình và chiếm đoạt email doanh nghiệp. Deepfake và nội dung do AI tạo có thể tăng quy mô/độ thuyết phục; xác minh qua kênh tin cậy riêng, đừng dựa vào văn phong trau chuốt hay giọng nói quen thuộc.

Chỉ báo gồm thúc ép bất thường, yêu cầu giữ bí mật, thanh toán hay thông tin xác thực, tên miền giả gần giống, tệp đính kèm ngoài dự kiến, QR chuyển hướng, MFA fatigue và sai lệch quy trình phê duyệt. Email không cần lỗi chính tả mới là độc hại. Xác thực người gửi, đích đến, bối cảnh và hành động; báo cáo vật chứng theo quy trình.

Dùng kiểm soát email/định danh nhiều lớp, cơ chế báo cáo, MFA chống phishing khi phù hợp, xác minh thanh toán và diễn tập leo thang. Không làm người báo cáo xấu hổ. Trong tình huống, dừng tương tác rủi ro, giữ email/header và xác minh yêu cầu qua kênh độc lập.`],
['2.5','Malware, network, and application attack indicators','Chỉ báo mã độc và tấn công mạng/ứng dụng','Given a scenario, analyze indicators of malicious activity',
`Classify malware and attack behavior: ransomware, spyware, trojan, worm, rootkit, botnet, logic bomb, fileless activity, command and control, and data exfiltration. Network and application techniques include denial of service, on-path interception, replay, credential attacks, injection, cross-site scripting, request forgery, and exploitation of insecure APIs. Deepfakes can support impersonation and fraud.

Look for evidence such as unexpected processes, persistence, suspicious DNS or outbound connections, anomalous authentication, modified files, privilege changes, and unusual data transfer. A single indicator can be benign; correlate endpoint, identity, network, and application telemetry with time and asset context.

Defensive response prioritizes containment, evidence preservation, scope assessment, eradication, recovery, and communication. Choose controls that address the technique: rate limits and resilience for availability attacks, input validation for injection, endpoint protection and patching for malware, and egress monitoring for exfiltration.`,
`Phân loại mã độc và hành vi tấn công: ransomware, spyware, trojan, worm, rootkit, botnet, logic bomb, hoạt động fileless, command-and-control và lấy cắp dữ liệu. Kỹ thuật mạng/ứng dụng gồm từ chối dịch vụ, chặn giữa đường, phát lại, tấn công thông tin xác thực, injection, cross-site scripting, giả mạo request và khai thác API không an toàn. Deepfake có thể hỗ trợ giả danh, lừa đảo.

Tìm bằng chứng như tiến trình lạ, DNS/kết nối outbound đáng ngờ, xác thực bất thường, tệp bị sửa, thay đổi quyền và truyền dữ liệu khác thường. Một chỉ dấu riêng lẻ có thể vô hại; liên kết telemetry endpoint, định danh, mạng và ứng dụng với thời gian/tài sản.

Phản ứng phòng vệ ưu tiên cô lập, bảo toàn bằng chứng, xác định phạm vi, loại bỏ, khôi phục và truyền thông. Chọn kiểm soát đúng kỹ thuật: giới hạn tốc độ và khả năng chịu lỗi cho tấn công sẵn sàng, xác thực input cho injection, bảo vệ endpoint/vá lỗi cho mã độc, giám sát outbound cho lấy cắp dữ liệu.`],
['2.6','Artificial intelligence security risks','Rủi ro bảo mật trí tuệ nhân tạo','Given a scenario, analyze security implications of AI',
`AI systems add risks across data, model, prompt, tool, and user boundaries. Threats include training-data poisoning, model manipulation, prompt injection, data loss, privacy exposure, bias, weak explainability, hallucinations, jailbreaking, evasion, session hijacking, and unsafe code execution. A model output is not inherently trustworthy, and retrieved content can contain hostile instructions.

Map the use case: what data enters, where it is retained, which tools the model can call, who can read outputs, and what actions require human approval. Apply data minimization, access control, tenant separation, secret redaction, provenance, testing, monitoring, and least privilege to connected tools. Treat model instructions and external content as untrusted input.

For scenarios, distinguish confidentiality, integrity, availability, privacy, safety, and governance impacts. Validate outputs before consequential action, restrict executable tools, log decisions appropriately, and provide a fallback. AI can assist defense, but automation should have bounded authority and a tested rollback path.`,
`Hệ thống AI tạo rủi ro ở ranh giới dữ liệu, mô hình, prompt, công cụ và người dùng. Mối đe dọa gồm đầu độc dữ liệu huấn luyện, thao túng mô hình, prompt injection, rò rỉ dữ liệu, xâm phạm riêng tư, thiên lệch, khó giải thích, hallucination, jailbreak, né tránh, chiếm phiên và thực thi mã không an toàn. Không mặc nhiên tin đầu ra mô hình; nội dung truy xuất có thể chứa chỉ dẫn độc hại.

Lập bản đồ trường hợp sử dụng: dữ liệu nào đi vào, lưu ở đâu, mô hình được gọi công cụ nào, ai đọc kết quả và hành động nào cần con người duyệt. Áp dụng tối thiểu hóa dữ liệu, kiểm soát truy cập, tách tenant, lọc bí mật, truy xuất nguồn gốc, kiểm thử, giám sát và least privilege cho công cụ. Coi chỉ dẫn mô hình và nội dung ngoài là input không tin cậy.

Trong tình huống, phân biệt ảnh hưởng đến bí mật, toàn vẹn, sẵn sàng, riêng tư, an toàn và quản trị. Xác minh đầu ra trước hành động quan trọng, giới hạn công cụ thực thi, ghi log phù hợp và có phương án dự phòng. AI hỗ trợ phòng thủ nhưng tự động hóa phải có quyền hạn giới hạn và rollback đã kiểm thử.`],
['3.1','Architecture models and deployment','Mô hình kiến trúc và triển khai','Compare and contrast security implications of architecture models',
`Compare on-premises, cloud, hybrid, multicloud, serverless, containers, microservices, edge, and software-defined environments. Shared responsibility changes by service model: the provider secures parts of the platform while the customer remains accountable for data, identities, configuration, and workloads according to the service. Avoid assuming migration transfers all security duties.

Operational technology (OT), industrial control systems, IoT, and embedded devices may have safety, uptime, protocol, and patch-window constraints unlike general IT. Air-gapped systems reduce connectivity but still need controlled transfer, media handling, monitoring, and recovery. Segmentation, trust boundaries, and data flows should be visible in architecture diagrams.

Choose controls from system purpose and constraints: isolate critical workloads, secure management planes, protect APIs and secrets, validate images, and design identity and logging consistently. Assess availability, latency, data residency, dependencies, and failure modes before choosing a topology.`,
`So sánh on-premises, cloud, hybrid, multicloud, serverless, container, microservice, edge và môi trường software-defined. Trách nhiệm chia sẻ thay đổi theo mô hình dịch vụ: nhà cung cấp bảo vệ một phần nền tảng, còn khách hàng vẫn chịu trách nhiệm về dữ liệu, định danh, cấu hình và workload theo dịch vụ. Đừng cho rằng chuyển lên cloud đồng nghĩa chuyển hết nghĩa vụ bảo mật.

OT, hệ thống điều khiển công nghiệp, IoT và thiết bị nhúng có ràng buộc an toàn, uptime, giao thức và cửa sổ vá khác IT thông thường. Hệ thống air-gap giảm kết nối nhưng vẫn cần kiểm soát truyền dữ liệu, xử lý media, giám sát và khôi phục. Phân đoạn, ranh giới tin cậy và luồng dữ liệu phải thể hiện được trên sơ đồ kiến trúc.

Chọn kiểm soát theo mục đích/ràng buộc: cô lập workload trọng yếu, bảo vệ mặt phẳng quản trị, bảo mật API/bí mật, xác thực image và thiết kế nhất quán về định danh/log. Đánh giá sẵn sàng, độ trễ, vị trí dữ liệu, phụ thuộc và kiểu lỗi trước khi chọn topology.`],
['3.2','Secure enterprise infrastructure','Bảo mật hạ tầng doanh nghiệp','Given a scenario, apply security principles to secure enterprise infrastructure',
`Secure enterprise infrastructure with trust boundaries, segmentation, secure management paths, hardened baselines, and monitored interconnections. Separate user, server, management, guest, and sensitive workloads according to risk. Network controls include firewalls, secure remote access, DNS protections, proxying, NAC, and encryption in transit. Do not expose administrative interfaces directly to the public internet.

Account for cloud networking, virtual appliances, containers, SDN, remote workers, branch offices, and third-party links. Identity-aware access and device posture can complement network location. Restrict east-west traffic, use explicit rules, protect control planes, and document permitted data flows. For OT, preserve safety and availability while applying change windows and compensating monitoring.

In a scenario, trace the required path, identify unnecessary trust, and select the narrowest rule or architecture change. Validate both allowed and denied flows, log decisions, and include a rollback plan. A flat network may simplify operations but increases lateral movement after compromise.`,
`Bảo vệ hạ tầng doanh nghiệp bằng ranh giới tin cậy, phân đoạn, đường quản trị an toàn, baseline đã harden và kết nối được giám sát. Tách người dùng, máy chủ, quản trị, khách và workload nhạy cảm theo rủi ro. Kiểm soát mạng gồm firewall, truy cập từ xa an toàn, bảo vệ DNS, proxy, NAC và mã hóa khi truyền. Không để giao diện quản trị lộ trực tiếp ra Internet.

Tính đến mạng cloud, thiết bị ảo, container, SDN, nhân viên từ xa, chi nhánh và liên kết bên thứ ba. Truy cập theo định danh và trạng thái thiết bị bổ sung cho vị trí mạng. Hạn chế lưu lượng east-west, dùng rule tường minh, bảo vệ control plane và ghi lại luồng dữ liệu được phép. Với OT, giữ an toàn/sẵn sàng đồng thời áp dụng cửa sổ thay đổi và giám sát bù trừ.

Trong tình huống, lần theo đường đi cần thiết, tìm niềm tin thừa và chọn rule/thay đổi kiến trúc hẹp nhất. Xác thực cả luồng cho phép lẫn từ chối, ghi log quyết định và có rollback. Mạng phẳng dễ vận hành nhưng làm tăng di chuyển ngang sau khi bị xâm nhập.`],
['3.3','Data protection and classification','Bảo vệ và phân loại dữ liệu','Compare and contrast data protection techniques',
`Protect data throughout its lifecycle: create, classify, store, use, share, archive, and dispose. Classification labels should drive handling rules. Consider data sensitivity, owner, residency, retention, legal obligations, and business value. Minimize collection and access; apply need-to-know and separation of duties for sensitive records.

Controls include encryption at rest and in transit, tokenization, masking, redaction, anonymization, DLP, access logging, backups, and secure deletion. These controls solve different problems: tokenization substitutes a value, masking hides selected fields, and anonymization aims to prevent re-identification but can fail when datasets are joined. Encryption does not prevent an authorized but compromised account from reading data.

Choose protection based on threat and workflow. Validate that keys, backups, exports, and temporary copies follow the same policy. Retain evidence of disposal and test recovery. Do not confuse data sovereignty with data classification, or backup existence with recoverability.`,
`Bảo vệ dữ liệu suốt vòng đời: tạo, phân loại, lưu trữ, sử dụng, chia sẻ, lưu trữ dài hạn và hủy. Nhãn phân loại phải dẫn tới quy tắc xử lý. Cân nhắc độ nhạy, chủ sở hữu, vị trí, thời hạn lưu, nghĩa vụ pháp lý và giá trị nghiệp vụ. Giảm thiểu thu thập/truy cập; áp dụng need-to-know và phân tách nhiệm vụ cho bản ghi nhạy cảm.

Kiểm soát gồm mã hóa khi lưu/truyền, tokenization, masking, che/redact, ẩn danh, DLP, log truy cập, sao lưu và xóa an toàn. Chúng giải quyết vấn đề khác nhau: tokenization thay giá trị, masking ẩn trường chọn lọc, anonymization hướng tới ngăn tái định danh nhưng có thể thất bại khi ghép dữ liệu. Mã hóa không ngăn tài khoản hợp lệ nhưng bị chiếm đọc dữ liệu.

Chọn biện pháp theo đe dọa và quy trình. Đảm bảo khóa, bản sao lưu, bản xuất và bản tạm theo cùng chính sách. Lưu bằng chứng hủy và kiểm thử khôi phục. Đừng nhầm chủ quyền dữ liệu với phân loại dữ liệu, hoặc có backup với khôi phục được.`],
['3.4','Resilience, continuity, and recovery','Khả năng phục hồi, liên tục và khôi phục','Explain the importance of resilience and recovery in security architecture',
`Resilience limits disruption and restores an acceptable service. Business impact analysis identifies critical functions, dependencies, outage costs, and recovery priorities. RTO is the target time to restore; RPO is the target maximum data loss measured in time. These are business requirements, not guarantees from a backup product.

Compare full, incremental, and differential backups; snapshots; replication; immutable or offline copies; hot, warm, and cold sites; clustering; and geographic redundancy. Each trades recovery speed, cost, complexity, and exposure to correlated failure. Apply least privilege to backup administration and separate backup credentials from production identity.

Document continuity and disaster recovery plans, dependencies, contacts, and decision authority. Test restore and failover under realistic conditions, record gaps, and update plans. A successful backup job does not prove data is intact or recoverable. Include ransomware scenarios, cloud dependency failures, and communication needs.`,
`Khả năng phục hồi giới hạn gián đoạn và khôi phục dịch vụ ở mức chấp nhận được. BIA xác định chức năng trọng yếu, phụ thuộc, chi phí downtime và thứ tự khôi phục. RTO là thời gian mục tiêu để khôi phục; RPO là lượng mất dữ liệu tối đa tính theo thời gian. Đây là yêu cầu nghiệp vụ, không phải bảo đảm từ sản phẩm backup.

So sánh backup full, incremental, differential; snapshot; replication; bản sao bất biến/offline; site nóng/ấm/lạnh; clustering và dự phòng địa lý. Mỗi phương án đánh đổi tốc độ khôi phục, chi phí, độ phức tạp và lỗi tương quan. Áp dụng least privilege cho quản trị backup và tách thông tin xác thực backup khỏi định danh production.

Ghi kế hoạch liên tục/khôi phục thảm họa, phụ thuộc, liên hệ và thẩm quyền quyết định. Kiểm thử restore/failover trong điều kiện thực tế, ghi lỗ hổng rồi cập nhật. Job backup thành công không chứng minh dữ liệu nguyên vẹn hay khôi phục được. Bao gồm kịch bản ransomware, lỗi phụ thuộc cloud và nhu cầu truyền thông.`],
['4.1','Mitigating controls and security technologies','Kiểm soát giảm thiểu và công nghệ bảo mật','Given a scenario, apply mitigating controls, techniques, and solutions to secure the environment',
`Match controls to the objective and placement. Use segmentation, access control, hardening, sandboxing, deception technology (honeypots, honeynets, honeyfiles, honeytokens, canary accounts), monitoring, MDM, allow/block lists, and IDS/IPS. Distinguish network-based, host-based, and wireless detection/prevention. A firewall filters traffic; a WAF focuses on application-layer web requests; rate limiting reduces abusive request volume.

Other controls include content filters and DLP, proxying, EDR/XDR/antivirus, NAC with 802.1X and endpoint posture, secrets scanning, input validation, secure cookies, static code analysis, code signing, and email authentication (SPF, DKIM, DMARC, BIMI). OS controls include Group Policy and SELinux. Understand what each observes, blocks, or merely reports.

Layer preventive, detective, and response measures. Consider false positives, bypass paths, operational impact, and ownership. In a scenario, place the control at the boundary where it can see the behavior and verify it produces usable alerts.`,
`Ghép kiểm soát với mục tiêu và vị trí. Dùng phân đoạn, kiểm soát truy cập, hardening, sandbox, công nghệ đánh lừa (honeypot, honeynet, honeyfile, honeytoken, canary account), giám sát, MDM, allow/block list và IDS/IPS. Phân biệt phát hiện/ngăn chặn ở mạng, host và Wi-Fi. Firewall lọc lưu lượng; WAF tập trung request web tầng ứng dụng; rate limit giảm lượng request lạm dụng.

Kiểm soát khác gồm bộ lọc nội dung/DLP, proxy, EDR/XDR/antivirus, NAC với 802.1X và posture endpoint, quét secrets, xác thực input, secure cookie, static code analysis, ký mã và xác thực email (SPF, DKIM, DMARC, BIMI). Kiểm soát hệ điều hành gồm Group Policy và SELinux. Nắm mỗi công cụ quan sát, chặn hay chỉ báo cáo gì.

Xếp lớp biện pháp ngăn ngừa, phát hiện và phản ứng. Cân nhắc false positive, đường né tránh, tác động vận hành và chủ sở hữu. Trong tình huống, đặt kiểm soát tại ranh giới thấy được hành vi và xác minh cảnh báo có ích.`],
['4.2','Hardware, software, and data asset management','Quản lý tài sản phần cứng, phần mềm và dữ liệu','Explain the security implications of proper hardware, software, and data asset management',
`Asset management spans planning and scope, acquisition/procurement, assignment and accounting, monitoring/tracking, and disposal/decommissioning. Maintain an authoritative inventory with owner, location, business function, sensitivity, version, dependencies, support status, and lifecycle state. Discovery tools can find unknown devices but require validation and ownership assignment.

Procurement should review supplier risk, security requirements, licensing, provenance, update support, and secure configuration. Track changes and reconcile cloud resources, virtual machines, SaaS, mobile endpoints, data stores, and shadow IT. Data asset records should capture classification, retention, permitted use, and approved sharing.

At end of life, revoke credentials and certificates, remove management access, sanitize storage using an approved method, document transfer or destruction, and update the inventory. Forgotten assets can retain sensitive data or become unpatched footholds. Tie inventory to vulnerability, incident, and access-management workflows.`,
`Quản lý tài sản gồm lập kế hoạch/phạm vi, mua sắm, giao nhận/hạch toán, giám sát/theo dõi và thanh lý/ngừng vận hành. Duy trì danh mục chuẩn có chủ sở hữu, vị trí, chức năng nghiệp vụ, độ nhạy, phiên bản, phụ thuộc, trạng thái hỗ trợ và vòng đời. Công cụ phát hiện có thể tìm thiết bị lạ nhưng cần xác minh và gán chủ sở hữu.

Mua sắm cần xem xét rủi ro nhà cung cấp, yêu cầu bảo mật, license, nguồn gốc, hỗ trợ cập nhật và cấu hình an toàn. Theo dõi thay đổi và đối soát tài nguyên cloud, máy ảo, SaaS, thiết bị di động, kho dữ liệu và shadow IT. Hồ sơ tài sản dữ liệu cần ghi phân loại, thời hạn lưu, mục đích được phép và chia sẻ được duyệt.

Khi hết vòng đời, thu hồi thông tin xác thực/chứng thư, bỏ quyền quản trị, làm sạch lưu trữ theo phương pháp được duyệt, ghi nhận bàn giao/hủy và cập nhật danh mục. Tài sản bị quên có thể giữ dữ liệu nhạy cảm hoặc thành điểm xâm nhập chưa vá. Nối danh mục với quản lý lỗ hổng, sự cố và truy cập.`],
['4.3','Vulnerability management','Quản lý lỗ hổng','Given a scenario, perform tasks associated with vulnerability management',
`A vulnerability-management program defines scope, ownership, scan cadence, credentials, maintenance constraints, severity thresholds, exceptions, and reporting. Discovery methods include authenticated and unauthenticated scans, agent-based assessment, configuration review, penetration testing, and bug bounty results. Each has coverage limits; validate findings and track false positives.

Prioritize using severity plus exploit evidence, exposure, asset criticality, business context, and compensating controls. CVSS helps express technical severity, while organizational risk determines action. Remediation can be patching, configuration change, isolation, replacement, or a documented time-bound exception with an owner and compensating control.

Coordinate safely with operations, especially for OT and fragile systems. Retest to verify closure, monitor exceptions, and report age and trend. A scan is a point-in-time view; continuous asset discovery and change tracking reduce blind spots. Preserve logs and evidence when malicious activity is suspected.`,
`Chương trình quản lý lỗ hổng xác định phạm vi, chủ sở hữu, chu kỳ quét, thông tin xác thực, giới hạn bảo trì, ngưỡng mức độ, ngoại lệ và báo cáo. Phương pháp khám phá gồm quét có/không xác thực, đánh giá bằng agent, rà cấu hình, kiểm thử xâm nhập và kết quả bug bounty. Mỗi cách có giới hạn bao phủ; xác minh phát hiện và theo dõi false positive.

Ưu tiên dựa trên mức nghiêm trọng cộng bằng chứng khai thác, phơi lộ, độ trọng yếu, bối cảnh nghiệp vụ và kiểm soát bù trừ. CVSS diễn đạt độ nghiêm trọng kỹ thuật; rủi ro tổ chức quyết định hành động. Khắc phục bằng vá, đổi cấu hình, cô lập, thay thế hoặc ngoại lệ có thời hạn, chủ sở hữu và kiểm soát bù trừ.

Phối hợp an toàn với vận hành, nhất là OT/hệ thống mong manh. Quét lại xác minh đóng, theo dõi ngoại lệ và báo cáo tuổi/xu hướng. Quét chỉ là ảnh chụp thời điểm; khám phá tài sản liên tục và theo dõi thay đổi giảm điểm mù. Giữ log/bằng chứng khi nghi có hoạt động độc hại.`],
['4.4','Security monitoring and alerting','Giám sát và cảnh báo bảo mật','Explain security alerting and monitoring concepts and tools',
`Monitoring combines endpoint, network, identity, cloud, application, email, and physical telemetry. Logs should have reliable timestamps, source identity, adequate retention, access protection, and useful fields. SIEM normalizes and correlates events; SOAR can orchestrate bounded actions. Neither replaces quality data, tuning, or analyst judgment.

Investigate alerts by validating source and time, identifying affected users/assets, comparing a baseline, correlating related events, and determining scope and impact. Look for impossible travel, repeated failures, unusual privilege use, suspicious process chains, DNS anomalies, data egress, and policy violations. Distinguish signal from expected maintenance or known automation.

Tune detection for meaningful coverage, measure alert quality, document escalation thresholds, and preserve evidence. High-severity alerts need timely triage, but severity labels do not establish compromise on their own. Ensure monitoring does not create excessive access to sensitive logs.`,
`Giám sát kết hợp telemetry endpoint, mạng, định danh, cloud, ứng dụng, email và vật lý. Log cần timestamp tin cậy, định danh nguồn, thời hạn lưu phù hợp, bảo vệ truy cập và trường hữu ích. SIEM chuẩn hóa/liên kết sự kiện; SOAR có thể điều phối hành động trong giới hạn. Không công cụ nào thay thế dữ liệu tốt, tinh chỉnh và phán đoán chuyên viên.

Điều tra cảnh báo bằng cách xác minh nguồn/thời gian, xác định người/tài sản bị ảnh hưởng, so baseline, liên kết sự kiện và đánh giá phạm vi/tác động. Tìm đăng nhập không thể di chuyển hợp lý, nhiều lần thất bại, dùng quyền bất thường, chuỗi tiến trình đáng ngờ, DNS khác lạ, truyền dữ liệu ra ngoài và vi phạm chính sách. Phân biệt tín hiệu với bảo trì/tự động hóa đã biết.

Tinh chỉnh phát hiện để bao phủ có ý nghĩa, đo chất lượng cảnh báo, ghi ngưỡng leo thang và bảo toàn bằng chứng. Cảnh báo mức cao cần triage nhanh nhưng nhãn severity tự nó không chứng minh bị xâm nhập. Đảm bảo giám sát không làm quá nhiều người có quyền xem log nhạy cảm.`],
['4.5','Identity and access management','Quản lý định danh và truy cập','Given a scenario, apply concepts related to identity and access management',
`IAM covers identity proofing, provisioning and deprovisioning, authentication, authorization, federation, accounting, and privileged access. Apply least privilege, role-, attribute-, rule-, time-, and mandatory access models as appropriate. Separate duties, review access regularly, use just-in-time elevation, and remove access promptly when a role changes or ends.

Know SAML, LDAP, OAuth, single sign-on, passkeys, passwordless authentication, password managers, MFA factors, backup codes, and emergency accounts. A token or federated assertion is trusted only when issuer, audience, signature, scope, lifetime, and redirect handling are validated. Protect recovery paths and privileged accounts as carefully as primary login.

Service, third-party, and emergency accounts need named owners, narrow permissions, monitoring, and lifecycle review. In a scenario, identify the identity type and required resource, then select the smallest permission and appropriate authentication strength. Record approval and access-review evidence.`,
`IAM bao gồm xác minh danh tính, cấp/thu hồi tài khoản, xác thực, cấp quyền, liên kết danh tính, ghi nhận hoạt động và quyền đặc biệt. Áp dụng mô hình quyền tối thiểu theo vai trò, thuộc tính, quy tắc, thời gian hoặc bắt buộc tùy trường hợp. Phân tách nhiệm vụ, rà soát quyền định kỳ, nâng quyền đúng lúc và thu hồi nhanh khi đổi/nghỉ vai trò.

Nắm SAML, LDAP, OAuth, đăng nhập một lần, passkey, đăng nhập không mật khẩu, password manager, yếu tố MFA, mã dự phòng và tài khoản khẩn cấp. Token/assertion liên kết chỉ đáng tin khi xác minh issuer, audience, chữ ký, scope, thời hạn và redirect. Bảo vệ đường khôi phục và tài khoản đặc quyền như đăng nhập chính.

Tài khoản dịch vụ, bên thứ ba và khẩn cấp cần chủ sở hữu rõ, quyền hẹp, giám sát và rà soát vòng đời. Trong tình huống, xác định loại định danh/tài nguyên rồi chọn quyền nhỏ nhất và độ mạnh xác thực phù hợp. Lưu bằng chứng phê duyệt và rà soát quyền.`],
['4.6','Security automation and orchestration','Tự động hóa và điều phối bảo mật','Given a scenario, apply automation and orchestration solutions to secure operations',
`Automation can provision users and resources, enforce desired state, detect anomalies, manage tickets, and coordinate response. Scripting and orchestration improve repeatability and speed, but mistakes can scale quickly. Define the intended outcome, inputs, permissions, dependencies, failure modes, and human approval points before deployment.

Use guardrails: scoped credentials, code review, testing, rate limits, idempotent actions, audit logs, dry runs, rollback, and separation between detection and destructive containment. Evaluate process engineering, complexity, financial cost, deployment risk, and service impact. Measure time saved, baseline compliance, downtime, and false actions.

AI capabilities may include agents, chatbots, predictive analysis, and AI-augmented baselines. Treat external content and model output as untrusted; restrict tools and protect secrets against prompt injection. CI/CD integrations should scan and enforce policy without exposing signing keys or production credentials.`,
`Tự động hóa có thể cấp tài khoản/tài nguyên, áp desired state, phát hiện bất thường, quản lý ticket và phối hợp phản ứng. Script/điều phối tăng tính lặp lại và tốc độ nhưng lỗi cũng có thể lan nhanh. Xác định kết quả, input, quyền, phụ thuộc, kiểu lỗi và điểm cần con người duyệt trước triển khai.

Dùng guardrail: credential giới hạn, review mã, kiểm thử, rate limit, thao tác idempotent, audit log, dry-run, rollback và phân tách phát hiện với cô lập phá hủy. Đánh giá kỹ thuật quy trình, độ phức tạp, chi phí, rủi ro triển khai và tác động dịch vụ. Đo thời gian tiết kiệm, tuân thủ baseline, downtime và hành động sai.

AI có thể gồm agent, chatbot, phân tích dự đoán và baseline tăng cường bằng AI. Coi nội dung ngoài/đầu ra mô hình là không tin cậy; giới hạn công cụ và bảo vệ bí mật trước prompt injection. Tích hợp CI/CD nên quét, thực thi chính sách mà không để lộ khóa ký hay credential production.`],
['4.7','Incident response activities','Hoạt động ứng phó sự cố','Summarize concepts associated with incident response activities',
`Prepare with roles, contact trees, playbooks, legal and privacy guidance, evidence procedures, communications, and tested tooling. Detect and analyze by validating the report, preserving relevant logs and artifacts, establishing timeline, scope, impact, and confidence. Containment limits spread; eradication removes the cause; recovery restores trusted operations with heightened monitoring.

Coordinate technical responders with leadership, legal, privacy, HR, communications, regulators, customers, insurers, and law enforcement as applicable. Define notification thresholds and decision authority in advance. Ransomware negotiations, if considered, require leadership, legal, and law-enforcement guidance; do not promise payment or make unilateral commitments.

Close with lessons learned, root-cause analysis, control improvements, and evidence retention. Maintain chain of custody when evidence may be used in legal or disciplinary proceedings. A responder should avoid destructive cleanup before scope and evidence needs are understood.`,
`Chuẩn bị vai trò, danh bạ liên hệ, playbook, hướng dẫn pháp lý/quyền riêng tư, thủ tục bằng chứng, truyền thông và công cụ đã kiểm thử. Phát hiện/phân tích bằng cách xác thực báo cáo, bảo toàn log/vật chứng, lập timeline, phạm vi, tác động và độ tin cậy. Cô lập hạn chế lan rộng; loại bỏ xử lý nguyên nhân; khôi phục đưa hệ thống về vận hành tin cậy với giám sát tăng cường.

Phối hợp đội kỹ thuật với lãnh đạo, pháp chế, quyền riêng tư, nhân sự, truyền thông, cơ quan quản lý, khách hàng, bảo hiểm và cơ quan thực thi pháp luật khi phù hợp. Xác định trước ngưỡng thông báo và người có thẩm quyền. Nếu cân nhắc đàm phán ransomware, cần hướng dẫn lãnh đạo, pháp chế và cơ quan chức năng; không tự hứa trả tiền hay cam kết đơn phương.

Kết thúc bằng bài học kinh nghiệm, phân tích nguyên nhân gốc, cải thiện kiểm soát và lưu giữ bằng chứng. Duy trì chain of custody khi bằng chứng có thể dùng cho tố tụng/kỷ luật. Người ứng phó tránh dọn dẹp phá hủy trước khi hiểu phạm vi và nhu cầu bằng chứng.`],
['4.8','Investigation data, artifacts, and sources','Dữ liệu, vật chứng và nguồn điều tra','Given a scenario, use data, artifacts, and sources to support a security investigation',
`An investigation can use logs, packet captures, endpoint telemetry, memory and disk artifacts, file hashes, email headers, DNS records, identity events, cloud audit trails, and threat intelligence. Establish a timeline and link observations to a specific host, account, process, and source. A hash identifies content but does not prove maliciousness without context or reputation evidence.

Preserve originals where possible, record collection time and method, protect access, and maintain chain of custody. Document time zones, clock skew, tool versions, and transformations. Correlate independent sources while tracking confidence and gaps. Sensitive collection should follow legal, privacy, and organizational authority.

Use evidence to answer a defined question: what happened, when, which assets/accounts were involved, what data may be affected, and what remains uncertain. Separate fact from inference. Avoid overclaiming attribution from a single IP, domain, hash, or geolocation result.`,
`Điều tra có thể dùng log, packet capture, telemetry endpoint, vật chứng bộ nhớ/ổ đĩa, hash tệp, email header, bản ghi DNS, sự kiện định danh, audit cloud và tình báo mối đe dọa. Lập timeline và liên kết quan sát với host, tài khoản, tiến trình và nguồn cụ thể. Hash nhận diện nội dung nhưng không tự chứng minh độc hại nếu thiếu bối cảnh/uy tín nguồn.

Bảo toàn bản gốc khi có thể, ghi thời điểm/phương pháp thu thập, bảo vệ quyền truy cập và duy trì chain of custody. Ghi múi giờ, lệch đồng hồ, phiên bản công cụ và biến đổi đã làm. Liên kết nguồn độc lập, theo dõi độ tin cậy và khoảng trống. Thu thập dữ liệu nhạy cảm phải theo thẩm quyền pháp lý, quyền riêng tư và tổ chức.

Dùng bằng chứng trả lời câu hỏi cụ thể: chuyện gì, khi nào, tài sản/tài khoản nào liên quan, dữ liệu nào có thể bị ảnh hưởng và điều gì chưa rõ. Tách sự thật khỏi suy luận. Đừng quy kết quá mức từ một IP, domain, hash hoặc kết quả địa lý.`],
['5.1','Governance, policies, and security program','Quản trị, chính sách và chương trình bảo mật','Summarize elements of effective security governance',
`Governance assigns authority, accountability, risk appetite, objectives, and oversight. A security program aligns people, processes, and technology with business strategy. Know the roles of executives, board, security leadership, system owners, data owners, custodians, users, and third parties. Policies state intent and requirements; standards set mandatory specifics; procedures give steps; guidelines recommend practices.

Program artifacts can include acceptable-use, access-control, data-classification, encryption, retention, incident-response, business-continuity, disaster-recovery, change-management, and remote-work policies. Standards may define password, logging, hardening, or cryptographic parameters. Procedures should be actionable, owned, versioned, approved, communicated, and reviewed.

Map controls to objectives and evidence, assign risk owners, and report meaningful metrics to leadership. Exceptions should be documented, approved, time-bound, and monitored. A policy that is not communicated, measurable, or enforceable will not reliably change behavior.`,
`Quản trị phân bổ thẩm quyền, trách nhiệm giải trình, khẩu vị rủi ro, mục tiêu và giám sát. Chương trình bảo mật kết nối con người, quy trình và công nghệ với chiến lược nghiệp vụ. Nắm vai trò lãnh đạo, hội đồng, lãnh đạo an ninh, chủ hệ thống/dữ liệu, người quản lý dữ liệu, người dùng và bên thứ ba. Policy nêu chủ trương/yêu cầu; standard đặt chi tiết bắt buộc; procedure hướng dẫn bước; guideline khuyến nghị thực hành.

Tài liệu chương trình có thể gồm chính sách sử dụng chấp nhận được, kiểm soát truy cập, phân loại dữ liệu, mã hóa, lưu trữ, ứng phó sự cố, liên tục kinh doanh, khôi phục thảm họa, quản lý thay đổi và làm việc từ xa. Standard quy định mật khẩu, logging, hardening hay tham số mật mã. Procedure cần khả thi, có chủ sở hữu, quản lý phiên bản, phê duyệt, phổ biến và rà soát.

Ánh xạ kiểm soát tới mục tiêu/bằng chứng, gán chủ rủi ro và báo cáo chỉ số có ý nghĩa. Ngoại lệ phải được ghi nhận, duyệt, giới hạn thời gian và giám sát. Chính sách không được truyền đạt, đo lường hoặc thực thi sẽ khó thay đổi hành vi.`],
['5.2','Risk management and analysis','Quản lý và phân tích rủi ro','Explain elements of the risk management process',
`Risk analysis identifies assets, threats, vulnerabilities, likelihood, impact, and existing controls. Qualitative methods use ranked categories; quantitative methods estimate values such as loss expectancy and annualized loss. Record assumptions and uncertainty. Inherent risk is considered before controls; residual risk remains after controls.

Treat risk by avoiding the activity, mitigating with controls, transferring or sharing through contracts/insurance, or accepting it with authorized ownership. Select treatment against risk appetite, legal obligations, cost, and business benefit. A risk register tracks description, owner, rating, treatment, due date, evidence, and review cycle.

Risk is not identical to vulnerability severity. A moderate technical issue on a critical exposed service can outrank a severe flaw on an isolated disposable lab. Reassess after changes, incidents, new intelligence, or supplier events. Escalate risk above delegated tolerance rather than hiding it in a ticket queue.`,
`Phân tích rủi ro xác định tài sản, mối đe dọa, lỗ hổng, khả năng xảy ra, tác động và kiểm soát hiện có. Định tính dùng nhóm xếp hạng; định lượng ước tính giá trị như tổn thất kỳ vọng. Ghi giả định và độ bất định. Rủi ro vốn có xét trước kiểm soát; rủi ro tồn dư còn lại sau kiểm soát.

Xử lý bằng né tránh hoạt động, giảm thiểu bằng kiểm soát, chuyển/gánh chung qua hợp đồng-bảo hiểm hoặc chấp nhận với chủ rủi ro có thẩm quyền. Chọn phương án theo khẩu vị rủi ro, nghĩa vụ pháp lý, chi phí và lợi ích nghiệp vụ. Risk register theo dõi mô tả, chủ sở hữu, xếp hạng, xử lý, hạn, bằng chứng và chu kỳ rà soát.

Rủi ro không đồng nhất với độ nghiêm trọng lỗ hổng. Lỗi kỹ thuật vừa phải trên dịch vụ trọng yếu đang lộ có thể ưu tiên hơn lỗi nghiêm trọng trong lab cô lập có thể bỏ đi. Đánh giá lại sau thay đổi, sự cố, tình báo mới hoặc sự kiện nhà cung cấp. Leo thang rủi ro vượt ngưỡng được giao thay vì để chìm trong hàng đợi ticket.`],
['5.3','Third-party and supply-chain risk','Rủi ro bên thứ ba và chuỗi cung ứng','Explain the importance of third-party risk management',
`Third-party risk covers suppliers, cloud providers, processors, contractors, software components, and downstream dependencies. Inventory relationships and classify them by data access, criticality, connectivity, concentration, and substitutability. Assess security posture before onboarding and throughout the relationship.

Due diligence may review independent assurance reports, penetration-test summaries, vulnerability practices, incident history, business continuity, data handling, subcontractors, and geographic exposure. Contract terms should address security requirements, breach notification, audit rights, data use and deletion, service levels, access, and exit support. A certification or questionnaire is evidence, not proof of zero risk.

Monitor material changes, incidents, ownership, and fourth-party dependencies. Limit access, segment integrations, require secure development and signed updates where practical, and plan an exit. A supplier with a small direct footprint can still be critical if operations depend on it.`,
`Rủi ro bên thứ ba bao gồm nhà cung cấp, cloud provider, đơn vị xử lý dữ liệu, nhà thầu, thành phần phần mềm và phụ thuộc hạ nguồn. Lập danh mục quan hệ, phân loại theo quyền dữ liệu, độ trọng yếu, kết nối, tập trung và khả năng thay thế. Đánh giá tư thế bảo mật trước onboarding và suốt quan hệ.

Thẩm định có thể rà báo cáo đảm bảo độc lập, tóm tắt pentest, thực hành lỗ hổng, lịch sử sự cố, liên tục kinh doanh, xử lý dữ liệu, nhà thầu phụ và phơi lộ địa lý. Hợp đồng cần nêu yêu cầu bảo mật, thông báo vi phạm, quyền audit, sử dụng/xóa dữ liệu, SLA, truy cập và hỗ trợ thoát dịch vụ. Chứng nhận/bảng hỏi là bằng chứng, không chứng minh rủi ro bằng không.

Giám sát thay đổi trọng yếu, sự cố, quyền sở hữu và phụ thuộc bên thứ tư. Giới hạn truy cập, phân đoạn tích hợp, yêu cầu phát triển an toàn/ký bản cập nhật khi khả thi và chuẩn bị phương án rời đi. Nhà cung cấp có kết nối nhỏ vẫn có thể trọng yếu nếu vận hành phụ thuộc họ.`],
['5.4','Regulatory and compliance requirements','Yêu cầu pháp quy và tuân thủ','Explain compliance and data privacy requirements',
`Compliance maps applicable laws, regulations, contracts, and frameworks to accountable owners, processes, controls, and evidence. Obligations vary by jurisdiction, data type, industry, and role. Common themes include privacy, breach notification, retention, access, security safeguards, and data-subject rights. Confirm applicability with qualified legal or compliance personnel.

Frameworks such as ISO/IEC 27001, NIST CSF, and CIS Controls can organize security work, but adopting a framework does not automatically satisfy every legal obligation. Maintain a control matrix linking requirement, implementation, evidence, owner, and review date. Track exceptions and changes in scope.

Minimize personal data, define purpose and retention, protect transfers, and honor authorized access or deletion requests. Preserve records needed for legal holds. Distinguish compliance evidence from actual risk reduction: a control can be documented yet ineffective.`,
`Tuân thủ ánh xạ luật, quy định, hợp đồng và framework áp dụng tới chủ sở hữu, quy trình, kiểm soát và bằng chứng. Nghĩa vụ thay đổi theo khu vực pháp lý, loại dữ liệu, ngành và vai trò. Chủ đề phổ biến gồm quyền riêng tư, thông báo vi phạm, lưu trữ, truy cập, biện pháp bảo vệ và quyền chủ thể dữ liệu. Xác nhận phạm vi với pháp chế/chuyên viên tuân thủ đủ thẩm quyền.

Framework như ISO/IEC 27001, NIST CSF và CIS Controls giúp tổ chức công việc bảo mật nhưng áp dụng framework không tự động đáp ứng mọi nghĩa vụ pháp lý. Duy trì ma trận liên kết yêu cầu, triển khai, bằng chứng, chủ sở hữu và ngày rà soát. Theo dõi ngoại lệ và thay đổi phạm vi.

Giảm thiểu dữ liệu cá nhân, xác định mục đích/thời hạn, bảo vệ truyền tải và thực hiện yêu cầu truy cập/xóa hợp lệ. Giữ hồ sơ theo legal hold. Phân biệt bằng chứng tuân thủ với giảm rủi ro thực tế: kiểm soát có tài liệu vẫn có thể kém hiệu quả.`],
['5.5','Audits, assessments, and reporting','Kiểm toán, đánh giá và báo cáo','Explain types and purposes of security assessments and audits',
`Audits assess conformance against defined criteria and evidence; assessments evaluate risk, control design, or effectiveness. Internal and external reviews differ in independence, scope, and purpose. Know the difference between audit, attestation, certification, vulnerability assessment, penetration test, red-team exercise, and tabletop exercise. Scope and rules of engagement must be approved.

Evidence may include policies, configurations, logs, tickets, interviews, samples, technical tests, and recovery results. Maintain provenance, completeness, and access controls. Findings should state condition, criterion, cause, consequence, risk, owner, corrective action, and due date. Severity should be consistent and actionable.

Report exceptions and trends clearly to the right audience, with limitations and residual risk. Track remediation to verified closure. An audit finding is not automatically an incident, and a clean report is not proof that no threats exist. Avoid testing systems outside authorized scope.`,
`Kiểm toán đánh giá sự phù hợp với tiêu chí và bằng chứng xác định; assessment đánh giá rủi ro, thiết kế hoặc hiệu lực kiểm soát. Rà soát nội bộ/bên ngoài khác nhau về độc lập, phạm vi và mục đích. Phân biệt audit, attestation, chứng nhận, đánh giá lỗ hổng, pentest, red-team và tabletop. Phạm vi/quy tắc tham gia phải được phê duyệt.

Bằng chứng có thể gồm chính sách, cấu hình, log, ticket, phỏng vấn, mẫu, kiểm thử kỹ thuật và kết quả khôi phục. Giữ nguồn gốc, tính đầy đủ và kiểm soát truy cập. Finding nên nêu tình trạng, tiêu chí, nguyên nhân, hệ quả, rủi ro, chủ sở hữu, hành động sửa và hạn. Mức độ cần nhất quán, có thể hành động.

Báo cáo ngoại lệ/xu hướng rõ cho đúng đối tượng, kèm giới hạn và rủi ro tồn dư. Theo dõi khắc phục tới khi xác minh đóng. Finding kiểm toán không tự động là sự cố; báo cáo sạch cũng không chứng minh không có mối đe dọa. Không kiểm thử ngoài phạm vi được phép.`],
['5.6','Security awareness and training','Nhận thức và đào tạo bảo mật','Explain the importance of security awareness practices',
`Awareness helps people recognize risk and follow safe processes; role-based training builds the skills needed for specific duties. Topics can include reporting, phishing and QR risks, MFA, password managers, data handling, privacy, physical security, remote work, AI use, and incident escalation. Content should be accessible, relevant, and updated as threats and workflows change.

Measure outcomes with reporting rates, time to report, repeat behaviors, knowledge checks, and qualitative feedback—not only course completion or simulated click rates. Simulations should be authorized, proportionate, privacy-conscious, and followed by constructive coaching. Provide a simple reporting path and respond without blame.

Leaders set expectations and model behavior. Tailor training for privileged administrators, developers, executives, finance, help desk, and incident responders. Awareness complements technical controls; it does not transfer the organization’s security responsibility to individual employees.`,
`Nhận thức giúp mọi người nhận diện rủi ro và tuân thủ quy trình an toàn; đào tạo theo vai trò xây kỹ năng cho nhiệm vụ cụ thể. Chủ đề gồm báo cáo, phishing/QR, MFA, trình quản lý mật khẩu, xử lý dữ liệu, quyền riêng tư, bảo mật vật lý, làm việc từ xa, dùng AI và leo thang sự cố. Nội dung cần dễ tiếp cận, sát thực tế và cập nhật khi đe dọa/quy trình thay đổi.

Đo kết quả bằng tỷ lệ báo cáo, thời gian báo cáo, hành vi lặp lại, kiểm tra kiến thức và phản hồi định tính—không chỉ hoàn tất khóa học hay tỷ lệ bấm mô phỏng. Mô phỏng phải được cho phép, tương xứng, tôn trọng riêng tư và có hướng dẫn cải thiện mang tính xây dựng. Cung cấp cách báo cáo đơn giản và phản hồi không đổ lỗi.

Lãnh đạo đặt kỳ vọng và làm gương. Cá nhân hóa đào tạo cho quản trị đặc quyền, lập trình viên, lãnh đạo, tài chính, help desk và ứng phó sự cố. Nhận thức bổ sung cho kiểm soát kỹ thuật; không chuyển trách nhiệm bảo mật của tổ chức sang từng nhân viên.`]
];

const domains=[
 ['General Security Concepts','Khái niệm bảo mật tổng quát',16],
 ['Threats, Vulnerabilities, and Attacks','Mối đe dọa, lỗ hổng và tấn công',24],
 ['Security Architecture','Kiến trúc bảo mật',19],
 ['Security Operations','Vận hành bảo mật',27],
 ['Security Program Management and Oversight','Quản lý và giám sát chương trình bảo mật',14]
];
const groups=domains.map(([en,vi,w])=>[vi,en,w]);
const lessons=objectives.map(([objective,key,titleVi,titleEn,bodyEn,bodyVi],i)=>{
 const id='sy0801-'+objective.replace('.','-');
 const taskVi=`Tình huống: nhóm được giao ${titleVi.toLowerCase()} cho một môi trường doanh nghiệp có dữ liệu nhạy cảm, nhân viên từ xa và dịch vụ cloud. Hãy ghi (1) tài sản/phạm vi, (2) rủi ro hoặc yêu cầu chính, (3) hai kiểm soát phù hợp, (4) cách xác minh hiệu quả và (5) bằng chứng cần lưu. Nêu một đánh đổi vận hành và cách giới hạn tác động. Trình bày theo thứ tự ưu tiên, phân biệt điều đã biết với giả định. Không thực hiện thay đổi trên hệ thống thật nếu chưa có phê duyệt và cửa sổ bảo trì.`;
 const taskEn=`Scenario: your team must apply ${key.toLowerCase()} to an enterprise environment with sensitive data, remote staff, and cloud services. Record (1) assets and scope, (2) the primary risk or requirement, (3) two suitable controls, (4) how to verify effectiveness, and (5) evidence to retain. State one operational trade-off and how to limit impact. Prioritize the steps and separate facts from assumptions. Do not change a live system without authorization and a maintenance window.`;
 const answerVi=`Bài làm tốt cần nêu rõ phạm vi và chủ sở hữu trước khi chọn giải pháp; liên kết từng kiểm soát với rủi ro cụ thể thay vì chỉ liệt kê công cụ. Xác định cấu hình/trạng thái mong muốn, cách kiểm thử cả trường hợp được phép lẫn bị chặn, log hoặc tài liệu làm bằng chứng, và ngưỡng cần leo thang. Tính đến phụ thuộc, quyền tối thiểu, tác động dịch vụ, quyền riêng tư và phương án quay lui. Nếu còn rủi ro tồn dư, ghi người chấp nhận, thời hạn xem lại và biện pháp bù trừ.`;
 const answerEn=`A strong response states scope and ownership before selecting a solution, and links each control to a specific risk instead of listing tools. Define the desired state, test both allowed and denied cases, identify logs or records as evidence, and set escalation criteria. Account for dependencies, least privilege, service impact, privacy, and rollback. If residual risk remains, record who accepts it, when it will be reviewed, and the compensating control.`;
 return {id,title:{vi:titleVi,en:titleEn},objective,body:{vi:bodyVi,en:bodyEn},task:{vi:taskVi,en:taskEn},answer:{vi:answerVi,en:answerEn},checks:[id+'-q1',id+'-q2'],v1:[objective],v2:[objective]};
});
const concepts=[
 ['Defense in depth','Phòng thủ nhiều lớp'],['Approved change with a tested backout plan','Thay đổi được duyệt kèm rollback đã kiểm thử'],['PKI certificate validation and revocation','Xác minh và thu hồi chứng thư PKI'],['CVE and CVSS with exposure context','CVE/CVSS kèm bối cảnh phơi lộ'],['Nation-state actor','Tác nhân cấp quốc gia'],['Misconfiguration','Cấu hình sai'],['Out-of-band verification','Xác minh qua kênh độc lập'],['Command and control','Command and control'],['Prompt injection','Prompt injection'],['Shared responsibility','Trách nhiệm chia sẻ'],['Network segmentation','Phân đoạn mạng'],['Data classification','Phân loại dữ liệu'],['Recovery point objective (RPO)','Mục tiêu điểm khôi phục (RPO)'],['Web application firewall (WAF)','Tường lửa ứng dụng web (WAF)'],['Asset lifecycle inventory','Danh mục vòng đời tài sản'],['Authenticated vulnerability scan','Quét lỗ hổng có xác thực'],['Security information and event management (SIEM)','Quản lý thông tin/sự kiện bảo mật (SIEM)'],['Least privilege and access review','Least privilege và rà soát truy cập'],['Guardrails, scoped permissions, and rollback','Guardrail, quyền giới hạn và rollback'],['Incident response playbook','Playbook ứng phó sự cố'],['Chain of custody','Chuỗi bảo quản vật chứng'],['Approved policies, standards, and procedures','Chính sách, tiêu chuẩn và quy trình được phê duyệt'],['Risk register with an accountable owner','Sổ đăng ký rủi ro có chủ sở hữu'],['Supplier due diligence','Thẩm định nhà cung cấp'],['Control matrix mapped to applicable requirements','Ma trận kiểm soát gắn với yêu cầu áp dụng'],['Evidence-based findings and retesting','Finding dựa trên bằng chứng và kiểm thử lại'],['Role-based security training','Đào tạo bảo mật theo vai trò']
];
const distractorPool=[
 ['Encryption at rest','Mã hóa khi lưu trữ'],['Change advisory board approval','Phê duyệt của hội đồng CAB'],['Honeypot deployment','Triển khai honeypot'],['Vulnerability severity score alone','Chỉ dựa vào điểm nghiêm trọng lỗ hổng'],['Full disk encryption','Mã hóa toàn ổ đĩa'],['Public key infrastructure','Hạ tầng khóa công khai'],['Incident eradication','Loại bỏ sự cố'],['Endpoint detection and response (EDR)','Phát hiện và phản hồi endpoint (EDR)'],['Data retention schedule','Lịch lưu trữ dữ liệu'],['Annual penetration test','Kiểm thử xâm nhập hàng năm'],['A deny-all firewall rule','Rule firewall từ chối tất cả'],['Security awareness completion rate only','Chỉ tỷ lệ hoàn tất đào tạo'],['Certificate revocation list (CRL)','Danh sách thu hồi chứng thư (CRL)'],['Software allow list','Danh sách cho phép phần mềm'],['Zero trust network access','Truy cập mạng Zero Trust'],['Business impact analysis','Phân tích tác động nghiệp vụ'],['Immutable backup copy','Bản sao lưu bất biến'],['Content delivery network (CDN)','Mạng phân phối nội dung (CDN)'],['Static code analysis','Phân tích mã tĩnh'],['Multifactor authentication (MFA)','Xác thực đa yếu tố (MFA)'],['Network address translation (NAT)','Chuyển đổi địa chỉ mạng (NAT)'],['Security information and event management (SIEM)','Quản lý thông tin/sự kiện bảo mật (SIEM)'],['Patch management','Quản lý bản vá'],['Data loss prevention (DLP)','Ngăn mất dữ liệu (DLP)'],['Disaster recovery site','Địa điểm khôi phục thảm họa'],['Security operations center (SOC)','Trung tâm vận hành bảo mật (SOC)']
];
const questionFor=(l,i,n)=>{
 const [answer,answerVi]=concepts[i];
 const wrong=[0,1,2].map(k=>distractorPool[(i*5+n*7+k*9)%distractorPool.length]);
 const choices=[[answer,answerVi],...wrong],correct=(i+n*2)%4,ordered=choices.slice(correct).concat(choices.slice(0,correct)),opts=ordered.map(([en,vi])=>({en,vi}));
 const vi=n===0?`Trong mục ${l.objective} (${l.title.vi}), biện pháp/khái niệm nào phù hợp nhất với yêu cầu được mô tả?`:`Một chuyên viên đang xử lý tình huống thuộc mục ${l.objective} (${l.title.vi}). Lựa chọn nào nên được ưu tiên xem xét?`;
 const en=n===0?`For objective ${l.objective} (${l.title.en}), which concept or control best fits the requirement?`:`An analyst is handling a scenario within objective ${l.objective} (${l.title.en}). Which option should be prioritized?`;
 return {id:l.id+'-q'+(n+1),cert:'security',topic:i,lesson:l.id,question:{vi,en},options:opts,correct,explanation:{vi:`${answerVi} là lựa chọn phù hợp nhất trong ngữ cảnh mục tiêu ${l.objective}. Khi làm đề tình huống, đối chiếu yêu cầu, phạm vi và bằng chứng trước khi chọn; các phương án khác phục vụ mục tiêu bảo mật khác.`,en:`${answer} best fits objective ${l.objective}. For scenario questions, compare the requirement, scope, and evidence before selecting; the other options address different security goals.`}};
};
const questions=lessons.flatMap((l,i)=>[questionFor(l,i,0),questionFor(l,i,1)]);
const examSource='https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf';
const curriculum={summary:{vi:'Giáo trình song ngữ độc lập bám đủ 27 mục tiêu CompTIA Security+ SY0-801 V8. Mỗi mục có bài giảng, bài tập tình huống và câu hỏi tự kiểm tra.',en:'An independent bilingual curriculum mapped to all 27 CompTIA Security+ SY0-801 V8 objectives. Each objective includes a lesson, a scenario exercise, and knowledge checks.'},exam:{maxQuestions:90,timeMinutes:90,passingScore:750,questionTypes:{vi:'Trắc nghiệm và câu hỏi thực hành theo tình huống',en:'Multiple-choice and performance-based questions'}},updated:'2026-12-28',source:examSource,versions:{v1:{name:'SY0-801 V8 · Objectives v2.0',date:{vi:'Đề cương CompTIA 2025',en:'CompTIA 2025 objectives'},source:examSource,expected:[3,6,4,8,6],groups},v2:{name:'SY0-801 V8 · Objectives v2.0',date:{vi:'Đề cương CompTIA 2025',en:'CompTIA 2025 objectives'},source:examSource,expected:[3,6,4,8,6],groups}},lessons};
const path=new URL('../content/catalog.json',import.meta.url),catalog=JSON.parse(await readFile(path,'utf8'));
const cert=catalog.find(x=>x.id==='security');
if(!cert)throw new Error('Security+ certification not found');
cert.code='SY0-801';
cert.name='CompTIA Security+';
cert.desc={vi:'Chứng chỉ nền tảng an ninh mạng. Giáo trình CertHub được ánh xạ theo đề cương SY0-801 V8 hiện hành.',en:'Foundational cybersecurity certification. CertHub curriculum maps to the current SY0-801 V8 exam objectives.'};
cert.source=examSource;
cert.curriculum=curriculum;
cert.lessons=lessons.map(l=>({title:l.title,body:l.body}));
cert.questions=questions;
await writeFile(path,JSON.stringify(catalog,null,2)+'\n');
console.log(`Updated Security+ SY0-801 V8: ${lessons.length} lessons, ${questions.length} original practice checks.`);
