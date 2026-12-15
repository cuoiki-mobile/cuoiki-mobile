# API cho web quản trị

Flow 12 và phần nhập nội dung. Quy ước chung, mã lỗi, đăng nhập và các đối tượng `<Exam>`, `<Question>`... nằm ở [README.md](README.md).

## 1. Màn hình nào gọi API nào

| Sprint | Màn hình, chức năng | API |
|---|---|---|
| S1 | Đăng nhập, chặn người không phải quản trị | `POST /auth/login`, `GET /me` |
| S3 | Danh sách đề | `GET /admin/exams` |
| S3 | Nhập đề từ JSON | `POST /admin/exams/import` |
| S3 | Xem trước, sửa câu | `GET /admin/exams/:id`, `PATCH /admin/questions/:id` |
| S4 | Tải ảnh, audio | `POST /admin/media` |
| S4 | Xuất bản, xóa đề | `POST /admin/exams/:id/publish`, `DELETE /admin/exams/:id` |
| S4 | Khóa, mở khóa tài khoản | `GET /admin/users`, `PATCH /admin/users/:id/status` |

API quản trị đã có trong code từ 14/12/2026, sớm hơn plan. Web gọi được backend chạy trên máy mình ngay, không cần chờ đến S4 hay làm dữ liệu giả.

**Chưa có API:** xem phản hồi của người dùng, nhập ngữ pháp, từ vựng và video. Ba loại nội dung này nhập bằng lệnh `npm run import` ở backend ([hướng dẫn](../../backend/data/README.md)).

## 2. Kết nối

- Tạo tài khoản quản trị bằng `npm run create-admin` ở backend, sau khi đặt hai biến môi trường `ADMIN_EMAIL` và `ADMIN_PASSWORD`. Email đã có tài khoản thì được nâng quyền, mật khẩu giữ nguyên. Đăng ký thường luôn ra quyền `user`.
- Backend chỉ cho web gọi từ các địa chỉ ghi trong `CORS_ORIGINS` ở `.env`. File `.env.example` có sẵn `http://localhost:5173` (cổng mặc định của Vite). Dùng cổng hoặc tên miền khác thì thêm vào, cách nhau bằng dấu phẩy.
- Học viên đăng nhập bằng `/auth/login` vẫn thành công. Web phải kiểm tra `user.role === "admin"`, khác thì gọi `/auth/logout` và báo không có quyền. API quản trị cũng tự chặn bằng `FORBIDDEN`.
- Sinh kiểu TypeScript từ Swagger thay vì gõ tay:

```bash
npx openapi-typescript http://localhost:3000/docs.json -o src/api/schema.d.ts
```

