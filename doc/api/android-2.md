# API cho Android 2

Flow 04, 05, 08, 09, 11. Quy ước chung, mã lỗi và các đối tượng `<Me>`, `<Question>`... nằm ở [README.md](README.md). Đăng nhập, gắn token và hàng đợi đồng bộ do Android 1 làm.

## 1. Màn hình nào gọi API nào

| Sprint | Màn hình, chức năng | API |
|---|---|---|
| S2 | Mở bài thi | `GET /exams/:id/package` |
| S2 | Nộp bài, kết quả | `PUT /attempts/:id` |
| S2 | Xem đáp án, giải thích câu sai | `GET /attempts/:id` |
| S3 | Bộ từ, flashcard, ôn từ đến hạn | `/vocab/...` |
| S3 | Trang chủ, Việc hôm nay | `GET /home`, `GET /today` |
| S3 | Ghi thời gian học | `POST /study-sessions` |
| S4 | Lịch sử, biểu đồ điểm | `GET /attempts`, `GET /attempts/stats` |
| S4 | Hồ sơ, mục tiêu điểm, cài đặt | `/me...` |
| Làm thêm | Mục tiêu tự đặt | `/goals` |
| Làm thêm | Từ cá nhân, trò ghép từ | `/vocab/words`, `GET /vocab/games/matching` |
| Làm thêm | Thông báo, tìm kiếm | `/notifications`, `GET /search` |

Những phần chỉ nằm trong app, không có API: lưu nháp và khôi phục bài thi, "Tiếp tục làm bài" ở Trang chủ, đồng hồ, đặt thông báo nhắc học.

## 2. Thi thử

### Mở bài thi

