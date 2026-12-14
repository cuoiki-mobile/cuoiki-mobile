# Kế hoạch Backend ProTOEIC Mobile

Backend là một REST API phục vụ app Android và web quản trị, bao trọn 12 flow trong [user-story](../../user-story/README.md). Không cần realtime hay WebSocket.

- [Plan tổng quan của nhóm](../README.md): phân công 4 người, tiến độ chung.
- [01-data-model.md](01-data-model.md): collection, index và quy tắc ghi dữ liệu.
- [02-api.md](02-api.md): danh sách endpoint theo flow.

## 1. Cần chốt trước khi code

Cột "Tạm dùng" là phương án kế hoạch này đang theo. Các mục in đậm ở cột "Hạn chốt" phải quyết đúng hạn, vì đổi sau khi code sẽ phải làm lại nhiều. Các mục khác chỉ là đổi cấu hình hoặc sửa một chỗ.

| # | Câu hỏi | Tạm dùng | Ảnh hưởng nếu đổi | Hạn chốt |
|---|---|---|---|---|
| 1 | Bảng quy đổi điểm Nghe/Đọc (BR-02) | Bảng giả trong file JSON, mỗi phần 5-495 | Thay file JSON. Chưa có bảng thật thì chưa nghiệm thu được TC-16 | Trước GĐ 4 |
| 2 | Đăng ký bằng số điện thoại (FR-01)? | Chỉ email | Phải đổi cột định danh tài khoản | **Trước GĐ 1** |
| 3 | Bài thi dở lưu ở đâu? | Chỉ trong app. Server nhận bài đã nộp | Muốn làm tiếp trên máy khác thì cần thêm API lưu nháp | **Trước GĐ 4** |
| 4 | "Thẻ đến hạn" gồm gì (Phụ lục B, mục 10)? | Chỉ từ vựng | Sửa cách đếm ở `/today` | Trước GĐ 6 |
| 5 | Nhiệm vụ "làm 1 đề" tính thế nào? | Nộp 1 lượt thi trong ngày | Sửa điều kiện ở `/today` | Trước GĐ 6 |
| 6 | Câu đúng trong bài thi có cộng XP không (BR-17)? | Không, chỉ luyện tập mới cộng | Thêm bước cộng XP khi nộp bài | Trước GĐ 4 |
| 7 | Mức XP của từng Level | 500 XP mỗi Level | Sửa một hằng số | Trước GĐ 6 |
| 8 | Câu sai làm lại đúng thì có rời tab Câu sai? | Có, vì BR-13 tính theo lần trả lời gần nhất | Phải lưu thêm lịch sử trả lời | Trước GĐ 3 |
| 9 | Nguồn đề, audio, ảnh (NFR-11) | Nhóm tự soạn 3 đề mẫu | Việc này tốn thời gian, nên làm song song từ tuần đầu | **Trước GĐ 2** |

Thẻ mục tiêu ở Trang chủ (SCR-02) có "số ngày còn lại" nhưng ERD không có ngày đích. Kế hoạch này thêm trường `targetDate`, không bắt buộc nhập.

## 2. Công nghệ

| Phần | Chọn | Ghi chú |
|---|---|---|
| Nền | Node.js, TypeScript (strict), Express 5 | |
| Dữ liệu | MongoDB, Mongoose | Chạy dạng replica set để dùng được transaction. Atlas có sẵn, máy local thì cấu hình trong Docker Compose |
| Kiểm tra đầu vào | Zod | Sinh tài liệu Swagger từ chính schema này bằng `zod-to-openapi` |
| Đăng nhập | JWT (access token), bcrypt | Refresh token là chuỗi ngẫu nhiên, trong DB chỉ lưu bản băm |
| Ảnh, audio | Cloudinary | DB chỉ lưu URL và dung lượng |
| Kiểm thử | Vitest, Supertest, mongodb-memory-server | Dùng `MongoMemoryReplSet` để test được transaction |
| Bảo vệ | helmet, express-rate-limit | |

## 3. Cấu trúc code

```text
backend/
  src/
    config/        biến môi trường, hằng số (XP, lịch ôn, bảng điểm)
    middleware/    xác thực, phân quyền, validate, xử lý lỗi
    modules/
      auth/        routes, controller, service, schema (Zod)
      users/
      exams/       đề, câu hỏi, gói offline
      practice/    trả lời, câu sai, đánh dấu
      attempts/    nộp bài, chấm điểm, lịch sử
      grammar/
      vocab/
      activity/    Trang chủ, Hôm nay, streak, XP
      content/     thông báo, tìm kiếm, video, phản hồi
      admin/
    models/        Mongoose model
    app.ts
    server.ts
  scripts/         nhập dữ liệu mẫu từ JSON
  tests/
```