## 3. Quản lý đề

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/admin/exams` | QT | Danh sách, gồm cả đề nháp. Phân trang |
| GET | `/admin/exams/:id` | QT | Chi tiết kèm câu hỏi, đáp án |
| POST | `/admin/exams/import` | QT | Nhập cả đề từ JSON |
| POST | `/admin/exams` | QT | Tạo đề nháp trống |
| PATCH | `/admin/exams/:id` | QT | Sửa thông tin đề |
| POST | `/admin/exams/:id/publish` | QT | Xuất bản |
| DELETE | `/admin/exams/:id` | QT | Xóa |

### Trạng thái của đề

| Trạng thái | Học viên thấy | Chuyển sang trạng thái khác |
|---|---|---|
| `draft` | Không | Gọi `/publish` khi đủ câu thì thành `published` |
| `published` | Có | Xóa một câu, hoặc nhập lại file thiếu câu, thì tự về `draft` |

Không có nút "hủy xuất bản" riêng. Muốn ẩn hẳn một đề thì xóa.

### GET `/admin/exams`

| Query | Ý nghĩa |
|---|---|
| `q` | Từ khóa trong tên đề |
| `status` | `draft` hoặc `published` |
| `type` | `full`, `reading`, `listening` |
| `year` | Ví dụ `2024` |
| `page`, `limit` | Phân trang |

Trả về:

```json
{ "items": ["<AdminExam>"], "total": 3, "page": 1, "limit": 20 }
```

`AdminExam` là `Exam` thêm `status`, `publishedAt` (`null` nếu chưa xuất bản lần nào) và `updatedAt`. Đề sửa gần nhất đứng trước.

### GET `/admin/exams/:id`

Trả về `AdminExam` thêm:

| Trường | Ý nghĩa |
|---|---|
| `errors` | Mảng chuỗi, lý do chưa xuất bản được. Rỗng là đủ điều kiện. Dùng để bật nút Xuất bản |
| `warnings` | Mảng chuỗi, câu thiếu audio, ảnh hoặc đoạn văn. Không chặn xuất bản, nhưng nên hiện rõ |
| `groups` | Mảng `AdminGroup`: là `QuestionGroup` thêm `imageBytes`, `audioBytes` |
| `questions` | Mảng `Question` theo `orderNo` |

Dưới đây gọi đối tượng này là `AdminExamDetail`. Ví dụ phần thêm vào:

```json
{
  "errors": ["Part 7 cần 54 câu, đang có 53"],
  "warnings": ["Câu 32 (Part 3) thiếu audio"]
}
```

### POST `/admin/exams/import`

Body là nội dung file JSON, gửi dạng `application/json` (không phải tải tệp lên), tối đa 5 MB.

Gửi:

```json
{
  "kind": "exam",
  "code": "reading-2024-01",
  "title": "Đề Đọc 2024 số 1",
  "setName": "Đề tự soạn",
  "year": 2024,
  "type": "reading",
  "durationMin": 75,
  "source": "Nhóm tự soạn",
  "coverUrl": null,
  "groups": [
    { "key": "p6-1", "partNo": 6, "passage": "Dear staff, the office ---(131)--- closed on Friday for repairs." }
  ],
  "questions": [
    {
      "orderNo": 101,
      "partNo": 5,
      "content": "The manager ------- the report before the meeting started.",
      "options": { "A": "finish", "B": "had finished", "C": "finishing", "D": "has finish" },
      "answer": "B",
      "explanation": "Dùng quá khứ hoàn thành.",
      "difficulty": "medium"
    },
    {
      "orderNo": 131,
      "partNo": 6,
      "group": "p6-1",
      "options": { "A": "will be", "B": "was", "C": "being", "D": "has" },
      "answer": "A",
      "explanation": "Việc sửa chữa diễn ra trong tương lai.",
      "difficulty": "easy"
    }
  ]
}
```

| Trường | Quy tắc |
|---|---|
| `code` | Bắt buộc, 2-61 ký tự gồm chữ thường, số, gạch ngang. Trùng mã thì cập nhật đề cũ |
| `title`, `year`, `type`, `source` | Bắt buộc. `year` từ 2000 đến 2100 |
| `durationMin` | Bỏ trống thì lấy 120 phút với `full`, 75 với `reading`, 45 với `listening` |
| `groups[].key` | Mã nhóm, không trùng trong file |
| `groups[]` | Có thể thêm `imageUrl`, `imageBytes`, `audioUrl`, `audioBytes`, `transcript` |
| `questions` | 1-300 câu, `orderNo` không trùng |
| `questions[].group` | `key` của nhóm cùng Part. Bắt buộc với mọi Part, trừ Part 5 phải bỏ trống |
| `questions[].options` | Part 2 chỉ có A, B, C. Các Part khác đủ A, B, C, D. Chỉ Part 1 và 2 được để lời phương án rỗng |
| `questions[].content` | Part 1, 2, 6 được bỏ trống |

**Cẩn thận:** cấu trúc câu trong file khác với câu mà API trả về.

| | Trong file nhập | Trong `Question` của API |
|---|---|---|
| Phương án | `"options": { "A": "..." }` | `"options": [{ "label": "A", "text": "..." }]` |
| Đáp án đúng | `answer` | `correctOption` |
| Nhóm | `group` là `key` | `groupId` là id |

Trả về:

```json
{ "created": true, "contentChanged": true, "exam": "<AdminExamDetail>" }
```

- `created`: `true` nếu là đề mới, `false` nếu cập nhật đề cũ.
- `contentChanged`: câu hỏi hoặc nhóm câu có thay đổi so với bản đang lưu.

Đề mới luôn ở trạng thái nháp. Nhập đề chưa đủ câu vẫn được, chỉ không xuất bản được.

Khi nhập lại cùng `code`, câu không còn trong file sẽ bị xóa và chỗ đã sửa tay trên web bị ghi đè. Nên hỏi lại người dùng trước khi gửi nếu đề đã có.

File sai thì trả `VALIDATION_ERROR` và không ghi gì. `details.fields` liệt kê các lỗi tìm được, thông báo về câu hỏi có kèm số câu:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Câu 102: có phương án để trống",
    "details": {
      "fields": [
        { "path": "questions.1", "message": "Câu 102: có phương án để trống" },
        { "path": "questions.30", "message": "Câu 131: cần một nhóm thuộc Part 6" }
      ]
    }
  }
}
```

