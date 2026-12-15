# Hướng dẫn soạn file nội dung

Dành cho người soạn đề, ngữ pháp và từ vựng. Chép một file trong [samples/](samples/) rồi sửa.

## Nhập file

```bash
npm run import -- duong-dan/de-1.json              # nhập, đề ở trạng thái nháp
npm run import -- --publish duong-dan/de-1.json    # nhập rồi xuất bản
```

Đề thi cũng nhập được từ web quản trị, qua `POST /admin/exams/import`. File sai thì hệ thống liệt kê mọi lỗi kèm số câu và không ghi gì vào dữ liệu.

**Nhập lại cùng `code` thì cập nhật, không tạo thêm.** Câu hỏi được nhận ra qua `orderNo`, từ vựng qua chính từ đó. Câu hoặc từ bị bỏ khỏi file sẽ bị xóa, và chỗ đã sửa tay trên web sẽ bị ghi đè.

## Đề thi

| Trường                   | Ghi chú                                                               |
| ------------------------ | --------------------------------------------------------------------- |
| `code`                   | Mã riêng của đề: chữ thường, số, gạch ngang. Đừng đổi sau khi đã nhập |
| `type`                   | `full` (200 câu), `reading` hoặc `listening` (100 câu)                |
| `source`                 | Bắt buộc. Chỉ dùng nội dung tự soạn hoặc được phép                    |
| `groups`                 | Đoạn văn, ảnh, audio dùng chung cho một hoặc nhiều câu                |
| `questions[].group`      | `key` của nhóm. Mọi Part đều cần, trừ Part 5                          |
| `questions[].options`    | Part 2 có A, B, C. Các Part khác có đủ A, B, C, D                     |
| `questions[].difficulty` | `easy`, `medium` (mặc định) hoặc `hard`                               |

Số câu mỗi Part của đề `full`: 6, 25, 39, 30, 30, 16, 54. Chưa đủ câu vẫn nhập được, nhưng không xuất bản được.

Part 1 và 2 được để trống lời phương án vì người học nghe trong audio.

Tải ảnh và audio lên trước qua `POST /admin/media`, rồi chép `url` và `bytes` nhận được vào nhóm. Server tự lưu link của chính nó dưới dạng `/uploads/<tên>`, nên viết thẳng đường dẫn đó vào file cũng được. `bytes` dùng để báo dung lượng khi người học tải đề về máy.

## Ngữ pháp, từ vựng, video

Xem [grammar.sample.json](samples/grammar.sample.json), [vocab.sample.json](samples/vocab.sample.json) và [videos.sample.json](samples/videos.sample.json). Câu ngữ pháp luôn có 4 phương án và không dùng nhóm.
