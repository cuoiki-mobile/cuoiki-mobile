# Flow 01. Tài khoản: đăng ký, đăng nhập

**Màn hình:** SCR-01  
**Use Case:** UC-01, UC-02, UC-03

## Chuẩn bị

- Một email chưa dùng và một tài khoản đã có sẵn.
- Có mạng.

## Luồng chính

1. Mở app → màn hình Đăng nhập.
2. Đăng ký mới, hoặc nhập email/số điện thoại và mật khẩu.
3. Đăng nhập thành công → Trang chủ.
4. Tắt app, mở lại → vẫn còn phiên.
5. Đăng xuất → về màn hình Đăng nhập.

## Quy tắc và thông điệp cần đối chiếu

| Mã | Nội dung |
|---|---|
| BR-07 | Email hoặc số điện thoại là duy nhất; mật khẩu tối thiểu 8 ký tự gồm chữ và số. |
| BR-10 | Sai mật khẩu 5 lần liên tiếp thì khóa đăng nhập 5 phút. |
| MSG-01 | Email hoặc mật khẩu không đúng. Vui lòng thử lại. |
| MSG-02 | Bạn đã nhập sai nhiều lần. Vui lòng thử lại sau {phút} phút. |
| MSG-03 | Email này đã được sử dụng. Hãy đăng nhập hoặc dùng email khác. |
| MSG-04 | Mật khẩu cần tối thiểu 8 ký tự, gồm chữ và số. |

## User Story và test

### US-01

> Là người mới, tôi muốn đăng ký bằng email và mật khẩu để tạo tài khoản học.

Yêu cầu: FR-01 (Must) · Sprint: S1 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-01** | 1. Mở Đăng ký.<br>2. Nhập email hợp lệ chưa dùng, mật khẩu Abc12345.<br>3. Bấm Đăng ký. | Tạo tài khoản thành công, vào Trang chủ | FR-01 |  |
| **TC-02** | 1. Đăng ký với email đã tồn tại. | Báo email đã được sử dụng, không tạo tài khoản | FR-01 |  |
| **TC-03** | 1. Nhập mật khẩu 5 ký tự.<br>2. Bấm Đăng ký. | Báo mật khẩu tối thiểu 8 ký tự gồm chữ và số | FR-01 |  |
| BS-01.1 | 1. Nhập email sai định dạng (vd. abc@).<br>2. Rời khỏi ô email. | Lỗi định dạng hiện ngay dưới ô | SCR-01 |  |
| BS-01.2 | 1. Nhập mật khẩu 8 ký tự toàn chữ.<br>2. Bấm Đăng ký. | Báo lỗi MSG-04, không tạo tài khoản | BR-07 |  |

### US-02

> Là học viên, tôi muốn đăng nhập và được ghi nhớ phiên để không phải nhập lại mỗi lần.

Yêu cầu: FR-02 (Must) · Sprint: S1 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-04** | 1. Nhập đúng email và mật khẩu.<br>2. Bấm Đăng nhập. | Vào Trang chủ; mở lại app vẫn còn phiên | FR-02 |  |
| **TC-05** | 1. Nhập sai mật khẩu. | Báo lỗi chung, giữ lại email | FR-02 |  |
| **TC-06** | 1. Nhập sai mật khẩu 5 lần liên tiếp. | Khóa 5 phút, hiển thị thời gian còn lại | FR-02 |  |
| BS-01.3 | 1. Để trống email hoặc mật khẩu. | Nút ĐĂNG NHẬP bị vô hiệu hóa | SCR-01 |  |
| BS-01.4 | 1. Tắt mạng.<br>2. Bấm Đăng nhập. | Báo lỗi kết nối, cho thử lại | UC-02 E3 |  |
| BS-01.5 | 1. Vào Cài đặt, bấm Đăng xuất và xác nhận.<br>2. Tắt app, mở lại. | Phiên đã bị xóa, phải đăng nhập lại | FR-02 |  |
| BS-01.6 | 1. Đã đăng nhập trước đó, máy có cảm biến.<br>2. Bấm Đăng nhập vân tay. | Vào Trang chủ. Máy không có cảm biến thì không hiện nút này | MR-08 |  |

### US-03 (đã bỏ)

Nhóm không làm chức năng này vì hệ thống không gửi email. Bỏ qua TC-07 khi test.

> Là học viên, tôi muốn đặt lại mật khẩu khi quên để vào lại tài khoản.

Yêu cầu: FR-02 (Must) · Sprint: S1 · SP: 3

| Mã | Các bước | Kết quả mong đợi | Nguồn | Đạt? |
|---|---|---|---|---|
| **TC-07** | 1. Bấm Quên mật khẩu.<br>2. Nhập email.<br>3. Làm theo email đặt lại. | Đặt lại được mật khẩu và đăng nhập bằng mật khẩu mới | FR-02 |  |

## Hình tham khảo

- [Hình 9.2](../images/hinh-9.2-scr01-dang-nhap-scr02-trang-chu.png)
