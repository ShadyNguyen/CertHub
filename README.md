# CertHub v6 — Learning Studio
Bản nâng cấp từ CertHub v5, song ngữ Anh – Việt. Tập trung vào thiết kế phòng học theo tình huống, hoạt động hướng dẫn và thực hành. Dữ liệu giáo trình/câu hỏi gốc được giữ lại.

## v6.0 — Khu học tập
- Khung Learning Studio bằng React: tìm kiếm bài theo tên và mục tiêu, điều hướng theo chương, tiến độ, bốn hoạt động trong bài, thông tin môi trường lab và mục tiêu bên cạnh nội dung.
- Bắt đầu bằng tình huống của bài, sau đó kiến thức, mô hình tương tác, thực hành và kiểm tra. Giữ toàn bộ giáo trình đã có (30 lộ trình, 264 bài và 675 câu trong seed hiện tại).
- Chế độ luyện tập và kiểm tra trong bài phản hồi ngay khi chọn; thi thử có thời gian vẫn chỉ hiển thị đáp án sau khi nộp.
- Ca có dữ kiện và CLI Trainer ghi nhận bước xác minh trong mô hình riêng với tự xác nhận thực hành. Đây chưa phải chấm điểm trên hạ tầng thật; các lab chạy bên ngoài vẫn cần tự đối chiếu.
- Giữ NestJS, PostgreSQL, ID nội dung, dữ liệu tiến độ người dùng. Các màn hình và engine lab kế thừa được giữ nguyên, chưa di chuyển toàn bộ khỏi JavaScript cũ.
- Có 14 ca phân tích dữ kiện và 14 câu hỏi tình huống Anh–Việt trong các bài hiện có của CCNA, Security+, Network+, CySA+, ClickHouse và Oracle DBA I/II. Mỗi ca có ba dữ kiện, trình tự chẩn đoán và cách xác minh kết quả.
- AWS Data Engineer – Associate (DEA-C01) có 4 bài và 8 câu tình huống. SAA-C03 và DVA-C03 mỗi lộ trình có thêm 3 bài và 6 câu. Các bài có bài tập, kết quả kỳ vọng và lời giải Anh–Việt. Phạm vi là các chủ đề chọn lọc từ đề cương AWS.

## Chạy local trên Windows
Cài Node.js 24 LTS và Docker Desktop (hoặc PostgreSQL 17 tự quản lý). Mở CMD tại thư mục chứa package.json.

```cmd
copy .env.example .env
docker compose up -d db
npm ci
npm run dev
```

Mở http://127.0.0.1:3000. NestJS API chạy trên http://127.0.0.1:8080. Tài khoản đăng ký đầu tiên có quyền admin. Chọn mật khẩu riêng cho môi trường ngoài máy cá nhân, sửa đồng thời DATABASE_URL và POSTGRES_PASSWORD trong .env. Docker Compose chỉ mở database trên loopback; tên volume là certhub_pg, dữ liệu giữ lại khi khởi động lại.

Chờ healthcheck PostgreSQL thành healthy trước khi chạy npm run dev (docker compose ps). Chạy bản production local:
```cmd
npm run build
npm start
```
Tắt bằng Ctrl+C. Dừng database: docker compose stop db. Không dùng docker compose down -v nếu muốn giữ dữ liệu.

Nếu đã có PostgreSQL, tạo database và user rồi sửa DATABASE_URL; không cần Docker. Cấu hình API_ORIGIN trong môi trường chạy Next nếu đổi cổng backend; APP_ORIGIN xác định origin trình duyệt được phép ghi dữ liệu. Next proxy /api vào NestJS nên cookie cùng origin. App mặc định chỉ bind local, không cấu hình public sẵn.

## Thiết kế học tập
Tham khảo mô hình chia khóa học thành modules và units trong Microsoft Learn, hoạt động theo khóa học của Coursera, và tình huống công việc kết hợp lab của Cisco Networking Academy. Không sao chép UI hoặc bài giảng; giao diện và tình huống mô phỏng tự biên soạn.
- Phòng học tập trung, outline chương/bài có tiến độ, điều hướng bài trước/sau, sidebar thu gọn.
- Bài giảng tương tác mở bằng tình huống và checklist nhiệm vụ cụ thể; lab trực tiếp trong bài, đọc kiến thức phía dưới.
- Có bước guided lab, knowledge check và tổng kết; lưu vị trí học theo tài khoản.
- 31 nhóm kịch bản/mô hình dùng lại cho 171 bài/chủ đề của 26 chứng chỉ, 522 câu hỏi seed, cả EN/VI. Mô phỏng không kết nối môi trường hệ thống thật. Checklist là tự đánh dấu, không phải chấm lab tự động.
- CCNA và CompTIA Security+ SY0-801 V8 có giáo trình ánh xạ theo toàn bộ mục tiêu thi. 24 chứng chỉ khác vẫn là kiến thức nền tảng, chưa bao phủ hết syllabus thi chính thức. Không có video giả hoặc câu hỏi đề thi thật.
- Security+ SY0-801 V8 có 27 bài theo 27 mục tiêu chính thức, 54 câu hỏi tự biên soạn, bài tập tình huống và lời giải kỳ vọng song ngữ. Phần đề cương, tỉ trọng lĩnh vực và thông số bài thi được lưu trong `content/catalog.json`; script `scripts/seed-security801.mjs` dựng lại khóa học. API đồng bộ phiên bản nội dung khi khởi động mà không xóa tiến độ học hoặc lịch sử trả lời.

