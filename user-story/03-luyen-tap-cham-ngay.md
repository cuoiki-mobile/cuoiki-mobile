# Flow 03. Luyện tập theo Part, chấm ngay

**Màn hình:** SCR-04, SCR-15  
**Use Case:** UC-05, UC-17

## Chuẩn bị

- Đã đăng nhập.
- Một đề có Part 2, 5, 6, 7, biết trước đáp án. Đề này chưa có tiến độ.
- Có câu gắn đủ độ khó dễ/vừa/khó.

## Luồng chính

1. Mở Chi tiết đề, chọn Part.
2. App hiện câu chưa làm đầu tiên.
3. Chọn đáp án → khóa lựa chọn, hiện đúng/sai và giải thích.
4. Tiến độ được lưu, bấm Câu tiếp theo.
5. Hết câu → hiện tổng kết.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-01 | Mỗi câu có đúng một đáp án đúng. Part 2 có 3 phương án (A-C), các Part khác và câu ngữ pháp có 4 phương án (A-D). |
| BR-09 | Thi thử: đáp án và giải thích chỉ hiện sau khi nộp. Luyện tập: hiện ngay sau khi trả lời. |
| BR-12 | Luyện tập: đã chọn đáp án thì không đổi được trong lượt đó; muốn làm lại dùng chức năng Làm lại. |
| BR-13 | Tiến độ = số câu đã trả lời / tổng số câu; độ chính xác = số câu đúng / số câu đã trả lời; tính theo lần trả lời gần nhất của mỗi câu. |
| MSG-12 | Toàn bộ kết quả luyện của mục này sẽ bị xóa. Bạn có chắc không? |

## User Story và test

### US-25

> Là học viên, tôi muốn biết đúng/sai ngay sau khi chọn đáp án để sửa lỗi tức thì.

Yêu cầu: FR-22 (Must) · Sprint: S2 · SP: 5

**Kịch bản mẫu:** Given tôi đang luyện Part 5 → When tôi chọn một đáp án sai → Then đáp án tôi chọn tô đỏ, đáp án đúng tô xanh → And giải thích hiện ra, lựa chọn bị khóa

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-36** | 1. Luyện Part 5, chọn đáp án sai.<br>2. Thử chọn lại. | Hiện đúng/sai và giải thích ngay; không đổi được | FR-22 |  |
| BS-03.1 | 1. Chọn đáp án đúng. | Đáp án tô xanh kèm chữ "Đúng", giải thích hiện ra | SCR-15 |  |
| BS-03.2 | 1. Mở câu mới, chưa chọn gì. | Không thấy đáp án và giải thích | SCR-15 |  |

### US-08

> Là học viên, tôi muốn làm từng câu Part 5 với bốn đáp án để luyện nhanh.

Yêu cầu: FR-05 (Must) · Sprint: S2 · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| BS-03.3 | 1. Mở một câu Part 5. | Có đúng 4 phương án A-D | FR-05, BR-01 |  |
| BS-03.4 | 1. Làm đến câu cuối của Part 5. | Hiện tổng kết vòng luyện | SCR-15 |  |

### US-09

> Là học viên, tôi muốn đọc đoạn văn kèm nhiều câu hỏi ở Part 6-7 để luyện đọc hiểu.

Yêu cầu: FR-05 (Must) · Sprint: S2 · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-12** | 1. Mở câu thuộc Part 7. | Hiển thị đoạn văn cuộn được cùng các câu liên quan | FR-05 |  |
| BS-03.5 | 1. Mở nhóm câu Part 6.<br>2. Chuyển qua các câu trong nhóm. | Đoạn văn vẫn hiển thị cùng các câu của nhóm | FR-05 |  |

### US-35

> Là học viên, tôi muốn luyện nghe, đọc theo từng Part.

Yêu cầu: FR-33 (Should) · Sprint: S3 · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-47** | 1. Luyện Part 2. | Chỉ có 3 phương án; thẻ đề cập nhật x/100 | FR-33 |  |
| BS-03.6 | 1. Làm 4 câu, đúng 3.<br>2. Thoát ra Chi tiết đề. | Đã làm 4, đúng 3, độ chính xác 75% | BR-13 |  |
| BS-03.7 | 1. Trả lời vài câu.<br>2. Đóng app đột ngột, mở lại, vào lại Part đó. | Các câu đã trả lời còn nguyên, app mở câu chưa làm đầu tiên | UC-05 E2 |  |
| BS-03.8 | 1. Có câu sai.<br>2. Bấm Làm lại câu sai. | Chỉ hiện các câu sai | UC-05 1a |  |
| BS-03.9 | 1. Bấm Xóa tiến độ, chọn Hủy.<br>2. Bấm lại, chọn xác nhận. | Hủy thì giữ nguyên. Xác nhận thì tiến độ đề về 0 | UC-05 1b |  |

### US-36

> Là học viên, tôi muốn luyện theo độ khó và xem độ chính xác.

Yêu cầu: FR-34 (Could) · Sprint: Dự phòng · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-48** | 1. Lọc câu mức Khó. | Chỉ hiện câu khó; tiến độ đúng | FR-34 |  |

## Hình tham khảo

- [Hình 5.3b](../images/hinh-5.3b-luyen-tap-cham-ngay.png)
- [Hình 9.3](../images/hinh-9.3-scr03-danh-sach-de-scr04-chi-tiet-de.png)
- [Hình 9.7](../images/hinh-9.7-scr10-ngu-phap-scr15-luyen-tap.png)