Logic nghiệp vụ đặt ở `service`, controller chỉ nhận và trả dữ liệu. Phần tính điểm, streak và lịch ôn viết thành hàm thuần để test không cần DB.

## 4. Năm nguyên tắc xuyên suốt

1. **Gửi lại không bị trùng.** Lượt thi và phiên học có UUID do app tạo. Câu luyện tập và lần ôn từ nhận diện theo người dùng, câu hỏi (hoặc từ) và giờ làm do app gửi.
2. **Server chấm lại.** App chấm ngay để dùng được khi offline. Server không tin kết quả app gửi mà tự chấm từ phương án đã chọn.
3. **Ngày tính theo máy người dùng.** BR-15 đặt lại lúc 00:00 giờ thiết bị, nên app gửi kèm `localDate` dạng `YYYY-MM-DD`. Server từ chối nếu lệch quá 1 ngày so với thời điểm làm, trừ khi đồng hồ máy chạy nhanh (xem [cách xử lý](01-data-model.md#thời-điểm-do-app-gửi)).
4. **Lượt thi đã nộp không đổi.** Lưu luôn đáp án đúng tại lúc nộp, nên quản trị viên sửa đề thì lịch sử cũ vẫn giữ nguyên.
5. **Xóa đề, xóa câu hỏi đều là xóa mềm.** Người đang giữ đề offline vẫn nộp được bài, và lịch sử vẫn mở được.

**Đánh đổi cần biết:** gói đề gửi xuống app có kèm đáp án, để chấm ngay và làm offline. Vì vậy việc ẩn đáp án khi thi (BR-09) do app đảm nhiệm. Với một app tự luyện thì chấp nhận được.

## 5. Các giai đoạn

Ước lượng cho một người code tay, gồm cả viết test, chưa tính soạn nội dung đề.

| GĐ | Nội dung | Flow | Sprint | Ngày công |
|---|---|---|---|---|
| 0 | Khung dự án | - | S1 | 1 |
| 1 | Tài khoản | 01, một phần 11 | S1 | 2,5 |
| 2 | Đề thi và dữ liệu mẫu | 02, 06 | S1 | 2,5 |
| 3 | Luyện tập chấm ngay | 03 | S2 | 2,5 |
| 4 | Nộp bài, chấm điểm, lịch sử | 04, 05 | S2 | 2,5 |
| 5 | Ngữ pháp và từ vựng | 07, 08 | S3 | 3 |
| 6 | Trang chủ, Hôm nay, XP | 09 | S3 | 2,5 |
| 7 | Offline, cài đặt, quản trị | 10, 11, 12 | S4 | 4 |
| 8 | Hoàn thiện và deploy | tất cả | S4 | 1,5 |
| | **Cộng phần code** | | | **22** |
| | Dự phòng khoảng 18% | | | 4 |
| | **Tổng nên lên lịch** | | | **26** |

Tài liệu BA (mục 2.8) ước lượng backend 5-7 ngày công. Con số đó chỉ gần với giai đoạn 0-2. Muốn làm đủ 12 flow thì nên xếp 26 ngày, nhóm cần tính lại lịch. Dự phòng ưu tiên cho GĐ 3 và 4, nơi có chấm điểm và chống trùng dữ liệu.

**Nếu thiếu thời gian:** giai đoạn 0-4 (11 ngày, chưa tính dự phòng) là đủ cho MVP. Cắt trước các phần mức Could: mini game, video, phản hồi, tìm kiếm, thông báo, từ cá nhân.

### Việc chạy song song: soạn nội dung

Không nằm trong 26 ngày trên, do bạn làm web phụ trách. Ước lượng thô theo mức 10 phút mỗi câu (soạn câu, phương án, giải thích, kiểm tra lại); soạn thử 10 câu rồi tính lại.

| Nội dung | Số lượng | Ước lượng (ngày công) | Cần trước |
|---|---|---|---|
| File JSON mẫu và hướng dẫn soạn | 1 | 0,5 | Đầu GĐ 2 |
| Đề 100 câu Đọc, năm 2024 | 100 câu | 2 | GĐ 3 |
| Đề đầy đủ, năm khác 2024 | 200 câu | 4 | GĐ 4 |
| Audio và ảnh cho phần Nghe của đề đầy đủ | 100 câu | 2 | GĐ 4 |
| Đề 100 câu Đọc thứ hai (bỏ được nếu thiếu người) | 100 câu | 2 | GĐ 4 |
| Ngữ pháp: 5 chủ đề, mỗi chủ đề 10 câu và 1 bài lý thuyết | 50 câu | 1,5 | GĐ 5 |
| Từ vựng: 2 bộ, tổng khoảng 100 từ | 100 từ | 1 | GĐ 5 |
| **Tổng** | | **13** | |

Audio có thể tạo bằng công cụ đọc văn bản, nhưng cần kiểm tra điều khoản sử dụng. Trong lúc chờ, backend và app dùng đề giả do script sinh ra.

**Trạng thái (14/12/2026):** phần code của cả 9 giai đoạn đã xong ở [backend/](../../backend/README.md), gồm test tự động. Các ô còn trống cần tài khoản cloud, nội dung thật hoặc app.

### Giai đoạn 0. Khung dự án

- [x] Khởi tạo TypeScript strict, ESLint, Prettier, script `dev`, `build`, `test`.
- [x] Docker Compose chạy MongoDB dạng replica set.
- [x] Đọc biến môi trường qua Zod, thiếu biến thì dừng ngay khi khởi động.
- [x] Middleware validate, xử lý lỗi theo một định dạng chung, ghi log có che mật khẩu và token.
- [x] Swagger tại `/docs`, kiểm tra sống tại `/health`.
- [ ] GitHub Actions chạy lint và test. *Đã có file cấu hình, chưa chạy lần nào trên GitHub.*

**Xong khi:** clone về, chạy theo README là gọi được `/health`; CI xanh.

### Giai đoạn 1. Tài khoản (US-01, US-02, US-16)

- [x] Đăng ký, đăng nhập, làm mới token, đăng xuất.
- [x] Khóa 5 phút sau 5 lần sai liên tiếp, trả về số giây còn lại.
- [x] Xem, sửa hồ sơ, đổi mật khẩu, xóa tài khoản; mục tiêu điểm 10-990, bội số 5.
- [x] Script tạo tài khoản quản trị đầu tiên. Đăng ký thường luôn ra quyền `user`.
- [x] Middleware kiểm tra đăng nhập, quyền quản trị và tài khoản bị khóa.

**Xong khi:** TC-01 đến TC-06, TC-27 và TC-32 đạt ở mức API.

### Giai đoạn 2. Đề thi và dữ liệu mẫu (US-04 đến US-07, US-17)

- [x] Model đề, nhóm câu, câu hỏi; trạng thái nháp/xuất bản; kiểm tra 3 phương án với Part 2, 4 phương án với phần còn lại.
- [x] Script nhập đề từ JSON, chạy lại không tạo trùng, báo rõ câu nào sai cấu trúc.
- [x] Chốt file JSON mẫu để người soạn bắt đầu.
- [x] Script sinh đề giả: 1 đề 200 câu đúng BR-18 và 2 đề 100 câu, thuộc ít nhất 2 năm (có 2024).
- [x] Danh sách đề: lọc năm, Part, tìm không phân biệt hoa thường và dấu, phân trang, tổng số.
- [x] Chi tiết đề mở cho khách. Nội dung câu hỏi yêu cầu đăng nhập.
- [ ] Tải ảnh, audio lên Cloudinary, kiểm tra audio tua được (hỗ trợ HTTP Range). *Đã có code, mới thử với tệp lưu trên máy vì chưa có tài khoản Cloudinary.*
- [ ] Deploy API và MongoDB Atlas qua HTTPS, để app và web dùng chung từ cuối S1.

**Xong khi:** TC-08, TC-09, TC-10 đạt ở mức API; trả nội dung một đề 200 câu dưới 500 ms trên máy local.

### Giai đoạn 3. Luyện tập chấm ngay (US-08, US-09, US-25, US-35, US-36)

- [x] Nhận câu trả lời theo lô, dùng chung cho lúc online (1 câu) và đồng bộ sau (nhiều câu).
- [x] Chấm, lưu theo lần trả lời gần nhất, bỏ qua câu trả lời cũ hơn bản đang có.
- [x] Cộng 10 XP khi một câu đúng lần đầu, cập nhật hoạt động trong ngày.
- [x] Tiến độ theo đề và Part: đã làm, đúng, % chính xác, số câu sai.
- [x] Danh sách câu sai, đánh dấu câu, xóa tiến độ, lọc theo độ khó.

**Xong khi:** gửi cùng một lô hai lần, kể cả khi đồng hồ máy chạy nhanh, thì tiến độ, XP và số câu trong ngày không đổi; TC-36, TC-47, TC-48 đạt ở mức API.

### Giai đoạn 4. Nộp bài, chấm điểm, lịch sử (US-10 đến US-15, US-37, US-38)

- [x] Nhận bài nộp theo UUID, chấm, quy đổi điểm, thống kê theo Part.
- [x] Đề chỉ có phần Đọc thì không trả tổng điểm (BR-02).
- [x] Lịch sử mới nhất trước, lọc theo đề, dữ liệu cho biểu đồ điểm.
- [x] Mở lại chi tiết một lượt với đáp án tại lúc nộp.
- [ ] Nhập đề thật vừa soạn xong, đối chiếu điểm bằng tay với một bài mẫu.
- [x] Unit test hàm chấm: bài trống, đúng hết, có câu bỏ trống, đề 100 câu.

US-10, US-11, US-12 phần lớn nằm ở app. Server chỉ lưu cờ đánh dấu và số giây đã dùng trong bài nộp.

**Xong khi:** TC-16, TC-17, TC-18, TC-49 đạt ở mức API; nộp lại cùng UUID chỉ có một bản ghi.

### Giai đoạn 5. Ngữ pháp và từ vựng (US-18, US-19, US-29 đến US-34)

- [x] Chủ đề ngữ pháp kèm tiến độ, bài lý thuyết, đánh dấu đã học, 10 câu ngẫu nhiên.
- [x] Trả lời câu ngữ pháp dùng lại toàn bộ giai đoạn 3.
- [x] Bộ từ, chủ đề, tìm kiếm; trạng thái thuộc, yêu thích.
- [x] Từ đến hạn và lịch ôn 1, 3, 7, 14, 30 ngày (BR-16).
- [x] Thêm, sửa, xóa từ cá nhân; chỉ chủ sở hữu truy cập được.
- [x] Bộ câu cho trò ghép từ với nghĩa.

**Xong khi:** TC-24, TC-33, TC-41 đến TC-46 đạt ở mức API; unit test lịch ôn đi đủ 5 mức và trường hợp rớt về mức 1.

### Giai đoạn 6. Trang chủ, Hôm nay, XP (US-26, US-27, US-28, US-39, US-40)

- [x] Nhận phiên học (số giây) theo UUID.
- [x] Tính streak: hôm nay chưa học thì vẫn giữ streak đến hôm qua; bỏ trọn một ngày thì về 0.
- [x] API Trang chủ gộp: streak, biểu đồ tuần, XP, Level, mục tiêu, gợi ý Part yếu.
- [x] API Hôm nay: 3 nhiệm vụ và x/3, không có thẻ đến hạn thì nhiệm vụ ôn thẻ tính là xong.
- [x] Mục tiêu tự đặt, thông báo trong app, tìm kiếm toàn app.

**Xong khi:** TC-37 đến TC-40, TC-50, TC-51 đạt ở mức API; có unit test streak cho các mốc quanh 00:00.

### Giai đoạn 7. Offline, cài đặt, quản trị (US-20 đến US-24)

- [x] Làm API quản trị trước tiên, vì web đang chờ: đề, nhóm câu, câu hỏi, tải tệp, xuất bản, khóa/mở tài khoản.
- [x] Bật CORS cho đúng tên miền của web quản trị.
- [x] Gói đề offline: câu hỏi, danh sách tệp kèm dung lượng, số phiên bản.
- [x] Test đồng bộ: gửi lại, sai thứ tự, đề đã bị xóa hoặc đã sửa, hai thiết bị cùng gửi, đồng hồ máy chạy nhanh.
- [x] Lưu cài đặt nhắc học, giao diện, cỡ chữ.
- [x] Xuất bản đề lần đầu thì tạo thông báo cho người bật "Thông báo đề mới".
- [x] Tuyển sinh, phản hồi, video và vị trí đang xem.

Thông báo nhắc học do app tự đặt trên máy, server không gửi. Giao diện quản trị do bạn làm web phụ trách; trước khi web xong thì dùng Swagger và file JSON.

**Xong khi:** TC-19, TC-20, TC-31, TC-34, TC-35 đạt ở mức API.

### Giai đoạn 8. Hoàn thiện và deploy

- [x] Rà index bằng `explain()` cho danh sách đề, tiến độ, lịch sử, từ đến hạn.
- [x] Rà bảo mật: giới hạn tần suất, kích thước request, người dùng A không đọc được dữ liệu của B.
- [ ] Nhập dữ liệu thật lên server, sao lưu trước buổi demo.
- [x] Tài khoản demo có sẵn lịch sử, streak và từ đến hạn.
- [ ] Chạy hết 12 flow trên app nối với server thật.

**Xong khi:** app trên máy thật chạy được MVP qua mạng di động, và mở một đề dưới 2 giây (TC-28).

## 6. Phủ User Story

"App" nghĩa là phần chính nằm ở app, backend chỉ cung cấp hoặc lưu dữ liệu.

| User Story | GĐ | Backend làm gì |
|---|---|---|
| US-01 | 1 | Đăng ký |
| US-02 | 1 | Đăng nhập, phiên 30 ngày, khóa khi sai nhiều lần |
| US-03 | - | Bỏ: bài tập lớn không gửi email, nên không có quên mật khẩu |
| US-04 | 2 | Cho khách xem danh sách và chi tiết đề |
| US-05 | 2 | Lọc theo năm, trả số lượng |
| US-06 | 2 | Tìm theo từ khóa |
| US-07 | - | App: nhớ chế độ lưới/danh sách trên máy |
| US-08 | 3 | Câu Part 5, chấm và lưu |
| US-09 | 3 | Câu Part 6-7 gom theo đoạn văn |
| US-10 | 4 | App: cờ đánh dấu gửi kèm bài nộp |
| US-11 | 4 | App: lưu nháp trên máy |
| US-12 | 4 | App: đồng hồ; server trả thời lượng và lưu thời gian đã dùng |
| US-13 | 4 | Chấm điểm, thống kê |
| US-14 | 4 | Đáp án và giải thích từng câu |
| US-15 | 4 | Lịch sử, dữ liệu biểu đồ |
| US-16 | 1 | Lưu và kiểm tra mục tiêu điểm |
| US-17 | 2 | App: phát nền; server cung cấp URL audio tua được |
| US-18 | 5 | Trạng thái thuộc, yêu thích |
| US-19 | 5 | Bài ngữ pháp, đã học |
| US-20 | 7 | Gói offline; nộp lại không trùng |
| US-21 | 7 | App: đặt thông báo; server lưu cài đặt |
| US-22 | 7 | App: đổi giao diện; server lưu cài đặt |
| US-23 | 7 | API quản trị |
| US-24 | 7 | Thông tin tuyển sinh, phản hồi |
| US-25 | 3 | Chấm ngay, giải thích |
| US-26 | 6 | Ba nhiệm vụ trong ngày |
| US-27 | 6 | Streak, biểu đồ thời gian học |
| US-28 | 6 | Mục tiêu tự đặt |
| US-29 | 5 | Luyện theo chủ đề, tiến độ |
| US-30 | 5 | Câu sai, câu đánh dấu, làm lại |
| US-31 | 5 | Bộ và chủ đề từ |
| US-32 | 5 | Từ đến hạn, lịch ôn |
| US-33 | 5 | Từ cá nhân |
| US-34 | 5 | Bộ câu cho mini game |
| US-35 | 3 | Câu theo Part, tiến độ từng Part |
| US-36 | 3 | Lọc theo độ khó, độ chính xác |
| US-37 | 4 | Đề 200 câu, điểm dự đoán |
| US-38 | 4 | Lịch sử và tiến độ thi thử |
| US-39 | 6 | XP, Level |
| US-40 | 6 | Thông báo, tìm kiếm |

Ba yêu cầu chưa có User Story vẫn nằm trong kế hoạch: FR-21 hồ sơ (GĐ 1), FR-06 trình phát cơ bản (GĐ 2, phần audio), FR-17 video (GĐ 7).

## 7. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Soạn đề chậm, app không có gì để test | Theo bảng soạn nội dung ở mục 5; trước mắt dùng đề giả do script sinh ra |
| Đồng bộ làm lệch XP, tiến độ | Viết test gửi lặp và gửi sai thứ tự từ GĐ 3, không đợi đến GĐ 7 |
| App và backend hiểu API khác nhau | Chốt [02-api.md](02-api.md) trước mỗi Sprint; Swagger là bản chuẩn khi code xong |
| Server miễn phí ngủ khi không dùng | Gọi `/health` trước buổi demo vài phút |
| Vi phạm bản quyền đề thi | Chỉ dùng nội dung tự soạn hoặc được phép, lưu trường `source` cho mỗi đề |
