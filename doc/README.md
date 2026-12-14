# Kế hoạch tổng quan và phân công

Nhóm 4 người: 1 người làm backend, 2 người làm app Android, 1 người làm web quản trị kiêm nội dung và kiểm thử.

- Plan chi tiết của backend: [be/README.md](be/README.md)
- Mô tả API cho từng người: [Android 1](api/android-1.md), [Android 2](api/android-2.md), [Web](api/web.md). Đọc [quy ước chung](api/README.md) trước.
- Bảng tóm tắt mọi API: [be/02-api.md](be/02-api.md)
- Yêu cầu và test theo từng flow: [user-story](../user-story/README.md)

## 1. Ai làm gì

| Vai trò | Phụ trách | Flow | Ngày công |
|---|---|---|---|
| **BE** | Toàn bộ backend, deploy | Phần server của 12 flow | 22 + 4 dự phòng |
| **Android 1** | Khung app, tài khoản, đề thi, luyện tập, nghe, ngữ pháp, offline | 01, 02, 03, 06, 07, 10 | 22 |
| **Android 2** | Giao diện chung, thi thử, kết quả, từ vựng, Trang chủ, cài đặt | 04, 05, 08, 09, 11 | 22 |
| **Web** | Web quản trị, soạn nội dung, kiểm thử | 12, test cả 12 flow | 23,5 |

Phần web nhẹ hơn app nhiều (khoảng 7 ngày), nên người làm web nhận thêm soạn đề (13 ngày) và kiểm thử (3,5 ngày). Nếu thấy soạn đề quá nặng thì cả nhóm chia nhau, mỗi người vài chục câu.

Ngày công là ước lượng sơ bộ, chưa gồm thời gian học công nghệ mới. Hết S1 nên so với thực tế rồi chỉnh lại.

## 2. Cần chốt trong buổi họp đầu

