# Mô hình dữ liệu MongoDB

Chuyển từ ERD của tài liệu BA (mục 5.5, 5.6) sang MongoDB. Dữ liệu luôn đọc cùng nhau thì nhúng vào một document; dữ liệu tăng dần theo người dùng thì tách collection.

Quy ước: mọi collection có `createdAt`, `updatedAt`. Thời điểm lưu UTC. Trường `date`, `localDate`, `nextReview` là chuỗi `YYYY-MM-DD` theo giờ thiết bị.

## 1. Tài khoản

| Collection | Trường chính | Index |
|---|---|---|
| `users` | `email` (chữ thường), `passwordHash`, `displayName`, `role` (user/admin), `status` (active/locked), `targetScore`, `targetDate`, `totalXp`, `settings` {`remindEnabled`, `remindTime`, `newExamNotify`, `theme`, `fontSize`} | unique `email` |
| `refresh_tokens` | `userId`, `sessionId`, `tokenHash`, `usedAt`, `expiresAt` | unique `tokenHash`; `userId`; `sessionId`; TTL `expiresAt` |
| `login_attempts` | `email`, `failCount`, `lockUntil`, `expiresAt` | unique `email`; TTL `expiresAt` |

- Đếm lần sai theo email đã nhập, kể cả email không tồn tại. Nhờ vậy phản hồi không tiết lộ email nào có tài khoản.
- Refresh token dùng rồi vẫn được chấp nhận thêm 60 giây tính từ `usedAt`. Mạng di động hay rớt đúng lúc app chưa kịp nhận token mới; không có khoảng này thì người dùng bị đăng xuất oan.
- `sessionId` giữ nguyên qua các lần làm mới và có trong access token. Server kiểm tra phiên ở mỗi request, nên đăng xuất, đổi mật khẩu hay khóa tài khoản có tác dụng ngay. Refresh token cũ xuất hiện lại sau 60 giây thì cả phiên bị hủy.
- TTL của MongoDB xóa trễ khoảng một phút, nên code vẫn phải tự so `expiresAt` và `lockUntil`.

## 2. Nội dung

| Collection | Trường chính | Index |
|---|---|---|
| `exam_sets` | `name`, `year`, `description` | `year` |
| `exams` | `setId`, `title`, `searchText`, `year`, `type` (full/reading/listening), `totalQuestions`, `durationMin`, `coverUrl`, `parts` [{`partNo`, `questionCount`}], `contentVersion`, `packageBytes`, `source`, `status` (draft/published), `publishedAt`, `deletedAt` | `{status, deletedAt, year}` |
| `questions` | `examId` + `partNo` + `orderNo`, hoặc `topicId`; `groupId`, `content`, `options` [{`label`, `text`}], `correctOption`, `explanation`, `difficulty`, `addedInVersion`, `deletedInVersion`, `deletedAt` | unique `{examId, orderNo}` với câu chưa xóa; `{examId, addedInVersion}`; `{topicId, difficulty}` |
| `question_groups` | `examId`, `partNo`, `passage`, `imageUrl`, `imageBytes`, `audioUrl`, `audioBytes`, `transcript` | `examId` |
| `grammar_topics` | `title`, `searchText`, `orderNo`, `lessons` [{`_id`, `title`, `content`}] | `orderNo` |
| `vocab_sets` | `name` | |
| `vocab_topics` | `setId`, `name`, `searchText`, `wordCount` | `setId` |
| `vocabularies` | `topicId` hoặc `ownerId`, `word`, `ipa`, `meaning`, `example` | `topicId`; `ownerId` |
| `videos` | `title`, `url`, `durationSec` | |

