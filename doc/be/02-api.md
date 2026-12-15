# Danh sách API

Đường dẫn gốc: `/api/v1`. Dữ liệu JSON, thời điểm theo ISO 8601 UTC.

**Quyền:** `Khách` không cần đăng nhập, `HV` cần access token, `QT` cần tài khoản quản trị.

## 1. Quy ước chung

**Xác thực:** header `Authorization: Bearer <accessToken>`. Access token sống 15 phút, refresh token 30 ngày kể từ lúc đăng nhập và đổi mới sau mỗi lần dùng (không gia hạn thêm). App chỉ chạy một lượt làm mới tại một thời điểm, các request khác chờ lượt đó xong.

**Phân trang:** `?page=1&limit=20`, `limit` tối đa 100. Trả về:

```json
{ "items": [], "total": 75, "page": 1, "limit": 20 }
```

**Lỗi:** app dựa vào `code` để chọn thông điệp, không dựa vào `message`.

```json
{ "error": { "code": "ACCOUNT_LOCKED", "message": "...", "details": { "retryAfterSec": 240 } } }
```

| HTTP | `code` | Thông điệp trong app |
|---|---|---|
| 401 | `INVALID_CREDENTIALS` | MSG-01 |
| 429 | `ACCOUNT_LOCKED` | MSG-02 |
| 409 | `EMAIL_EXISTS` | MSG-03 |
| 400 | `VALIDATION_ERROR` | MSG-04 với mật khẩu; trường khác xem `details` |
| 401 | `TOKEN_EXPIRED` | App tự làm mới token rồi gọi lại |
| 401 | `SESSION_EXPIRED` | Refresh token hết hạn hoặc đã hủy. App về màn hình Đăng nhập, không thử lại |
| 400 | `WRONG_PASSWORD` | Mật khẩu cũ không đúng (đổi mật khẩu, xóa tài khoản) |
| 409 | `EXAM_INCOMPLETE` | Xuất bản đề chưa đủ câu |
| 403 | `FORBIDDEN`, `ACCOUNT_DISABLED` | Không có quyền / tài khoản bị quản trị viên khóa |
| 404 | `NOT_FOUND` | |
| 409 | `ATTEMPT_CONFLICT` | UUID lượt thi đã thuộc người khác |
| 429 | `RATE_LIMITED` | Gửi quá nhiều yêu cầu |

Gọi API cần đăng nhập mà không có token, hoặc token sai, cũng trả `SESSION_EXPIRED`. Với `VALIDATION_ERROR`, `details.fields` là danh sách `{ path, message }`.

Cấu trúc đầy đủ của từng request và response xem ở Swagger (`/docs`).

Các thông điệp còn lại (MSG-05 đến MSG-13) do app tự hiển thị.

## 2. Tài khoản (flow 01, 11)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| POST | `/auth/register` | Khách | Đăng ký, trả luôn token |
| POST | `/auth/login` | Khách | Đăng nhập |
| POST | `/auth/refresh` | Khách | Đổi refresh token lấy cặp token mới |
| POST | `/auth/logout` | Khách | Hủy refresh token gửi kèm, dùng được cả khi access token hết hạn |
| GET | `/me` | HV | Hồ sơ, mục tiêu, cài đặt |
| PATCH | `/me` | HV | `displayName`, `targetScore`, `targetDate` |
| PATCH | `/me/settings` | HV | Nhắc học, thông báo đề mới, giao diện, cỡ chữ |
| POST | `/me/change-password` | HV | Cần mật khẩu cũ. Hủy các phiên khác |
| DELETE | `/me` | HV | Xóa tài khoản, cần nhập lại mật khẩu |

Đăng nhập vân tay không cần API riêng: app mở khóa refresh token đã lưu trên máy.

## 3. Đề thi (flow 02, 03, 04, 06, 10)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/exams` | Khách | `?year=&part=&type=&q=`. HV thì kèm số câu đã làm và % |
| GET | `/exams/years` | Khách | Các năm kèm số đề, cho chip lọc |
| GET | `/exams/:id` | Khách | Chi tiết, số câu từng Part, `packageBytes`. HV thì kèm tiến độ từng Part |
| GET | `/exams/:id/questions` | HV | `?part=&difficulty=&filter=wrong`. Kèm nhóm đoạn văn/audio, đáp án, giải thích và câu trả lời gần nhất |
| GET | `/exams/:id/package` | HV | Gói offline: đề, toàn bộ câu hỏi, danh sách tệp kèm dung lượng, `contentVersion` |
| DELETE | `/exams/:id/progress` | HV | Xóa tiến độ luyện tập của đề |

