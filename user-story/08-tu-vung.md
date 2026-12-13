# Flow 08. Từ vựng: flashcard, ôn tập, từ cá nhân

**Màn hình:** SCR-16, SCR-07  
**Use Case:** UC-10

## Chuẩn bị

- Đã đăng nhập.
- Ít nhất 2 bộ từ, có bộ "600 từ TOEIC".
- Vài từ đã đến hạn ôn, và một tài khoản không có từ nào đến hạn.
- Đổi được ngày của máy để kiểm tra lịch ôn.

## Luồng chính

1. Mở Từ vựng.
2. Chọn Ôn tập hôm nay hoặc một chủ đề.
3. Lật thẻ, chọn Đã thuộc/Chưa thuộc.
4. App tính ngày ôn tiếp theo.
5. Hết thẻ → hiện tổng kết phiên.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-16 | (Đề xuất) Thuộc từ thì ôn lại sau 1, 3, 7, 14, 30 ngày theo mức tăng dần; chưa thuộc thì về mức 1 (ôn sau 1 ngày). |
| MSG-13 | Hôm nay bạn đã ôn xong. Hãy học thêm chủ đề mới. |

## User Story và test

### US-31

> Là học viên, tôi muốn chọn từ vựng theo bộ và chủ đề.

Yêu cầu: FR-29 (Should) · Sprint: S4 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-43** | 1. Chọn bộ 600 từ TOEIC. | Chỉ hiện chủ đề thuộc bộ đó | FR-29 |  |
| BS-08.1 | 1. Tìm theo tên chủ đề. | Chỉ hiện chủ đề khớp, có số từ và trạng thái | FR-29 |  |

### US-18

> Là học viên, tôi muốn học từ vựng bằng flashcard và đánh dấu đã thuộc để ôn hiệu quả.

Yêu cầu: FR-12 (Should) · Sprint: S3 · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-24** | 1. Lật thẻ.<br>2. Bấm Đã thuộc. | Thẻ chuyển sang Đã thuộc, sang thẻ kế tiếp | FR-12 |  |
| BS-08.2 | 1. Chạm vào thẻ. | Mặt trước có từ, phiên âm; mặt sau có nghĩa, ví dụ | SCR-07 |  |
| BS-08.3 | 1. Lưu yêu thích một từ.<br>2. Lọc Yêu thích. | Từ đó có trong danh sách | FR-12 |  |

### US-32

> Là học viên, tôi muốn ôn các từ đến hạn để nhớ lâu.

Yêu cầu: FR-30 (Should) · Sprint: S3 · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-44** | 1. Ôn một từ đến hạn, chọn Đã thuộc. | Số đến hạn giảm; ngày ôn mới theo BR-16 | FR-30 |  |
| BS-08.4 | 1. Một từ đang ở mức 1, chọn Đã thuộc.<br>2. Các lần đến hạn sau tiếp tục chọn Đã thuộc. | Khoảng cách ôn tăng dần theo dãy 1, 3, 7, 14, 30 ngày | BR-16 |  |
| BS-08.5 | 1. Với từ đang ở mức cao, chọn Chưa thuộc. | Từ về mức 1, ôn lại sau 1 ngày | BR-16 |  |
| BS-08.6 | 1. Dùng tài khoản không có từ đến hạn.<br>2. Mở Ôn tập. | Hiện MSG-13 và gợi ý chủ đề mới | UC-10 E1 |  |

### US-33

> Là học viên, tôi muốn lưu và tự thêm từ của riêng mình.

Yêu cầu: FR-31 (Could) · Sprint: Dự phòng · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-45** | 1. Thêm một từ cá nhân. | Từ xuất hiện trong Từ vựng của tôi | FR-31 |  |
| BS-08.7 | 1. Sửa từ cá nhân.<br>2. Xóa từ đó. | Nội dung cập nhật đúng; xóa xong không còn trong danh sách | FR-31 |  |

### US-34

> Là học viên, tôi muốn chơi mini game để ôn từ đỡ chán.

Yêu cầu: FR-32 (Could) · Sprint: Dự phòng · SP: 5

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-46** | 1. Chơi hết một lượt mini game. | Hiện điểm đúng | FR-32 |  |

## Điểm cần lưu ý

- BR-16 (lịch ôn) còn là đề xuất, chưa chốt. Phụ lục B cũng chưa xác nhận "thẻ đến hạn" gồm những loại nào.

## Hình tham khảo

- [Hình 9.5](../images/hinh-9.5-scr07-flashcard-scr08-cai-dat.png)
- [Hình 9.8](../images/hinh-9.8-scr16-tu-vung-scr09-luyen-nghe.png)
