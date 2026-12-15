# Mô tả API cho app và web

Đọc file này trước, rồi mở file của mình:

| Vai trò | File | Nội dung |
|---|---|---|
| Android 1 | [android-1.md](android-1.md) | Đề thi, luyện tập, ngữ pháp, gói offline, đồng bộ, video, phản hồi |
| Android 2 | [android-2.md](android-2.md) | Nộp bài thi, lịch sử, từ vựng, Trang chủ, Hôm nay, hồ sơ, cài đặt |
| Web | [web.md](web.md) | Quản trị đề, câu hỏi, ảnh/audio, tài khoản |

Phần đăng nhập, mã lỗi và các đối tượng dùng chung nằm ngay trong file này.

Các file ở đây viết theo code backend ngày 14/12/2026. Khi thấy khác với Swagger (`/docs`) thì Swagger đúng, và báo BE sửa lại file. Bảng tóm tắt mọi endpoint có ở [02-api.md](../be/02-api.md).

## 1. Địa chỉ server

Mọi đường dẫn trong tài liệu đều nối sau `/api/v1`, ví dụ `http://localhost:3000/api/v1/exams`.

| Chạy từ | Địa chỉ |
|---|---|
| Trình duyệt trên máy đang chạy backend | `http://localhost:3000` |
| Giả lập Android, backend cùng máy | `http://10.0.2.2:3000` |
| Điện thoại thật, cùng Wi-Fi | `http://<IP máy chạy backend>:3000` |
| Server chung | Chưa deploy, BE sẽ báo địa chỉ |

- Cách chạy backend và nạp dữ liệu giả: [backend/README.md](../../backend/README.md).
- Android chặn `http://` theo mặc định. Bản debug cần cho phép cleartext, bản nộp thì dùng HTTPS.
- Với giả lập hoặc điện thoại thật, đặt `PUBLIC_URL` trong `.env` của backend thành đúng địa chỉ ở bảng trên rồi chạy lại backend. Nếu không, link ảnh, audio trỏ về `localhost` và app không tải được.
- Sau `seed:fake`, chạy `npm run seed:demo` để tạo tài khoản `demo@protoeic.test`, mật khẩu `Demo12345`, có sẵn lịch sử thi, streak và từ đến hạn.

## 2. Quy ước gửi và nhận

**Cột Quyền** trong các bảng:

| Quyền | Ý nghĩa |
|---|---|
| Khách | Không cần token |
| Khách/HV | Không cần token. Gửi kèm token thì nhận thêm dữ liệu cá nhân |
| HV | Cần `Authorization: Bearer <accessToken>` |
| QT | Cần token của tài khoản quản trị |

**Kiểu dữ liệu:**

| Dữ liệu | Dạng | Ví dụ |
|---|---|---|
| `id` trong DB | Chuỗi 24 ký tự hex | `665f0c2a9d1e4b0012345678` |
| `id` lượt thi, phiên học | UUID chữ thường do app tạo | `0b6f6c1e-5a52-4c1e-9d0b-2f1f7c1c9a11` |
| Thời điểm (`answeredAt`, `submittedAt`...) | ISO 8601. Server luôn trả giờ UTC | `2026-12-13T13:05:00.000Z` |
| Ngày (`localDate`, `date`...) | `YYYY-MM-DD` theo giờ của máy người dùng | `2026-12-13` |

`localDate` không được lệch quá 1 ngày so với thời điểm đi kèm. Lấy cả hai ngay lúc người dùng thao tác, không lấy lúc gửi lên server.

**Trường không có giá trị:** bỏ hẳn khỏi JSON, đừng gửi `null`, trừ những trường tài liệu ghi rõ là nhận `null`. Ví dụ `displayName: null` lúc đăng ký bị từ chối. Ngược lại, câu bỏ trống trong bài thi bắt buộc phải có `"chosen": null`.

Kiểm tra cấu hình thư viện JSON của app:

- Gson mặc định bỏ trường `null`, nên sẽ làm mất `chosen: null`.
- kotlinx.serialization mặc định ghi `null` nếu trường không có giá trị mặc định.

**Phân trang:** `?page=1&limit=20`, `limit` tối đa 100. Kết quả luôn có dạng `{ "items": [], "total": 75, "page": 1, "limit": 20 }`. Endpoint có phân trang được ghi chú "Phân trang" trong bảng.

