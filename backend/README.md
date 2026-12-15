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

Giả lập Android gọi máy mình qua `http://10.0.2.2:3000`. Khi đó đặt `PUBLIC_URL=http://10.0.2.2:3000` rồi chạy lại server, để link ảnh, audio trả về đúng địa chỉ.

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

Ảnh, audio tải lên lưu ở thư mục `uploads/` trên server. DB chỉ lưu đường dẫn `/uploads/<tên>`, API ghép thêm `PUBLIC_URL` khi trả về, nên đổi tên miền không làm hỏng link.

## Deploy

Chạy trên một VPS có Docker. [docker-compose.prod.yml](docker-compose.prod.yml) gồm MongoDB, API và Caddy. Caddy tự xin chứng chỉ HTTPS, cần thiết vì Android mặc định chặn link `http://`.

1. Trỏ tên miền (ví dụ `api.tenmien.com`) về IP của VPS, mở cổng 80 và 443.
2. Clone repo, vào thư mục `backend`, tạo `.env`:

   ```bash
   JWT_SECRET=<chuỗi ngẫu nhiên, xem .env.example>
   DOMAIN=api.tenmien.com
   PUBLIC_URL=https://api.tenmien.com
   CORS_ORIGINS=https://<tên miền web quản trị>
   ```

3. Chạy:

   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   docker compose -f docker-compose.prod.yml exec -e ADMIN_EMAIL=... -e ADMIN_PASSWORD=... api node dist/scripts/create-admin.js
   ```

Cập nhật code thì `git pull` rồi chạy lại lệnh `up` ở trên. Dữ liệu và tệp tải lên nằm trong volume nên không mất. Chỉ `down -v` mới xóa chúng.

Sao lưu, nên làm trước buổi demo:

```bash
docker compose -f docker-compose.prod.yml exec -T mongo mongodump --archive --gzip > db-$(date +%F).gz
docker compose -f docker-compose.prod.yml exec -T api tar czf - -C /app uploads > uploads-$(date +%F).tgz
```

Khôi phục DB: `docker compose -f docker-compose.prod.yml exec -T mongo mongorestore --archive --gzip --drop < db-<ngày>.gz`.

Bộ đếm giới hạn tần suất nằm trong bộ nhớ và tệp nằm trên ổ đĩa của máy, nên chỉ chạy một server.

## Cách tổ chức code

- `src/modules/<tên>/*.routes.ts` khai báo route bằng `api.add(...)`: quyền, đầu vào, đầu ra. Swagger sinh ra từ chính khai báo này, và khi chạy test thì dữ liệu trả về được đối chiếu với nó.
- `*.service.ts` chứa nghiệp vụ. Chấm điểm, streak, lịch ôn, cấu trúc đề là hàm thuần trong `scoring.ts`, `stats.ts`, `schedule.ts`, `structure.ts`.
- Ghi nhiều document thì dùng `inTransaction` trong [db.ts](src/lib/db.ts).
- Nhận giờ từ app thì dùng `ClientClock` và `acceptReplay` trong [client-time.ts](src/lib/client-time.ts).
- Thêm endpoint thì sửa [02-api.md](../doc/be/02-api.md) cùng lúc, vì có test so hai bên.

Hằng số nghiệp vụ (XP, mức Level, lịch ôn) ở [constants.ts](src/config/constants.ts), bảng quy đổi điểm ở [score-table.json](src/config/score-table.json), nội dung tuyển sinh ở [info.json](src/config/info.json).
