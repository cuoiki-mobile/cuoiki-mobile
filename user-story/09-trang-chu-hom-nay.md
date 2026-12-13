# Flow 09. Trang chủ, Việc hôm nay, XP, thông báo

**Màn hình:** SCR-02, SCR-13  
**Use Case:** UC-16, UC-09

## Chuẩn bị

- Một tài khoản mới chưa học gì và một tài khoản đã học vài ngày.
- Đổi được giờ/ngày của máy để thử mốc 00:00 và streak.
- Vài thông báo chưa đọc.

## Luồng chính

1. Mở Trang chủ → xem streak, thời gian luyện, biểu đồ.
2. Sang tab Hôm nay → xem 3 nhiệm vụ.
3. Bấm nhiệm vụ → mở màn hình tương ứng.
4. Làm xong → nhiệm vụ được đánh dấu, x/3 tăng.
5. Về Trang chủ → số liệu cập nhật.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-14 | (Đề xuất) Một ngày được tính vào streak khi hoàn thành ít nhất 1 câu hoặc 1 thẻ; bỏ lỡ một ngày thì streak về 0. |
| BR-15 | Nhiệm vụ và thời gian học hôm nay đặt lại lúc 00:00 theo giờ thiết bị. |
| BR-17 | (Đề xuất) 10 XP mỗi câu đúng lần đầu; mức XP của từng Level do nhóm chốt. |

## User Story và test

### US-26

> Là học viên, tôi muốn xem việc cần làm hôm nay và tiến độ để học đều.

Yêu cầu: FR-23 (Should) · Sprint: S3 · SP: 5

**Kịch bản mẫu:** Given tôi chưa học gì hôm nay → When tôi học đủ 30 phút → Then nhiệm vụ Học 30 phút được đánh dấu xong → And số nhiệm vụ tăng thành 1/3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-37** | 1. Mở tab Hôm nay.<br>2. Hoàn thành 1 đề. | Nhiệm vụ làm đề được đánh dấu, số x/3 tăng | FR-23 |  |
| BS-09.1 | 1. Bấm lần lượt từng nhiệm vụ. | Mỗi nhiệm vụ mở đúng màn hình | FR-23 |  |
| BS-09.2 | 1. Dùng tài khoản không có thẻ đến hạn. | Nhiệm vụ ôn thẻ tính là đã xong | UC-16 E1 |  |
| BS-09.3 | 1. Có tiến độ hôm nay.<br>2. Chuyển giờ máy qua 00:00, mở lại. | Nhiệm vụ và thời gian học hôm nay về 0, streak không mất | BR-14, BR-15 |  |

### US-27

> Là học viên, tôi muốn thấy streak và biểu đồ thời gian học trên Trang chủ.

Yêu cầu: FR-25 (Should) · Sprint: S3 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-39** | 1. Học một phiên.<br>2. Về Trang chủ. | Biểu đồ, streak, lịch tuần cập nhật đúng | FR-25 |  |
| BS-09.4 | 1. Mở Trang chủ bằng tài khoản mới. | Các số liệu hiện 0, không lỗi | SCR-02 |  |
| BS-09.5 | 1. Học hôm nay, bỏ trọn ngày mai.<br>2. Mở app ngày kia. | Streak về 0 | BR-14 |  |

### US-28

> Là học viên, tôi muốn tự thêm mục tiêu trong ngày.

Yêu cầu: FR-24 (Could) · Sprint: Dự phòng · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-38** | 1. Thêm mục tiêu rỗng.<br>2. Thêm mục tiêu có nội dung. | Từ chối mục tiêu rỗng; lưu mục tiêu hợp lệ | FR-24 |  |
| BS-09.6 | 1. Sửa mục tiêu, đánh dấu hoàn thành, rồi xóa. | Từng thao tác được lưu đúng | FR-24 |  |

### US-39

> Là học viên, tôi muốn nhận XP và lên Level để có động lực.

Yêu cầu: FR-26 (Could) · Sprint: Dự phòng · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-40** | 1. Trả lời đúng một câu mới. | XP tăng theo BR-17 | FR-26 |  |
| BS-09.7 | 1. Trả lời đúng lại câu đã từng đúng. | Không cộng thêm XP | BR-17 |  |

### US-40

> Là học viên, tôi muốn xem thông báo và tìm nhanh bài học.

Yêu cầu: FR-36 (Could), FR-37 (Could) · Sprint: Dự phòng · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-50** | 1. Mở chuông thông báo, đọc 1 tin. | Số chưa đọc giảm 1 | FR-36 |  |
| **TC-51** | 1. Tìm tên một chủ đề.<br>2. Bấm kết quả. | Mở đúng chủ đề | FR-37 |  |

## Điểm cần lưu ý

- Quy tắc streak (BR-14) và XP (BR-17) còn là đề xuất. Mức XP của từng Level chưa có, nên chưa test được việc lên Level.

## Hình tham khảo

- [Hình 9.2](../images/hinh-9.2-scr01-dang-nhap-scr02-trang-chu.png)
- [Hình 9.6](../images/hinh-9.6-scr13-viec-hom-nay-scr14-hoc.png)
