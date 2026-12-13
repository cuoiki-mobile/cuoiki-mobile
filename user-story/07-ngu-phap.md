# Flow 07. Ngữ pháp: bài học, luyện chủ đề, câu sai

**Màn hình:** SCR-10, SCR-15  
**Use Case:** UC-11

## Chuẩn bị

- Đã đăng nhập.
- Ít nhất 2 chủ đề có câu hỏi và bài lý thuyết, 1 chủ đề chưa có câu hỏi.

## Luồng chính

1. Mở Ngữ pháp, chọn chủ đề hoặc Luyện ngẫu nhiên.
2. Có thể đọc lý thuyết trước.
3. Trả lời, được chấm ngay như flow 03.
4. Tiến độ chủ đề tăng.
5. Mở tab Câu sai hoặc Đã đánh dấu để làm lại.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-12 | Luyện tập: đã chọn đáp án thì không đổi được trong lượt đó; muốn làm lại dùng chức năng Làm lại. |
| BR-13 | Tiến độ = số câu đã trả lời / tổng số câu; độ chính xác = số câu đúng / số câu đã trả lời; tính theo lần trả lời gần nhất của mỗi câu. |
| MSG-12 | Toàn bộ kết quả luyện của mục này sẽ bị xóa. Bạn có chắc không? |

## User Story và test

### US-19

> Là học viên, tôi muốn đọc bài ngữ pháp và đánh dấu đã học.

Yêu cầu: FR-13 (Should) · Sprint: S4 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-33** | 1. Mở bài ngữ pháp, đánh dấu đã học. | Trạng thái Đã học được lưu | FR-13 |  |

### US-29

> Là học viên, tôi muốn luyện ngữ pháp theo chủ đề và xem tiến độ.

Yêu cầu: FR-27 (Should) · Sprint: S3 · SP: 8

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-41** | 1. Mở chủ đề, làm 3 câu. | Số câu đã làm và % tăng đúng | FR-27 |  |
| BS-07.1 | 1. Bấm Luyện ngẫu nhiên. | Ra đúng 10 câu | FR-27 |  |
| BS-07.2 | 1. Tìm theo tên chủ đề. | Chỉ hiện chủ đề khớp | FR-27 |  |
| BS-07.3 | 1. Mở chủ đề chưa có câu hỏi. | Hiện trạng thái rỗng, không lỗi | UC-11 E1 |  |

### US-30

> Là học viên, tôi muốn làm lại câu sai và câu đã đánh dấu.

Yêu cầu: FR-28 (Should) · Sprint: S4 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-42** | 1. Làm sai một câu.<br>2. Mở tab Câu sai. | Câu vừa sai có trong danh sách và làm lại được | FR-28 |  |
| BS-07.4 | 1. Đánh dấu một câu.<br>2. Mở tab Đã đánh dấu. | Câu đó có trong danh sách và làm lại được | FR-28 |  |
| BS-07.5 | 1. Làm lại một câu sai, lần này chọn đúng. | Độ chính xác tính theo lần trả lời mới nhất | BR-13 |  |
| BS-07.6 | 1. Xóa tiến độ chủ đề, xác nhận. | Hiện MSG-12 trước khi xóa, sau đó số câu đã làm về 0 | FR-28 |  |

## Điểm cần lưu ý

- Tài liệu chưa nói câu sai có rời khỏi tab Câu sai sau khi làm lại đúng hay không. Nhóm cần chốt.

## Hình tham khảo

- [Hình 9.7](../images/hinh-9.7-scr10-ngu-phap-scr15-luyen-tap.png)
