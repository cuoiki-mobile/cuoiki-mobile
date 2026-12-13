# Flow 05. Kết quả, đáp án và lịch sử

**Màn hình:** SCR-06, SCR-11, SCR-18  
**Use Case:** UC-08, UC-09

## Chuẩn bị

- Đã đăng nhập.
- Đề mẫu biết trước đáp án và điểm dự kiến theo bảng quy đổi.
- Cần nộp ít nhất 3 lượt thi trong quá trình test.

## Luồng chính

1. Nộp bài thi → màn hình Kết quả.
2. Xem điểm Nghe, Đọc, tổng điểm, thống kê theo 7 Part.
3. Mở giải thích câu sai.
4. Về Trang chủ, mở Lịch sử → thấy lượt vừa thi.
5. Mở lại chi tiết một lượt cũ.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-02 | Điểm Nghe và điểm Đọc dự đoán, mỗi phần 5-495, quy đổi từ số câu đúng bằng bảng do nhóm thống nhất. Tổng 10-990 chỉ hiển thị khi có đủ hai phần. |
| BR-04 | Chỉ lượt thi đã nộp mới vào lịch sử và thống kê điểm. Câu luyện tập được tính tiến độ ngay khi trả lời. |
| BR-09 | Thi thử: đáp án và giải thích chỉ hiện sau khi nộp. Luyện tập: hiện ngay sau khi trả lời. |
| MSG-11 | Kết quả sẽ được đồng bộ khi có kết nối mạng. |

## User Story và test

### US-13

> Là học viên, tôi muốn thấy điểm và số câu đúng/sai ngay sau khi nộp để biết kết quả.

Yêu cầu: FR-09 (Must) · Sprint: S2 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-16** | 1. Làm đề mẫu với số đáp án đúng đã biết.<br>2. Nộp bài. | Số câu đúng/sai và điểm khớp kết quả dự kiến | FR-09 |  |
| BS-05.1 | 1. Nộp bài, bỏ trống 10 câu. | Đúng + sai + bỏ trống = 200, bỏ trống = 10 | FR-09 |  |
| BS-05.2 | 1. Cộng số câu đúng của 7 Part. | Bằng tổng số câu đúng ở phần tóm tắt | FR-09 |  |
| BS-05.3 | 1. Nộp bài trống hoàn toàn, rồi một bài đúng hết. | Mỗi phần nằm trong 5-495, tổng trong 10-990 | BR-02 |  |

### US-14

> Là học viên, tôi muốn xem giải thích đáp án câu sai để hiểu lỗi.

Yêu cầu: FR-10 (Must) · Sprint: S2 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-17** | 1. Đang thi thử, tìm đáp án đúng.<br>2. Nộp bài, bấm Xem giải thích câu sai. | Không thấy đáp án khi chưa nộp; sau khi nộp chỉ thấy các câu sai kèm giải thích | FR-10 |  |
| BS-05.4 | 1. Chạm một ô đỏ trong lưới câu. | Hiện đáp án đã chọn, đáp án đúng và giải thích của đúng câu đó | SCR-06 |  |

### US-15

> Là học viên, tôi muốn xem lịch sử và biểu đồ điểm để theo dõi tiến bộ.

Yêu cầu: FR-11 (Must) · Sprint: S4 · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-18** | 1. Làm 3 lượt khác nhau.<br>2. Mở Lịch sử và Thống kê. | Hiển thị 3 lượt mới nhất trước và biểu đồ điểm | FR-11 |  |
| BS-05.5 | 1. Đang có một bài thi dở chưa nộp.<br>2. Mở Lịch sử. | Bài dở không có trong lịch sử | BR-04 |  |
| BS-05.6 | 1. Mở một lượt cũ trong Lịch sử. | Điểm và đáp án đúng như lúc nộp | FR-11 |  |

### US-38

> Là học viên, tôi muốn xem lịch sử và tiến độ thi thử.

Yêu cầu: FR-35 (Should) · Sprint: S4 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-49** | 1. Nộp 2 đề thi thử.<br>2. Mở Lịch sử. | Có 2 lượt, mới nhất trước, biểu đồ đúng | FR-35 |  |
| BS-05.7 | 1. Tài khoản mới chỉ có 1 lượt thi.<br>2. Mở Tiến độ. | Không vẽ đường biểu đồ, màn hình không lỗi | SCR-18 |  |

## Điểm cần lưu ý

- Bảng quy đổi điểm chưa được chốt (Phụ lục B, mục 4). Chưa có bảng thì không kết luận được TC-16.

## Hình tham khảo

- [Hình 9.4](../images/hinh-9.4-scr05-lam-bai-scr06-ket-qua.png)
- [Hình 9.9](../images/hinh-9.9-scr17-de-thi-thu-scr18-tien-do.png)