## Kiến trúc và mã nguồn
- **Next.js 16 / React:** web/app là frontend shell, phát hành build Next và proxy API. Để giữ nội dung, mô phỏng và tính năng cũ, phần giao diện học tập hiện dùng engine HTML/JS kế thừa từ v4 trong web/public, được cải tiến bố cục và nhiệm vụ. Khung Learning Studio v6 sử dụng React component trong web/app/learning-workspace.jsx; các nội dung bài và engine mô phỏng kế thừa vẫn ở web/public. Chưa chuyển toàn bộ sang TypeScript.
- **NestJS 11:** api/main.mjs (controller, server), api/service.mjs (API và nghiệp vụ), api/database.mjs (postgres driver).
- **PostgreSQL**: database quan hệ với JSONB cho nội dung song ngữ; schema và seed có khóa tránh khởi tạo đồng thời. Nội dung seed ở content/catalog.json, không phát hành qua thư mục public.
- **Docker Compose:** database.
- **PGlite** chỉ dùng trong kiểm thử PostgreSQL nhúng; runtime kết nối PostgreSQL server qua pg.Pool, không SQLite. Redis chưa thêm vì một instance API local chưa cần cache riêng.
- Bản demo trên Sites là static frontend có cùng giao diện, không phải backend PostgreSQL hosted. Tiến độ browser riêng; không dùng dữ liệu đăng nhập thật.

## REST API
/api/health; /api/register; /api/login; /api/logout; /api/me; /api/bootstrap; /api/certifications; /api/certifications/:id; /api/questions; GET/PUT /api/progress; POST /api/answer; POST /api/quiz/submit; POST /api/admin/questions/import.

Mật khẩu băm scrypt, salt, cookie HttpOnly SameSite Strict, session token hash. Giới hạn đăng nhập tại instance, kiểm tra origin, phân quyền, body limits. Chấm điểm dựa dữ liệu PostgreSQL, không chống gian lận vì đáp án vẫn cấp cho study UI. Chưa triển khai HTTPS/nginx production, reset mật khẩu, mail, rate limit phân tán và monitoring.

Admin import JSON giống v4, tối đa 1.000 câu/lần; id đáp án bắt đầu từ 0, có mã chứng chỉ, topic, question/options/explanation song ngữ. Nội dung và đáp án cần tự biên soạn/rá soát.

## Chuyển dữ liệu từ v4 (tùy chọn)
Đảm bảo sao lưu cả SQLite và PostgreSQL, dừng v4. Chỉ dùng database PostgreSQL mới chưa có user; script không xóa dữ liệu và sẽ rollback nếu lỗi. Chạy:
```cmd
node --env-file=.env scripts/migrate-v4.mjs "C:\path\to\v4\.data\certhub.sqlite"
```
Script đọc database SQLite cũ riêng biệt để chuyển user, progress, câu hỏi, lịch sử và đáp án. Không copy session; đăng nhập lại. Chưa kiểm thử migration với file database thật của bạn. Không tự chuyển progress localStorage của Site.

## Kiểm thử
```cmd
npm test
npm run build
```
Kiểm thử API với PGlite theo SQL PostgreSQL: auth, cô lập tài khoản, progress, server scoring, import, logout/login. Kiểm thử render mô hình 148 bài và 31 kiểu mô phỏng; production Next build. Kiểm tra giao diện Sites trên trình duyệt với CCNA và CKA. Môi trường kiểm thử không có Docker/PostgreSQL server thực, nên chưa kiểm chứng kết nối TCP tới PostgreSQL container. Không có dữ liệu cá nhân/thông tin thật trong ZIP.

## Tham khảo workflow học tập
- https://learn.microsoft.com/en-us/training/support/learn-content-types
- https://www.coursera.support/s/article/learner-000001245
- https://www.netacad.com/courses/ccna-2-implementing-enterprise-networks
