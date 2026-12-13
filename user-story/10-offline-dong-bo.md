# Flow 10. Tải đề offline và đồng bộ

**Màn hình:** SCR-04, SCR-08  
**Use Case:** UC-12

## Chuẩn bị

- Đã đăng nhập.
- Một đề chưa tải, biết dung lượng.
- Bật/tắt được Wi-Fi, 4G và chế độ máy bay.
- Xem được dữ liệu trên máy chủ để đếm bản ghi trùng.

## Luồng chính

1. Ở Chi tiết đề, bấm Tải về dùng offline.
2. App kiểm tra dung lượng và loại mạng, hiện tiến độ tải.
3. Trạng thái thành Đã tải.
4. Tắt mạng, làm và nộp bài.
5. Bật mạng → kết quả tự đồng bộ, không trùng.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-08 | Kết quả làm offline được đồng bộ theo thứ tự thời gian; nếu attempt_id đã tồn tại trên máy chủ thì cập nhật, không tạo bản ghi trùng. |
| MSG-05 | Không có kết nối mạng. Bạn có thể thử lại hoặc dùng đề đã tải. |
| MSG-09 | Không đủ bộ nhớ để tải đề. Cần thêm {dung lượng}. Hãy xóa bớt dữ liệu. |
| MSG-11 | Kết quả sẽ được đồng bộ khi có kết nối mạng. |

## User Story và test

### US-20

> Là học viên, tôi muốn tải đề về máy để làm khi không có mạng.

Yêu cầu: FR-14 (Should) · Sprint: S4 · SP: 8

**Kịch bản mẫu:** Given tôi đã tải đề thành công → When tôi tắt mạng và mở đề → Then tôi làm và nộp được bài → And kết quả đồng bộ khi bật lại mạng, không bị trùng

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-19** | 1. Tải một đề.<br>2. Bật chế độ máy bay.<br>3. Làm và nộp đề. | Làm và nộp được; kết quả hiển thị với biểu tượng chờ đồng bộ | FR-14 |  |
| **TC-20** | 1. Tiếp TC-19, bật lại mạng. | Kết quả tự đồng bộ một lần, không tạo bản ghi trùng | FR-14 |  |
| **TC-21** | 1. Làm đầy bộ nhớ thiết bị.<br>2. Tải đề. | Báo không đủ dung lượng và gợi ý xóa dữ liệu | FR-14 |  |
| BS-10.1 | 1. Đang tải đề thì tắt mạng.<br>2. Bật lại mạng. | Tạm dừng, rồi tải tiếp khi có mạng | UC-12 E2 |  |
| BS-10.2 | 1. Bật tùy chọn chỉ tải qua Wi-Fi.<br>2. Dùng 4G, bấm tải. | Cảnh báo, cho tiếp tục hoặc hủy | UC-12 2a, MR-09 |  |
| BS-10.3 | 1. Offline, nộp 2 bài.<br>2. Bật mạng. | Cả 2 lên máy chủ theo thứ tự thời gian, mỗi bài một bản ghi | BR-08 |  |
| BS-10.4 | 1. Trong Cài đặt, xóa một đề đã tải. | Có cảnh báo trước khi xóa, dung lượng giảm, đề không còn nhãn Đã tải | SCR-08 |  |

## Điểm cần lưu ý

- Nên test flow này sau flow 03 và 04, vì dùng lại toàn bộ phần làm bài.

## Hình tham khảo

- [Hình 9.3](../images/hinh-9.3-scr03-danh-sach-de-scr04-chi-tiet-de.png)
- [Hình 9.5](../images/hinh-9.5-scr07-flashcard-scr08-cai-dat.png)