| Việc | Đề xuất |
|---|---|
| Phạm vi web | Chỉ làm trang quản trị. Làm lại website cho học viên nằm ngoài phạm vi (mục 2.4 tài liệu BA) |
| Ngôn ngữ Android | Kotlin và Jetpack Compose. Nếu môn học yêu cầu Java/XML thì đổi ngay từ đầu |
| Android tối thiểu | Android 8.0 (theo NFR-05) |
| Thiết kế giao diện | Bám wireframe có sẵn và dùng component Material 3, không vẽ lại trên Figma |
| Nguồn đề thi | Nhóm tự soạn, không chép đề có bản quyền |
| Các câu hỏi về API | Xem [bảng cần chốt của backend](be/README.md#1-cần-chốt-trước-khi-code) |

## 3. Công nghệ

| Phần | Dùng |
|---|---|
| Android | Kotlin, Compose, MVVM, Hilt, Retrofit, Room, DataStore, WorkManager (đồng bộ), AlarmManager (nhắc học), Media3 (audio) |
| Web | React, Vite, TypeScript, Ant Design, TanStack Query |
| Repo | Một repo, ba thư mục `backend/`, `android/`, `web/` |

## 4. Tiến độ chung

| Sprint | BE | Android 1 | Android 2 | Web | Cuối Sprint demo được |
|---|---|---|---|---|---|
| **S1** | Khung, tài khoản, đề thi | Khung app, flow 01, 02 | Giao diện chung, màn hình thi với dữ liệu giả | JSON mẫu, đề Đọc 1, khung web | Đăng nhập, xem và lọc đề |
| **S2** | Luyện tập, chấm thi | Flow 03 phần Đọc, hàng đợi đồng bộ | Flow 04, kết quả | Đề 200 câu kèm audio | **MVP:** luyện tập, thi thử, xem điểm |
| **S3** | Ngữ pháp, từ vựng, Trang chủ | Trình phát nghe, flow 07 | Từ vựng, Trang chủ, Hôm nay | Nội dung ngữ pháp, từ vựng; màn hình web | Đủ các mục học |
| **S4** | Quản trị, gói offline, deploy | Flow 10 | Lịch sử, flow 11 | Nối web với API, test toàn bộ | Bản nộp |

Tài liệu BA cho S1-S3 mỗi Sprint 2 tuần và S4 chỉ 1 tuần. S4 ở đây cần 5-6 ngày công mỗi người, cộng thêm báo cáo và slide, nên cần **kéo S4 thành 2 tuần**. Nếu hạn nộp không cho phép thì cắt theo mục 8.

## 5. Android 1: khung app, luyện tập, offline

| Sprint | Việc | User Story | Ngày |
|---|---|---|---|
| S1 | Khung dự án, gọi API, tự làm mới token, Room | - | 2 |
| S1 | Đăng ký, đăng nhập (bỏ quên mật khẩu, US-03) | US-01, US-02 | 2 |
| S1 | Danh sách, lọc, tìm, chi tiết đề, chế độ khách | US-04, US-05, US-06, US-07 | 2 |
| S2 | Màn hình luyện tập chấm ngay, Part 5-7 | US-08, US-09, US-25, US-35 | 4 |
| S2 | Hàng đợi đồng bộ, gắn với từng người dùng | - | 2 |
| S3 | Trình phát audio, luyện nghe Part 1-4 | US-35, FR-06 | 2,5 |
| S3 | Ngữ pháp, bài lý thuyết, câu sai, câu đánh dấu | US-19, US-29, US-30 | 2,5 |
| S4 | Tải đề offline, đồng bộ, xóa đề đã tải | US-20 | 4 |
| S4 | Sửa lỗi sau kiểm thử | - | 1 |
| Nếu còn thời gian | Phát nền, lọc độ khó, thông tin và phản hồi, video | US-17, US-36, US-24, FR-17 | - |

**Lưu ý:**
- Màn hình luyện tập dùng lại cho cả Đọc, Nghe và Ngữ pháp. Viết một lần, nhận danh sách câu hỏi từ ngoài vào.
- Nhiều request cùng gặp token hết hạn thì chỉ làm mới một lần, các request khác chờ.
- Thứ tự gửi khi có mạng lại theo [mục 10 của API](be/02-api.md#10-app-đồng-bộ-khi-có-mạng-lại).

## 6. Android 2: thi thử, từ vựng, Trang chủ

| Sprint | Việc | User Story | Ngày |
|---|---|---|---|
| S1 | Theme sáng/tối, nút, thẻ, trạng thái tải/rỗng/lỗi, thanh điều hướng 5 mục | - | 2 |
| S1 | Màn hình thi với dữ liệu giả: chọn đáp án, đồng hồ, lưới câu | US-10, US-12 | 2 |
| S2 | Thi 200 câu kèm audio, lưu nháp, khôi phục, nộp bài | US-11, US-37 | 4 |
| S2 | Kết quả, thống kê theo Part, giải thích câu sai | US-13, US-14 | 2 |
| S3 | Bộ từ, flashcard, ôn từ đến hạn | US-18, US-31, US-32 | 4 |
| S3 | Trang chủ, Việc hôm nay, ghi thời gian học | US-26, US-27 | 3 |
| S4 | Lịch sử, biểu đồ điểm | US-15, US-38 | 1,5 |
| S4 | Cài đặt, nhắc học, hồ sơ, mục tiêu điểm | US-16, US-21, US-22, FR-21 | 2,5 |
| S4 | Sửa lỗi sau kiểm thử | - | 1 |
| Nếu còn thời gian | Mục tiêu tự đặt, từ cá nhân, mini game, XP, thông báo, tìm kiếm | US-28, US-33, US-34, US-39, US-40 | - |

**Lưu ý:**
- Đồng hồ thi tạm dừng khi thoát app. Lưu số giây đã dùng, không tính theo giờ bắt đầu.
- Lưu đáp án vào Room ngay sau mỗi lần chọn, không đợi đến lúc thoát.
- Bài thi tạo UUID ngay lúc bắt đầu và giữ nguyên khi nộp lại, để server không tạo hai bản.
- Audio trong bài thi không có nút tua. Dùng trình phát đơn giản ở S2, sau đó Android 1 gộp vào trình phát chung ở S3.

## 7. Web: quản trị, nội dung, kiểm thử

| Sprint | Việc | User Story | Ngày |
|---|---|---|---|
| S1 | Chốt file JSON mẫu cùng BE, soạn đề 100 câu Đọc (năm 2024) | - | 2,5 |
| S1 | Khung web, đăng nhập, chặn tài khoản không phải quản trị | US-23 | 2 |
| S2 | Soạn đề 200 câu, làm audio và ảnh | - | 6 |
| S2 | Test flow 01, 02 | - | 0,5 |
| S3 | Soạn ngữ pháp (5 chủ đề) và từ vựng (100 từ) | - | 2,5 |
| S3 | Danh sách đề, nhập JSON, sửa câu, xem trước, nối backend trên máy mình | US-23 | 3 |
| S3 | Test flow 03, 04, 05 | - | 1 |
| S4 | Nối server chung, tải ảnh/audio, xuất bản đề, khóa tài khoản | US-23 | 2 |
| S4 | Test toàn bộ 12 flow, ghi kết quả | - | 2 |
| S4 | Soạn đề Đọc thứ hai (bỏ được nếu thiếu thời gian) | - | 2 |

**Lưu ý:**
- Ở S1 và S2 ưu tiên đề thi, vì app và backend đều cần đề để test thật.
- API quản trị đã có trong code backend, nên màn hình web ở S3 gọi thẳng backend chạy trên máy mình. Xem [mô tả API cho web](api/web.md).
- Kiểm tra JSON ngay trên web và chỉ rõ câu nào sai: thiếu phương án, thiếu đáp án, thiếu audio.

## 8. Phối hợp

### Ai chờ ai

| Người cần | Cần gì | Từ ai | Hạn |
|---|---|---|---|
| BE, Web | File JSON mẫu | Web và BE cùng chốt | Đầu S1 |
| Android 1 | API tài khoản, đề thi trên server chung | BE | Giữa S1 và cuối S1 |
| Android 1 | Theme và component chung | Android 2 | Giữa S1 |
| Android 2 | Khung gọi API, Room | Android 1 | Giữa S1 |
| Android 2 | Hàng đợi đồng bộ để gửi bài thi offline | Android 1 | Giữa S2 |
| Cả app | Đề 200 câu kèm audio | Web | Cuối S2, trước đó dùng đề giả |
| Web | API quản trị trên server chung | BE | Đầu S4 |

Trong lúc chờ, app và web làm với dữ liệu giả đúng định dạng trong [02-api.md](be/02-api.md). Ai muốn đổi API thì báo cả nhóm và sửa file này trước, sửa code sau.

### Cách làm việc

- Mỗi việc một nhánh, gộp vào `main` qua pull request. Android 1 và Android 2 xem code cho nhau; BE và Web xem cho nhau.
- `main` luôn chạy được. Server chung được deploy từ cuối S1 để app không phụ thuộc máy của BE.
- Họp ngắn 2 lần mỗi tuần: đã xong gì, đang kẹt gì, đang chờ ai.
- Một User Story chỉ tính là xong khi bảng test của nó trong [user-story](../user-story/README.md) đạt trên máy thật hoặc giả lập.
- Báo cáo và slide: mỗi người viết phần mình làm, bắt đầu từ đầu S4.

### Nếu trễ thì cắt theo thứ tự

1. Các dòng "Nếu còn thời gian" của hai bạn Android.
2. Đề Đọc thứ hai.
3. Web chỉ giữ nhập JSON, xuất bản đề và khóa tài khoản; sửa câu bằng cách nhập lại file.
4. Offline (US-20) chỉ giữ tải một đề, làm bài, đồng bộ lại.

Không cắt phần tự lưu bài (US-11) và chấm điểm (US-13), vì đây là các yêu cầu mức Must.