Server kiểm tra kiểu dữ liệu trước, qua được mới kiểm tra quy tắc của từng Part. Vì vậy sửa xong lượt đầu có thể hiện thêm lỗi mới.

### POST `/admin/exams`

Gửi:

```json
{
  "title": "Đề Đọc 2024 số 2",
  "setName": "Đề tự soạn",
  "year": 2024,
  "type": "reading",
  "durationMin": 75,
  "coverUrl": null,
  "source": "Nhóm tự soạn"
}
```

`setName`, `durationMin`, `coverUrl` không bắt buộc. Bộ đề chưa có thì server tạo theo tên.

Trả về `AdminExamDetail`, HTTP 201.

### PATCH `/admin/exams/:id`

Gửi các trường như khi tạo, chỉ gửi trường cần đổi. Trả `AdminExamDetail`. Không đổi được `type` của đề đang xuất bản.

### POST `/admin/exams/:id/publish`

Không có body, trả `AdminExamDetail`. Lần xuất bản đầu tiên gửi thông báo "Có đề mới" cho học viên đang bật thông báo đề mới, xuất bản lại thì không gửi nữa.

Chưa đủ câu thì trả `EXAM_INCOMPLETE` kèm lý do trong `details.errors`:

```json
{
  "error": {
    "code": "EXAM_INCOMPLETE",
    "message": "Đề chưa đủ câu để xuất bản.",
    "details": { "errors": ["Đề cần 100 câu, đang có 99"] }
  }
}
```

Đề `full` cần đúng số câu từng Part: 6, 25, 39, 30, 30, 16, 54. Đề `reading` và `listening` cần đủ 100 câu.

### DELETE `/admin/exams/:id`

Trả `ok`. Đề biến mất khỏi app và web, nhưng lịch sử thi của học viên vẫn giữ. Muốn khôi phục thì nhập lại file cùng `code`, đề sẽ trở về trạng thái nháp. Đề tạo bằng `POST /admin/exams` không có `code` nên không khôi phục được.

## 4. Nhóm câu và câu hỏi

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| POST | `/admin/exams/:id/groups` | QT | Thêm nhóm câu |
| PATCH | `/admin/groups/:id` | QT | Sửa nhóm câu |
| DELETE | `/admin/groups/:id` | QT | Xóa nhóm chưa có câu |
| POST | `/admin/exams/:id/questions` | QT | Thêm câu hỏi |
| PATCH | `/admin/questions/:id` | QT | Sửa câu hỏi |
| DELETE | `/admin/questions/:id` | QT | Xóa câu hỏi |

Mỗi thay đổi ở đây tăng `contentVersion` của đề, và app sẽ mời học viên tải lại gói offline. Chỉ gửi khi người dùng bấm Lưu, đừng tự lưu theo từng phím gõ.

### POST `/admin/exams/:id/groups`

Gửi:

```json
{
  "partNo": 3,
  "audioUrl": "https://api.example.com/uploads/3f2a9c1e-5b7d-4e8f-a1b2-c3d4e5f6a7b8.mp3",
  "audioBytes": 300000,
  "transcript": "M: Good morning..."
}
```

Chỉ `partNo` là bắt buộc. Các trường khác: `passage`, `imageUrl`, `imageBytes`. Part 5 không dùng nhóm.

Trả về `AdminGroup`, HTTP 201:

```json
{
  "id": "665f0a7c9d1e4b0012340010",
  "partNo": 3,
  "passage": null,
  "imageUrl": null,
  "audioUrl": "https://api.example.com/uploads/3f2a9c1e-5b7d-4e8f-a1b2-c3d4e5f6a7b8.mp3",
  "transcript": "M: Good morning...",
  "imageBytes": 0,
  "audioBytes": 300000
}
```

### PATCH `/admin/groups/:id` và DELETE `/admin/groups/:id`

`PATCH` nhận các trường trên, trả `AdminGroup`. Không đổi được `partNo`: gửi lên thì server lờ đi, không báo lỗi. Gửi `null` để gỡ ảnh, audio, đoạn văn, và gửi `imageBytes` hoặc `audioBytes` bằng 0 cùng lúc.

