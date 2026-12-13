# Flow 04. Thi thử 200 câu / 120 phút

**Màn hình:** SCR-17, SCR-05  
**Use Case:** UC-07

## Chuẩn bị

- Đã đăng nhập.
- Một đề đủ 200 câu. Tài liệu đề xuất dùng đề mẫu có đáp án biết trước.
- Bản build thử cho phép đặt thời gian thi ngắn (vd. 6 phút), để test hết giờ mà không phải chờ 120 phút.

## Luồng chính

1. Mở Đề thi, chọn đề, bấm Bắt đầu.
2. Đồng hồ đếm ngược từ 120 phút.
3. Làm phần Nghe rồi phần Đọc; được đổi đáp án, đánh dấu câu.
4. Nộp bài và xác nhận, hoặc hết giờ thì tự nộp.
5. Chuyển sang màn hình Kết quả (flow 05).

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-03 | Đề thi thử 200 câu: 120 phút (Nghe khoảng 45 phút, Đọc 75 phút). Thi riêng 100 câu Đọc: 75 phút. Luyện tập không giới hạn thời gian. |
| BR-05 | Mỗi người dùng tối đa một bài thi dở cho mỗi đề, giữ tối đa 30 ngày. |
| BR-09 | Thi thử: đáp án và giải thích chỉ hiện sau khi nộp. Luyện tập: hiện ngay sau khi trả lời. |
| BR-18 | Cấu trúc đề đầy đủ: Part 1: 6 câu, Part 2: 25, Part 3: 39, Part 4: 30, Part 5: 30, Part 6: 16, Part 7: 54 (tổng 200). |
| MSG-06 | Bạn đang làm dở bài. Thoát và lưu tiến độ hay ở lại? |
| MSG-07 | Bạn còn {n} câu chưa trả lời. Bạn có chắc muốn nộp bài? |
| MSG-08 | Đã hết giờ. Bài làm của bạn đã được nộp tự động. |
| MSG-10 | Bạn có một bài làm dở của đề này. Tiếp tục hay làm lại từ đầu? |

## User Story và test

### US-37

> Là học viên, tôi muốn thi thử đề 200 câu trong 120 phút và biết điểm dự đoán.

Yêu cầu: FR-07 (Must) · Sprint: S3 · SP: 8

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| BS-04.1 | 1. Bắt đầu một đề.<br>2. Mở danh sách câu. | Đủ 200 câu, số câu mỗi Part đúng BR-18 | FR-07 |  |
| **TC-11** | 1. Bắt đầu thi thử.<br>2. Chọn A ở câu 101, rồi đổi sang B. | Đáp án B được ghi nhận, A bị bỏ chọn | FR-05 |  |
| BS-04.2 | 1. Đang ở phần Nghe khi thi. | Không có nút tua audio | FR-07 |  |
| BS-04.3 | 1. Còn 5 câu chưa trả lời.<br>2. Bấm Nộp bài. | Hiện MSG-07 với n = 5. Hủy thì quay lại làm tiếp, xác nhận thì nộp | SCR-05 |  |

### US-12

> Là học viên, tôi muốn thi thử có đồng hồ đếm ngược để làm quen áp lực thời gian.

Yêu cầu: FR-07 (Must) · Sprint: S3 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-15** | 1. Bắt đầu thi thử (đặt thời gian ngắn để thử).<br>2. Chờ hết giờ. | Cảnh báo khi gần hết giờ và tự nộp bài khi hết giờ | FR-07 |  |
| BS-04.4 | 1. Để đồng hồ chạy qua mốc còn 5 phút. | Có cảnh báo và đồng hồ đổi màu đúng lúc còn 5 phút | FR-07 |  |

### US-10

> Là học viên, tôi muốn đánh dấu câu và xem danh sách câu để quay lại câu chưa chắc.

Yêu cầu: FR-05 (Must) · Sprint: S2 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-13** | 1. Đánh dấu câu 5.<br>2. Mở danh sách câu. | Câu 5 hiển thị trạng thái đã đánh dấu | FR-05 |  |
| BS-04.5 | 1. Ở danh sách câu, chạm câu 5. | Mở đúng câu 5 | US-10 |  |
| BS-04.6 | 1. Mở câu 1, rồi câu 200. | Nút Câu trước bị vô hiệu ở câu 1, nút Câu sau bị vô hiệu ở câu 200 | SCR-05 |  |

### US-11

> Là học viên, tôi muốn bài làm được tự lưu để không mất khi thoát app hoặc mất mạng.

Yêu cầu: FR-08 (Must) · Sprint: S2 · SP: 5

**Kịch bản mẫu:** Given tôi đang làm bài và đã chọn đáp án câu 1 đến 10 → When tôi thoát app đột ngột rồi mở lại và vào đề đó → Then hệ thống hỏi Tiếp tục hay Làm lại → And khi chọn Tiếp tục, 10 đáp án đã chọn vẫn còn

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-14** | 1. Đang thi thử, chọn đáp án 10 câu.<br>2. Đóng app đột ngột.<br>3. Mở lại và vào đề. | Hỏi Tiếp tục/Làm lại; Tiếp tục giữ nguyên 10 đáp án và thời gian đã dùng | FR-08 |  |
| BS-04.7 | 1. Có bài dở, ghi lại thời gian còn lại.<br>2. Thoát app 5 phút, mở lại, chọn Tiếp tục. | Thời gian còn lại bằng lúc thoát, không bị trừ 5 phút | FR-08, Hình 5.4 |  |
| BS-04.8 | 1. Có bài dở.<br>2. Chọn Làm lại. | Bài cũ bị xóa, bài mới trống và đồng hồ về 120 phút | Hình 5.4 |  |
| BS-04.9 | 1. Đang thi, bật chế độ máy bay.<br>2. Làm tiếp vài câu rồi nộp. | Không gián đoạn, đáp án vẫn được lưu, kết quả chờ đồng bộ | UC-07 E2, MR-03 |  |
| **TC-29** | 1. Đang làm bài, xoay màn hình. | Không mất câu trả lời; bố cục hiển thị đúng | MR-02 |  |
| **TC-30** | 1. Đang làm bài, bấm nút Back hệ thống. | Hỏi xác nhận; chọn Thoát thì lưu bài dở | MR-10 |  |

## Điểm cần lưu ý

- TC-14 và Hình 5.4 cho thấy đồng hồ **tạm dừng** khi thoát app. App cần lưu số giây đã dùng (`time_spent_sec`), không tính giờ theo thời điểm bắt đầu.
- US-10, US-11 xếp ở S2 nhưng màn hình thi thử (US-12, US-37) đến S3 mới có, nên flow này chỉ test trọn vẹn được từ S3.

## Hình tham khảo

- [Hình 5.3a-1](../images/hinh-5.3a-1-thi-thu-bat-dau.png)
- [Hình 5.3a-2](../images/hinh-5.3a-2-thi-thu-lam-bai-nop-bai.png)
- [Hình 5.4](../images/hinh-5.4-trang-thai-luot-thi.png)
- [Hình 9.4](../images/hinh-9.4-scr05-lam-bai-scr06-ket-qua.png)
- [Hình 9.9](../images/hinh-9.9-scr17-de-thi-thu-scr18-tien-do.png)