- Đoạn văn, ảnh, audio và transcript chỉ nằm ở `question_groups`, không nằm trong câu hỏi. Part 1-2 cũng dùng nhóm, mỗi nhóm một câu. Part 5 và câu ngữ pháp không cần nhóm.
- Đề mới ở trạng thái `draft`, học viên không thấy. Chỉ chuyển sang `published` khi đủ câu: đề `full` đúng BR-18, đề `reading`/`listening` đủ 100 câu, vì bảng quy đổi điểm tính trên 100 câu mỗi phần.
- Câu hỏi đã xuất bản chỉ xóa mềm. Lịch sử thi và danh sách câu sai vẫn cần đọc nội dung câu đó.
- `addedInVersion`, `deletedInVersion` cho biết câu thuộc những phiên bản đề nào. Nhờ vậy kiểm tra được bài nộp từ đề offline cũ có đủ câu hay không.
- Nội dung nhập từ file JSON có `importKey` (trường `code` trong file). Nhập lại cùng mã thì cập nhật, không tạo thêm.
- Mỗi câu thuộc đúng một nơi: `examId` hoặc `topicId`.
- `searchText` là tên đã bỏ dấu và chuyển chữ thường. Từ khóa người dùng nhập phải được escape trước khi đưa vào regex.
- Sửa câu hỏi của đề thì tăng `contentVersion` và tính lại `packageBytes`. App thấy phiên bản mới hơn thì tải lại gói.

## 3. Học tập

| Collection | Trường chính | Index |
|---|---|---|
| `attempts` | `_id` (UUID từ app), `userId`, `examId`, `examTitle`, `contentVersion`, `startedAt`, `submittedAt`, `timeSpentSec`, `autoSubmitted`, `answers` [{`questionId`, `partNo`, `chosen`, `correctOption`, `isCorrect`, `flagged`}], `summary` {`correct`, `wrong`, `blank`, `byPart`}, `scoreListening`, `scoreReading`, `scoreTotal` | `{userId, submittedAt: -1}`; `{userId, examId, submittedAt: -1}` |
| `practice_answers` | `userId`, `questionId`, `examId`, `partNo`, `topicId`, `chosen`, `isCorrect`, `answeredAt`, `clientAnsweredAt`, `clampedTimes`, `resetAt`, `xpAwarded` | unique `{userId, questionId}`; `{userId, examId}`; `{userId, topicId}` |
| `bookmarks` | `userId`, `questionId` | unique `{userId, questionId}` |
| `lesson_progress` | `userId`, `lessonId`, `learnedAt` | unique `{userId, lessonId}` |
| `user_vocab` | `userId`, `vocabId`, `status` (new/learning/known), `isFavorite`, `boxLevel` (1-5), `nextReview`, `lastReviewedAt`, `clientReviewedAt`, `clampedTimes` | unique `{userId, vocabId}`; `{userId, nextReview}` |
| `video_progress` | `userId`, `videoId`, `positionSec` | unique `{userId, videoId}` |

200 câu trả lời nhúng trong một lượt thi chỉ khoảng vài chục KB, còn xa giới hạn 16 MB của một document.

## 4. Hoạt động và thông báo

| Collection | Trường chính | Index |
|---|---|---|
| `study_sessions` | `_id` (UUID từ app), `userId`, `localDate`, `seconds` | `userId` |
| `daily_activities` | `userId`, `date`, `studySeconds`, `xpEarned`, `questionsDone`, `cardsDone`, `examsDone` | unique `{userId, date}` |
| `daily_goals` | `userId`, `date`, `content`, `done` | `{userId, date}` |
| `notifications` | `userId`, `title`, `body`, `link`, `isRead` | `{userId, isRead}`; `{userId, createdAt: -1}` |
| `feedbacks` | `userId` (có thể trống), `content` | |

## 5. Quy tắc ghi dữ liệu

Các bước trong mỗi mục dưới đây chạy trong một transaction.

### Thời điểm do app gửi

Đồng hồ máy người dùng có thể sai. Nếu `answeredAt`, `reviewedAt` hoặc `submittedAt` nằm ở tương lai so với server thì lấy giờ server, không từ chối. Nếu lưu nguyên giờ tương lai, mọi câu trả lời sau đó sẽ bị coi là cũ hơn và bị bỏ qua.