## 4. Luyện tập (flow 03, 06, 07)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| POST | `/practice/answers` | HV | Gửi 1-100 câu trả lời, dùng chung cho online và đồng bộ |
| GET | `/practice/wrong` | HV | Câu sai. `?source=exam` hoặc `grammar`, `&topicId=` |
| GET | `/practice/progress` | HV | Đã làm, đúng, % theo Part và độ khó |
| GET | `/bookmarks` | HV | Câu đã đánh dấu |
| PUT | `/bookmarks/:questionId` | HV | Đánh dấu |
| DELETE | `/bookmarks/:questionId` | HV | Bỏ đánh dấu |

`POST /practice/answers`:

```json
{
  "answers": [
    {
      "questionId": "665f0c...",
      "chosen": "B",
      "answeredAt": "2026-12-13T13:05:00Z",
      "localDate": "2026-12-13"
    }
  ]
}
```

```json
{
  "results": [
    { "questionId": "665f0c...", "status": "applied", "isCorrect": true, "xpEarned": 10 }
  ],
  "totalXp": 1250
}
```

`status` là `applied` (đã lưu), `ignored` (bản cũ hoặc gửi lặp) hoặc `rejected` (câu không tồn tại, dữ liệu sai). Một câu lỗi không làm hỏng cả lô. App xóa khỏi hàng đợi cả ba loại.

## 5. Thi thử và lịch sử (flow 04, 05, 10)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| PUT | `/attempts/:id` | HV | Nộp bài, `:id` là UUID do app tạo. Gọi lại trả cùng kết quả |
| GET | `/attempts` | HV | Lịch sử, mới nhất trước. `?examId=` |
| GET | `/attempts/:id` | HV | Điểm, thống kê theo Part, từng câu kèm giải thích |
| GET | `/attempts/stats` | HV | Dữ liệu biểu đồ điểm, số đề đã thi |

`PUT /attempts/:id`:

```json
{
  "examId": "665e9a...",
  "contentVersion": 3,
  "startedAt": "2026-12-13T12:00:00Z",
  "submittedAt": "2026-12-13T14:10:00Z",
  "localDate": "2026-12-13",
  "timeSpentSec": 6900,
  "autoSubmitted": false,
  "answers": [
    { "questionId": "665f0c...", "chosen": "A", "flagged": false },
    { "questionId": "665f0d...", "chosen": null, "flagged": true }
  ]
}
```

```json
{
  "id": "0b6f6c1e-...",
  "scoreListening": 320,
  "scoreReading": 290,
  "scoreTotal": 610,
  "summary": {
    "correct": 128, "wrong": 62, "blank": 10,
    "byPart": [{ "partNo": 1, "correct": 5, "total": 6 }]
  }
}
```

- App phải gửi đủ mọi câu của đề, câu bỏ trống có `chosen: null`. Thiếu câu hoặc có câu không thuộc đề thì trả `VALIDATION_ERROR`.
- `timeSpentSec` nhỏ hơn `submittedAt - startedAt` là bình thường, vì đồng hồ dừng khi thoát app.
- "Mọi câu của đề" tính theo `contentVersion` app gửi lên, nên đề tải về từ trước vẫn nộp được sau khi đề đã sửa.
- App gửi các bài offline lần lượt theo `submittedAt` (BR-08).
- Khai báo `/attempts/stats` trước `/attempts/:id` để Express không nhầm `stats` là id.

## 6. Ngữ pháp (flow 07)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/grammar/topics` | HV | `?q=`. Kèm số câu đã làm/tổng và % |
| GET | `/grammar/topics/:id` | HV | Bài lý thuyết và trạng thái đã học |
| GET | `/grammar/topics/:id/questions` | HV | `?difficulty=` |
| GET | `/grammar/questions/random` | HV | 10 câu ngẫu nhiên |
| PUT | `/grammar/lessons/:id/learned` | HV | Đánh dấu đã học |
| DELETE | `/grammar/lessons/:id/learned` | HV | Bỏ đánh dấu |
| DELETE | `/grammar/topics/:id/progress` | HV | Xóa tiến độ chủ đề |

Câu trả lời ngữ pháp gửi qua `POST /practice/answers`.

## 7. Từ vựng (flow 08)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/vocab/sets` | HV | Các bộ từ |
| GET | `/vocab/topics` | HV | `?setId=&q=`. Số từ, trạng thái luyện |
| GET | `/vocab/topics/:id/words` | HV | Từ trong chủ đề kèm trạng thái |
| GET | `/vocab/due` | HV | `?date=`. Từ đến hạn và tổng số |
| GET | `/vocab/words` | HV | `?status=known`, `?favorite=true`, `?mine=true` |
| POST | `/vocab/reviews` | HV | `reviews`: lô 1-100 lần ôn: `vocabId`, `known`, `reviewedAt`, `localDate` |
| PUT | `/vocab/words/:id/favorite` | HV | Yêu thích |
| DELETE | `/vocab/words/:id/favorite` | HV | Bỏ yêu thích |
| POST | `/vocab/words` | HV | Thêm từ cá nhân |
| PATCH | `/vocab/words/:id` | HV | Sửa từ của mình |
| DELETE | `/vocab/words/:id` | HV | Xóa từ của mình |
| GET | `/vocab/games/matching` | HV | `?topicId=`. Cặp từ và nghĩa; app tự tính điểm |

