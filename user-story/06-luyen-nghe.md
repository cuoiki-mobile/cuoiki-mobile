# Flow 06. Luyện nghe và phát nền

**Màn hình:** SCR-09  
**Use Case:** UC-06

## Chuẩn bị

- Đã đăng nhập.
- Đề có audio đủ Part 1-4, có ảnh ở Part 1 và có transcript.
- Nên dùng máy thật, vì có test cuộc gọi đến và khóa màn hình.

## Luồng chính

1. Chọn đề nghe và Part.
2. Audio phát, hiện ảnh (Part 1) hoặc câu hỏi.
3. Tạm dừng, tua ±10 giây, đổi tốc độ.
4. Chọn đáp án → chấm ngay, hiện transcript và giải thích.
5. Chuyển câu tiếp.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-01 | Mỗi câu có đúng một đáp án đúng. Part 2 có 3 phương án (A-C), các Part khác và câu ngữ pháp có 4 phương án (A-D). |
| BR-12 | Luyện tập: đã chọn đáp án thì không đổi được trong lượt đó; muốn làm lại dùng chức năng Làm lại. |
| BR-13 | Tiến độ = số câu đã trả lời / tổng số câu; độ chính xác = số câu đúng / số câu đã trả lời; tính theo lần trả lời gần nhất của mỗi câu. |

## User Story và test

### US-17

> Là học viên, tôi muốn nghe âm thanh khi tắt màn hình để tận dụng thời gian di chuyển.

Yêu cầu: FR-06 (Should) · Sprint: Dự phòng · SP: 8

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-22** | 1. Phát bài nghe.<br>2. Khóa màn hình. | Âm thanh tiếp tục phát; điều khiển được ở màn hình khóa | FR-06 |  |
| **TC-23** | 1. Đang nghe, nhận cuộc gọi đến. | Tạm dừng khi có cuộc gọi; hỏi tiếp tục khi kết thúc | FR-06 |  |

### Trình phát và chấm câu nghe (chưa có User Story riêng)

Yêu cầu: FR-06 (Should)

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| BS-06.1 | 1. Mở một câu Part 1. | Hiện ảnh và 4 phương án | FR-06, BR-01 |  |
| BS-06.2 | 1. Phát, tạm dừng, tua tới 10 giây, tua lùi 10 giây. | Vị trí phát thay đổi đúng | FR-06 |  |
| BS-06.3 | 1. Đổi tốc độ khi đang phát. | Tốc độ đổi ngay, không phát lại từ đầu | FR-06 |  |
| BS-06.4 | 1. Xem màn hình trước và sau khi trả lời. | Transcript ẩn trước, hiện sau khi trả lời | SCR-09 |  |
| BS-06.5 | 1. Tắt mạng.<br>2. Mở câu nghe chưa tải. | Báo lỗi và gợi ý tải offline, app không văng | UC-06 E2 |  |

## Điểm cần lưu ý

- Trình phát cơ bản (FR-06, Should) chưa có User Story riêng; chỉ US-17 về phát nền, đang để Dự phòng. US-35 ở S3 cần trình phát này, nên thêm một story vào S3.
- Chọn Part 2 với 3 phương án (TC-47) nằm ở flow 03.

## Hình tham khảo

- [Hình 9.8](../images/hinh-9.8-scr16-tu-vung-scr09-luyen-nghe.png)
