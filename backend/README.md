# Backend ProTOEIC Mobile

REST API cho app Android và web quản trị. Kế hoạch và quy ước API nằm ở [doc/be](../doc/be/README.md).

## Chạy trên máy

Cần Node.js 22.12 trở lên và Docker.

```bash
cd backend
npm install
cp .env.example .env         # rồi điền JWT_SECRET
docker compose up -d --wait  # MongoDB dạng replica set
npm run seed:fake            # 3 đề giả, ngữ pháp, từ vựng, video
npm run dev
```

Kiểm tra: <http://localhost:3000/health>. Tài liệu API: <http://localhost:3000/docs>.

Không dùng Docker thì chạy `mongod --replSet rs0` rồi gọi `rs.initiate()` một lần. MongoDB chạy đơn lẻ không dùng được, vì backend cần transaction.

Giả lập Android gọi máy mình qua `http://10.0.2.2:3000`. Khi đó đặt `PUBLIC_URL=http://10.0.2.2:3000` trước khi chạy `seed:fake`, để app tải được audio giả.

## Lệnh

| Lệnh                                                  | Việc                                                                                                                          |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                            | Chạy toàn bộ test. Lần đầu tải MongoDB khoảng 600 MB                                                                          |
| `npm run lint`, `npm run typecheck`, `npm run format` | Kiểm tra và định dạng code                                                                                                    |
| `npm run build`, `npm start`                          | Đóng gói và chạy bản production                                                                                               |
| `npm run import -- [--publish] file.json`             | Nhập đề, ngữ pháp, từ vựng, video. Xem [hướng dẫn soạn file](data/README.md)                                                  |
| `npm run create-admin`                                | Tạo quản trị viên từ biến `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Email đã có tài khoản thì được nâng quyền                          |
| `npm run seed:demo`                                   | Tạo lại `demo@protoeic.test` (mật khẩu `Demo12345`, production phải đặt `DEMO_PASSWORD`) có streak, lịch sử thi và từ đến hạn |
| `npm run explain`                                     | Kiểm tra các truy vấn chính có dùng index                                                                                     |

Khi chưa cấu hình `CLOUDINARY_URL`, tệp tải lên nằm ở thư mục `uploads/`.

## Deploy

Có sẵn [Dockerfile](Dockerfile). Biến bắt buộc: `NODE_ENV=production`, `MONGODB_URI` (Atlas), `JWT_SECRET`. Nên có `CLOUDINARY_URL`, `CORS_ORIGINS` (tên miền web quản trị) và `TRUST_PROXY=1` nếu chạy sau một proxy như Render. Thiếu `TRUST_PROXY` thì mọi người dùng bị tính chung một IP khi giới hạn tần suất.

Bộ đếm giới hạn tần suất nằm trong bộ nhớ, nên chỉ chạy một server.

## Cách tổ chức code

- `src/modules/<tên>/*.routes.ts` khai báo route bằng `api.add(...)`: quyền, đầu vào, đầu ra. Swagger sinh ra từ chính khai báo này, và khi chạy test thì dữ liệu trả về được đối chiếu với nó.
- `*.service.ts` chứa nghiệp vụ. Chấm điểm, streak, lịch ôn, cấu trúc đề là hàm thuần trong `scoring.ts`, `stats.ts`, `schedule.ts`, `structure.ts`.
- Ghi nhiều document thì dùng `inTransaction` trong [db.ts](src/lib/db.ts).
- Nhận giờ từ app thì dùng `ClientClock` và `acceptReplay` trong [client-time.ts](src/lib/client-time.ts).
- Thêm endpoint thì sửa [02-api.md](../doc/be/02-api.md) cùng lúc, vì có test so hai bên.

Hằng số nghiệp vụ (XP, mức Level, lịch ôn) ở [constants.ts](src/config/constants.ts), bảng quy đổi điểm ở [score-table.json](src/config/score-table.json), nội dung tuyển sinh ở [info.json](src/config/info.json).