**Cách đọc ví dụ:** `"<Exam>"` nghĩa là chỗ đó là một đối tượng `Exam` mô tả ở [mục 5](#5-đối-tượng-dùng-chung). Endpoint ghi "Trả `ok`" nghĩa là trả `{ "ok": true }`.

## 3. Lỗi

Mọi lỗi có cùng một dạng. Dựa vào `code` để xử lý, không dựa vào `message`.

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu gửi lên không hợp lệ.",
    "details": { "fields": [{ "path": "password", "message": "Mật khẩu cần tối thiểu 8 ký tự, gồm chữ và số" }] }
  }
}
```

| HTTP | `code` | Khi nào | Nên làm gì |
|---|---|---|---|
| 400 | `VALIDATION_ERROR` | Dữ liệu sai. `details.fields` là danh sách `{ path, message }` | Hiện lỗi ở ô tương ứng. Không gửi lại nguyên dữ liệu cũ |
| 400 | `WRONG_PASSWORD` | Sai mật khẩu hiện tại khi đổi mật khẩu, xóa tài khoản | Báo lỗi ở ô mật khẩu cũ |
| 401 | `INVALID_CREDENTIALS` | Sai email hoặc mật khẩu | MSG-01, giữ lại email |
| 401 | `TOKEN_EXPIRED` | Access token hết hạn | Làm mới token rồi gọi lại |
| 401 | `SESSION_EXPIRED` | Thiếu token, token sai, phiên hết hạn hoặc bị hủy | Xóa token, về màn hình Đăng nhập |
| 403 | `FORBIDDEN` | Không phải quản trị viên | Báo không có quyền |
| 403 | `ACCOUNT_DISABLED` | Tài khoản bị quản trị viên khóa. Có thể gặp ở mọi request | Về màn hình Đăng nhập kèm thông báo |
| 404 | `NOT_FOUND` | Không có dữ liệu, hoặc dữ liệu của người khác | Báo không tìm thấy |
| 409 | `EMAIL_EXISTS` | Email đã đăng ký | MSG-03 |
| 409 | `ATTEMPT_CONFLICT` | UUID lượt thi đã thuộc người khác | Không gửi lại |
| 409 | `EXAM_INCOMPLETE` | Đề chưa đủ câu để xuất bản. `details.errors` là danh sách lý do | Hiện danh sách lý do |
| 429 | `ACCOUNT_LOCKED` | Sai mật khẩu 5 lần liên tiếp, khóa 5 phút | MSG-02, đếm ngược theo `details.retryAfterSec` |
| 429 | `RATE_LIMITED` | Gọi quá nhanh | Chờ `details.retryAfterSec` giây |
| 500 | `INTERNAL_ERROR` | Lỗi phía server | Cho thử lại, báo BE nếu lặp lại |

Giới hạn tần suất tính theo IP mỗi phút: 600 request chung, 60 cho các API có mật khẩu hoặc token, 10 cho gửi phản hồi.

Dữ liệu quá lớn trả HTTP 413 với `code` là `VALIDATION_ERROR`. Giới hạn là 200 KB mỗi request, riêng nhập đề từ JSON là 5 MB.

## 4. Đăng nhập và giữ phiên

Android 1 làm phần này cho app. Web tự làm phần của web.

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| POST | `/auth/register` | Khách | Đăng ký |
| POST | `/auth/login` | Khách | Đăng nhập |
| POST | `/auth/refresh` | Khách | Đổi refresh token lấy cặp token mới |
| POST | `/auth/logout` | Khách | Hủy phiên |
| GET | `/me` | HV | Người đang đăng nhập |

### POST `/auth/register`

Gửi:

```json
{ "email": "hocvien@example.com", "password": "Abc12345", "displayName": "Minh" }
```

- `password`: từ 8 ký tự, có cả chữ và số, tối đa 72 byte.
- `displayName`: 1-60 ký tự, không bắt buộc. Bỏ trống thì server lấy phần trước `@` của email.

Trả về (HTTP 201):

```json
{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "q7Zk0v...",
  "accessTokenExpiresInSec": 900,
  "refreshTokenExpiresAt": "2027-01-12T13:00:00.000Z",
  "user": "<Me>"
}
```

Đăng ký xong là đã đăng nhập, không cần gọi `/auth/login`.

Lỗi: `EMAIL_EXISTS`, `VALIDATION_ERROR`.

### POST `/auth/login`

Gửi:

```json
{ "email": "hocvien@example.com", "password": "Abc12345" }
```

Trả về: giống `/auth/register`, HTTP 200.

Lỗi: `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `ACCOUNT_DISABLED`. Lần sai thứ 5 trả luôn `ACCOUNT_LOCKED`.

### POST `/auth/refresh`

Gửi:

```json
{ "refreshToken": "q7Zk0v..." }
```

Trả về:

```json
{
  "accessToken": "eyJhbGciOi...",
  "refreshToken": "Xb91mc...",
  "accessTokenExpiresInSec": 900,
  "refreshTokenExpiresAt": "2027-01-12T13:00:00.000Z"
}
```

Lỗi: `SESSION_EXPIRED`, `ACCOUNT_DISABLED`.

### POST `/auth/logout`

Gửi:

```json
{ "refreshToken": "q7Zk0v..." }
```

Trả `ok`, kể cả khi token không còn tồn tại. Gọi được khi access token đã hết hạn.

### GET `/me`

