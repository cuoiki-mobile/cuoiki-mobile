# TÀI LIỆU PHÂN TÍCH NGHIỆP VỤ

(Business Analysis Documentation)

**Chuyển đổi website ProTOEIC thành ứng dụng di động**

*Môn: Phát triển ứng dụng cho các thiết bị di động*

| Mục | Nội dung |
|---|---|
| **Tên dự án** | ProTOEIC Mobile App |
| **Vai trò** | Business Analyst (BA) |
| **Thành viên** | Lê Hồng Bảo Ngọc |
| **Giảng viên** |  |
| **Phiên bản** | 1.1 (bổ sung theo khảo sát giao diện web ngày 13/12/2026) |
| **Ngày lập** | 13/12/2026 |
| **Trạng thái** | Bản nháp, chờ nhóm và giảng viên xác nhận |

*Lưu ý: các số liệu về KPI, ước lượng công sức, tiến độ là đề xuất ban đầu của BA, cần nhóm và giảng viên xác nhận. Các wireframe là bản phác thảo (low-fidelity) dùng để thống nhất bố cục, không phải thiết kế giao diện cuối cùng.*

## Mục lục

- [1. Giới thiệu tài liệu](#1-giới-thiệu-tài-liệu)
- [2. Tổng quan dự án và phân tích khả thi](#2-tổng-quan-dự-án-và-phân-tích-khả-thi)
- [3. Phân tích hiện trạng website (As-Is)](#3-phân-tích-hiện-trạng-website-as-is)
- [4. Bên liên quan, persona và hành trình người dùng](#4-bên-liên-quan-persona-và-hành-trình-người-dùng)
- [5. Mô hình hóa nghiệp vụ (Context, Use Case, Activity, State, ERD)](#5-mô-hình-hóa-nghiệp-vụ)
- [6. Đặc tả yêu cầu phần mềm (SRS): FR, NFR, yêu cầu di động, quy tắc nghiệp vụ](#6-đặc-tả-yêu-cầu-phần-mềm-srs)
- [7. Đặc tả Use Case chi tiết](#7-đặc-tả-use-case-chi-tiết)
- [8. User Story, Product Backlog và kế hoạch phát hành](#8-user-story-product-backlog-và-kế-hoạch-phát-hành)
- [9. Thiết kế trải nghiệm: sơ đồ điều hướng, wireframe, đặc tả màn hình](#9-thiết-kế-trải-nghiệm-điều-hướng-wireframe-đặc-tả-màn-hình)
- [10. Kiểm thử và nghiệm thu: RTM, test case UAT](#10-kiểm-thử-và-nghiệm-thu)
- [11. Kế hoạch dự án, giao tiếp, quản lý thay đổi và rủi ro](#11-kế-hoạch-dự-án-giao-tiếp-quản-lý-thay-đổi-và-rủi-ro)
- [12. Phụ lục: thông điệp hệ thống, danh mục việc cần bổ sung](#12-phụ-lục)

## 1. Giới thiệu tài liệu

### 1.1. Mục đích

Tài liệu này là sản phẩm của vai trò Business Analyst trong dự án chuyển đổi website luyện thi TOEIC ProTOEIC thành ứng dụng di động. Tài liệu xác định ứng dụng cần làm gì, cho ai, với chất lượng nào, và làm cơ sở thống nhất cho nhóm thiết kế, lập trình, kiểm thử và giảng viên đánh giá.

### 1.2. Phạm vi và đối tượng đọc

| Đối tượng | Dùng tài liệu để |
|---|---|
| **Giảng viên** | Đánh giá mức độ phân tích, đối chiếu yêu cầu với đề bài, nghiệm thu |
| **Nhóm UI/UX** | Nắm yêu cầu, luồng, đặc tả màn hình để thiết kế giao diện |
| **Nhóm lập trình** | Hiểu chức năng, quy tắc nghiệp vụ, mô hình dữ liệu để cài đặt |
| **Tester** | Dựa vào tiêu chí chấp nhận và test case để kiểm thử |
| **Trưởng nhóm** | Theo dõi phạm vi, ưu tiên, tiến độ, rủi ro |

### 1.3. Thuật ngữ và viết tắt

| Thuật ngữ | Giải thích |
|---|---|
| **BA** | Business Analyst, người phân tích nghiệp vụ |
| **TOEIC** | Bài thi tiếng Anh giao tiếp quốc tế, gồm phần Nghe (Listening) và Đọc (Reading) |
| **Part 5** | Hoàn thành câu (Incomplete Sentences): chọn từ/cụm từ thích hợp điền vào chỗ trống |
| **Part 6** | Hoàn thành đoạn văn (Text Completion): điền từ/câu vào đoạn văn ngắn |
| **Part 7** | Đọc hiểu (Reading Comprehension): đọc đoạn đơn, đoạn kép hoặc đoạn ba rồi trả lời câu hỏi |
| **Đề / Test** | Một đề thi gồm nhiều câu hỏi; ví dụ "Đề 2025 — Test 1" gồm 100 câu |
| **Bộ đề** | Nhóm các đề cùng nguồn/năm; web hiện có 8 bộ, 75 đề, 7.500 câu |
| **Lượt làm (Attempt)** | Một lần người dùng làm một đề, có thời điểm bắt đầu, câu trả lời và kết quả |
| **Điểm quy đổi** | Điểm theo thang TOEIC được tính từ số câu đúng bằng bảng quy đổi |
| **FR / NFR** | Functional / Non-Functional Requirement: yêu cầu chức năng / phi chức năng |
| **UC / US** | Use Case / User Story |
| **MVP** | Minimum Viable Product, bản tối thiểu đủ giá trị để dùng thật |
| **MoSCoW** | Phương pháp ưu tiên: Must, Should, Could, Won't have |
| **RTM** | Requirements Traceability Matrix, ma trận truy vết yêu cầu |
| **UAT** | User Acceptance Test, kiểm thử nghiệm thu |
| **Offline** | Chế độ dùng khi không có kết nối mạng |
| **Push notification** | Thông báo đẩy gửi tới thiết bị |
| **Luyện tập** | Chế độ làm câu hỏi theo Part hoặc chủ đề, báo đúng/sai ngay sau khi chọn |
| **Thi thử** | Làm đề đủ 200 câu trong 120 phút, chỉ xem đáp án sau khi nộp |
| **Streak** | Chuỗi ngày học liên tiếp |
| **XP / Level** | Điểm kinh nghiệm và cấp độ ghi nhận mức độ học |
| **SRS** | Spaced Repetition System, ôn tập lặp lại ngắt quãng |

## 2. Tổng quan dự án và phân tích khả thi

### 2.1. Bối cảnh và vấn đề

ProTOEIC hiện là website với các mục Bảng điều khiển, Việc hôm nay, Ngữ pháp, Từ vựng, Luyện nghe (Part 1-4), Luyện đọc (Part 5-7), Đề thi thử, Video & Khóa học, Tuyển sinh, Liên hệ. Người dùng có thể xem trước nội dung nhưng phải đăng nhập khi bắt đầu làm bài. Luyện nghe và Luyện đọc mỗi mục có 75 đề 100 câu; Đề thi thử có 8 bộ, 75 đề, mỗi đề 200 câu trong 120 phút.

Phần lớn người học TOEIC là sinh viên và người đi làm, thường học ngắn trong thời gian rảnh bằng điện thoại. Website được thiết kế cho màn hình lớn nên khi dùng trên điện thoại có thể bất tiện (thanh bên chiếm chỗ, chữ nhỏ, phụ thuộc mạng, không có nhắc học).

**Phát biểu vấn đề:** người học cần một công cụ luyện TOEIC thao tác nhanh trên điện thoại, dùng được khi không có mạng, có nhắc học và theo dõi tiến bộ, nhưng website hiện tại chưa đáp ứng đầy đủ các nhu cầu này.

### 2.2. Mục tiêu dự án

- Cung cấp ứng dụng di động để luyện tập TOEIC (Nghe, Đọc, Từ vựng, Ngữ pháp) có chấm ngay và thi thử đề đầy đủ, tối ưu cho điện thoại.
- Hỗ trợ học offline và đồng bộ kết quả khi có mạng.
- Giúp người học duy trì thói quen nhờ nhắc học và theo dõi tiến độ so với mục tiêu điểm.
- Hoàn thành sản phẩm đáp ứng yêu cầu môn học đúng hạn, với tài liệu phân tích đầy đủ.

### 2.3. Chỉ số thành công (KPI) đề xuất

| Chỉ số | Cách đo | Mục tiêu đề xuất |
|---|---|---|
| **Tỷ lệ hoàn thành đề đầu tiên** | Số người nộp bài / số người bắt đầu bài đầu tiên | ≥ 60% |
| **Thời gian từ mở app đến bắt đầu làm bài** | Đo trong thử nghiệm với người dùng | ≤ 30 giây |
| **Thời gian mở một đề (có mạng 4G)** | Đo kỹ thuật | ≤ 2 giây |
| **Tỷ lệ bài làm không bị mất dữ liệu khi gián đoạn** | Kịch bản kiểm thử gián đoạn | 100% trong các kịch bản đã định |
| **Mức hài lòng khi thử nghiệm** | Khảo sát thang 1-5 sau khi dùng thử (5-10 người) | ≥ 4/5 |
| **Số yêu cầu Must đạt nghiệm thu** | Kết quả UAT | 100% |
| **Tỷ lệ test case đạt trong UAT** | Số đạt / tổng số | ≥ 90% |

### 2.4. Phạm vi

| Trong phạm vi (In-scope) | Ngoài phạm vi (Out-of-scope) |
|---|---|
| Tài khoản: đăng ký, đăng nhập, quên mật khẩu<br>Trang chủ: thống kê, streak, tìm bài, thông báo<br>Việc hôm nay và mục tiêu hằng ngày<br>Luyện tập Part 1-7, chấm ngay<br>Thi thử 200 câu, dự đoán điểm, lịch sử<br>Ngữ pháp, Từ vựng (bộ, chủ đề, ôn tập)<br>XP/Level, mini games (mức Could)<br>Offline, nhắc học, cài đặt | Thanh toán, gói Nâng cấp (Free/Premium), bán khóa học trong app (web có, app chủ động bỏ)<br>Mạng xã hội, bảng xếp hạng (web có, app chủ động bỏ)<br>Chấm Speaking/Writing bằng AI<br>Phiên bản iOS (nếu nhóm chỉ làm Android)<br>Phát triển lại toàn bộ website<br>Hệ thống quản trị đầy đủ (chỉ làm tối thiểu hoặc dùng dữ liệu mẫu) |

### 2.5. Giả định và ràng buộc

| Loại | Nội dung |
|---|---|
| **Giả định** | Nhóm có quyền sử dụng/giả lập dữ liệu đề thi để demo (dữ liệu mẫu hoặc tự soạn) |
| **Giả định** | Có thể kết nối với API/cơ sở dữ liệu riêng của nhóm hoặc dịch vụ backend như Firebase |
| **Giả định** | Giảng viên đóng vai khách hàng và phản hồi trong vòng 2-3 ngày |
| **Ràng buộc** | Thời hạn theo kế hoạch môn học; nhân lực là thành viên nhóm, làm song song với các môn khác |
| **Ràng buộc** | Công nghệ theo yêu cầu môn học (ví dụ Android Studio, Java/Kotlin) |
| **Ràng buộc** | Nội dung đề thi phải dùng đúng nguồn được phép, tránh vi phạm bản quyền |
| **Ràng buộc** | Thiết bị thử nghiệm giới hạn (một số máy thật hoặc trình giả lập) |

### 2.6. Phân tích khả thi

| Khía cạnh | Đánh giá | Mức |
|---|---|---|
| **Kỹ thuật** | Các chức năng chính (danh sách, làm bài, chấm điểm, lưu cục bộ, thông báo) là kỹ thuật phổ biến trên Android; phát âm thanh nền và đồng bộ offline phức tạp hơn nên để mức Should | Khả thi |
| **Vận hành** | Nội dung đề được cập nhật qua nguồn dữ liệu trung tâm nên không phải phát hành lại app khi thêm đề | Khả thi |
| **Thời gian** | Cần giới hạn MVP vào các chức năng Must trước; chức năng Should/Could làm khi còn thời gian | Khả thi có điều kiện |
| **Chi phí** | Dự án học tập: dùng công cụ miễn phí (Android Studio, Figma, GitHub, gói miễn phí của dịch vụ backend) | Khả thi |
| **Pháp lý** | Cần xác nhận nguồn dữ liệu đề thi; dùng dữ liệu mẫu và ghi rõ nguồn nếu không có quyền | Cần xác nhận |

### 2.7. Phương án tích hợp dữ liệu với website

Đây là quyết định kiến trúc ảnh hưởng nhiều nhất đến phạm vi, BA đề xuất nhóm thống nhất sớm.

| Phương án | Mô tả | Ưu điểm | Nhược điểm |
|---|---|---|---|
| **A. Dùng chung API với web** | App gọi API sẵn có của website | Dữ liệu thống nhất, ít việc backend | Cần có quyền truy cập API; phụ thuộc hệ thống ngoài |
| **B. Backend riêng của nhóm** | Nhóm dựng API + CSDL riêng (hoặc Firebase) và nhập dữ liệu mẫu | Chủ động, phù hợp đồ án | Tốn công làm backend và nhập dữ liệu |
| **C. Dữ liệu cục bộ (JSON/SQLite)** | Đóng gói bộ đề mẫu trong app | Nhanh, không cần máy chủ | Hạn chế cập nhật và đồng bộ; không thể hiện đầy đủ tài khoản đa thiết bị |

*Đề xuất của BA: chọn phương án B với một bộ dữ liệu mẫu đủ nhỏ (ví dụ 3-5 đề), kết hợp lưu cục bộ để hỗ trợ offline; nếu giảng viên cho phép thì nâng cấp lên phương án A.*

### 2.8. Ước lượng công sức sơ bộ

| Hạng mục | Ước lượng (ngày công) | Ghi chú |
|---|---|---|
| **Phân tích và tài liệu BA** | 8-10 | Gồm SRS, mô hình, test case |
| **Thiết kế UI/UX** | 6-8 | Wireframe, mockup các màn hình MVP |
| **Backend/dữ liệu (nếu phương án B)** | 5-7 | API, CSDL, dữ liệu mẫu |
| **Lập trình app (MVP)** | 20-25 | Tài khoản, danh sách đề, làm bài, kết quả, lịch sử |
| **Lập trình Should/Could** | 18-22 | Nghe, ngữ pháp, từ vựng, thi thử, Việc hôm nay, offline, thông báo |
| **Kiểm thử và sửa lỗi** | 6-8 | UAT, thiết bị thật |
| **Báo cáo, demo** | 3-4 | Chuẩn bị nộp và bảo vệ |

## 3. Phân tích hiện trạng website (As-Is)

### 3.1. Cấu trúc thông tin hiện tại

| Nhóm | Mục menu | Ghi chú quan sát được |
|---|---|---|
| **Điều hướng chính** | Bảng điều khiển, Việc hôm nay | Trang tổng quan và danh sách việc trong ngày |
| **Học tập** | Ngữ pháp, Từ vựng, Luyện nghe, Luyện đọc, Đề thi thử, Video & Khóa học | Thanh bên trái cố định |
| **Cộng đồng** | Tuyển sinh, Liên hệ | Thông tin trung tâm |
| **Tài khoản** | Đăng nhập, Đăng ký | Góc trên phải; cho phép xem trước khi chưa đăng nhập |
| **Tiện ích** | Tìm bài học (Ctrl K), chế độ sáng/tối, tải ứng dụng | Có sẵn lối tải ứng dụng ở thanh thông báo |

### 3.2. Chức năng các màn hình quan sát được

Ghi nhận từ giao diện web ngày 13/12/2026. Con số tiến độ là của tài khoản dùng để khảo sát.

| Màn hình | Thành phần chính | Ghi chú |
|---|---|---|
| **Bảng điều khiển** | Lời chào, thẻ Tiếp tục, streak, thời gian luyện, XP/Level, biểu đồ thời gian học, lịch tuần, bảng xếp hạng | Có chuông thông báo, tìm bài học |
| **Việc hôm nay** | Streak, XP hôm nay, thời gian học /30 phút, 3 nhiệm vụ, Mục tiêu hôm nay | Nút ôn 165 thẻ đến hạn |
| **Ngữ pháp** | 16 chủ đề, 2232 câu; tab Độ khó, Tiến độ, Câu sai, Đã đánh dấu; luyện ngẫu nhiên 10 câu | Tiến độ theo từng chủ đề |
| **Từ vựng** | 9 bộ, 125 chủ đề, 37461 từ; Ôn tập hôm nay, Từ vựng của tôi, Mini games | 30 từ đến hạn |
| **Luyện nghe** | 75 đề 100 câu, Part 1-4; luyện theo độ khó; tiến độ, làm lại câu sai | Đúng/sai hiện ngay |
| **Đề thi thử** | 75 đề 200 câu/120 phút; Tiến độ, Lịch sử, dự đoán điểm | Chế độ thi |

Riêng màn hình Luyện đọc (Part 5-7):

- Tiêu đề, thống kê: 8 bộ, 75 đề, 7.500 câu.
- Bộ lọc theo năm: Tất cả (75), 2019 (10), 2020 (10), 2021 (5), 2022 (10), 2023 (10), 2024 (10), 2025 (10), 2026 (10).
- Ô tìm đề thi; công tắc chế độ lưới/danh sách.
- Thẻ đề: ảnh minh họa, tên đề (ví dụ "Đề 2025 — Test 1"), 100 câu, năm đề.
- Thông báo "Đang xem trước" khi chưa đăng nhập.

### 3.3. Luồng nghiệp vụ hiện tại (As-Is)

Người dùng vào mục Luyện đọc → duyệt/lọc đề → chọn đề → (nếu chưa đăng nhập) được yêu cầu đăng nhập khi bắt đầu → làm bài trên trình duyệt → nộp bài → xem kết quả. Toàn bộ thao tác cần kết nối mạng và dùng trình duyệt.

### 3.4. Điểm đau (pain points) khi dùng web trên điện thoại

| Mã | Điểm đau | Hệ quả | Hướng giải quyết trong app |
|---|---|---|---|
| **PP-01** | Thanh bên và nhiều thành phần chiếm diện tích màn hình nhỏ | Khó thao tác, nhìn nhiều | Điều hướng dưới (bottom navigation), bố cục một cột |
| **PP-02** | Phụ thuộc kết nối mạng | Không học được khi không có mạng | Tải đề về dùng offline, đồng bộ sau |
| **PP-03** | Không có nhắc học | Khó duy trì thói quen | Thông báo nhắc học theo giờ cài đặt |
| **PP-04** | Dễ mất bài làm khi đóng trình duyệt/mất mạng | Mất công sức, bực bội | Tự lưu cục bộ sau mỗi câu, khôi phục khi mở lại |
| **PP-05** | Âm thanh luyện nghe dừng khi khóa màn hình | Không nghe nền được | Phát nền, điều khiển ở màn hình khóa |
| **PP-06** | Phải gõ lại thông tin đăng nhập mỗi lần | Mất thời gian | Ghi nhớ phiên, đăng nhập sinh trắc học |
| **PP-07** | Khó xem tiến bộ trên màn hình nhỏ | Thiếu động lực | Thẻ thống kê, biểu đồ gọn, lịch sử, mục tiêu điểm |

### 3.5. Phân tích khoảng cách (Gap Analysis) web và app

| Tiêu chí | Website hiện tại | App đề xuất |
|---|---|---|
| **Điều hướng** | Thanh bên trái | Thanh điều hướng dưới + màn hình Thêm |
| **Mạng** | Bắt buộc có mạng | Offline cho đề/bài đã tải |
| **Nhắc học** | Có chuông thông báo; chưa thấy cài đặt giờ nhắc | Thông báo đẩy theo giờ người dùng đặt |
| **Lưu tiến độ làm bài** | Có theo dõi tiến độ; khả năng khôi phục khi gián đoạn cần kiểm tra | Tự lưu cục bộ, khôi phục |
| **Âm thanh nền** | Hạn chế | Có, điều khiển ở màn hình khóa |
| **Đăng nhập** | Mật khẩu | Mật khẩu + sinh trắc học |
| **Theo dõi tiến độ** | Có: streak, XP, biểu đồ, lịch tuần, lịch sử thi | Giữ các chỉ số chính, thêm mục tiêu điểm |
| **Tìm kiếm** | Có | Giữ, tối ưu cho bàn phím điện thoại |
| **Giao diện sáng/tối** | Có | Giữ, theo cài đặt hệ thống |

### 3.6. Đánh giá so sánh (Benchmark)

*Bảng dưới là khung so sánh với các ứng dụng luyện TOEIC trên cửa hàng ứng dụng. Nhóm cần tải thử 2-3 ứng dụng cụ thể, điền cột đánh giá bằng nhận xét thực tế rồi cập nhật tài liệu.*

| Tiêu chí | Ứng dụng đối thủ 1 \[điền tên\] | Ứng dụng đối thủ 2 \[điền tên\] | ProTOEIC app (đề xuất) |
|---|---|---|---|
| **Có làm bài offline** | \[ \] | \[ \] | Có |
| **Có nhắc học** | \[ \] | \[ \] | Có |
| **Có giải thích đáp án** | \[ \] | \[ \] | Có |
| **Thống kê tiến bộ** | \[ \] | \[ \] | Có |
| **Quảng cáo/thu phí** | \[ \] | \[ \] | Chưa áp dụng |
| **Điểm mạnh đáng học hỏi** | \[ \] | \[ \] | Kế thừa kho đề của web |

## 4. Bên liên quan, persona và hành trình người dùng

### 4.1. Đăng ký bên liên quan (Stakeholder Register)

| Bên liên quan | Vai trò | Mối quan tâm | Ảnh hưởng | Quan tâm | Cách tham gia |
|---|---|---|---|---|---|
| **Giảng viên** | Khách hàng/đánh giá | Đúng yêu cầu môn học, chất lượng tài liệu | Cao | Cao | Họp định kỳ, duyệt tài liệu |
| **Học viên (người dùng cuối)** | Người dùng chính | Dễ dùng, học được, không mất dữ liệu | Trung bình | Cao | Khảo sát, thử nguyên mẫu |
| **Quản trị nội dung** | Quản lý đề/người dùng | Nhập và cập nhật đề dễ dàng | Trung bình | Trung bình | Phỏng vấn, xác nhận quy trình |
| **Nhóm phát triển** | Thực hiện | Yêu cầu rõ, khả thi | Cao | Cao | Họp hằng tuần |
| **Trưởng nhóm** | Điều phối | Tiến độ, rủi ro | Cao | Cao | Báo cáo hằng tuần |

### 4.2. Persona

| Persona | Mô tả | Mục tiêu | Khó khăn | Kỳ vọng với app |
|---|---|---|---|---|
| **Minh, sinh viên năm 3** | 21 tuổi, cần TOEIC 600+ để đủ điều kiện tốt nghiệp, học giữa các tiết và trên xe buýt, chủ yếu dùng điện thoại | Đạt 600-700 điểm trong 2 tháng | Ít thời gian, mạng yếu khi di chuyển | Làm đề nhanh, offline, thấy tiến bộ, được nhắc học |
| **Lan, nhân viên văn phòng** | 28 tuổi, cần TOEIC 750 để xét thăng chức, chỉ có 15-20 phút mỗi lần | Đạt 750 điểm trong 3 tháng | Quên học, mất tập trung | Bài ngắn, nhắc học đúng giờ, nghe nền khi đi làm |
| **Hà, quản trị nội dung** | 30 tuổi, quản lý kho đề của trung tâm | Đề chính xác, cập nhật nhanh | Nhập liệu thủ công | Công cụ thêm/sửa đề và theo dõi sử dụng đơn giản |

### 4.3. Hành trình người dùng (User Journey) của học viên

| Giai đoạn | Hành động | Cảm xúc/vấn đề | Cơ hội cho app |
|---|---|---|---|
| **Khám phá** | Cài app, xem giới thiệu, chọn mục tiêu điểm | Tò mò, sợ rườm rà | Onboarding ngắn 3 bước, cho phép xem trước đề |
| **Bắt đầu** | Đăng ký/đăng nhập, chọn đề | Ngại thủ tục | Đăng nhập nhanh, nhớ phiên |
| **Làm bài** | Trả lời, chuyển câu, nhìn đồng hồ | Căng thẳng, sợ mất bài | Tự lưu, đồng hồ rõ, đánh dấu câu xem lại |
| **Kết quả** | Xem điểm, câu sai, giải thích | Muốn hiểu lỗi | Thống kê theo Part, giải thích cạnh câu sai |
| **Duy trì** | Quay lại học hằng ngày | Dễ bỏ giữa chừng | Nhắc học, mục tiêu, biểu đồ tiến bộ |

## 5. Mô hình hóa nghiệp vụ

### 5.1. Sơ đồ ngữ cảnh (Context Diagram)

Sơ đồ cho thấy ứng dụng tương tác với những tác nhân và hệ thống bên ngoài nào.

![Hình 5.1](images/hinh-5.1-so-do-ngu-canh.png)

*Hình 5.1. Sơ đồ ngữ cảnh*

### 5.2. Sơ đồ Use Case

Sơ đồ Use Case tổng quát ở trang kế tiếp. Danh sách Use Case và độ ưu tiên:

| Mã | Use Case | Actor | Ưu tiên | Yêu cầu liên quan |
|---|---|---|---|---|
| **UC-01** | Đăng ký tài khoản | Khách | Must | FR-01 |
| **UC-02** | Đăng nhập / Đăng xuất | Khách, Học viên | Must | FR-02, FR-03 |
| **UC-03** | Quên mật khẩu | Học viên | Should | FR-02 |
| **UC-04** | Xem, lọc, tìm đề | Khách, Học viên | Must | FR-03, FR-04 |
| **UC-05** | Luyện đọc (Part 5-7) | Học viên | Must | FR-05, FR-08, FR-22, FR-33 |
| **UC-06** | Luyện nghe (Part 1-4) | Học viên | Should | FR-06, FR-22, FR-33 |
| **UC-07** | Thi thử 200 câu / 120 phút | Học viên | Must | FR-07, FR-09 |
| **UC-08** | Xem kết quả và đáp án giải thích | Học viên | Must | FR-09, FR-10 |
| **UC-09** | Xem lịch sử và thống kê | Học viên | Must | FR-11, FR-25, FR-35 |
| **UC-10** | Học và ôn từ vựng | Học viên | Should | FR-12, FR-29 đến FR-32 |
| **UC-11** | Luyện ngữ pháp | Học viên | Should | FR-13, FR-27, FR-28 |
| **UC-12** | Tải đề để dùng offline | Học viên | Should | FR-14 |
| **UC-13** | Cài đặt, nhắc học, mục tiêu điểm | Học viên | Should | FR-15, FR-16, FR-18, FR-21 |
| **UC-14** | Quản lý đề thi | Quản trị viên | Should | FR-20 |
| **UC-15** | Quản lý người dùng | Quản trị viên | Could | FR-20 |
| **UC-16** | Việc hôm nay và mục tiêu ngày | Học viên | Should | FR-23, FR-24 |
| **UC-17** | Luyện tập câu hỏi, chấm ngay | Học viên | Must | FR-22, FR-28, FR-34 |

### 5.2. Sơ đồ Use Case (tiếp)

![Hình 5.2](images/hinh-5.2-so-do-use-case.png)

*Hình 5.2. Sơ đồ Use Case của ProTOEIC Mobile. Học viên kế thừa quyền của Khách; UC-05, UC-06, UC-11 bao gồm (include) UC-17; UC-07 bao gồm UC-08.*

### 5.3. Sơ đồ hoạt động (Activity) của luồng làm bài

Có hai luồng làm bài. Hình 5.3a là luồng Thi thử: từ lúc chọn đề đến khi xem kết quả. Hình 5.3b là luồng Luyện tập: chấm ngay từng câu.

![Hình 5.3a](images/hinh-5.3a-1-thi-thu-bat-dau.png)

![Hình 5.3a](images/hinh-5.3a-2-thi-thu-lam-bai-nop-bai.png)

*Hình 5.3a. Sơ đồ hoạt động luồng Thi thử: (trái) từ chọn đề đến bắt đầu; (phải) làm bài, nộp, chấm điểm, xem kết quả*

![Hình 5.3b](images/hinh-5.3b-luyen-tap-cham-ngay.png)

*Hình 5.3b. Sơ đồ hoạt động luồng Luyện tập (chấm ngay)*

### 5.4. Sơ đồ trạng thái (State) của lượt làm bài

![Hình 5.4](images/hinh-5.4-trang-thai-luot-thi.png)

*Hình 5.4. Vòng đời một lượt thi thử (Attempt)*

### 5.5. Mô hình dữ liệu mức khái niệm (ERD)

![Hình 5.5](images/hinh-5.5-erd.png)

*Hình 5.5. ERD. Màu xanh dương: dữ liệu nội dung; màu xanh lá: dữ liệu theo người dùng; màu vàng: người dùng.*

### 5.6. Từ điển dữ liệu

| Thực thể | Mô tả | Thuộc tính quan trọng và ràng buộc |
|---|---|---|
| **USER** | Tài khoản người dùng | user_id (khóa chính); email hoặc phone là duy nhất; password_hash; target_score (10-990, bội số 5); total_xp (Level tính từ XP) |
| **EXAM_SET** | Bộ đề | set_id; name; year; description |
| **EXAM** | Một đề thi | exam_id; set_id (FK); title; year; total_questions (ví dụ 100); duration_min (mặc định 75 cho đề Đọc 100 câu); cover_image |
| **PART** | Phần của đề | part_id; exam_id (FK); part_no (1-7); type (Nghe/Đọc) |
| **QUESTION** | Câu hỏi | question_id; part_id (FK, rỗng nếu là câu ngữ pháp); topic_id (FK, rỗng nếu là câu trong đề); order_no; group_id (câu dùng chung đoạn/audio); content; passage; image_url; audio_url; transcript; difficulty (dễ/vừa/khó); correct_option; explanation |
| **OPTION** | Phương án trả lời | option_id; question_id (FK); label; text. Part 2 có 3 phương án (A-C), các Part khác 4 phương án (A-D) |
| **ATTEMPT** | Lượt thi thử | attempt_id; user_id (FK); exam_id (FK); status (Đang làm/Tạm dừng/Đã nộp/Đã chấm); started_at; submitted_at; time_spent_sec; score_listening; score_reading; score_toeic; synced |
| **ATTEMPT_ANSWER** | Câu trả lời trong lượt làm | answer_id; attempt_id (FK); question_id (FK); chosen_option (có thể rỗng); is_correct; flagged (đánh dấu xem lại) |
| **VOCABULARY** | Từ vựng | vocab_id; topic_id (FK); owner_id (chỉ có với từ người dùng tự thêm); word; ipa; meaning; example |
| **USER_VOCAB** | Trạng thái từ vựng của người dùng | (user_id, vocab_id); status; is_favorite; box_level (mức ôn); next_review |
| **GRAMMAR_LESSON** | Bài ngữ pháp | lesson_id; topic_id (FK); title; content |
| **REMINDER_SETTING** | Cài đặt cá nhân | user_id (1-1 với USER); remind_time; enabled; dark_mode |
| **GRAMMAR_TOPIC** | Chủ đề ngữ pháp | topic_id; title; order_no |
| **VOCAB_SET / VOCAB_TOPIC** | Bộ và chủ đề từ | set_id, name; topic_id, set_id (FK), name |
| **PRACTICE_ANSWER** | Kết quả luyện tập | (user_id, question_id); chosen_option; is_correct; answered_at. Dùng tính tiến độ, độ chính xác, câu sai |
| **BOOKMARK** | Câu đã đánh dấu | (user_id, question_id) |
| **DAILY_ACTIVITY** | Hoạt động theo ngày | (user_id, date); study_seconds; xp_earned. Dùng tính streak, biểu đồ, lịch tuần |
| **DAILY_GOAL** | Mục tiêu tự đặt | goal_id; user_id (FK); date; content; done |
| **NOTIFICATION** | Thông báo trong app | notification_id; user_id (FK); title; is_read |

## 6. Đặc tả yêu cầu phần mềm (SRS)

### 6.1. Yêu cầu chức năng (FR)

Ưu tiên theo MoSCoW. Mỗi yêu cầu có tiêu chí chấp nhận kiểm thử được.

| Mã | Yêu cầu | Tiêu chí chấp nhận | Ưu tiên |
|---|---|---|---|
| **FR-01** | Đăng ký tài khoản bằng email (hoặc số điện thoại) và mật khẩu | Email hợp lệ; mật khẩu tối thiểu 8 ký tự gồm chữ và số; email đã tồn tại thì báo lỗi; đăng ký thành công thì vào Trang chủ | Must |
| **FR-02** | Đăng nhập, đăng xuất, quên mật khẩu, ghi nhớ phiên | Sai thông tin thì báo lỗi chung; sai 5 lần liên tiếp thì khóa 5 phút; phiên giữ tối đa 30 ngày; đăng xuất thì xóa phiên; có thể đặt lại mật khẩu qua email | Must |
| **FR-03** | Chế độ khách (xem trước) | Khách xem được danh sách và chi tiết đề; khi bấm Bắt đầu thì yêu cầu đăng nhập và sau đó quay lại đúng đề | Should |
| **FR-04** | Danh sách đề, lọc theo năm/Part, tìm kiếm, đổi chế độ lưới/danh sách | Lọc trả đúng đề theo năm; tìm không phân biệt hoa thường; hiển thị số kết quả; không có kết quả thì hiện trạng thái rỗng có gợi ý | Must |
| **FR-05** | Làm bài Part 5, 6, 7 | Câu Part 5-7 có 4 phương án; Part 6-7 hiển thị đoạn văn cùng nhóm câu; ở chế độ luyện tập áp dụng FR-22, ở chế độ thi được đổi đáp án trước khi nộp | Must |
| **FR-06** | Luyện nghe Part 1-4 | Part 1 có ảnh; Part 2 có 3 phương án; phát, tạm dừng, tua ±10 giây, đổi tốc độ; transcript hiện sau khi trả lời; phát nền, điều khiển ở màn hình khóa; tạm dừng khi có cuộc gọi | Should |
| **FR-07** | Thi thử đề đầy đủ 200 câu | Đủ 7 Part; đồng hồ đếm ngược 120 phút; cảnh báo khi còn 5 phút; hết giờ tự nộp; không xem đáp án, không tua audio khi đang thi | Must |
| **FR-08** | Tự lưu tiến độ và khôi phục | Lưu sau mỗi lần chọn/đổi đáp án; mở lại đề thì hỏi Tiếp tục hay Làm lại; thời gian đã dùng được khôi phục; tối đa 1 bài dở cho mỗi đề | Must |
| **FR-09** | Chấm điểm thi thử | Số câu đúng/sai/bỏ trống, điểm Nghe, điểm Đọc, tổng điểm dự đoán 10-990, thống kê theo Part, thời gian làm; khớp đáp án chuẩn 100% | Must |
| **FR-10** | Xem đáp án và giải thích | Thi thử: chỉ mở sau khi nộp. Luyện tập: mở ngay sau khi trả lời. Hiển thị đáp án đã chọn, đáp án đúng; có bộ lọc câu sai | Must |
| **FR-11** | Lịch sử và thống kê | Danh sách lượt đã nộp sắp xếp mới nhất trước; biểu đồ điểm theo thời gian; mở lại chi tiết một lượt | Must |
| **FR-12** | Học từ vựng bằng flashcard | Lật thẻ; đánh dấu đã thuộc/chưa thuộc; lưu yêu thích; lọc theo trạng thái | Should |
| **FR-13** | Xem bài học ngữ pháp | Xem nội dung lý thuyết của chủ đề, đánh dấu đã học | Should |
| **FR-14** | Tải đề dùng offline và đồng bộ | Tải/xóa từng đề, hiển thị dung lượng; làm bài được khi tắt mạng; kết quả offline tự đồng bộ khi có mạng và không bị trùng | Should |
| **FR-15** | Nhắc học | Đặt giờ nhắc, bật/tắt; xin quyền thông báo khi cần; bấm thông báo mở đúng màn hình | Should |
| **FR-16** | Mục tiêu điểm | Nhập mục tiêu hợp lệ (10-990, bội số 5); hiển thị tiến độ so với mục tiêu | Could |
| **FR-17** | Xem video bài giảng | Phát/tạm dừng, nhớ vị trí đang xem | Could |
| **FR-18** | Cài đặt giao diện | Sáng/tối/theo hệ thống; cỡ chữ 3 mức; áp dụng ngay không cần khởi động lại | Should |
| **FR-19** | Tuyển sinh, liên hệ, phản hồi | Hiển thị thông tin; gửi phản hồi có kiểm tra nội dung không rỗng | Could |
| **FR-20** | Quản trị nội dung (tối thiểu) | Quản trị viên thêm/sửa/xóa đề, câu hỏi, đáp án; khóa/mở khóa tài khoản; thay đổi có hiệu lực trong app sau khi đồng bộ | Should |
| **FR-21** | Quản lý hồ sơ | Đổi tên hiển thị; đổi mật khẩu (yêu cầu mật khẩu cũ) | Should |
| **FR-22** | Luyện tập chấm ngay | Chọn đáp án thì khóa lựa chọn, hiện đúng/sai, đáp án đúng và giải thích ngay; cập nhật tiến độ và độ chính xác | Must |
| **FR-23** | Trang Việc hôm nay | Hiển thị streak, XP hôm nay, thời gian học/30 phút, 3 nhiệm vụ (ôn thẻ đến hạn, học 30 phút, làm 1 đề) và số đã xong x/3; bấm nhiệm vụ mở đúng màn hình | Should |
| **FR-24** | Mục tiêu hôm nay tự đặt | Thêm, sửa, xóa, đánh dấu hoàn thành; nội dung không được rỗng | Could |
| **FR-25** | Thống kê trên Trang chủ | Streak, tổng thời gian luyện, biểu đồ phút học theo ngày T2-CN, đánh dấu ngày đã học | Should |
| **FR-26** | XP và Level | Cộng XP khi hoàn thành hoạt động; hiển thị tổng XP, Level, thanh tiến độ | Could |
| **FR-27** | Luyện ngữ pháp theo chủ đề | Danh sách chủ đề kèm số câu đã làm và %; tìm chủ đề; lưới/danh sách; luyện ngẫu nhiên 10 câu | Should |
| **FR-28** | Câu sai, đánh dấu, làm lại | Xem danh sách câu sai và câu đã đánh dấu; làm lại; xóa tiến độ sau khi xác nhận | Should |
| **FR-29** | Bộ và chủ đề từ vựng | Lọc theo bộ (600 từ TOEIC, Đề 2019-2026); tìm chủ đề; hiển thị số từ và trạng thái | Should |
| **FR-30** | Ôn tập từ đến hạn | Hiển thị số từ đến hạn; lịch ôn tiếp theo tính theo BR-16 | Should |
| **FR-31** | Từ vựng của tôi | Thêm, sửa, xóa từ cá nhân; lưu từ yêu thích | Could |
| **FR-32** | Mini games từ vựng | Ít nhất 1 trò (ghép từ với nghĩa), hiện điểm khi kết thúc | Could |
| **FR-33** | Luyện nghe/đọc theo Part | Chọn đề rồi chọn Part (1-4 hoặc 5-7); hiện x/100 câu và % trên thẻ đề | Should |
| **FR-34** | Luyện theo độ khó và xem tiến độ | Lọc câu theo độ khó; tab Tiến độ hiện đã làm, đúng, % chính xác | Could |
| **FR-35** | Tiến độ, lịch sử thi thử | Danh sách lượt thi theo đề; biểu đồ điểm dự đoán; số đề đã làm | Should |
| **FR-36** | Thông báo trong app | Danh sách thông báo, số chưa đọc trên biểu tượng chuông | Could |
| **FR-37** | Tìm bài học toàn app | Tìm đề, chủ đề ngữ pháp, chủ đề từ; bấm kết quả mở đúng màn hình | Could |

### 6.2. Yêu cầu phi chức năng (NFR)

| Mã | Nhóm | Yêu cầu | Cách kiểm tra |
|---|---|---|---|
| **NFR-01** | Hiệu năng | Mở app lần đầu ≤ 3 giây; mở đề ≤ 2 giây (4G); chuyển câu ≤ 0,3 giây | Đo thời gian trên thiết bị thật |
| **NFR-02** | Độ tin cậy | Không mất bài làm khi đóng đột ngột, mất mạng, hết pin | Kịch bản kiểm thử gián đoạn |
| **NFR-03** | Bảo mật | Mật khẩu được băm; truyền dữ liệu qua HTTPS; token có hạn; không ghi mật khẩu/nhạy cảm vào nhật ký | Rà soát mã và gói tin |
| **NFR-04** | Quyền riêng tư | Chỉ thu thập dữ liệu cần thiết; có chính sách quyền riêng tư; người dùng xóa được tài khoản/dữ liệu | Rà soát chính sách |
| **NFR-05** | Tương thích | Android từ phiên bản tối thiểu nhóm chọn (đề xuất Android 8.0 trở lên); màn hình điện thoại 5-6.7 inch | Thử trên ≥ 2 thiết bị/giả lập |
| **NFR-06** | Khả dụng | Người dùng mới làm xong một đề không cần hướng dẫn; vùng chạm ≥ 48dp; tương phản chữ đạt mức đọc được | Thử nghiệm với 3-5 người |
| **NFR-07** | Dung lượng | Cài đặt app ≤ 50 MB (không tính dữ liệu tải thêm); dữ liệu offline xóa được | Đo kích thước bản cài |
| **NFR-08** | Khả năng mở rộng | Thêm đề/Part mới không cần phát hành lại app | Thêm một đề thử qua quản trị |
| **NFR-09** | Tiết kiệm pin | Phát âm thanh nền không giữ CPU thừa; không chạy nền vô ích | Quan sát mức tiêu thụ |
| **NFR-10** | Bảo trì | Mã nguồn có cấu trúc rõ, tài liệu API, quản lý phiên bản trên Git | Rà soát mã |
| **NFR-11** | Bản quyền | Nội dung đề dùng đúng nguồn được phép, ghi rõ nguồn | Rà soát dữ liệu |
| **NFR-12** | Ngôn ngữ | Giao diện tiếng Việt; nội dung đề tiếng Anh; chuỗi giao diện tách file tài nguyên để dễ đổi | Rà soát tài nguyên |

### 6.3. Yêu cầu đặc thù thiết bị di động

| Mã | Chủ đề | Yêu cầu | Kịch bản kiểm thử |
|---|---|---|---|
| **MR-01** | Vòng đời ứng dụng | Khi app chuyển nền/bị hệ thống kết thúc, trạng thái bài làm được lưu và khôi phục | Đang làm bài → về màn hình chính → mở lại |
| **MR-02** | Xoay màn hình | Bài làm không mất khi xoay; bố cục không vỡ | Xoay khi đang chọn đáp án |
| **MR-03** | Kết nối mạng | Phát hiện mất/có mạng; hiển thị trạng thái; chuyển sang chế độ offline cho đề đã tải | Bật chế độ máy bay giữa chừng |
| **MR-04** | Quyền truy cập | Xin quyền thông báo (và âm thanh/lưu trữ nếu cần) đúng thời điểm, kèm lý do; vẫn dùng được khi từ chối | Từ chối quyền thông báo rồi dùng tiếp |
| **MR-05** | Thông báo đẩy | Gửi đúng giờ nhắc; bấm vào mở đúng màn hình; tắt được trong cài đặt | Đặt giờ nhắc, đóng app, chờ thông báo |
| **MR-06** | Âm thanh | Tôn trọng audio focus: tạm dừng khi có cuộc gọi/ứng dụng khác phát; tiếp tục khi kết thúc | Có cuộc gọi đến khi đang nghe |
| **MR-07** | Bố cục thích ứng | Dùng được trên nhiều kích thước và mật độ màn hình; cỡ chữ hệ thống lớn không làm vỡ giao diện | Thử trên 2-3 cỡ màn hình, cỡ chữ lớn |
| **MR-08** | Sinh trắc học | Đăng nhập bằng vân tay/khuôn mặt nếu thiết bị hỗ trợ; luôn có phương án mật khẩu | Bật/tắt trên thiết bị có/không có cảm biến |
| **MR-09** | Pin và dữ liệu di động | Tải đề lớn chỉ qua Wi-Fi theo tùy chọn; cảnh báo khi dùng dữ liệu di động | Tải đề khi dùng 4G |
| **MR-10** | Điều hướng | Nút Back hệ thống hoạt động đúng; xác nhận trước khi thoát khi đang làm bài | Bấm Back khi đang làm bài |

### 6.4. Quy tắc nghiệp vụ (BR)

| Mã | Quy tắc |
|---|---|
| **BR-01** | Mỗi câu có đúng một đáp án đúng. Part 2 có 3 phương án (A-C), các Part khác và câu ngữ pháp có 4 phương án (A-D). |
| **BR-02** | Điểm Nghe và điểm Đọc dự đoán, mỗi phần 5-495, quy đổi từ số câu đúng bằng bảng do nhóm thống nhất. Tổng 10-990 chỉ hiển thị khi có đủ hai phần. |
| **BR-03** | Đề thi thử 200 câu: 120 phút (Nghe khoảng 45 phút, Đọc 75 phút). Thi riêng 100 câu Đọc: 75 phút. Luyện tập không giới hạn thời gian. |
| **BR-04** | Chỉ lượt thi đã nộp mới vào lịch sử và thống kê điểm. Câu luyện tập được tính tiến độ ngay khi trả lời. |
| **BR-05** | Mỗi người dùng tối đa một bài thi dở cho mỗi đề, giữ tối đa 30 ngày. |
| **BR-06** | Khách chỉ xem nội dung, không lưu tiến độ và không có lịch sử. |
| **BR-07** | Email hoặc số điện thoại là duy nhất; mật khẩu tối thiểu 8 ký tự gồm chữ và số. |
| **BR-08** | Kết quả làm offline được đồng bộ theo thứ tự thời gian; nếu attempt_id đã tồn tại trên máy chủ thì cập nhật, không tạo bản ghi trùng. |
| **BR-09** | Thi thử: đáp án và giải thích chỉ hiện sau khi nộp. Luyện tập: hiện ngay sau khi trả lời. |
| **BR-10** | Sai mật khẩu 5 lần liên tiếp thì khóa đăng nhập 5 phút. |
| **BR-11** | Mục tiêu điểm hợp lệ từ 10 đến 990, bội số của 5. |
| **BR-12** | Luyện tập: đã chọn đáp án thì không đổi được trong lượt đó; muốn làm lại dùng chức năng Làm lại. |
| **BR-13** | Tiến độ = số câu đã trả lời / tổng số câu; độ chính xác = số câu đúng / số câu đã trả lời; tính theo lần trả lời gần nhất của mỗi câu. |
| **BR-14** | (Đề xuất) Một ngày được tính vào streak khi hoàn thành ít nhất 1 câu hoặc 1 thẻ; bỏ lỡ một ngày thì streak về 0. |
| **BR-15** | Nhiệm vụ và thời gian học hôm nay đặt lại lúc 00:00 theo giờ thiết bị. |
| **BR-16** | (Đề xuất) Thuộc từ thì ôn lại sau 1, 3, 7, 14, 30 ngày theo mức tăng dần; chưa thuộc thì về mức 1 (ôn sau 1 ngày). |
| **BR-17** | (Đề xuất) 10 XP mỗi câu đúng lần đầu; mức XP của từng Level do nhóm chốt. |
| **BR-18** | Cấu trúc đề đầy đủ: Part 1: 6 câu, Part 2: 25, Part 3: 39, Part 4: 30, Part 5: 30, Part 6: 16, Part 7: 54 (tổng 200). |

## 7. Đặc tả Use Case chi tiết

### UC-02: Đăng nhập / Đăng xuất

| Mục | Nội dung |
|---|---|
| **Actor** | Khách |
| **Mô tả** | Người dùng đăng nhập để dùng đầy đủ chức năng và lưu tiến độ |
| **Tiền điều kiện** | Đã có tài khoản; thiết bị có kết nối mạng |
| **Luồng chính** | 1. Người dùng mở màn hình Đăng nhập.<br>2. Nhập email/số điện thoại và mật khẩu.<br>3. Bấm Đăng nhập.<br>4. Hệ thống xác thực và tạo phiên.<br>5. Hệ thống chuyển tới Trang chủ (hoặc tới đề đang xem dở nếu đi từ chế độ khách). |
| **Luồng thay thế** | 3a. Người dùng chọn Đăng nhập vân tay: hệ thống xác thực sinh trắc học rồi tới bước 5.<br>3b. Người dùng chọn Quên mật khẩu: chuyển sang UC-03. |
| **Luồng ngoại lệ** | E1. Sai thông tin: báo "Email hoặc mật khẩu không đúng", giữ lại email đã nhập.<br>E2. Sai 5 lần liên tiếp: khóa 5 phút và báo thời gian còn lại.<br>E3. Không có mạng: báo lỗi kết nối, cho phép thử lại. |
| **Hậu điều kiện** | Phiên đăng nhập hợp lệ được lưu; người dùng thấy dữ liệu của mình |
| **Quy tắc/Yêu cầu** | BR-07, BR-10; FR-02; NFR-03; MR-08 |
| **Màn hình** | SCR-01 Đăng nhập |

### UC-04: Xem, lọc, tìm đề

| Mục | Nội dung |
|---|---|
| **Actor** | Khách, Học viên |
| **Mô tả** | Người dùng duyệt danh sách đề, lọc theo năm/Part, tìm theo từ khóa và mở chi tiết đề |
| **Tiền điều kiện** | Có kết nối mạng hoặc đã có danh sách đề lưu cục bộ |
| **Luồng chính** | 1. Người dùng mở mục Luyện đề.<br>2. Hệ thống hiển thị danh sách đề (mặc định Tất cả, dạng lưới).<br>3. Người dùng chọn năm hoặc nhập từ khóa tìm kiếm.<br>4. Hệ thống lọc và cập nhật danh sách cùng số kết quả.<br>5. Người dùng chọn một đề, hệ thống mở màn hình Chi tiết đề. |
| **Luồng thay thế** | 3a. Người dùng đổi sang chế độ danh sách: hiển thị dạng hàng.<br>3b. Người dùng xóa bộ lọc: trở về Tất cả. |
| **Luồng ngoại lệ** | E1. Không có kết quả: hiển thị trạng thái rỗng và gợi ý xóa bộ lọc.<br>E2. Lỗi tải: hiển thị thông báo và nút Thử lại; nếu có dữ liệu cục bộ thì hiển thị dữ liệu đó. |
| **Hậu điều kiện** | Danh sách phản ánh đúng bộ lọc hiện tại |
| **Quy tắc/Yêu cầu** | FR-03, FR-04; BR-06 |
| **Màn hình** | SCR-03 Danh sách đề, SCR-04 Chi tiết đề |

### UC-05: Luyện đọc (Part 5-7)

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Học viên chọn đề và Part để luyện, được chấm ngay từng câu |
| **Tiền điều kiện** | Đã đăng nhập; đề đã tải hoặc có mạng |
| **Luồng chính** | 1. Học viên mở Chi tiết đề và chọn Part (hoặc cả 100 câu).<br>2. Hệ thống hiển thị câu chưa làm đầu tiên.<br>3. Học viên chọn đáp án (theo UC-17).<br>4. Hệ thống báo đúng/sai, giải thích, cập nhật tiến độ đề.<br>5. Học viên chuyển câu cho đến khi hết hoặc thoát. |
| **Luồng thay thế** | 1a. Chọn Làm lại câu sai: chỉ hiển thị các câu sai.<br>1b. Chọn Xóa tiến độ: xác nhận rồi đặt lại đề. |
| **Luồng ngoại lệ** | E1. Mất mạng: tiếp tục với đề đã tải, đồng bộ sau.<br>E2. App bị đóng: câu đã trả lời vẫn được lưu. |
| **Hậu điều kiện** | Tiến độ và độ chính xác của đề được cập nhật |
| **Quy tắc/Yêu cầu** | BR-01, BR-09, BR-12, BR-13; FR-05, FR-08, FR-22, FR-33 |
| **Màn hình** | SCR-03, SCR-04, SCR-15 |

### UC-06: Luyện nghe (Part 1-4)

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Học viên nghe và trả lời theo từng Part, được chấm ngay |
| **Tiền điều kiện** | Đã đăng nhập; tệp âm thanh đã tải hoặc có mạng |
| **Luồng chính** | 1. Học viên chọn đề nghe và Part.<br>2. Hệ thống phát âm thanh, hiển thị ảnh (Part 1) hoặc câu hỏi.<br>3. Học viên có thể tạm dừng, tua ±10 giây, đổi tốc độ.<br>4. Học viên chọn đáp án; hệ thống báo đúng/sai ngay.<br>5. Hệ thống hiện transcript và giải thích; chuyển câu tiếp. |
| **Luồng thay thế** | 3a. Học viên khóa màn hình: âm thanh vẫn phát, điều khiển ở màn hình khóa. |
| **Luồng ngoại lệ** | E1. Có cuộc gọi đến: tạm dừng, hết cuộc gọi thì hỏi tiếp tục.<br>E2. Tệp âm thanh lỗi/không có mạng: báo lỗi và gợi ý tải offline. |
| **Hậu điều kiện** | Tiến độ và độ chính xác được cập nhật |
| **Quy tắc/Yêu cầu** | BR-01, BR-12, BR-13; FR-06, FR-22, FR-33; MR-06; NFR-09 |
| **Màn hình** | SCR-09 |

### UC-07: Thi thử 200 câu / 120 phút

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Làm đề đầy đủ trong điều kiện giống thi thật |
| **Tiền điều kiện** | Đã đăng nhập; đề và âm thanh đã tải hoặc có mạng |
| **Luồng chính** | 1. Học viên chọn đề và bấm Bắt đầu.<br>2. Hệ thống tạo Attempt, đếm ngược 120 phút.<br>3. Học viên làm phần Nghe rồi phần Đọc; được đổi đáp án, đánh dấu câu.<br>4. Học viên bấm Nộp bài và xác nhận.<br>5. Hệ thống chấm, lưu lịch sử, chuyển sang UC-08. |
| **Luồng thay thế** | 1a. Có bài dở: hỏi Tiếp tục hay Làm lại.<br>4a. Hết giờ: tự nộp bài. |
| **Luồng ngoại lệ** | E1. Bấm Back: xác nhận, lưu bài dở.<br>E2. Mất mạng: làm tiếp, đồng bộ sau. |
| **Hậu điều kiện** | Kết quả có trong lịch sử |
| **Quy tắc/Yêu cầu** | BR-02, BR-03, BR-05, BR-09, BR-18; FR-07, FR-08, FR-09 |
| **Màn hình** | SCR-17, SCR-05, SCR-06 |

### UC-08: Xem kết quả và đáp án giải thích

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Học viên xem điểm dự đoán, thống kê theo Part và đáp án sau khi nộp bài thi thử |
| **Tiền điều kiện** | Lượt làm đã được nộp |
| **Luồng chính** | 1. Hệ thống hiển thị điểm Nghe, Đọc, tổng điểm dự đoán, số câu đúng/sai, thời gian.<br>2. Hệ thống hiển thị thống kê theo 7 Part.<br>3. Học viên chọn một câu hoặc bấm Xem giải thích câu sai.<br>4. Hệ thống hiển thị đáp án đã chọn, đáp án đúng và giải thích.<br>5. Học viên quay lại Trang chủ hoặc thi lại. |
| **Luồng thay thế** | 5a. Chọn Thi lại: hệ thống tạo lượt mới (UC-07). |
| **Luồng ngoại lệ** | E1. Chưa đồng bộ được kết quả: hiển thị kết quả cục bộ kèm biểu tượng chờ đồng bộ. |
| **Hậu điều kiện** | Kết quả có trong lịch sử |
| **Quy tắc/Yêu cầu** | BR-02, BR-04, BR-09; FR-09, FR-10, FR-11 |
| **Màn hình** | SCR-06 Kết quả |

### UC-10: Học và ôn từ vựng

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Chọn chủ đề học hoặc ôn các từ đến hạn |
| **Tiền điều kiện** | Đã đăng nhập |
| **Luồng chính** | 1. Mở Từ vựng.<br>2. Chọn Vào ôn tập hoặc một chủ đề.<br>3. Lật flashcard, chọn Đã thuộc/Chưa thuộc.<br>4. Hệ thống tính ngày ôn tiếp theo.<br>5. Hiện tổng kết phiên. |
| **Luồng thay thế** | 2a. Chọn Mini games hoặc Từ vựng của tôi. |
| **Luồng ngoại lệ** | E1. Không có từ đến hạn: hiện trạng thái rỗng và gợi ý chủ đề mới. |
| **Hậu điều kiện** | Trạng thái từ và lịch ôn được lưu |
| **Quy tắc/Yêu cầu** | BR-16; FR-12, FR-29 đến FR-32 |
| **Màn hình** | SCR-16, SCR-07 |

### UC-11: Luyện ngữ pháp

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Luyện câu hỏi theo chủ đề ngữ pháp |
| **Tiền điều kiện** | Đã đăng nhập |
| **Luồng chính** | 1. Mở Ngữ pháp, chọn chủ đề hoặc Luyện ngẫu nhiên.<br>2. Hệ thống hiển thị câu hỏi.<br>3. Trả lời và được chấm ngay (UC-17).<br>4. Cập nhật tiến độ chủ đề. |
| **Luồng thay thế** | 1a. Xem bài lý thuyết trước khi luyện.<br>1b. Mở tab Câu sai hoặc Đã đánh dấu để làm lại. |
| **Luồng ngoại lệ** | E1. Chủ đề chưa có câu hỏi: hiện trạng thái rỗng. |
| **Hậu điều kiện** | Tiến độ chủ đề được cập nhật |
| **Quy tắc/Yêu cầu** | BR-12, BR-13; FR-13, FR-27, FR-28 |
| **Màn hình** | SCR-10, SCR-15 |

### UC-16: Việc hôm nay và mục tiêu ngày

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Xem và thực hiện việc cần làm trong ngày |
| **Tiền điều kiện** | Đã đăng nhập |
| **Luồng chính** | 1. Mở tab Hôm nay.<br>2. Hệ thống hiển thị streak, XP, thời gian học, 3 nhiệm vụ.<br>3. Học viên chọn một nhiệm vụ; hệ thống mở màn hình tương ứng.<br>4. Khi hoàn thành, nhiệm vụ được đánh dấu và cập nhật x/3. |
| **Luồng thay thế** | 3a. Bấm + Thêm để tạo mục tiêu riêng. |
| **Luồng ngoại lệ** | E1. Không có thẻ đến hạn: nhiệm vụ ôn thẻ tính là đã xong. |
| **Hậu điều kiện** | Tiến độ ngày được lưu |
| **Quy tắc/Yêu cầu** | BR-14, BR-15; FR-23, FR-24 |
| **Màn hình** | SCR-13 |

### UC-17: Luyện tập câu hỏi, chấm ngay

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Luồng dùng chung cho luyện nghe, đọc, ngữ pháp |
| **Tiền điều kiện** | Đã chọn Part hoặc chủ đề |
| **Luồng chính** | 1. Hệ thống hiển thị câu hỏi.<br>2. Học viên chọn đáp án.<br>3. Hệ thống khóa lựa chọn, tô xanh đáp án đúng, đỏ đáp án chọn sai, hiện giải thích.<br>4. Lưu kết quả, cập nhật tiến độ, XP.<br>5. Học viên bấm Câu tiếp theo. |
| **Luồng thay thế** | 2a. Đánh dấu câu để xem lại. |
| **Luồng ngoại lệ** | E1. Mất mạng: lưu cục bộ, đồng bộ sau. |
| **Hậu điều kiện** | Câu sai vào danh sách Câu sai |
| **Quy tắc/Yêu cầu** | BR-12, BR-13, BR-17; FR-22, FR-28, FR-34 |
| **Màn hình** | SCR-15, SCR-09 |

### UC-12: Tải đề để dùng offline

| Mục | Nội dung |
|---|---|
| **Actor** | Học viên |
| **Mô tả** | Học viên tải đề về thiết bị để làm bài khi không có mạng |
| **Tiền điều kiện** | Đã đăng nhập; đủ dung lượng; có kết nối mạng |
| **Luồng chính** | 1. Học viên bấm Tải về dùng offline trên Chi tiết đề.<br>2. Hệ thống kiểm tra dung lượng trống và loại mạng.<br>3. Hệ thống tải nội dung đề (câu hỏi, âm thanh nếu có) và hiển thị tiến độ.<br>4. Hệ thống lưu vào bộ nhớ cục bộ và hiển thị trạng thái Đã tải.<br>5. Học viên có thể xóa đề đã tải trong Cài đặt &gt; Dữ liệu offline. |
| **Luồng thay thế** | 2a. Đang dùng dữ liệu di động và bật tùy chọn chỉ tải qua Wi-Fi: cảnh báo, cho phép tiếp tục hoặc hủy. |
| **Luồng ngoại lệ** | E1. Không đủ dung lượng: báo cần bao nhiêu dung lượng, gợi ý xóa đề cũ.<br>E2. Mất mạng khi tải: tạm dừng, tiếp tục khi có mạng. |
| **Hậu điều kiện** | Đề sẵn sàng làm bài khi offline |
| **Quy tắc/Yêu cầu** | FR-14; BR-08; NFR-07; MR-03, MR-09 |
| **Màn hình** | SCR-04 Chi tiết đề, SCR-08 Cài đặt |

## 8. User Story, Product Backlog và kế hoạch phát hành

### 8.1. Epic

| Epic | Tên | Yêu cầu bao gồm | Mục tiêu giá trị |
|---|---|---|---|
| **E1** | Tài khoản và hồ sơ | FR-01, FR-02, FR-03, FR-21 | Người dùng vào app nhanh và an toàn |
| **E2** | Khám phá đề | FR-04 | Tìm đúng đề cần luyện nhanh |
| **E3** | Làm bài và lưu tiến độ | FR-05, FR-07, FR-08, FR-22, FR-33 | Làm bài trơn tru, không mất dữ liệu |
| **E4** | Kết quả và tiến bộ | FR-09, FR-10, FR-11, FR-16, FR-34, FR-35 | Hiểu lỗi sai và thấy tiến bộ |
| **E5** | Luyện nghe | FR-06 | Học nghe linh hoạt, kể cả nền |
| **E6** | Từ vựng và ngữ pháp | FR-12, FR-13, FR-27 đến FR-32 | Củng cố kiến thức nền |
| **E7** | Offline và nhắc học | FR-14, FR-15, FR-18 | Học mọi lúc, duy trì thói quen |
| **E8** | Nội dung và quản trị | FR-17, FR-19, FR-20 | Quản lý và mở rộng nội dung |
| **E9** | Trang chủ, Việc hôm nay, động lực | FR-23 đến FR-26, FR-36, FR-37 | Người học biết hôm nay cần làm gì và duy trì thói quen |

### 8.2. User Story

SP = Story Points (thang 1, 2, 3, 5, 8). Sprint: S1-S4 (mỗi Sprint khoảng 2 tuần).

| Mã | Epic | User Story | SP | Sprint |
|---|---|---|---|---|
| **US-01** | E1 | Là người mới, tôi muốn đăng ký bằng email và mật khẩu để tạo tài khoản học. | 3 | S1 |
| **US-02** | E1 | Là học viên, tôi muốn đăng nhập và được ghi nhớ phiên để không phải nhập lại mỗi lần. | 3 | S1 |
| **US-03** | E1 | Là học viên, tôi muốn đặt lại mật khẩu khi quên để vào lại tài khoản. | 3 | S1 |
| **US-04** | E1 | Là khách, tôi muốn xem thử danh sách đề trước khi đăng ký để biết app có phù hợp không. | 2 | S1 |
| **US-05** | E2 | Là học viên, tôi muốn lọc đề theo năm để luyện đúng bộ đề cần ôn. | 3 | S1 |
| **US-06** | E2 | Là học viên, tôi muốn tìm đề theo từ khóa để mở nhanh đề mong muốn. | 2 | S1 |
| **US-07** | E2 | Là học viên, tôi muốn đổi chế độ xem lưới/danh sách cho phù hợp thói quen. | 1 | S1 |
| **US-08** | E3 | Là học viên, tôi muốn làm từng câu Part 5 với bốn đáp án để luyện nhanh. | 5 | S2 |
| **US-09** | E3 | Là học viên, tôi muốn đọc đoạn văn kèm nhiều câu hỏi ở Part 6-7 để luyện đọc hiểu. | 5 | S2 |
| **US-10** | E3 | Là học viên, tôi muốn đánh dấu câu và xem danh sách câu để quay lại câu chưa chắc. | 3 | S2 |
| **US-11** | E3 | Là học viên, tôi muốn bài làm được tự lưu để không mất khi thoát app hoặc mất mạng. | 5 | S2 |
| **US-12** | E3 | Là học viên, tôi muốn thi thử có đồng hồ đếm ngược để làm quen áp lực thời gian. | 3 | S3 |
| **US-13** | E4 | Là học viên, tôi muốn thấy điểm và số câu đúng/sai ngay sau khi nộp để biết kết quả. | 3 | S2 |
| **US-14** | E4 | Là học viên, tôi muốn xem giải thích đáp án câu sai để hiểu lỗi. | 3 | S2 |
| **US-15** | E4 | Là học viên, tôi muốn xem lịch sử và biểu đồ điểm để theo dõi tiến bộ. | 5 | S4 |
| **US-16** | E4 | Là học viên, tôi muốn đặt mục tiêu điểm để có động lực. | 2 | Dự phòng |
| **US-17** | E5 | Là học viên, tôi muốn nghe âm thanh khi tắt màn hình để tận dụng thời gian di chuyển. | 8 | Dự phòng |
| **US-18** | E6 | Là học viên, tôi muốn học từ vựng bằng flashcard và đánh dấu đã thuộc để ôn hiệu quả. | 5 | S3 |
| **US-19** | E6 | Là học viên, tôi muốn đọc bài ngữ pháp và đánh dấu đã học. | 3 | S4 |
| **US-20** | E7 | Là học viên, tôi muốn tải đề về máy để làm khi không có mạng. | 8 | S4 |
| **US-21** | E7 | Là học viên, tôi muốn nhận thông báo nhắc học đúng giờ để duy trì thói quen. | 3 | S4 |
| **US-22** | E7 | Là học viên, tôi muốn đổi giao diện sáng/tối và cỡ chữ để đọc thoải mái. | 2 | Dự phòng |
| **US-23** | E8 | Là quản trị viên, tôi muốn thêm/sửa đề và câu hỏi để cập nhật nội dung. | 8 | S4 |
| **US-24** | E8 | Là người dùng, tôi muốn xem thông tin tuyển sinh và gửi phản hồi để liên hệ trung tâm. | 2 | Dự phòng |
| **US-25** | E3 | Là học viên, tôi muốn biết đúng/sai ngay sau khi chọn đáp án để sửa lỗi tức thì. | 5 | S2 |
| **US-26** | E9 | Là học viên, tôi muốn xem việc cần làm hôm nay và tiến độ để học đều. | 5 | S3 |
| **US-27** | E9 | Là học viên, tôi muốn thấy streak và biểu đồ thời gian học trên Trang chủ. | 3 | S3 |
| **US-28** | E9 | Là học viên, tôi muốn tự thêm mục tiêu trong ngày. | 3 | Dự phòng |
| **US-29** | E6 | Là học viên, tôi muốn luyện ngữ pháp theo chủ đề và xem tiến độ. | 8 | S3 |
| **US-30** | E6 | Là học viên, tôi muốn làm lại câu sai và câu đã đánh dấu. | 3 | S4 |
| **US-31** | E6 | Là học viên, tôi muốn chọn từ vựng theo bộ và chủ đề. | 3 | S4 |
| **US-32** | E6 | Là học viên, tôi muốn ôn các từ đến hạn để nhớ lâu. | 5 | S3 |
| **US-33** | E6 | Là học viên, tôi muốn lưu và tự thêm từ của riêng mình. | 3 | Dự phòng |
| **US-34** | E6 | Là học viên, tôi muốn chơi mini game để ôn từ đỡ chán. | 5 | Dự phòng |
| **US-35** | E3 | Là học viên, tôi muốn luyện nghe, đọc theo từng Part. | 5 | S3 |
| **US-36** | E4 | Là học viên, tôi muốn luyện theo độ khó và xem độ chính xác. | 5 | Dự phòng |
| **US-37** | E3 | Là học viên, tôi muốn thi thử đề 200 câu trong 120 phút và biết điểm dự đoán. | 8 | S3 |
| **US-38** | E4 | Là học viên, tôi muốn xem lịch sử và tiến độ thi thử. | 3 | S4 |
| **US-39** | E9 | Là học viên, tôi muốn nhận XP và lên Level để có động lực. | 3 | Dự phòng |
| **US-40** | E9 | Là học viên, tôi muốn xem thông báo và tìm nhanh bài học. | 3 | Dự phòng |

### 8.3. Tiêu chí chấp nhận mẫu (Gherkin)

| User Story | Kịch bản |
|---|---|
| **US-05 Lọc đề theo năm** | Given tôi đang ở danh sách đề<br>When tôi chọn bộ lọc "2024"<br>Then chỉ các đề năm 2024 hiển thị<br>And số lượng hiển thị khớp số đề năm 2024 |
| **US-11 Tự lưu bài làm** | Given tôi đang làm bài và đã chọn đáp án câu 1 đến 10<br>When tôi thoát app đột ngột rồi mở lại và vào đề đó<br>Then hệ thống hỏi Tiếp tục hay Làm lại<br>And khi chọn Tiếp tục, 10 đáp án đã chọn vẫn còn |
| **US-20 Tải đề offline** | Given tôi đã tải đề thành công<br>When tôi tắt mạng và mở đề<br>Then tôi làm và nộp được bài<br>And kết quả đồng bộ khi bật lại mạng, không bị trùng |
| **US-21 Nhắc học** | Given tôi đặt nhắc học lúc 20:00<br>When đến 20:00<br>Then app gửi thông báo<br>And bấm vào thông báo mở Trang chủ |
| **US-25 Chấm ngay** | Given tôi đang luyện Part 5<br>When tôi chọn một đáp án sai<br>Then đáp án tôi chọn tô đỏ, đáp án đúng tô xanh<br>And giải thích hiện ra, lựa chọn bị khóa |
| **US-26 Việc hôm nay** | Given tôi chưa học gì hôm nay<br>When tôi học đủ 30 phút<br>Then nhiệm vụ Học 30 phút được đánh dấu xong<br>And số nhiệm vụ tăng thành 1/3 |

### 8.4. Kế hoạch phát hành

| Sprint | Thời gian (đề xuất) | Nội dung | Kết quả bàn giao |
|---|---|---|---|
| **S1** | Tuần 3-4 | US-01, US-02, US-03, US-04, US-05, US-06, US-07 (17 SP) | Đăng nhập, danh sách đề, lọc, tìm kiếm |
| **S2** | Tuần 5-6 | US-08, US-09, US-10, US-11, US-13, US-14, US-25 (29 SP) | Làm bài, chấm ngay, tự lưu, đáp án (đạt MVP) |
| **S3** | Tuần 7-8 | US-12, US-18, US-26, US-27, US-29, US-32, US-35, US-37 (42 SP) | Trang chủ, Hôm nay, ngữ pháp, ôn từ, luyện theo Part, thi thử |
| **S4** | Tuần 9 | US-15, US-19, US-20, US-21, US-23, US-30, US-31, US-38 (36 SP) | Lịch sử, offline, nhắc học, quản trị, sửa lỗi, UAT, báo cáo |
| **Dự phòng** | Nếu còn thời gian | US-16, US-17, US-22, US-24, US-28, US-33, US-34, US-36, US-39, US-40 (36 SP) | Tính năng Should/Could bổ sung |

*Nếu tiến độ chậm, nhóm giữ lại S1-S2 (MVP) và cắt bớt các story Should/Could ở S3-S4 theo ưu tiên MoSCoW.*

## 9. Thiết kế trải nghiệm: điều hướng, wireframe, đặc tả màn hình

### 9.1. Nguyên tắc thiết kế cho di động

- Thanh điều hướng dưới với 5 mục: Trang chủ, Hôm nay, Học (Ngữ pháp, Từ vựng, Nghe, Đọc), Đề thi, Thêm; thay cho thanh bên của web.
- Một cột nội dung, nút lớn (≥ 48dp), thao tác chính nằm trong tầm ngón cái.
- Luôn có trạng thái đang tải, rỗng, lỗi, mất mạng.
- Màu thương hiệu đỏ của ProTOEIC làm màu nhấn; hỗ trợ giao diện sáng/tối.
- Khi đang làm bài: tối giản, chỉ giữ thông tin cần thiết (tiến độ, đồng hồ, câu hỏi, đáp án).

### 9.2. Sơ đồ điều hướng (Navigation Map)

![Hình 9.1](images/hinh-9.1-so-do-dieu-huong.png)

*Hình 9.1. Sơ đồ điều hướng. Màu vàng: màn hình mở đầu; màu xanh lá: thanh điều hướng; màu xanh dương: màn hình chức năng.*

### 9.3. Danh sách màn hình

| Mã | Màn hình | Use Case | Wireframe |
|---|---|---|---|
| **SCR-01** | Đăng nhập / Đăng ký / Quên mật khẩu | UC-01, 02, 03 | Có (đăng nhập) |
| **SCR-02** | Trang chủ (Dashboard) | UC-09, 13 | Có |
| **SCR-03** | Danh sách đề luyện nghe/đọc | UC-04 | Có |
| **SCR-04** | Chi tiết đề | UC-04, 05, 12 | Có |
| **SCR-05** | Làm bài thi thử | UC-07 | Có |
| **SCR-06** | Kết quả và đáp án | UC-08 | Có |
| **SCR-07** | Từ vựng / Flashcard | UC-10 | Có |
| **SCR-08** | Cài đặt / Hồ sơ / Thêm | UC-09, 12, 13 | Có |
| **SCR-09** | Luyện nghe | UC-06 | Có |
| **SCR-10** | Ngữ pháp (chủ đề) | UC-11 | Có |
| **SCR-11** | Lịch sử và thống kê | UC-09 | Chưa (xem trong Cài đặt/Thêm) |
| **SCR-12** | Tuyển sinh, Liên hệ, Giới thiệu | FR-19 | Chưa |
| **SCR-13** | Việc hôm nay | UC-16 | Có |
| **SCR-14** | Học (chọn kỹ năng) | UC-05, 06, 10, 11 | Có |
| **SCR-15** | Luyện tập chấm ngay | UC-17 | Có |
| **SCR-16** | Từ vựng (bộ, chủ đề) | UC-10 | Có |
| **SCR-17** | Danh sách đề thi thử | UC-07 | Có |
| **SCR-18** | Tiến độ và lịch sử thi thử | UC-09 | Có |

### 9.4. Wireframe và đặc tả màn hình

Các wireframe là bản phác thảo độ trung thực thấp. Ảnh minh họa, màu, kiểu chữ chính thức do nhóm UI/UX hoàn thiện trên Figma. Tên người dùng trong ảnh chỉ là dữ liệu mẫu.

![Hình 9.2](images/hinh-9.2-scr01-dang-nhap-scr02-trang-chu.png)

*Hình 9.2. SCR-01 Đăng nhập và SCR-02 Trang chủ*

#### SCR-01: Đăng nhập

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Ô Email / Số điện thoại** | Nhập tài khoản; bàn phím phù hợp | Kiểm tra định dạng khi rời ô; lỗi hiển thị dưới ô |
| **Ô Mật khẩu** | Có nút hiện/ẩn mật khẩu | Tối thiểu 8 ký tự khi đăng ký |
| **Nút ĐĂNG NHẬP** | Gửi yêu cầu xác thực, hiển thị vòng quay đang tải | Vô hiệu hóa khi ô trống; chặn bấm lặp |
| **Nút Đăng nhập vân tay** | Gọi xác thực sinh trắc học | Chỉ hiển thị nếu thiết bị hỗ trợ và đã đăng nhập trước đó |
| **Liên kết Quên mật khẩu / Đăng ký** | Chuyển màn hình tương ứng | - |
| **Tiếp tục với tư cách khách** | Vào chế độ xem trước (FR-03) | Không lưu tiến độ |

#### SCR-02: Trang chủ

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Lời chào, chuông, ô tìm bài** | Chuông mở thông báo; ô tìm mở tìm kiếm toàn app | Chuông có số chưa đọc |
| **Thẻ Mục tiêu điểm** | Hiển thị mục tiêu, thanh tiến độ, số ngày còn lại | Chưa đặt thì hiện nút Đặt mục tiêu |
| **Streak, thời gian luyện, XP** | Ba thẻ thống kê | Tài khoản mới hiện 0 |
| **Biểu đồ và lịch tuần** | Phút học theo ngày; đánh dấu ngày đã học | Chạm cột để xem số phút |
| **Học nhanh** | Mở Đọc, Nghe, Từ vựng, Ngữ pháp | - |
| **Tiếp tục làm bài** | Mở bài dở gần nhất | Ẩn khi không có |
| **Gợi ý hôm nay** | Đề xuất Part yếu, từ cần ôn | Ẩn khi chưa có dữ liệu |

![Hình 9.3](images/hinh-9.3-scr03-danh-sach-de-scr04-chi-tiet-de.png)

*Hình 9.3. SCR-03 Danh sách đề và SCR-04 Chi tiết đề*

#### SCR-03: Danh sách đề

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Ô tìm kiếm** | Lọc đề theo từ khóa khi gõ (có trễ ngắn) | Không phân biệt hoa thường; có nút xóa nhanh |
| **Chip năm (Tất cả, 2026, 2025...)** | Lọc theo năm; cuộn ngang | Mặc định Tất cả; chỉ chọn một |
| **Tiêu đề ĐỀ THI (số lượng)** | Hiển thị số đề sau lọc | Cập nhật ngay khi lọc |
| **Công tắc lưới/danh sách** | Đổi cách hiển thị | Nhớ lựa chọn lần sau |
| **Thẻ đề** | Ảnh, tên đề, số câu; bấm mở Chi tiết đề | Hiển thị nhãn Đã tải/Đang làm dở nếu có |
| **Trạng thái đặc biệt** | Đang tải (khung chờ), rỗng, lỗi + Thử lại | Mất mạng: dùng dữ liệu cục bộ nếu có |

#### SCR-04: Chi tiết đề

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Ảnh và tiêu đề đề** | Tên, số câu, thời gian thi | - |
| **Danh sách Part** | Chọn Part để luyện | Hiện số câu mỗi Part |
| **Tóm tắt tiến độ** | Đã làm, đúng, số câu cần làm lại | Ẩn nếu chưa làm |
| **Nút Luyện tập / Làm lại câu sai** | Mở SCR-15 | Khách: yêu cầu đăng nhập |
| **Tải về dùng offline** | Tải đề, hiển thị tiến độ | Kiểm tra dung lượng |
| **Xóa tiến độ** | Đặt lại đề | Phải xác nhận |

![Hình 9.4](images/hinh-9.4-scr05-lam-bai-scr06-ket-qua.png)

*Hình 9.4. SCR-05 Làm bài thi thử và SCR-06 Kết quả*

#### SCR-05: Làm bài

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Thanh trên: nút đóng, số câu, đồng hồ** | Hiển thị x/200 và thời gian còn lại | Đồng hồ chuyển màu cảnh báo khi còn 5 phút; hết giờ tự nộp |
| **Thanh tiến độ** | Thể hiện phần đã làm | - |
| **Nội dung câu hỏi** | Hiển thị câu; Part 6-7 có đoạn văn cuộn được | Cỡ chữ theo cài đặt |
| **Bốn phương án A-D** | Chạm để chọn, chạm phương án khác để đổi | Lưu ngay sau khi chọn |
| **Đánh dấu xem lại** | Bật/tắt cờ cho câu hiện tại | Hiển thị trong danh sách câu |
| **Nút Câu trước / Câu sau** | Chuyển câu | Vô hiệu ở câu đầu/cuối |
| **Nút Danh sách câu / Nộp bài** | Mở lưới câu; xác nhận nộp bài | Cảnh báo số câu chưa làm |
| **Nút đóng (X) / Back** | Hỏi xác nhận Thoát/Ở lại | Thoát thì lưu bài dở (MR-10) |

#### SCR-06: Kết quả

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Vòng điểm** | Hiển thị tổng điểm dự đoán trên 990, điểm Nghe và Đọc | Theo BR-02 |
| **Tóm tắt** | Số câu đúng, sai và thời gian làm | - |
| **Thống kê theo Part** | Thanh % đúng theo Part 1-7 | - |
| **Lưới câu** | Ô xanh: đúng, ô đỏ: sai; chạm để xem giải thích | Có thể cuộn khi nhiều câu |
| **Nút Xem giải thích câu sai** | Mở chế độ xem lần lượt các câu sai | - |
| **Nút Làm lại / Về Trang chủ** | Tạo lượt làm mới hoặc về Trang chủ | Hiển thị biểu tượng chờ đồng bộ nếu offline |

![Hình 9.5](images/hinh-9.5-scr07-flashcard-scr08-cai-dat.png)

*Hình 9.5. SCR-07 Flashcard từ vựng và SCR-08 Cài đặt*

#### SCR-07: Từ vựng / Flashcard

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Bộ lọc Hôm nay / Đã thuộc / Yêu thích** | Lọc danh sách thẻ | Mặc định từ đến hạn |
| **Thẻ từ** | Mặt trước: từ, phiên âm, nút phát âm; chạm để lật xem nghĩa và ví dụ | Có hiệu ứng lật |
| **Chỉ số 3/10** | Vị trí thẻ trong phiên học | - |
| **Nút Chưa thuộc / Đã thuộc** | Cập nhật trạng thái, sang thẻ kế tiếp | Từ chưa thuộc xuất hiện lại sớm hơn |

#### SCR-08: Cài đặt

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Hồ sơ** | Hiển thị tên và mục tiêu điểm; bấm để sửa | Đổi mật khẩu ở màn hình con |
| **Nhắc học hằng ngày** | Bật/tắt và chọn giờ | Xin quyền thông báo nếu chưa có |
| **Thông báo đề mới** | Bật/tắt | - |
| **Giao diện tối** | Sáng / Tối / Theo hệ thống | Áp dụng ngay |
| **Cỡ chữ** | Chọn 3 mức | Áp dụng ngay trong màn hình làm bài |
| **Dữ liệu offline** | Hiển thị dung lượng, xóa từng đề/tất cả | Cảnh báo trước khi xóa |
| **Lịch sử và Thống kê** | Mở danh sách lượt làm và biểu đồ | - |
| **Tuyển sinh, Liên hệ; Đăng xuất** | Mở thông tin; đăng xuất sau khi xác nhận | - |
| **Thông báo trong app; Video & Khóa học** | Mở danh sách tương ứng | Hiện số chưa đọc |

![Hình 9.6](images/hinh-9.6-scr13-viec-hom-nay-scr14-hoc.png)

*Hình 9.6. SCR-13 Việc hôm nay và SCR-14 Học*

#### SCR-13: Việc hôm nay

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Thẻ tổng quan** | Streak, XP hôm nay, thời gian học/30 phút | Đặt lại 00:00 |
| **Nút Ôn thẻ đến hạn** | Mở phiên ôn | Ẩn khi không có thẻ |
| **Nhiệm vụ hôm nay** | Bấm để mở màn hình tương ứng | Đánh dấu khi xong, hiện x/3 |
| **Mục tiêu hôm nay** | Thêm, đánh dấu, xóa | Rỗng thì hiện gợi ý |

#### SCR-14: Học

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Thẻ Ngữ pháp, Từ vựng, Nghe, Đọc** | Mở mục tương ứng | Hiện số liệu tóm tắt |
| **Video & Khóa học** | Mở danh sách bài giảng | Mức Could |

![Hình 9.7](images/hinh-9.7-scr10-ngu-phap-scr15-luyen-tap.png)

*Hình 9.7. SCR-10 Ngữ pháp và SCR-15 Luyện tập chấm ngay*

#### SCR-10: Ngữ pháp

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Tab Học tập, Độ khó, Tiến độ, Câu sai, Đã đánh dấu** | Chuyển nội dung | Câu sai có số lượng |
| **Luyện ngẫu nhiên** | Lấy 10 câu bất kỳ | Đổi câu mỗi vòng |
| **Ô tìm và thẻ chủ đề** | Lọc, mở chủ đề | Hiện đã làm/tổng và % |

#### SCR-15: Luyện tập chấm ngay

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Câu hỏi và phương án** | Chạm để chọn | Khóa sau khi chọn |
| **Phản hồi** | Xanh: đúng; đỏ: chọn sai | Kèm chữ Đúng/Bạn chọn, không chỉ dựa vào màu |
| **Giải thích** | Hiện ngay dưới phương án | Ẩn trước khi trả lời |
| **Đánh dấu, Câu tiếp theo** | Lưu câu, chuyển câu | Câu cuối hiện tổng kết |

![Hình 9.8](images/hinh-9.8-scr16-tu-vung-scr09-luyen-nghe.png)

*Hình 9.8. SCR-16 Từ vựng và SCR-09 Luyện nghe*

#### SCR-16: Từ vựng

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Tab Học tập, Tiến độ, Của tôi, Games** | Chuyển nội dung | Games mức Could |
| **Chip bộ từ, ô tìm** | Lọc chủ đề | Mặc định Tất cả |
| **Ôn tập hôm nay** | Mở flashcard các từ đến hạn | Hiện số từ |
| **Thẻ chủ đề** | Mở chủ đề | Số từ, trạng thái luyện |

#### SCR-09: Luyện nghe

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Ảnh (Part 1) / câu hỏi** | Hiển thị theo Part | Part 2 có 3 phương án |
| **Trình phát** | Phát, tạm dừng, tua ±10 giây, tốc độ | Phát nền |
| **Phương án** | Chọn và chấm ngay | Khóa sau khi chọn |
| **Transcript** | Hiện sau khi trả lời | Ẩn trước đó |

![Hình 9.9](images/hinh-9.9-scr17-de-thi-thu-scr18-tien-do.png)

*Hình 9.9. SCR-17 Đề thi thử và SCR-18 Tiến độ, Lịch sử*

#### SCR-17: Danh sách đề thi thử

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Tab Đề thi, Tiến độ, Lịch sử** | Chuyển nội dung | - |
| **Chip năm, ô tìm** | Lọc đề | 8 bộ, 75 đề |
| **Thẻ đề** | Mở đề; nút lịch sử của đề | 200 câu, 120 phút |

#### SCR-18: Tiến độ và Lịch sử

| Thành phần | Hành vi | Trạng thái / Quy tắc |
|---|---|---|
| **Biểu đồ điểm** | Điểm dự đoán theo lần thi | Cần ít nhất 2 lượt để vẽ đường |
| **Danh sách lượt thi** | Mở lại kết quả | Mới nhất trước |

## 10. Kiểm thử và nghiệm thu

### 10.1. Ma trận truy vết yêu cầu (RTM)

| Yêu cầu | Use Case | User Story | Màn hình | Test Case |
|---|---|---|---|---|
| **FR-01** | UC-01 | US-01 | SCR-01 | TC-01, 02, 03 |
| **FR-02** | UC-02, 03 | US-02, 03 | SCR-01 | TC-04, 05, 06, 07 |
| **FR-03** | UC-02, 04 | US-04 | SCR-03, 04 | TC-08 |
| **FR-04** | UC-04 | US-05, 06, 07 | SCR-03 | TC-09, 10 |
| **FR-05** | UC-05 | US-08, 09, 10 | SCR-03, 04, 15 | TC-11, 12, 13, 29, 30 |
| **FR-06** | UC-06 | US-17 | SCR-09 | TC-22, 23 |
| **FR-07** | UC-07 | US-12, 37 | SCR-05, 17 | TC-15 |
| **FR-08** | UC-05 | US-11 | SCR-04, 05 | TC-14 |
| **FR-09** | UC-08 | US-13 | SCR-06 | TC-16 |
| **FR-10** | UC-08 | US-14 | SCR-06 | TC-17 |
| **FR-11** | UC-09 | US-15 | SCR-06, 08, 11 | TC-18 |
| **FR-12** | UC-10 | US-18 | SCR-07 | TC-24 |
| **FR-13** | UC-11 | US-19 | SCR-10 | TC-33 |
| **FR-14** | UC-12 | US-20 | SCR-04, 08 | TC-19, 20, 21 |
| **FR-15** | UC-13 | US-21 | SCR-08 | TC-25 |
| **FR-16** | UC-13 | US-16 | SCR-02, 08 | TC-27 |
| **FR-17** | - | - | - | TC-34 |
| **FR-18** | UC-13 | US-22 | SCR-08 | TC-26 |
| **FR-19** | - | US-24 | SCR-12 | TC-35 |
| **FR-20** | UC-14, 15 | US-23 | Công cụ quản trị | TC-31 |
| **FR-21** | UC-13 | - | SCR-08 | TC-32 |
| **NFR-01** | - | - | SCR-03, 04 | TC-28 |
| **FR-22** | UC-17 | US-25 | SCR-15 | TC-36 |
| **FR-23** | UC-16 | US-26 | SCR-13 | TC-37 |
| **FR-24** | UC-16 | US-28 | SCR-13 | TC-38 |
| **FR-25** | UC-09 | US-27 | SCR-02 | TC-39 |
| **FR-26** | UC-16 | US-39 | SCR-02, 13 | TC-40 |
| **FR-27** | UC-11 | US-29 | SCR-10 | TC-41 |
| **FR-28** | UC-11, 17 | US-30 | SCR-10, 15 | TC-42 |
| **FR-29** | UC-10 | US-31 | SCR-16 | TC-43 |
| **FR-30** | UC-10 | US-32 | SCR-16, 07 | TC-44 |
| **FR-31** | UC-10 | US-33 | SCR-16 | TC-45 |
| **FR-32** | UC-10 | US-34 | SCR-16 | TC-46 |
| **FR-33** | UC-05, 06 | US-35 | SCR-04, 09 | TC-47 |
| **FR-34** | UC-17 | US-36 | SCR-03, 10 | TC-48 |
| **FR-35** | UC-09 | US-38 | SCR-18 | TC-49 |
| **FR-36** | - | US-40 | SCR-02 | TC-50 |
| **FR-37** | - | US-40 | SCR-02 | TC-51 |

### 10.2. Chiến lược kiểm thử

| Mức | Mục tiêu | Người thực hiện | Thời điểm |
|---|---|---|---|
| **Kiểm thử đơn vị** | Kiểm tra từng hàm/lớp (chấm điểm, quy đổi điểm, kiểm tra dữ liệu nhập) | Lập trình viên | Trong mỗi Sprint |
| **Kiểm thử chức năng** | Kiểm tra từng yêu cầu theo tiêu chí chấp nhận | Tester + BA | Cuối mỗi Sprint |
| **Kiểm thử tích hợp** | Kiểm tra app, API, cơ sở dữ liệu và đồng bộ | Lập trình + Tester | S2-S3 |
| **Kiểm thử trên thiết bị** | Gián đoạn, xoay màn hình, mạng, quyền, kích thước màn hình | Tester | S3-S4 |
| **UAT** | Giảng viên/người dùng xác nhận đáp ứng yêu cầu | BA điều phối | S4 |

### 10.3. Test case UAT

Dữ liệu thử: dùng một đề mẫu có đáp án đã biết trước. Cột "Kết quả" để Đạt/Không đạt khi chạy thử.

| Mã TC | Yêu cầu | Các bước | Kết quả mong đợi | Kết quả |
|---|---|---|---|---|
| **TC-01** | FR-01 | 1. Mở Đăng ký.<br>2. Nhập email hợp lệ chưa dùng, mật khẩu Abc12345.<br>3. Bấm Đăng ký. | Tạo tài khoản thành công, vào Trang chủ |  |
| **TC-02** | FR-01 | 1. Đăng ký với email đã tồn tại. | Báo email đã được sử dụng, không tạo tài khoản |  |
| **TC-03** | FR-01 | 1. Nhập mật khẩu 5 ký tự.<br>2. Bấm Đăng ký. | Báo mật khẩu tối thiểu 8 ký tự gồm chữ và số |  |
| **TC-04** | FR-02 | 1. Nhập đúng email và mật khẩu.<br>2. Bấm Đăng nhập. | Vào Trang chủ; mở lại app vẫn còn phiên |  |
| **TC-05** | FR-02 | 1. Nhập sai mật khẩu. | Báo lỗi chung, giữ lại email |  |
| **TC-06** | FR-02 | 1. Nhập sai mật khẩu 5 lần liên tiếp. | Khóa 5 phút, hiển thị thời gian còn lại |  |
| **TC-07** | FR-02 | 1. Bấm Quên mật khẩu.<br>2. Nhập email.<br>3. Làm theo email đặt lại. | Đặt lại được mật khẩu và đăng nhập bằng mật khẩu mới |  |
| **TC-08** | FR-03 | 1. Vào chế độ khách.<br>2. Mở một đề, bấm Bắt đầu.<br>3. Đăng nhập. | Được yêu cầu đăng nhập, sau đó quay lại đúng đề |  |
| **TC-09** | FR-04 | 1. Mở Luyện đề.<br>2. Chọn lọc năm 2024. | Chỉ hiển thị đề năm 2024; số lượng khớp |  |
| **TC-10** | FR-04 | 1. Tìm từ khóa không tồn tại. | Hiển thị trạng thái rỗng và gợi ý xóa bộ lọc |  |
| **TC-11** | FR-05 | 1. Bắt đầu thi thử.<br>2. Chọn A ở câu 101, rồi đổi sang B. | Đáp án B được ghi nhận, A bị bỏ chọn |  |
| **TC-12** | FR-05 | 1. Mở câu thuộc Part 7. | Hiển thị đoạn văn cuộn được cùng các câu liên quan |  |
| **TC-13** | FR-05 | 1. Đánh dấu câu 5.<br>2. Mở danh sách câu. | Câu 5 hiển thị trạng thái đã đánh dấu |  |
| **TC-14** | FR-08 | 1. Đang thi thử, chọn đáp án 10 câu.<br>2. Đóng app đột ngột.<br>3. Mở lại và vào đề. | Hỏi Tiếp tục/Làm lại; Tiếp tục giữ nguyên 10 đáp án và thời gian đã dùng |  |
| **TC-15** | FR-07 | 1. Bắt đầu thi thử (đặt thời gian ngắn để thử).<br>2. Chờ hết giờ. | Cảnh báo khi gần hết giờ và tự nộp bài khi hết giờ |  |
| **TC-16** | FR-09 | 1. Làm đề mẫu với số đáp án đúng đã biết.<br>2. Nộp bài. | Số câu đúng/sai và điểm khớp kết quả dự kiến |  |
| **TC-17** | FR-10 | 1. Đang thi thử, tìm đáp án đúng.<br>2. Nộp bài, bấm Xem giải thích câu sai. | Không thấy đáp án khi chưa nộp; sau khi nộp chỉ thấy các câu sai kèm giải thích |  |
| **TC-18** | FR-11 | 1. Làm 3 lượt khác nhau.<br>2. Mở Lịch sử và Thống kê. | Hiển thị 3 lượt mới nhất trước và biểu đồ điểm |  |
| **TC-19** | FR-14 | 1. Tải một đề.<br>2. Bật chế độ máy bay.<br>3. Làm và nộp đề. | Làm và nộp được; kết quả hiển thị với biểu tượng chờ đồng bộ |  |
| **TC-20** | FR-14 | 1. Tiếp TC-19, bật lại mạng. | Kết quả tự đồng bộ một lần, không tạo bản ghi trùng |  |
| **TC-21** | FR-14 | 1. Làm đầy bộ nhớ thiết bị.<br>2. Tải đề. | Báo không đủ dung lượng và gợi ý xóa dữ liệu |  |
| **TC-22** | FR-06 | 1. Phát bài nghe.<br>2. Khóa màn hình. | Âm thanh tiếp tục phát; điều khiển được ở màn hình khóa |  |
| **TC-23** | FR-06 | 1. Đang nghe, nhận cuộc gọi đến. | Tạm dừng khi có cuộc gọi; hỏi tiếp tục khi kết thúc |  |
| **TC-24** | FR-12 | 1. Lật thẻ.<br>2. Bấm Đã thuộc. | Thẻ chuyển sang Đã thuộc, sang thẻ kế tiếp |  |
| **TC-25** | FR-15 | 1. Bật nhắc học đặt sau 2 phút.<br>2. Thoát app, chờ. | Nhận thông báo đúng giờ; bấm vào mở đúng màn hình |  |
| **TC-26** | FR-18 | 1. Đổi giao diện tối và cỡ chữ lớn. | Áp dụng ngay, bố cục không vỡ |  |
| **TC-27** | FR-16 | 1. Nhập mục tiêu 1200 hoặc 703. | Báo mục tiêu phải từ 10-990 và là bội số của 5 |  |
| **TC-28** | NFR-01 | 1. Đo thời gian từ bấm đề đến hiển thị câu đầu trên 4G. | ≤ 2 giây ở phần lớn lần đo |  |
| **TC-29** | MR-02 | 1. Đang làm bài, xoay màn hình. | Không mất câu trả lời; bố cục hiển thị đúng |  |
| **TC-30** | MR-10 | 1. Đang làm bài, bấm nút Back hệ thống. | Hỏi xác nhận; chọn Thoát thì lưu bài dở |  |
| **TC-31** | FR-20 | 1. Quản trị thêm một đề mới.<br>2. Mở app và làm mới danh sách. | Đề mới xuất hiện trong danh sách |  |
| **TC-32** | FR-21 | 1. Đổi mật khẩu với mật khẩu cũ đúng/sai. | Đúng thì đổi được; sai thì báo lỗi |  |
| **TC-33** | FR-13 | 1. Mở bài ngữ pháp, đánh dấu đã học. | Trạng thái Đã học được lưu |  |
| **TC-34** | FR-17 | 1. Phát video, thoát, mở lại. | Nhớ vị trí đang xem |  |
| **TC-35** | FR-19 | 1. Gửi phản hồi trống rồi gửi phản hồi có nội dung. | Từ chối nội dung rỗng; gửi thành công khi có nội dung |  |
| **TC-36** | FR-22 | 1. Luyện Part 5, chọn đáp án sai.<br>2. Thử chọn lại. | Hiện đúng/sai và giải thích ngay; không đổi được |  |
| **TC-37** | FR-23 | 1. Mở tab Hôm nay.<br>2. Hoàn thành 1 đề. | Nhiệm vụ làm đề được đánh dấu, số x/3 tăng |  |
| **TC-38** | FR-24 | 1. Thêm mục tiêu rỗng.<br>2. Thêm mục tiêu có nội dung. | Từ chối mục tiêu rỗng; lưu mục tiêu hợp lệ |  |
| **TC-39** | FR-25 | 1. Học một phiên.<br>2. Về Trang chủ. | Biểu đồ, streak, lịch tuần cập nhật đúng |  |
| **TC-40** | FR-26 | 1. Trả lời đúng một câu mới. | XP tăng theo BR-17 |  |
| **TC-41** | FR-27 | 1. Mở chủ đề, làm 3 câu. | Số câu đã làm và % tăng đúng |  |
| **TC-42** | FR-28 | 1. Làm sai một câu.<br>2. Mở tab Câu sai. | Câu vừa sai có trong danh sách và làm lại được |  |
| **TC-43** | FR-29 | 1. Chọn bộ 600 từ TOEIC. | Chỉ hiện chủ đề thuộc bộ đó |  |
| **TC-44** | FR-30 | 1. Ôn một từ đến hạn, chọn Đã thuộc. | Số đến hạn giảm; ngày ôn mới theo BR-16 |  |
| **TC-45** | FR-31 | 1. Thêm một từ cá nhân. | Từ xuất hiện trong Từ vựng của tôi |  |
| **TC-46** | FR-32 | 1. Chơi hết một lượt mini game. | Hiện điểm đúng |  |
| **TC-47** | FR-33 | 1. Luyện Part 2. | Chỉ có 3 phương án; thẻ đề cập nhật x/100 |  |
| **TC-48** | FR-34 | 1. Lọc câu mức Khó. | Chỉ hiện câu khó; tiến độ đúng |  |
| **TC-49** | FR-35 | 1. Nộp 2 đề thi thử.<br>2. Mở Lịch sử. | Có 2 lượt, mới nhất trước, biểu đồ đúng |  |
| **TC-50** | FR-36 | 1. Mở chuông thông báo, đọc 1 tin. | Số chưa đọc giảm 1 |  |
| **TC-51** | FR-37 | 1. Tìm tên một chủ đề.<br>2. Bấm kết quả. | Mở đúng chủ đề |  |

### 10.4. Tiêu chí nghiệm thu

- 100% yêu cầu mức Must đạt tiêu chí chấp nhận.
- Tối thiểu 90% test case đạt; không còn lỗi mức Nghiêm trọng/Chặn.
- Các kịch bản gián đoạn (MR-01, MR-03) đạt, không mất bài làm.
- Tài liệu BA đầy đủ và truy vết được qua RTM.
- Giảng viên/đại diện người dùng ký xác nhận sau buổi demo UAT.

## 11. Kế hoạch dự án, giao tiếp, quản lý thay đổi và rủi ro

### 11.1. Lịch trình đề xuất

| Tuần | Công việc chính | Sản phẩm | Phụ trách |
|---|---|---|---|
| **1** | Khởi động, phân tích web, thu thập yêu cầu (phỏng vấn, khảo sát) | Vision & Scope, As-Is, kết quả khảo sát | BA |
| **2** | Đặc tả yêu cầu, mô hình hóa, wireframe v1 | SRS, Use Case, ERD, wireframe v1 | BA, UI/UX |
| **3-4 (S1)** | Dựng backend/dữ liệu mẫu; làm tài khoản, danh sách đề | Bản chạy S1; mockup hoàn chỉnh | Lập trình, UI/UX; BA kiểm tra |
| **5-6 (S2)** | Làm bài, tự lưu, chấm điểm, đáp án | Bản MVP; test case chức năng | Lập trình; BA, Tester |
| **7-8 (S3)** | Trang chủ, Hôm nay, ngữ pháp, ôn từ, luyện theo Part, thi thử | Các trang học và thi thử | Lập trình; Tester |
| **9 (S4)** | Lịch sử, offline, nhắc học, quản trị, hoàn thiện, UAT, báo cáo, demo | Bản cuối, báo cáo, slide | Cả nhóm; BA điều phối UAT |

### 11.2. Kế hoạch giao tiếp

| Hoạt động | Tần suất | Thành phần | Mục đích/Kết quả |
|---|---|---|---|
| **Họp nhóm ngắn (stand-up)** | 2-3 lần/tuần | Cả nhóm | Cập nhật tiến độ, vướng mắc |
| **Rà soát backlog** | Đầu mỗi Sprint | BA, trưởng nhóm, lập trình | Chốt phạm vi Sprint, làm rõ story |
| **Review/Demo Sprint** | Cuối mỗi Sprint | Cả nhóm (mời giảng viên nếu được) | Nhận phản hồi, cập nhật backlog |
| **Họp giảng viên** | Mỗi 1-2 tuần | Trưởng nhóm, BA | Xác nhận yêu cầu, giải đáp, định hướng |
| **Cập nhật tài liệu** | Cuối mỗi Sprint | BA | Đồng bộ SRS, RTM, nhật ký thay đổi |

### 11.3. Quy trình quản lý thay đổi yêu cầu

- Bước 1: Người đề xuất gửi yêu cầu thay đổi (mô tả, lý do, mức độ gấp) cho BA.
- Bước 2: BA đánh giá tác động đến phạm vi, tiến độ, thiết kế, kiểm thử và rủi ro.
- Bước 3: Trưởng nhóm cùng nhóm họp quyết định: chấp nhận, hoãn hoặc từ chối.
- Bước 4: Nếu chấp nhận, BA cập nhật SRS, backlog, RTM và thông báo cho cả nhóm.
- Bước 5: Ghi vào Nhật ký thay đổi và Nhật ký quyết định.

**Mẫu nhật ký thay đổi:**

| Mã CR | Ngày | Người đề xuất | Mô tả | Tác động | Quyết định |
|---|---|---|---|---|---|
| **CR-01** | \[ \] | \[ \] | \[ \] | \[ \] | \[Chấp nhận/Hoãn/Từ chối\] |
| **CR-02** | \[ \] | \[ \] | \[ \] | \[ \] | \[ \] |

### 11.4. Định nghĩa "Sẵn sàng" và "Hoàn thành"

| Definition of Ready (story sẵn sàng làm) | Definition of Done (story hoàn thành) |
|---|---|
| Có mô tả User Story rõ ràng<br>Có tiêu chí chấp nhận kiểm thử được<br>Có wireframe/mô tả giao diện liên quan<br>Đã ước lượng Story Points<br>Không phụ thuộc story chưa xong | Mã nguồn đã hợp nhất vào nhánh chính trên Git<br>Đạt tiêu chí chấp nhận<br>Test case liên quan đã chạy và đạt<br>Không lỗi nghiêm trọng đã biết<br>Tài liệu/RTM được cập nhật |

### 11.5. Sổ đăng ký rủi ro

| Mã | Rủi ro | Xác suất | Tác động | Biện pháp phòng ngừa/ứng phó | Người phụ trách |
|---|---|---|---|---|---|
| **R-01** | Phạm vi phình to | Cao | Cao | Chốt MVP, quy trình thay đổi, ưu tiên MoSCoW | BA |
| **R-02** | Không có dữ liệu đề/vướng bản quyền | Trung bình | Cao | Dùng dữ liệu mẫu tự soạn, ghi nguồn, trao đổi giảng viên | Trưởng nhóm |
| **R-03** | Yêu cầu mơ hồ gây làm sai | Trung bình | Trung bình | Tiêu chí chấp nhận rõ, review cùng dev, nguyên mẫu | BA |
| **R-04** | Tính năng offline/phát nền phức tạp, trễ tiến độ | Cao | Trung bình | Để mức Should, làm sau MVP, có phương án rút gọn | Lập trình |
| **R-05** | Thiếu thiết bị thật để kiểm thử | Trung bình | Trung bình | Dùng giả lập, mượn thiết bị, kiểm thử chéo | Tester |
| **R-06** | Thành viên bận làm song song nhiều môn | Cao | Trung bình | Chia nhỏ việc, đệm thời gian, cập nhật tiến độ thường xuyên | Trưởng nhóm |
| **R-07** | Giảng viên phản hồi chậm | Thấp | Trung bình | Đặt hạn phản hồi, ghi quyết định tạm theo giả định | BA |
| **R-08** | Tài liệu lệch với sản phẩm | Trung bình | Cao | Dùng RTM, cập nhật tài liệu mỗi Sprint | BA |

## 12. Phụ lục

### Phụ lục A. Thông điệp hệ thống

| Mã | Tình huống | Thông điệp (tiếng Việt) |
|---|---|---|
| **MSG-01** | Email/mật khẩu sai | Email hoặc mật khẩu không đúng. Vui lòng thử lại. |
| **MSG-02** | Tài khoản bị khóa tạm thời | Bạn đã nhập sai nhiều lần. Vui lòng thử lại sau {phút} phút. |
| **MSG-03** | Email đã tồn tại | Email này đã được sử dụng. Hãy đăng nhập hoặc dùng email khác. |
| **MSG-04** | Mật khẩu không hợp lệ | Mật khẩu cần tối thiểu 8 ký tự, gồm chữ và số. |
| **MSG-05** | Mất kết nối khi tải dữ liệu | Không có kết nối mạng. Bạn có thể thử lại hoặc dùng đề đã tải. |
| **MSG-06** | Thoát khi đang làm bài | Bạn đang làm dở bài. Thoát và lưu tiến độ hay ở lại? |
| **MSG-07** | Nộp bài còn câu chưa làm | Bạn còn {n} câu chưa trả lời. Bạn có chắc muốn nộp bài? |
| **MSG-08** | Hết giờ | Đã hết giờ. Bài làm của bạn đã được nộp tự động. |
| **MSG-09** | Không đủ dung lượng | Không đủ bộ nhớ để tải đề. Cần thêm {dung lượng}. Hãy xóa bớt dữ liệu. |
| **MSG-10** | Có bài làm dở | Bạn có một bài làm dở của đề này. Tiếp tục hay làm lại từ đầu? |
| **MSG-11** | Kết quả chờ đồng bộ | Kết quả sẽ được đồng bộ khi có kết nối mạng. |
| **MSG-12** | Xóa tiến độ | Toàn bộ kết quả luyện của mục này sẽ bị xóa. Bạn có chắc không? |
| **MSG-13** | Không có thẻ đến hạn | Hôm nay bạn đã ôn xong. Hãy học thêm chủ đề mới. |

### Phụ lục B. Việc nhóm cần bổ sung/xác nhận trước khi nộp

| STT | Nội dung | Vị trí trong tài liệu | Trạng thái |
|---|---|---|---|
| **1** | Điền tên nhóm, thành viên, giảng viên | Trang bìa | Chưa |
| **2** | Chốt nền tảng và công nghệ (Android Java/Kotlin, đa nền tảng...) | 2.5, NFR-05 | Chưa |
| **3** | Chốt phương án dữ liệu (A/B/C) và nguồn đề thi | 2.7, NFR-11 | Chưa |
| **4** | Chốt bảng quy đổi điểm Đọc | BR-02 | Chưa |
| **5** | Tải thử 2-3 app đối thủ và điền bảng benchmark | 3.6 | Chưa |
| **6** | Khảo sát và phỏng vấn người dùng thật, đính kèm kết quả | 4, kế hoạch tuần 1 | Chưa |
| **7** | Hiệu chỉnh KPI, ước lượng công sức, lịch trình theo thực tế nhóm | 2.3, 2.8, 11.1 | Chưa |
| **8** | Thay wireframe bằng mockup Figma nếu nhóm UI/UX hoàn thành | 9 | Chưa |
| **9** | Chạy thử test case và điền cột Kết quả | 10.3 | Chưa |
| **10** | Xác nhận "thẻ đến hạn" gồm những loại nào (trang Hôm nay ghi 165, trang Từ vựng ghi 30) | FR-23, FR-30 | Chưa |
| **11** | Chốt quy tắc đề xuất về streak, lịch ôn, XP | BR-14, BR-16, BR-17 | Chưa |
| **12** | Cân lại khối lượng S3, S4 theo năng lực nhóm | 8.4 | Chưa |

### Phụ lục C. Checklist tự đánh giá tài liệu BA

- Mục tiêu, phạm vi, KPI rõ ràng và được xác nhận.
- Có phân tích hiện trạng và khoảng cách giữa web và app.
- Mỗi yêu cầu có mã, độ ưu tiên và tiêu chí chấp nhận.
- NFR có chỉ số đo lường; có yêu cầu đặc thù di động.
- Có sơ đồ Context, Use Case, Activity, State, ERD.
- Có đặc tả Use Case chi tiết cho các luồng chính.
- Backlog được ưu tiên, có Sprint và MVP.
- Wireframe và đặc tả màn hình cho các màn hình MVP.
- RTM và test case UAT đầy đủ, truy vết được.
- Có kế hoạch giao tiếp, quản lý thay đổi và rủi ro.
