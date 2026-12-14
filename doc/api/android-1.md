# API cho Android 1

Flow 01, 02, 03, 06, 07, 10 và phần làm thêm của flow 12. Quy ước chung, mã lỗi, đăng nhập và các đối tượng `<Exam>`, `<Question>`... nằm ở [README.md](README.md).

## 1. Màn hình nào gọi API nào

| Sprint | Màn hình, chức năng | API |
|---|---|---|
| S1 | Đăng ký, đăng nhập, làm mới token, đăng xuất | [README, mục 4](README.md#4-đăng-nhập-và-giữ-phiên) |
| S1 | Danh sách đề, lọc, tìm | `GET /exams`, `GET /exams/years` |
| S1 | Chi tiết đề | `GET /exams/:id` |
| S2 | Luyện tập theo Part | `GET /exams/:id/questions`, `POST /practice/answers` |
| S2 | Làm lại từ đầu | `DELETE /exams/:id/progress` |
| S2 | Hàng đợi đồng bộ | [Mục 6](#6-hàng-đợi-đồng-bộ) |
| S3 | Luyện nghe | Như luyện tập theo Part, audio lấy từ `groups` |
| S3 | Ngữ pháp | `/grammar/...` |
| S3 | Câu sai, câu đánh dấu | `GET /practice/wrong`, `/bookmarks` |
| S4 | Tải đề offline | `GET /exams/:id/package` |
| Làm thêm | Thông tin, phản hồi, video, tiến độ chung | `/info`, `/feedback`, `/videos`, `GET /practice/progress` |

**Quên mật khẩu (US-03) không có API.** Plan backend đã bỏ phần này vì hệ thống không gửi email, nhưng [phân công của nhóm](../README.md#5-android-1-khung-app-luyện-tập-offline) vẫn ghi. Đừng làm màn hình này trước khi nhóm chốt lại.

Đăng nhập vân tay cũng không có API riêng. App dùng vân tay để mở khóa refresh token đã lưu trên máy.

## 2. Đề thi

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/exams` | Khách/HV | Danh sách đề. Phân trang |
| GET | `/exams/years` | Khách | Các năm, cho chip lọc |
| GET | `/exams/:id` | Khách/HV | Chi tiết đề |
| GET | `/exams/:id/questions` | HV | Câu hỏi để luyện tập |
| GET | `/exams/:id/package` | HV | Gói offline |
| DELETE | `/exams/:id/progress` | HV | Xóa tiến độ luyện tập của đề |

### GET `/exams`

| Query | Ý nghĩa |
|---|---|
| `year` | Ví dụ `2024` |
| `part` | 1-7, chỉ lấy đề có Part này |
| `type` | `full`, `reading`, `listening` |
| `q` | Từ khóa trong tên đề, không phân biệt hoa thường và dấu, tối đa 100 ký tự |
| `page`, `limit` | Phân trang |

Các bộ lọc kết hợp được với nhau. Đề năm mới nhất đứng trước.

Trả về:

```json
{ "items": ["<ExamWithProgress>"], "total": 3, "page": 1, "limit": 20 }
```

`ExamWithProgress` là `Exam` thêm trường `progress` kiểu `Progress`. Khách thì `progress` là `null`.

### GET `/exams/years`

Trả về:

```json
{ "total": 3, "years": [{ "year": 2024, "count": 2 }, { "year": 2023, "count": 1 }] }
```

`total` dùng cho chip "Tất cả". Số lượng không thay đổi theo từ khóa hay bộ lọc khác.

### GET `/exams/:id`

Trả về `Exam` thêm hai trường:

| Trường | Ý nghĩa |
|---|---|
| `progress` | `Progress` của cả đề |
| `partProgress` | Mảng, mỗi phần tử là `Progress` thêm `partNo` |

Khách thì cả hai là `null`. Đề nháp, đề đã xóa trả `NOT_FOUND`.

Bài thi dở và lịch sử thi không có ở đây: bài dở lưu trên máy, lịch sử lấy từ `GET /attempts?examId=` (Android 2 làm).

### GET `/exams/:id/questions`

| Query | Ý nghĩa |
|---|---|
| `part` | 1-7. Bỏ trống thì lấy cả đề |
| `difficulty` | `easy`, `medium`, `hard` |
| `filter` | `wrong`: chỉ lấy câu đang sai |

Trả về:

```json
{
  "examId": "665e9a1b9d1e4b0012340001",
  "contentVersion": 3,
  "groups": ["<QuestionGroup>"],
  "questions": ["<MyQuestion>"]
}
```

- Không phân trang. Câu xếp theo `orderNo`.
- Response có sẵn đáp án và giải thích để app chấm ngay. Chưa chọn thì không được hiện (BR-09).
- Mở màn hình tại câu đầu tiên có `myAnswer` là `null`.
- Với Part 3, 4, 6, 7: gom các câu liền nhau có cùng `groupId` để hiện chung một đoạn văn hoặc audio.

### DELETE `/exams/:id/progress`

Trả `ok`. Hỏi lại người dùng bằng MSG-12 trước khi gọi.

Gửi hết hàng đợi trước khi xóa. Nếu còn câu nằm trong hàng đợi mà server chưa từng nhận, câu đó gửi lên sau vẫn được tính và tiến độ vừa xóa sẽ hiện lại. XP đã có vẫn giữ, và làm đúng lại câu cũ không được cộng thêm.

## 3. Luyện tập

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| POST | `/practice/answers` | HV | Gửi 1-100 câu trả lời |
| GET | `/practice/wrong` | HV | Câu đang sai. Phân trang |
| GET | `/practice/progress` | HV | Tiến độ theo Part và độ khó |
| GET | `/bookmarks` | HV | Câu đã đánh dấu. Phân trang |
| PUT | `/bookmarks/:questionId` | HV | Đánh dấu |
| DELETE | `/bookmarks/:questionId` | HV | Bỏ đánh dấu |

### POST `/practice/answers`

Dùng cho cả câu của đề và câu ngữ pháp, cả lúc có mạng (gửi 1 câu) lẫn khi đồng bộ (gửi nhiều câu).

Gửi:

```json
{
  "answers": [
    {
      "questionId": "665f0c2a9d1e4b0012340100",
      "chosen": "B",
      "answeredAt": "2026-12-13T13:05:00.000Z",
      "localDate": "2026-12-13"
    }
  ]
}
```

Trả về:

```json
{
  "results": [
    { "questionId": "665f0c2a9d1e4b0012340100", "status": "applied", "isCorrect": true, "xpEarned": 10 }
  ],
  "totalXp": 1250
}
```

`results` có cùng số phần tử và cùng thứ tự với `answers` đã gửi.

| `status` | Nghĩa | Xử lý trong hàng đợi |
|---|---|---|
| `applied` | Đã lưu | Xóa |
| `ignored` | Gửi lặp, hoặc cũ hơn câu trả lời đang có | Xóa |
| `rejected` | Câu không tồn tại, phương án không có trong câu, hoặc `localDate` lệch quá 1 ngày. `isCorrect` là `null` | Xóa, ghi log để dò lỗi |

- App chấm và hiện kết quả ngay, không chờ response. Nếu `isCorrect` khác với app thì đề trên máy đã cũ, tải lại câu hỏi.
- Giữ nguyên `answeredAt` khi gửi lại. Server dựa vào nó để nhận ra gửi lặp, tạo giờ mới thì câu bị tính thêm lần nữa.
- 10 XP chỉ cộng cho lần đúng đầu tiên của mỗi câu.

### GET `/practice/wrong`

| Query | Ý nghĩa |
|---|---|
| `source` | `exam` hoặc `grammar`. Bỏ trống thì lấy cả hai |
| `examId`, `topicId` | Chỉ lấy câu của một đề hoặc một chủ đề ngữ pháp |
| `page`, `limit` | Phân trang |

Trả về:

```json
{
  "items": ["<MyQuestion>"],
  "groups": ["<QuestionGroup>"],
  "total": 12,
  "page": 1,
  "limit": 20
}
```

Câu sai gần đây nhất đứng trước. Làm lại đúng thì câu tự rời danh sách, nên **đừng tải trang 2 khi người dùng đang làm lại câu ở trang 1**, vì các câu phía sau đã dồn lên và sẽ bị sót. Tải lại từ trang 1 sau khi làm xong.

### GET `/practice/progress`

Query `source`: `exam` (mặc định) hoặc `grammar`.

Trả về:

```json
{
  "overall": "<Progress>",
  "byPart": [
    { "partNo": 5, "done": 40, "correct": 30, "wrong": 10, "total": 60, "percent": 67, "accuracy": 75 }
  ],
  "byDifficulty": [
    { "difficulty": "easy", "done": 10, "correct": 9, "wrong": 1, "total": 50, "percent": 20, "accuracy": 90 }
  ]
}
```

`byPart` là mảng rỗng khi `source=grammar`. `byDifficulty` luôn có đủ ba mức.

### GET `/bookmarks`

Trả về cùng dạng với `/practice/wrong`, câu mới đánh dấu đứng trước.

### PUT `/bookmarks/:questionId` và DELETE `/bookmarks/:questionId`

Không có body, trả `ok`. Gọi lặp không sao. `PUT` với câu không tồn tại trả `NOT_FOUND`.

## 4. Ngữ pháp

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/grammar/topics` | HV | Các chủ đề, tìm bằng `q`. Phân trang |
| GET | `/grammar/topics/:id` | HV | Chủ đề kèm bài lý thuyết |
| GET | `/grammar/topics/:id/questions` | HV | Câu hỏi của chủ đề, lọc bằng `difficulty` |
| GET | `/grammar/questions/random` | HV | 10 câu ngẫu nhiên từ mọi chủ đề |
| PUT | `/grammar/lessons/:id/learned` | HV | Đánh dấu bài đã học |
| DELETE | `/grammar/lessons/:id/learned` | HV | Bỏ đánh dấu |
| DELETE | `/grammar/topics/:id/progress` | HV | Xóa tiến độ chủ đề |

### GET `/grammar/topics`

Trả về:

```json
{
  "items": [
    {
      "id": "665f1a009d1e4b0012340200",
      "title": "Câu bị động",
      "orderNo": 1,
      "lessonCount": 1,
      "progress": "<Progress>"
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 20
}
```

### GET `/grammar/topics/:id`

Trả về:

```json
{
  "id": "665f1a009d1e4b0012340200",
  "title": "Câu bị động",
  "orderNo": 1,
  "lessonCount": 1,
  "progress": "<Progress>",
  "lessons": [
    {
      "id": "665f1a009d1e4b0012340201",
      "title": "Cấu trúc câu bị động",
      "content": "Câu bị động dùng be + quá khứ phân từ (V3/ed).",
      "learnedAt": null
    }
  ]
}
```

`learnedAt` là `null` nếu chưa học.

### GET `/grammar/topics/:id/questions` và GET `/grammar/questions/random`

Trả về:

```json
{ "questions": ["<MyQuestion>"] }
```

Không có `groups`, vì câu ngữ pháp luôn đứng riêng và có 4 phương án. Gửi câu trả lời qua `POST /practice/answers`.

### PUT, DELETE `/grammar/lessons/:id/learned` và DELETE `/grammar/topics/:id/progress`

Không có body, trả `ok`. `:id` của `learned` là id bài học, lấy từ `lessons`. Xóa tiến độ chỉ xóa câu trả lời, các bài đã đánh dấu học vẫn giữ.

## 5. Gói offline

### GET `/exams/:id/package`

Trả về:

```json
{
  "exam": "<Exam>",
  "groups": ["<QuestionGroup>"],
  "questions": ["<Question>"],
  "files": [
    { "url": "https://res.cloudinary.com/demo/video/upload/p3-1.mp3", "bytes": 300000, "type": "audio" }
  ]
}
```

Các bước tải:

1. So `packageBytes` của đề với bộ nhớ trống. Thiếu thì hiện MSG-09.
2. Gọi `/package`, lưu vào Room nhưng chưa đánh dấu Đã tải.
3. Tải lần lượt các tệp trong `files`. `type` là `image` hoặc `audio`, mỗi tệp chỉ xuất hiện một lần dù nhiều nhóm dùng chung.
4. Lưu bảng nối `url` với đường dẫn trên máy. Khi hiện câu hỏi, đổi `imageUrl` và `audioUrl` sang tệp trên máy.
5. Đủ mọi tệp mới đánh dấu Đã tải. Mất mạng giữa chừng thì tải tiếp các tệp còn thiếu.

Cần biết thêm:

- Câu trong gói là `Question`, không kèm `myAnswer` và `isBookmarked`. App tự ghép với dữ liệu trên máy.
- `files` không gồm ảnh bìa (`coverUrl`).
- `bytes` do người soạn đề nhập nên có thể bằng 0. Dùng để ước lượng, đừng dùng để kiểm tra tệp tải đủ chưa.
- Đề đã tải có `contentVersion` nhỏ hơn bản trong `GET /exams` thì mời người dùng tải lại. Bài làm từ bản cũ vẫn nộp được.
- Android 2 cũng dùng API này để mở bài thi từ S2, nên phần gọi API và bảng Room của gói đề nên làm chung.

## 6. Hàng đợi đồng bộ

Android 1 viết hàng đợi, Android 2 đẩy bài thi, lần ôn từ và phiên học vào đó.

Mỗi mục lưu kèm `userId`. Đăng nhập tài khoản khác thì giữ lại, không gửi dữ liệu của người trước.

**Thứ tự gửi khi có mạng lại:**

| Bước | API | Cách gửi | Mô tả |
|---|---|---|---|
| 1 | `POST /practice/answers` | Lô tối đa 100 | [Mục 3](#post-practiceanswers) |
| 2 | `POST /vocab/reviews` | Lô tối đa 100 | [android-2.md](android-2.md#post-vocabreviews) |
| 3 | `PUT /attempts/:id` | Từng bài, cũ trước mới sau theo `submittedAt` | [android-2.md](android-2.md#put-attemptsid) |
| 4 | `POST /study-sessions` | Lô tối đa 100 | [android-2.md](android-2.md#post-study-sessions) |
| 5 | `PUT`/`DELETE` đánh dấu câu, yêu thích, đã học | Từng thao tác, đúng thứ tự người dùng bấm | |
| 6 | `GET /home`, `GET /today` | Tải lại số liệu | [android-2.md](android-2.md) |

**Xử lý kết quả:**

| Kết quả | Làm gì |
|---|---|
| Thành công | Xóa khỏi hàng đợi. Với API gửi theo lô, xóa cả `applied`, `ignored` và `rejected` |
| Mất mạng, HTTP 5xx, 429 | Giữ lại, thử lại sau |
| `TOKEN_EXPIRED` | Làm mới token rồi gửi tiếp |
| `SESSION_EXPIRED`, `ACCOUNT_DISABLED` | Giữ lại, dừng đồng bộ cho tới khi đăng nhập lại |
| Các lỗi 4xx khác | Gửi lại cũng vẫn lỗi. Đưa ra khỏi hàng đợi, lưu riêng để xem lại, rồi gửi mục tiếp theo |

Mọi API trong bảng đều gửi lặp được, nên không chắc server đã nhận hay chưa thì cứ gửi lại y nguyên. Riêng `POST /goals`, `POST /vocab/words` và `POST /feedback` gửi lặp sẽ tạo bản trùng, đừng đưa vào hàng đợi.

## 7. Nội dung khác (làm thêm)

| Method | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| GET | `/info` | Khách | Tuyển sinh, liên hệ, giới thiệu |
| POST | `/feedback` | Khách/HV | Gửi phản hồi |
| GET | `/videos` | HV | Video kèm vị trí đang xem |
| PUT | `/videos/:id/progress` | HV | Lưu vị trí đang xem |

### GET `/info`

Trả về:

```json
{
  "admission": { "title": "Tuyển sinh", "content": "Nội dung đang được cập nhật." },
  "contact": {
    "title": "Liên hệ",
    "content": "Nội dung đang được cập nhật.",
    "email": null,
    "phone": null,
    "address": null
  },
  "about": { "title": "Giới thiệu", "content": "ProTOEIC Mobile là ứng dụng tự luyện thi TOEIC." }
}
```

Ẩn dòng email, điện thoại, địa chỉ khi giá trị là `null`.

### POST `/feedback`

Gửi:

```json
{ "content": "App rất dễ dùng." }
```

`content` từ 1 đến 2000 ký tự sau khi bỏ khoảng trắng hai đầu. Trả `ok`, HTTP 201.

### GET `/videos`

Trả về:

```json
{
  "items": [
    {
      "id": "665f2b009d1e4b0012340300",
      "title": "Mẹo làm Part 5",
      "url": "https://example.com/part5.mp4",
      "durationSec": 600,
      "positionSec": 125
    }
  ]
}
```

`positionSec` là 0 nếu chưa xem.

### PUT `/videos/:id/progress`

Gửi:

```json
{ "positionSec": 125 }
```

Trả `ok`. Gọi khi dừng hoặc thoát video, không gọi mỗi giây. Vị trí lớn hơn độ dài video thì server tự lấy bằng độ dài.