## 8. Trang chủ, Hôm nay, thông báo (flow 09)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/home` | HV | `?date=`. Streak, biểu đồ tuần, XP, Level, mục tiêu, Part yếu, số thông báo chưa đọc |
| GET | `/today` | HV | `?date=`. Tổng quan ngày, 3 nhiệm vụ, x/3, mục tiêu tự đặt |
| POST | `/study-sessions` | HV | `sessions`: lô 1-100 phiên học: `id` (UUID), `localDate`, `seconds` |
| POST | `/goals` | HV | Thêm mục tiêu của ngày |
| PATCH | `/goals/:id` | HV | Sửa nội dung, đánh dấu xong |
| DELETE | `/goals/:id` | HV | Xóa |
| GET | `/notifications` | HV | Danh sách và số chưa đọc |
| PATCH | `/notifications/:id/read` | HV | Đánh dấu đã đọc |
| GET | `/search` | HV | `?q=`. Đề, chủ đề ngữ pháp, chủ đề từ |

Phần "Tiếp tục làm bài" ở Trang chủ lấy từ bài dở lưu trên máy, không có trong `/home`.

## 9. Nội dung khác và quản trị (flow 12)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/info` | Khách | Tuyển sinh, liên hệ, giới thiệu |
| POST | `/feedback` | Khách | Gửi phản hồi, từ chối nội dung rỗng |
| GET | `/videos` | HV | Danh sách kèm vị trí đang xem |
| PUT | `/videos/:id/progress` | HV | Lưu vị trí |
| POST | `/admin/exams/import` | QT | Nhập cả đề từ JSON |
| POST | `/admin/exams` | QT | Tạo đề nháp |
| GET | `/admin/exams` | QT | Danh sách, gồm cả đề nháp |
| GET | `/admin/exams/:id` | QT | Chi tiết đề kèm nhóm câu, câu hỏi, đáp án, kể cả đề nháp |
| PATCH | `/admin/exams/:id` | QT | Sửa thông tin đề |
| POST | `/admin/exams/:id/publish` | QT | Kiểm tra đủ câu rồi xuất bản, tạo thông báo đề mới |
| DELETE | `/admin/exams/:id` | QT | Xóa mềm |
| POST | `/admin/exams/:id/groups` | QT | Thêm nhóm câu: đoạn văn, ảnh, audio, transcript |
| PATCH | `/admin/groups/:id` | QT | Sửa nhóm câu |
| DELETE | `/admin/groups/:id` | QT | Xóa nhóm chưa có câu hỏi |
| POST | `/admin/exams/:id/questions` | QT | Thêm câu hỏi |
| PATCH | `/admin/questions/:id` | QT | Sửa câu, đáp án, giải thích |
| DELETE | `/admin/questions/:id` | QT | Xóa mềm. Đề đang xuất bản chuyển về nháp vì thiếu câu |
| POST | `/admin/media` | QT | Tải ảnh, audio lên server. Trả `url` và `bytes` để gắn vào đề hoặc nhóm câu |
| GET | `/admin/users` | QT | `?q=` |
| PATCH | `/admin/users/:id/status` | QT | Khóa, mở khóa |

Ngữ pháp, từ vựng và video nhập bằng script, chưa có API quản trị (FR-20 chỉ yêu cầu đề, câu hỏi, đáp án và tài khoản).

## 10. App đồng bộ khi có mạng lại

Hàng đợi lưu kèm `userId`. Đăng nhập tài khoản khác thì không gửi dữ liệu của tài khoản trước.

1. Làm mới token nếu cần.
2. Gửi `/practice/answers` và `/vocab/reviews`.
3. Gửi từng bài thi qua `PUT /attempts/:id`, theo `submittedAt`.
4. Gửi `/study-sessions`, rồi các thao tác đánh dấu câu, yêu thích, đã học (`PUT`/`DELETE`, gửi lặp được).
5. Tải lại `/home` và `/today`.

Bước nào lỗi mạng thì giữ trong hàng đợi và thử lại, vì mọi bước đều gửi lặp được. Mục tiêu tự đặt và từ cá nhân chỉ dùng khi có mạng, vì `POST` tạo mới gửi lặp sẽ bị trùng.
