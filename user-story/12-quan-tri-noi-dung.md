# Flow 12. Quản trị và nội dung khác

**Màn hình:** Công cụ quản trị, SCR-12  
**Use Case:** UC-14, UC-15

## Chuẩn bị

- Một tài khoản quản trị và một tài khoản học viên.
- Một video bài giảng.

## Luồng chính

1. Quản trị viên thêm/sửa đề, câu hỏi, đáp án.
2. Học viên làm mới danh sách → thấy thay đổi.
3. Học viên xem thông tin tuyển sinh, gửi phản hồi.

## User Story và test

### US-23

> Là quản trị viên, tôi muốn thêm/sửa đề và câu hỏi để cập nhật nội dung.

Yêu cầu: FR-20 (Should) · Sprint: S4 · SP: 8

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-31** | 1. Quản trị thêm một đề mới.<br>2. Mở app và làm mới danh sách. | Đề mới xuất hiện trong danh sách | FR-20 |  |
| BS-12.1 | 1. Sửa đáp án đúng của một câu.<br>2. Trên app, đồng bộ rồi làm câu đó. | Chấm theo đáp án mới | FR-20 |  |
| BS-12.2 | 1. Xóa một đề.<br>2. Làm mới danh sách trên app. | Đề không còn trong danh sách | FR-20 |  |
| BS-12.3 | 1. Khóa một tài khoản, thử đăng nhập.<br>2. Mở khóa, thử lại. | Bị khóa thì không đăng nhập được, mở khóa thì được | FR-20 |  |
| BS-12.4 | 1. Dùng tài khoản học viên truy cập chức năng quản trị. | Bị từ chối | UC-14 |  |

### US-24

> Là người dùng, tôi muốn xem thông tin tuyển sinh và gửi phản hồi để liên hệ trung tâm.

Yêu cầu: FR-19 (Could) · Sprint: Dự phòng · SP: 2

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-35** | 1. Gửi phản hồi trống rồi gửi phản hồi có nội dung. | Từ chối nội dung rỗng; gửi thành công khi có nội dung | FR-19 |  |

### Video bài giảng (chưa có User Story)

Yêu cầu: FR-17 (Could)

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-34** | 1. Phát video, thoát, mở lại. | Nhớ vị trí đang xem | FR-17 |  |