- Lưu thêm giờ gốc app gửi (`clientAnsweredAt`, `clientReviewedAt`). Nhận lại đúng giờ gốc đó cho cùng câu hoặc cùng từ thì là gửi lặp, bỏ qua. Nếu không có bước này, mỗi lần gửi lặp sẽ nhận một giờ server mới và bị tính thêm lần nữa.
- Chỉ nhớ giờ gốc gần nhất thì chưa đủ. Một lô trả lời cùng câu hai lần mà bị gửi lại thì lần đầu khác giờ gốc gần nhất, nên sẽ được tính lại. Vì vậy `clampedTimes` giữ tối đa 20 giờ gốc của các lần đã đổi sang giờ server.
- Trong một lô, xử lý theo thứ tự giờ gốc tăng dần. Các bản ghi phải đổi sang giờ server thì mỗi bản cách nhau 1 ms để giữ thứ tự.
- Khi đã đổi sang giờ server mà `localDate` lệch quá 1 ngày so với giờ đó thì dùng ngày hiện tại theo giờ Việt Nam.

### Trả lời câu luyện tập

1. Bỏ qua nếu trùng `clientAnsweredAt`, hoặc `answeredAt` không mới hơn bản đã lưu, hoặc không mới hơn `resetAt`.
2. Chấm bằng `correctOption` trên server, ghi đè câu trả lời cũ.
3. Nếu đúng và `xpAwarded` còn `false`: đặt thành `true`, cộng 10 XP vào `users.totalXp` và `daily_activities.xpEarned`.
4. Tăng `questionsDone` của ngày đó.

Gửi lại cùng câu trả lời sẽ dừng ở bước 1, nên không cộng hai lần.

### Xóa tiến độ

Không xóa document. Đặt `chosen`, `isCorrect`, `answeredAt` về `null`, giữ `clientAnsweredAt` và ghi `resetAt`, giữ nguyên `xpAwarded`. Cách này chặn hai lỗi: cày XP bằng cách xóa rồi làm lại, và câu trả lời offline cũ đồng bộ muộn làm sống lại tiến độ đã xóa. Câu chưa có bản ghi cũng được tạo một bản chỉ để giữ `resetAt`, vì câu trả lời của nó có thể đang chờ đồng bộ trên máy. Khi đếm tiến độ phải bỏ các document có `chosen: null` và các câu đã xóa mềm.

### Nộp bài thi

1. UUID đã có và thuộc người dùng này: trả kết quả đã lưu, không chấm lại. Thuộc người khác: báo lỗi 409.
2. Chấm theo đáp án hiện tại trên server, lưu kèm `correctOption` tại lúc nộp. App đang giữ đề cũ (`contentVersion` thấp hơn) có thể ra điểm khác, khi đó app hiển thị theo kết quả server trả về.
3. Tăng `examsDone` của ngày nộp.

Vẫn nhận bài của đề đã xóa hoặc đã chuyển về nháp. Server chấm đúng danh sách câu app gửi, kể cả câu đã xóa mềm, vì đó là những câu người dùng thật sự đã làm.

BR-08 ghi "đã tồn tại thì cập nhật". Vì lượt đã nộp không đổi nữa, cập nhật lại cũng ra đúng nội dung cũ.

### Ôn từ

| Kết quả | `boxLevel` mới | Ôn lại sau |
|---|---|---|
| Đã thuộc, từ mới | 1 | 1 ngày |
| Đã thuộc, đang ở mức 1 / 2 / 3 / 4 | 2 / 3 / 4 / 5 | 3 / 7 / 14 / 30 ngày |
| Đã thuộc, đang ở mức 5 | 5 | 30 ngày |
| Chưa thuộc | 1 | 1 ngày |

Từ chưa học lần nào có `nextReview` trống và không tính là đến hạn. Bỏ qua nếu trùng `clientReviewedAt`, hoặc `reviewedAt` không mới hơn `lastReviewedAt`. Mỗi lần ôn hợp lệ tăng `cardsDone` của ngày.

Xóa từ cá nhân thì xóa luôn bản ghi `user_vocab` tương ứng, nếu không số từ đến hạn sẽ đếm thừa.

### Streak

Một ngày được tính khi `questionsDone + cardsDone + examsDone ≥ 1`. Đếm lùi các ngày liên tiếp, bắt đầu từ hôm nay, hoặc từ hôm qua nếu hôm nay chưa học. Tính lúc đọc, không lưu sẵn, nên dữ liệu offline đồng bộ muộn vẫn cho kết quả đúng.

### Xóa tài khoản (NFR-04)

Xóa `users` và toàn bộ document có `userId` đó, cùng các từ cá nhân trong `vocabularies`.