Dùng `GET /exams/:id/package` ([mô tả](android-1.md#5-gói-offline)). API này trả đề, toàn bộ câu hỏi và nhóm câu trong một lần, dùng được cho cả đề đã tải và đề làm online.

- Lấy thời gian thi từ `exam.durationMin`.
- Lưu `exam.contentVersion` cùng bài nháp, vì lúc nộp phải gửi đúng số này.
- Dữ liệu có sẵn `correctOption`, `explanation` và `transcript`. App phải ẩn cả ba cho tới khi nộp (BR-09).

### API

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| PUT | `/attempts/:id` | HV | Nộp bài |
| GET | `/attempts` | HV | Lịch sử, mới nhất trước. Phân trang |
| GET | `/attempts/stats` | HV | Dữ liệu biểu đồ điểm |
| GET | `/attempts/:id` | HV | Kết quả kèm đáp án từng câu |

### PUT `/attempts/:id`

`:id` là UUID app tạo lúc **bắt đầu** làm bài. Nộp lại cùng UUID thì nhận lại đúng kết quả cũ, không tạo bài thứ hai.

Gửi:

```json
{
  "examId": "665e9a1b9d1e4b0012340001",
  "contentVersion": 3,
  "startedAt": "2026-12-13T12:00:00.000Z",
  "submittedAt": "2026-12-13T14:10:00.000Z",
  "localDate": "2026-12-13",
  "timeSpentSec": 6900,
  "autoSubmitted": false,
  "answers": [
    { "questionId": "665f0c2a9d1e4b0012340100", "chosen": "A", "flagged": false },
    { "questionId": "665f0c2a9d1e4b0012340101", "chosen": null, "flagged": true }
  ]
}
```

| Trường | Ghi chú |
|---|---|
| `contentVersion` | Phiên bản của đề lúc mở bài, không lấy lại lúc nộp |
| `localDate` | Ngày trên máy lúc nộp |
| `timeSpentSec` | Số giây đồng hồ đã chạy, số nguyên. Nhỏ hơn `submittedAt - startedAt` là bình thường vì đồng hồ dừng khi thoát app |
| `autoSubmitted` | `true` nếu hết giờ tự nộp |
| `answers` | **Đủ mọi câu của đề.** Câu bỏ trống phải có `"chosen": null` |
| `flagged` | Câu được đánh dấu trong lúc thi. Khác với `/bookmarks` |

Trả về đối tượng `Attempt`:

```json
{
  "id": "0b6f6c1e-5a52-4c1e-9d0b-2f1f7c1c9a11",
  "examId": "665e9a1b9d1e4b0012340001",
  "examTitle": "Đề thi thử 1",
  "contentVersion": 3,
  "startedAt": "2026-12-13T12:00:00.000Z",
  "submittedAt": "2026-12-13T14:10:00.000Z",
  "timeSpentSec": 6900,
  "autoSubmitted": false,
  "scoreListening": 335,
  "scoreReading": 305,
  "scoreTotal": 640,
  "summary": {
    "correct": 128,
    "wrong": 62,
    "blank": 10,
    "byPart": [
      { "partNo": 1, "correct": 5, "total": 6 },
      { "partNo": 2, "correct": 18, "total": 25 },
      { "partNo": 3, "correct": 25, "total": 39 },
      { "partNo": 4, "correct": 19, "total": 30 },
      { "partNo": 5, "correct": 21, "total": 30 },
      { "partNo": 6, "correct": 10, "total": 16 },
      { "partNo": 7, "correct": 30, "total": 54 }
    ]
  }
}
```

- Đề chỉ có phần Đọc thì `scoreListening` và `scoreTotal` là `null`. Đề chỉ có phần Nghe thì `scoreReading` và `scoreTotal` là `null`.
- Bảng quy đổi điểm đang là bảng giả, BE sẽ thay sau. App không tự quy đổi.
- `wrong` không gồm câu bỏ trống.
- Nộp bài không cộng XP.

| Lỗi | Nguyên nhân thường gặp |
|---|---|
| `VALIDATION_ERROR` | Thiếu câu, gửi trùng câu, thư viện JSON bỏ mất `chosen: null`, hoặc `localDate` lệch quá 1 ngày |
| `NOT_FOUND` | Đề không tồn tại. Đề đã xóa hoặc về nháp vẫn nộp được |
| `ATTEMPT_CONFLICT` | UUID đã thuộc tài khoản khác |

**Nộp khi offline:** app tự đếm số câu đúng và hiện MSG-11, đưa bài vào hàng đợi đồng bộ. Có kết quả từ server thì thay bằng kết quả đó, vì đáp án có thể đã được sửa.

### GET `/attempts`

Query `examId` để lọc theo đề, thêm `page`, `limit`.

Trả về:

```json
{ "items": ["<Attempt>"], "total": 8, "page": 1, "limit": 20 }
```

### GET `/attempts/stats`

Query `examId` nếu muốn xem riêng một đề.

Trả về:

```json
{
  "attemptCount": 8,
  "examCount": 3,
  "bestScore": 640,
  "points": [
    {
      "attemptId": "0b6f6c1e-5a52-4c1e-9d0b-2f1f7c1c9a11",
      "examTitle": "Đề thi thử 1",
      "submittedAt": "2026-12-13T14:10:00.000Z",
      "scoreListening": 335,
      "scoreReading": 305,
      "scoreTotal": 640
    }
  ]
}
```

- `points` xếp từ cũ đến mới, tối đa 100 lượt gần nhất, vẽ thẳng được.
- Bỏ các điểm có `scoreTotal` là `null` nếu vẽ đường tổng điểm.
- `bestScore` là `null` khi chưa thi đề đầy đủ nào.

### GET `/attempts/:id`

Trả về các trường của `Attempt`, thêm:

| Trường | Ý nghĩa |
|---|---|
| `groups` | Mảng `QuestionGroup` |
| `answers` | Mọi câu theo `orderNo`. Mỗi phần tử là `Question` thêm `chosen`, `isCorrect`, `flagged` |

`correctOption` ở đây là đáp án tại lúc nộp, nên có thể khác với đề hiện tại. Lọc câu sai bằng `isCorrect == false`, trong đó câu bỏ trống có `chosen` là `null`.

## 3. Từ vựng

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/vocab/sets` | HV | Các bộ từ |
| GET | `/vocab/topics` | HV | Chủ đề, lọc bằng `setId`, tìm bằng `q`. Phân trang |
| GET | `/vocab/topics/:id/words` | HV | Toàn bộ từ của chủ đề |
| GET | `/vocab/due` | HV | Từ đến hạn ôn. Phân trang |
| POST | `/vocab/reviews` | HV | Gửi 1-100 lần ôn |
| GET | `/vocab/words` | HV | Từ đã học, yêu thích, tự thêm. Phân trang |
| PUT | `/vocab/words/:id/favorite` | HV | Yêu thích |
| DELETE | `/vocab/words/:id/favorite` | HV | Bỏ yêu thích |
| POST | `/vocab/words` | HV | Thêm từ cá nhân |
| PATCH | `/vocab/words/:id` | HV | Sửa từ của mình |
| DELETE | `/vocab/words/:id` | HV | Xóa từ của mình |
| GET | `/vocab/games/matching` | HV | Cặp từ cho trò ghép |

### Đối tượng Word

```json
{
  "id": "665f3c009d1e4b0012340400",
  "topicId": "665f3c009d1e4b0012340401",
  "isMine": false,
  "word": "invoice",
  "ipa": "/ˈɪnvɔɪs/",
  "meaning": "hóa đơn",
  "example": "Please send the invoice by Friday.",
  "status": "known",
  "isFavorite": false,
  "boxLevel": 1,
  "nextReview": "2026-12-14"
}
```

- `status`: `new` (chưa học), `learning` (lần gần nhất chưa thuộc), `known` (đã thuộc).
- Từ chưa học có `boxLevel` và `nextReview` là `null`.
- Từ cá nhân có `isMine` là `true` và `topicId` là `null`. `ipa`, `example` có thể là chuỗi rỗng.

### GET `/vocab/sets`

Trả về:

```json
{ "items": [{ "id": "665f3c009d1e4b0012340402", "name": "Từ vựng văn phòng", "topicCount": 4, "wordCount": 50 }] }
```

### GET `/vocab/topics`

Trả về:

```json
{
  "items": [
    {
      "id": "665f3c009d1e4b0012340401",
      "setId": "665f3c009d1e4b0012340402",
      "name": "Hợp đồng",
      "wordCount": 12,
      "knownCount": 5,
      "learningCount": 2
    }
  ],
  "total": 4,
  "page": 1,
  "limit": 20
}
```

### GET `/vocab/topics/:id/words`

Trả `topic` (một phần tử như ở trên) và `words` là mảng `Word`. Không phân trang.

Trả về:

```json
{ "topic": "<VocabTopic>", "words": ["<Word>"] }
```

### GET `/vocab/due`

Query `date` là ngày trên máy, thêm `page`, `limit`.

Trả về:

```json
{ "items": ["<Word>"], "total": 7, "page": 1, "limit": 20, "date": "2026-12-13" }
```

Từ ôn xong tự rời danh sách. Vì vậy hãy tải hết các trang trước khi bắt đầu ôn, hoặc luôn tải lại trang 1. `total` bằng 0 thì hiện MSG-13.

### POST `/vocab/reviews`

Gửi:

```json
{
  "reviews": [
    {
      "vocabId": "665f3c009d1e4b0012340400",
      "known": true,
      "reviewedAt": "2026-12-13T13:20:00.000Z",
      "localDate": "2026-12-13"
    }
  ]
}
```

Trả về:

```json
{
  "results": [
    { "vocabId": "665f3c009d1e4b0012340400", "status": "applied", "boxLevel": 1, "nextReview": "2026-12-14" }
  ]
}
```

- `results` cùng thứ tự với `reviews`. `status` là `applied`, `ignored` (gửi lặp hoặc cũ hơn) hoặc `rejected` (từ không tồn tại, dữ liệu sai). Cả ba đều xóa khỏi hàng đợi.
- Giữ nguyên `reviewedAt` khi gửi lại.
- Khi offline, app tự tính lịch tạm. Bấm "Đã thuộc" thì lên một mức, tối đa mức 5. Bấm "Chưa thuộc" thì về mức 1. Mức 1 đến 5 ôn lại sau 1, 3, 7, 14, 30 ngày. Từ mới bấm "Đã thuộc" bắt đầu ở mức 1.

### GET `/vocab/words`

| Query | Ý nghĩa |
|---|---|
| `status` | `known` hoặc `learning` |
| `favorite` | `true`: từ yêu thích |
| `mine` | `true`: từ tự thêm |
| `page`, `limit` | Phân trang |

Các bộ lọc kết hợp được với nhau. Trả về danh sách `Word` có phân trang.

### PUT `/vocab/words/:id/favorite` và DELETE `/vocab/words/:id/favorite`

Không có body, trả `ok`. Gọi lặp không sao.

### POST `/vocab/words`

Gửi:

```json
{ "word": "deadline", "meaning": "hạn chót", "ipa": "/ˈdedlaɪn/", "example": "The deadline is Monday." }
```

`word` (tối đa 100 ký tự) và `meaning` (500) là bắt buộc. `ipa` (100) và `example` (1000) không có thì bỏ khỏi JSON.

Trả về `Word`, HTTP 201. Gửi lặp sẽ tạo hai từ, nên khóa nút trong lúc chờ và chỉ cho thêm khi có mạng.

### PATCH `/vocab/words/:id` và DELETE `/vocab/words/:id`

`PATCH` nhận các trường như trên, chỉ gửi trường cần đổi, trả `Word`. `DELETE` trả `ok` và xóa luôn lịch ôn của từ đó. Từ của bộ có sẵn hoặc của người khác trả `NOT_FOUND`.

### GET `/vocab/games/matching`

Query `topicId` để lấy từ của một chủ đề. Bỏ trống thì lấy ngẫu nhiên từ mọi chủ đề.

Trả về:

```json
{ "pairs": [{ "vocabId": "665f3c009d1e4b0012340400", "word": "invoice", "meaning": "hóa đơn" }] }
```

Tối đa 8 cặp, có thể ít hơn nếu chủ đề ít từ. App tự xáo cột nghĩa và tự tính điểm.

## 4. Trang chủ và Việc hôm nay

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/home` | HV | Số liệu Trang chủ |
| GET | `/today` | HV | Nhiệm vụ và mục tiêu trong ngày |
| POST | `/study-sessions` | HV | Gửi 1-100 phiên học |
| POST | `/goals` | HV | Thêm mục tiêu tự đặt |
| PATCH | `/goals/:id` | HV | Sửa nội dung, đánh dấu xong |
| DELETE | `/goals/:id` | HV | Xóa |

Luôn gửi `?date=` là ngày trên máy cho `/home` và `/today`. Bỏ trống thì server dùng ngày theo giờ Việt Nam.

### GET `/home`

Trả về:

```json
{
  "date": "2026-12-13",
  "displayName": "Minh",
  "streak": 3,
  "studiedToday": true,
  "totalStudySeconds": 14400,
  "week": [
    { "date": "2026-12-07", "studySeconds": 0, "active": false },
    { "date": "2026-12-08", "studySeconds": 0, "active": false },
    { "date": "2026-12-09", "studySeconds": 0, "active": false },
    { "date": "2026-12-10", "studySeconds": 0, "active": false },
    { "date": "2026-12-11", "studySeconds": 1800, "active": true },
    { "date": "2026-12-12", "studySeconds": 2400, "active": true },
    { "date": "2026-12-13", "studySeconds": 900, "active": true }
  ],
  "xp": { "total": 1250, "today": 40, "level": 3, "xpInLevel": 250, "xpPerLevel": 500 },
  "goal": {
    "targetScore": 700,
    "targetDate": "2027-03-01",
    "daysLeft": 78,
    "currentScore": 640,
    "percent": 91
  },
  "weakPart": { "partNo": 7, "done": 20, "accuracy": 45 },
  "dueCards": 7,
  "unreadNotifications": 1
}
```

| Trường | Ghi chú |
|---|---|
| `streak` | Hôm nay chưa học thì vẫn giữ số đến hôm qua. Dùng `studiedToday` để nhắc học |
| `week` | Luôn 7 ngày, từ thứ Hai đến Chủ nhật của tuần chứa `date` |
| `week[].active` | Ngày có ít nhất một câu, một thẻ hoặc một bài thi. Có thời gian học mà chưa làm gì thì vẫn là `false` |
| `goal` | `null` nếu chưa đặt mục tiêu điểm |
| `goal.daysLeft` | `null` nếu chưa đặt ngày đích |
| `goal.currentScore` | Tổng điểm lượt thi đề đầy đủ gần nhất, `null` nếu chưa có |
| `weakPart` | `null` nếu chưa Part nào làm đủ 5 câu, hoặc các Part đã đủ câu đều đúng 100%. Khi đó ẩn thẻ gợi ý |

### GET `/today`

Trả về:

```json
{
  "date": "2026-12-13",
  "streak": 3,
  "xpToday": 40,
  "studySeconds": 900,
  "studyGoalSeconds": 1800,
  "dueCards": 7,
  "tasks": [
    { "key": "review_cards", "done": false },
    { "key": "study_30_minutes", "done": false },
    { "key": "take_exam", "done": true }
  ],
  "tasksDone": 1,
  "tasksTotal": 3,
  "goals": ["<DailyGoal>"]
}
```

| `key` | Nhiệm vụ | Xong khi |
|---|---|---|
| `review_cards` | Ôn thẻ đến hạn | Không còn từ đến hạn, kể cả khi hôm nay vốn không có từ nào |
| `study_30_minutes` | Học 30 phút | `studySeconds` đạt `studyGoalSeconds` |
| `take_exam` | Làm 1 đề | Đã nộp ít nhất một bài thi trong ngày |

Server tự tính các nhiệm vụ này, app không gửi "đã xong". Tải lại `/home` và `/today` mỗi khi quay về màn hình.

### POST `/study-sessions`

Gửi:

```json
{
  "sessions": [
    { "id": "7d7c1b0e-6f39-4a55-8c43-0f3f0a0f7b21", "localDate": "2026-12-13", "seconds": 900 }
  ]
}
```

Trả về:

```json
{ "results": [{ "id": "7d7c1b0e-6f39-4a55-8c43-0f3f0a0f7b21", "status": "applied" }] }
```

- `id` là UUID app tạo khi bắt đầu phiên. Gửi lại cùng `id` trả `ignored` và không cộng lần hai, nên **không thể gửi lại cùng `id` với số giây lớn hơn**. Chỉ gửi khi phiên đã kết thúc.
- `seconds` là số nguyên từ 1 đến 86400. Phiên 0 giây thì bỏ, đừng gửi.
- Phiên kéo qua 00:00 thì tách thành hai phiên, mỗi phiên một `localDate`.
- Chỉ đếm lúc app đang mở ở màn hình học.

### Mục tiêu tự đặt

Đối tượng `DailyGoal`:

```json
{ "id": "665f4d009d1e4b0012340500", "date": "2026-12-13", "content": "Học 20 từ mới", "done": false }
```

### POST `/goals`

Gửi:

```json
{ "date": "2026-12-13", "content": "Học 20 từ mới" }
```

`content` từ 1 đến 200 ký tự. Trả `DailyGoal`, HTTP 201. Chỉ dùng khi có mạng, vì gửi lặp sẽ tạo hai mục tiêu.

### PATCH `/goals/:id` và DELETE `/goals/:id`

`PATCH` nhận `content`, `done`, chỉ gửi trường cần đổi, trả `DailyGoal`. `DELETE` trả `ok`, gọi lần thứ hai trả `NOT_FOUND`.

## 5. Hồ sơ và cài đặt

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/me` | HV | Hồ sơ, mục tiêu, cài đặt |
| PATCH | `/me` | HV | Sửa tên, mục tiêu điểm, ngày đích |
| PATCH | `/me/settings` | HV | Sửa cài đặt |
| POST | `/me/change-password` | HV | Đổi mật khẩu |
| DELETE | `/me` | HV | Xóa tài khoản |

`GET /me`, `PATCH /me` và `PATCH /me/settings` đều trả đối tượng [`Me`](README.md#me).

### PATCH `/me`

Gửi (chỉ gửi trường cần đổi):

```json
{ "displayName": "Minh", "targetScore": 700, "targetDate": "2027-03-01" }
```

- `targetScore`: 10-990, bội số của 5.
- Gửi `targetScore: null` hoặc `targetDate: null` để xóa mục tiêu. `displayName` không nhận `null`.

### PATCH `/me/settings`

Gửi (chỉ gửi mục cần đổi):

```json
{
  "remindEnabled": true,
  "remindTime": "20:00",
  "newExamNotify": true,
  "theme": "dark",
  "fontSize": "large"
}
```

`remindTime` dạng `HH:mm` 24 giờ. Server chỉ lưu lại, app tự đặt thông báo trên máy. Lưu cài đặt trên máy trước rồi mới gửi lên, để đổi giao diện có tác dụng ngay cả khi mất mạng.

### POST `/me/change-password`

Gửi:

```json
{ "oldPassword": "Abc12345", "newPassword": "Moi45678" }
```

Trả `ok`. Phiên hiện tại vẫn dùng tiếp, các thiết bị khác bị đăng xuất. Lỗi: `WRONG_PASSWORD`, `VALIDATION_ERROR`.

### DELETE `/me`

Gửi:

```json
{ "password": "Abc12345" }
```

Trả `ok`. Xóa vĩnh viễn toàn bộ dữ liệu, không khôi phục được, nên app phải hỏi lại. Sau đó xóa token và dữ liệu trên máy.

`@DELETE` của Retrofit không cho gửi body, phải khai báo:

```kotlin
@HTTP(method = "DELETE", path = "me", hasBody = true)
suspend fun deleteAccount(@Body body: DeleteAccountRequest): OkResponse
```

## 6. Thông báo và tìm kiếm (làm thêm)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/notifications` | HV | Thông báo, mới nhất trước. Phân trang |
| PATCH | `/notifications/:id/read` | HV | Đánh dấu đã đọc |
| GET | `/search` | HV | Tìm toàn app |

### GET `/notifications`

Trả về:

```json
{
  "items": [
    {
      "id": "665f5e009d1e4b0012340600",
      "title": "Có đề mới",
      "body": "Đề thi thử 1",
      "link": "/exams/665e9a1b9d1e4b0012340001",
      "isRead": false,
      "createdAt": "2026-12-13T08:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20,
  "unread": 1
}
```

`link` dạng `/exams/<id>` nghĩa là mở màn hình Chi tiết đề, có thể là `null`. Server không đẩy thông báo về máy, app chỉ thấy khi gọi API này hoặc `/home`.

### PATCH `/notifications/:id/read`

Không có body, trả `ok`. Chưa có API đánh dấu đọc tất cả.

### GET `/search`

Query `q` từ 1 đến 100 ký tự, không phân biệt dấu và hoa thường. Ô tìm kiếm trống thì đừng gọi.

Trả về:

```json
{
  "exams": [{ "id": "665e9a1b9d1e4b0012340001", "title": "Đề thi thử 1", "year": 2024 }],
  "grammarTopics": [{ "id": "665f1a009d1e4b0012340200", "title": "Câu bị động" }],
  "vocabTopics": [{ "id": "665f3c009d1e4b0012340401", "title": "Hợp đồng" }]
}
```

Mỗi loại tối đa 10 kết quả.
