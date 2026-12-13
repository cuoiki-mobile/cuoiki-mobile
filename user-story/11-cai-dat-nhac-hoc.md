# Flow 11. Cài đặt, nhắc học, mục tiêu, hồ sơ

**Màn hình:** SCR-08, SCR-02  
**Use Case:** UC-13

## Chuẩn bị

- Đã đăng nhập, biết mật khẩu hiện tại.
- App chưa được cấp quyền thông báo (cài mới hoặc gỡ quyền).

## Luồng chính

1. Mở Cài đặt.
2. Bật nhắc học, chọn giờ, cấp quyền thông báo.
3. Đến giờ → nhận thông báo, bấm vào để mở app.
4. Đổi giao diện, cỡ chữ, mục tiêu điểm → áp dụng.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-07 | Email hoặc số điện thoại là duy nhất; mật khẩu tối thiểu 8 ký tự gồm chữ và số. |
| BR-11 | Mục tiêu điểm hợp lệ từ 10 đến 990, bội số của 5. |
| MSG-04 | Mật khẩu cần tối thiểu 8 ký tự, gồm chữ và số. |

## User Story và test

### US-21

> Là học viên, tôi muốn nhận thông báo nhắc học đúng giờ để duy trì thói quen.

Yêu cầu: FR-15 (Should) · Sprint: S4 · SP: 3

**Kịch bản mẫu:** Given tôi đặt nhắc học lúc 20:00 → When đến 20:00 → Then app gửi thông báo → And bấm vào thông báo mở Trang chủ

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-25** | 1. Bật nhắc học đặt sau 2 phút.<br>2. Thoát app, chờ. | Nhận thông báo đúng giờ; bấm vào mở đúng màn hình | FR-15 |  |
| BS-11.1 | 1. Bật nhắc học, từ chối quyền thông báo. | App giải thích lý do cần quyền và vẫn dùng bình thường | MR-04 |  |
| BS-11.2 | 1. Tắt nhắc học.<br>2. Chờ qua giờ đã đặt. | Không có thông báo | FR-15 |  |

### US-22

> Là học viên, tôi muốn đổi giao diện sáng/tối và cỡ chữ để đọc thoải mái.

Yêu cầu: FR-18 (Should) · Sprint: Dự phòng · SP: 2

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-26** | 1. Đổi giao diện tối và cỡ chữ lớn. | Áp dụng ngay, bố cục không vỡ | FR-18 |  |
| BS-11.3 | 1. Chọn Theo hệ thống.<br>2. Đổi sáng/tối của máy. | App đổi theo, không cần mở lại | FR-18 |  |

### US-16

> Là học viên, tôi muốn đặt mục tiêu điểm để có động lực.

Yêu cầu: FR-16 (Could) · Sprint: Dự phòng · SP: 2

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-27** | 1. Nhập mục tiêu 1200 hoặc 703. | Báo mục tiêu phải từ 10-990 và là bội số của 5 | FR-16 |  |
| BS-11.4 | 1. Nhập 10, rồi 990. | Cả hai được chấp nhận | BR-11 |  |
| BS-11.5 | 1. Nhập mục tiêu 700.<br>2. Về Trang chủ. | Thẻ mục tiêu hiện 700 và thanh tiến độ | FR-16 |  |

### Quản lý hồ sơ (chưa có User Story)

Yêu cầu: FR-21 (Should)

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-32** | 1. Đổi mật khẩu với mật khẩu cũ đúng/sai. | Đúng thì đổi được; sai thì báo lỗi | FR-21 |  |
| BS-11.6 | 1. Đổi tên hiển thị. | Tên mới hiện ở Cài đặt và lời chào Trang chủ | FR-21 |  |

## Điểm cần lưu ý

- FR-21 (Should) không có User Story trong backlog. Nên bổ sung một story để được xếp Sprint.

## Hình tham khảo

- [Hình 9.5](../images/hinh-9.5-scr07-flashcard-scr08-cai-dat.png)
