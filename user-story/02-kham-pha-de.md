# Flow 02. Khám phá đề: xem, lọc, tìm

**Màn hình:** SCR-03, SCR-04  
**Use Case:** UC-04

## Chuẩn bị

- Có đề của ít nhất 2 năm khác nhau, trong đó có năm 2024. Biết trước mỗi năm có bao nhiêu đề.
- Chưa đăng nhập (để thử chế độ khách) và một tài khoản để đăng nhập giữa chừng.

## Luồng chính

1. Mở danh sách đề (mặc định Tất cả, dạng lưới).
2. Chọn năm hoặc gõ từ khóa.
3. Danh sách và số kết quả cập nhật.
4. Chọn một đề → Chi tiết đề.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-06 | Khách chỉ xem nội dung, không lưu tiến độ và không có lịch sử. |
| MSG-05 | Không có kết nối mạng. Bạn có thể thử lại hoặc dùng đề đã tải. |

## User Story và test

### US-04

> Là khách, tôi muốn xem thử danh sách đề trước khi đăng ký để biết app có phù hợp không.

Yêu cầu: FR-03 (Should) · Sprint: S1 · SP: 2

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-08** | 1. Vào chế độ khách.<br>2. Mở một đề, bấm Bắt đầu.<br>3. Đăng nhập. | Được yêu cầu đăng nhập, sau đó quay lại đúng đề | FR-03 |  |

### US-05

> Là học viên, tôi muốn lọc đề theo năm để luyện đúng bộ đề cần ôn.

Yêu cầu: FR-04 (Must) · Sprint: S1 · SP: 3

**Kịch bản mẫu:** Given tôi đang ở danh sách đề → When tôi chọn bộ lọc "2024" → Then chỉ các đề năm 2024 hiển thị → And số lượng hiển thị khớp số đề năm 2024

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-09** | 1. Mở Luyện đề.<br>2. Chọn lọc năm 2024. | Chỉ hiển thị đề năm 2024; số lượng khớp | FR-04 |  |
| BS-02.1 | 1. Đang lọc năm 2024.<br>2. Chọn lại Tất cả. | Hiện lại toàn bộ đề, số lượng đúng tổng | UC-04 3b |  |

### US-06

> Là học viên, tôi muốn tìm đề theo từ khóa để mở nhanh đề mong muốn.

Yêu cầu: FR-04 (Must) · Sprint: S1 · SP: 2

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-10** | 1. Tìm từ khóa không tồn tại. | Hiển thị trạng thái rỗng và gợi ý xóa bộ lọc | FR-04 |  |
| BS-02.2 | 1. Tìm tên đề bằng chữ thường, rồi chữ hoa. | Hai lần ra cùng kết quả | FR-04 |  |
| BS-02.3 | 1. Tắt mạng.<br>2. Mở danh sách đề. | Có dữ liệu cục bộ thì hiện dữ liệu đó. Không có thì báo lỗi kèm nút Thử lại | UC-04 E2 |  |

### US-07

> Là học viên, tôi muốn đổi chế độ xem lưới/danh sách cho phù hợp thói quen.

Yêu cầu: FR-04 (Must) · Sprint: S1 · SP: 1

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| BS-02.4 | 1. Đổi từ lưới sang danh sách.<br>2. Tắt app, mở lại. | Đổi ngay và vẫn nhớ chế độ danh sách | SCR-03 |  |

### Hiệu năng mở đề

Yêu cầu: NFR-01

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-28** | 1. Đo thời gian từ bấm đề đến hiển thị câu đầu trên 4G. | ≤ 2 giây ở phần lớn lần đo | NFR-01 |  |

## Điểm cần lưu ý

- TC-08 ghi nút "Bắt đầu", còn đặc tả SCR-04 ghi nút "Luyện tập". Nhóm nên chốt một tên.

## Hình tham khảo

- [Hình 9.3](../images/hinh-9.3-scr03-danh-sach-de-scr04-chi-tiet-de.png)