Trả về đối tượng [`Me`](#me).

### Quy tắc giữ phiên

1. Access token sống 15 phút. Gặp `TOKEN_EXPIRED` thì gọi `/auth/refresh`, lưu **cả hai** token mới, rồi gọi lại request cũ.
2. Mỗi lúc chỉ chạy một lượt làm mới. Các request khác cùng gặp `TOKEN_EXPIRED` thì chờ lượt đó xong.
3. Refresh token cũ chỉ còn dùng được 60 giây sau lần dùng đầu. Dùng lại muộn hơn thì server coi là bị lộ và hủy cả phiên.
4. Phiên kéo dài 30 ngày kể từ lúc đăng nhập, làm mới token không gia hạn thêm.
5. API ở mức Khách/HV cũng báo `TOKEN_EXPIRED` nếu token gửi kèm đã hết hạn. Xử lý như API cần đăng nhập, hoặc bỏ header nếu đang ở chế độ khách.

## 5. Đối tượng dùng chung

### Me

```json
{
  "id": "665f0c2a9d1e4b0012345678",
  "email": "hocvien@example.com",
  "displayName": "Minh",
  "role": "user",
  "targetScore": 700,
  "targetDate": "2027-03-01",
  "totalXp": 1250,
  "settings": {
    "remindEnabled": false,
    "remindTime": "20:00",
    "newExamNotify": true,
    "theme": "system",
    "fontSize": "medium"
  }
}
```

- `role`: `user` hoặc `admin`.
- `targetScore`, `targetDate` là `null` nếu chưa đặt.
- `theme`: `light`, `dark`, `system`. `fontSize`: `small`, `medium`, `large`.

### Exam

```json
{
  "id": "665e9a1b9d1e4b0012340001",
  "setName": "Đề tự soạn",
  "title": "Đề thi thử 1",
  "year": 2024,
  "type": "full",
  "totalQuestions": 200,
  "durationMin": 120,
  "coverUrl": null,
  "parts": [{ "partNo": 1, "questionCount": 6 }, { "partNo": 2, "questionCount": 25 }],
  "contentVersion": 3,
  "packageBytes": 48200000,
  "source": "Nhóm tự soạn"
}
```

- `type`: `full` (200 câu), `reading` hoặc `listening` (100 câu). `parts` chỉ gồm các Part có trong đề.
- `contentVersion` tăng mỗi khi câu hỏi của đề bị sửa. Dùng để biết đề đã tải có cũ không.
- `packageBytes`: dung lượng gói offline, gồm cả ảnh và audio.
- `setName`, `coverUrl` có thể là `null`.

### QuestionGroup

Đoạn văn, ảnh, audio dùng chung cho một hoặc nhiều câu.

```json
{
  "id": "665f0a7c9d1e4b0012340010",
  "partNo": 3,
  "passage": null,
  "imageUrl": null,
  "audioUrl": "https://api.example.com/uploads/3f2a9c1e-5b7d-4e8f-a1b2-c3d4e5f6a7b8.mp3",
  "transcript": "M: Good morning..."
}
```

Mọi Part đều có nhóm, trừ Part 5. Part 1 và 2 mỗi nhóm thường chỉ có một câu. Các trường không dùng là `null`. Link ảnh và audio tải được mà không cần token.

### Question

```json
{
  "id": "665f0c2a9d1e4b0012340100",
  "examId": "665e9a1b9d1e4b0012340001",
  "partNo": 5,
  "topicId": null,
  "orderNo": 101,
  "groupId": null,
  "content": "The manager ------- the report before the meeting started.",
  "options": [
    { "label": "A", "text": "finish" },
    { "label": "B", "text": "had finished" },
    { "label": "C", "text": "finishing" },
    { "label": "D", "text": "has finish" }
  ],
  "correctOption": "B",
  "explanation": "Hành động xảy ra trước một hành động khác trong quá khứ dùng quá khứ hoàn thành.",
  "difficulty": "medium"
}
```

- Câu của đề có `examId` và `partNo`, `topicId` là `null`. Câu ngữ pháp thì ngược lại.
- `groupId` trỏ tới `QuestionGroup` trả cùng response.
- Part 2 chỉ có A, B, C. Đừng cố định 4 nút trên màn hình.
- Part 1 và 2 có thể có `content` và `text` là chuỗi rỗng, vì người học nghe trong audio. Khi đó chỉ hiện chữ cái A, B, C, D.
- Part 6 có thể có `content` rỗng, vì chỗ trống nằm trong đoạn văn.
- `difficulty`: `easy`, `medium`, `hard`.

### MyQuestion

Là `Question` thêm hai trường của người đang đăng nhập:

```json
{
  "isBookmarked": true,
  "myAnswer": { "chosen": "A", "isCorrect": false, "answeredAt": "2026-12-13T13:05:00.000Z" }
}
```

`myAnswer` là câu trả lời luyện tập gần nhất, `null` nếu chưa làm. Bài thi thử không tính vào đây.

### Progress

```json
{ "done": 40, "correct": 30, "wrong": 10, "total": 100, "percent": 40, "accuracy": 75 }
```

`percent` là phần trăm đã làm (`done / total`). `accuracy` là phần trăm đúng trên số câu đã làm. Cả hai là số nguyên 0-100, server đã tính sẵn.
