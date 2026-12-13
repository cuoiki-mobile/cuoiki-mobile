# User Story theo flow

Tách từ [tài liệu BA ProTOEIC v1.1](../Tai_lieu_BA_ProTOEIC_v1.1.md). Mỗi file là một flow, test được từ đầu đến cuối: có phần chuẩn bị, luồng chính, quy tắc cần đối chiếu và bảng test theo từng User Story.

| Flow | Tên | User Story | Sprint | Số test |
|---|---|---|---|---|
| 01 | [Tài khoản: đăng ký, đăng nhập, quên mật khẩu](01-tai-khoan.md) | US-01, US-02, US-03 | S1 | 13 |
| 02 | [Khám phá đề: xem, lọc, tìm](02-kham-pha-de.md) | US-04, US-05, US-06, US-07 | S1 | 8 |
| 03 | [Luyện tập theo Part, chấm ngay](03-luyen-tap-cham-ngay.md) | US-25, US-08, US-09, US-35, US-36 | S2, S3, Dự phòng | 13 |
| 04 | [Thi thử 200 câu / 120 phút](04-thi-thu.md) | US-37, US-12, US-10, US-11 | S2, S3 | 15 |
| 05 | [Kết quả, đáp án và lịch sử](05-ket-qua-lich-su.md) | US-13, US-14, US-15, US-38 | S2, S4 | 11 |
| 06 | [Luyện nghe và phát nền](06-luyen-nghe.md) | US-17 | Dự phòng | 7 |
| 07 | [Ngữ pháp: bài học, luyện chủ đề, câu sai](07-ngu-phap.md) | US-19, US-29, US-30 | S3, S4 | 9 |
| 08 | [Từ vựng: flashcard, ôn tập, từ cá nhân](08-tu-vung.md) | US-31, US-18, US-32, US-33, US-34 | S3, S4, Dự phòng | 12 |
| 09 | [Trang chủ, Việc hôm nay, XP, thông báo](09-trang-chu-hom-nay.md) | US-26, US-27, US-28, US-39, US-40 | S3, Dự phòng | 13 |
| 10 | [Tải đề offline và đồng bộ](10-offline-dong-bo.md) | US-20 | S4 | 7 |
| 11 | [Cài đặt, nhắc học, mục tiêu, hồ sơ](11-cai-dat-nhac-hoc.md) | US-21, US-22, US-16 | S4, Dự phòng | 10 |
| 12 | [Quản trị và nội dung khác](12-quan-tri-noi-dung.md) | US-23, US-24 | S4, Dự phòng | 7 |

## Cách dùng

1. Làm phần **Chuẩn bị** của flow.
2. Đi hết **Luồng chính** một lần. Nếu gãy giữa chừng thì báo lỗi trước, chưa cần chạy các test chi tiết.
3. Chạy từng bảng test, điền `Đạt` hoặc `Không đạt` vào cột **Đạt?**.

## Quy ước mã

- **TC-xx**: test case gốc ở mục 10.3, giữ nguyên nội dung (51 test).
- **BS-xx.y**: test bổ sung cho trường hợp tài liệu có mô tả nhưng chưa có test case (74 test). Cột Nguồn ghi yêu cầu, quy tắc hoặc màn hình làm căn cứ. Các test này chưa có trong RTM.

## Thứ tự test gợi ý

- **MVP:** 01 → 02 → 03 → 04 → 05. Flow 04 cần phần thi thử, theo kế hoạch đến S3 mới xong.
- **Phần học thêm:** 06, 07, 08, 09.
- **Sau cùng:** 10, 11, 12.