`DELETE` trả `ok`. Nhóm từng có câu hỏi, kể cả câu đã xóa, thì không xóa được vì lịch sử thi vẫn cần.

### POST `/admin/exams/:id/questions`

Gửi:

```json
{
  "partNo": 5,
  "orderNo": 102,
  "content": "All employees ------- to attend the meeting.",
  "options": [
    { "label": "A", "text": "require" },
    { "label": "B", "text": "are required" },
    { "label": "C", "text": "requiring" },
    { "label": "D", "text": "requires" }
  ],
  "correctOption": "B",
  "explanation": "Câu bị động ở thì hiện tại.",
  "difficulty": "easy"
}
```

- Bắt buộc: `partNo`, `orderNo`, `options`, `correctOption`. Với mọi Part trừ Part 5, `groupId` cũng bắt buộc và phải là nhóm cùng Part của đề này. Câu Part 5 thì bỏ `groupId`.
- `options` phải xếp đúng thứ tự A, B, C, D.

Trả về `Question`, HTTP 201.

Đề đang xuất bản đã đủ câu nên không thêm được. Muốn thay một câu thì sửa câu đó, hoặc xóa câu cũ (đề về nháp), thêm câu mới rồi xuất bản lại.

### PATCH `/admin/questions/:id`

Gửi các trường như khi thêm, trừ `partNo`, chỉ gửi trường cần đổi. Trả `Question`. `options` phải gửi cả mảng, không gửi riêng một phương án.

Sửa đáp án đúng có tác dụng ngay với câu trả lời và bài thi gửi sau đó. Bài đã nộp giữ nguyên điểm cũ.

### DELETE `/admin/questions/:id`

Trả `ok`. Đề đang xuất bản sẽ **về nháp và biến mất khỏi app**, nên cảnh báo trước khi xóa.

## 5. Ảnh và audio

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| POST | `/admin/media` | QT | Tải lên một ảnh hoặc audio |

### POST `/admin/media`

Gửi `multipart/form-data`, một tệp trong trường tên `file`.

| | |
|---|---|
| Ảnh | JPG, PNG, WebP |
| Audio | MP3, M4A |
| Tối đa | 30 MB |

```ts
const form = new FormData();
form.append('file', file);
await fetch(`${baseUrl}/admin/media`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${accessToken}` }, // không tự đặt Content-Type
  body: form,
});
```

Trả về (HTTP 201):

```json
{ "url": "https://api.example.com/uploads/9b8c7d6e-1a2b-4c3d-8e9f-0a1b2c3d4e5f.jpg", "bytes": 120000, "type": "image" }
```

Tải tệp lên chưa gắn vào câu nào cả. Chép `url` và `bytes` vào `imageUrl`, `imageBytes` (hoặc `audioUrl`, `audioBytes`) của nhóm câu, rồi lưu nhóm. Nhớ gửi `bytes`, vì app dùng số này để báo dung lượng đề.

Sai định dạng hoặc quá 30 MB trả `VALIDATION_ERROR`. Chỉ nhận ảnh JPG, PNG, WebP và audio MP3, M4A.

## 6. Tài khoản

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/admin/users` | QT | Danh sách, tìm bằng `q` theo email hoặc tên. Phân trang |
| PATCH | `/admin/users/:id/status` | QT | Khóa, mở khóa |

### GET `/admin/users`

Trả về:

```json
{ "items": ["<AdminUser>"], "total": 42, "page": 1, "limit": 20 }
```

Đối tượng `AdminUser`:

```json
{
  "id": "665f0c2a9d1e4b0012345678",
  "email": "hocvien@example.com",
  "displayName": "Minh",
  "role": "user",
  "status": "active",
  "totalXp": 1250,
  "createdAt": "2026-12-01T03:00:00.000Z"
}
```

Tài khoản mới nhất đứng trước. Tìm ở đây có phân biệt dấu, khác với tìm tên đề.

### PATCH `/admin/users/:id/status`

Gửi:

```json
{ "status": "locked" }
```

`status` là `active` hoặc `locked`. Trả `AdminUser`.

Khóa có tác dụng ngay ở request tiếp theo của người đó, trả `ACCOUNT_DISABLED`. Không tự khóa tài khoản của mình được, nên ẩn nút này ở dòng của người đang đăng nhập. Không liên quan đến khóa 5 phút do nhập sai mật khẩu.
