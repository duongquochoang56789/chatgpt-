# Hana · Bảy ngày mùa xuân

Game hẹn hò chiến thuật tiếng Việt cho trình duyệt. Bạn gặp Hana, sinh viên 21 tuổi cùng trường, khi cô làm thêm tại Café Komorebi. Trước khi tuần kết thúc, hãy tìm một buổi hẹn mà cả hai đều mong đợi.

## Chơi ngay

- Mở bản đóng gói `Hana.html` trong trình duyệt hiện đại có JavaScript. Tệp đã chứa mã, phông chữ và tranh. Nếu trình duyệt của cơ quan chặn tệp HTML cục bộ, hãy dùng bản web.
- Mỗi ngày có bốn lượt vào 08:00, 13:00, 17:30 và 21:30. **Quan sát** để tìm manh mối. Bạn có thể xem lại manh mối trong cùng lượt. Gửi tin, giúp đỡ, để cô ấy nghỉ hoặc mời đi chơi sẽ dùng lượt.
- Nhấn biểu tượng dấu trang cạnh tên Hana để ghim lời cô ấy. Sang ngày khác, mở **Sổ tay**, chọn **Gợi lại**, rồi viết một câu liên quan. Cô ấy cũng nhớ một số việc bạn từng làm cho cô.
- **Mời đi chơi** cho phép chọn hoạt động và giờ. Với lời mời tự nhập, hãy ghi rõ thứ, giờ và hoạt động. Giờ đã qua sẽ không còn hiệu lực.
- Bấm vào lời thoại để hiện trọn câu. Phím H ẩn hoặc hiện giao diện. Esc đóng bảng đang mở. Âm thanh bắt đầu sau thao tác đầu tiên.
- Game tự lưu một ván trên trình duyệt khi bộ nhớ cục bộ được cho phép. **Cài đặt → Chơi lại từ đầu** xóa ván hiện tại. Chế độ riêng tư, đổi đường dẫn hoặc dọn dữ liệu trình duyệt có thể làm mất tiến trình.

## Nhân vật, AI và dữ liệu

Mặc định game dùng nhân vật Canvas 2.5D có lớp mặt riêng, hai bộ trang phục và năm bối cảnh. Có thể thả một tệp VRM tự chứa vào game hoặc chọn tệp trong **Cài đặt**. Trình duyệt cần WebGL 2 cho chế độ 3D. Mô hình chỉ tồn tại trong thẻ hiện tại. Chất lượng biểu cảm, khung hình và tư thế tùy thuộc vào dữ liệu xương và biểu cảm của tệp.

Bộ đánh giá cục bộ dùng quy tắc, từ khóa và một số mẫu câu tiếng Việt. Nó có thể hiểu sai ẩn ý, câu phủ định hoặc cách nói lạ. Tên và sở thích phổ biến được đối chiếu với thông tin trước đó. Những câu chuyện cũ có thể thay đổi cả lời mở đầu trong lượt sau.

Gemini và OpenAI là tùy chọn. Khi dùng khóa cá nhân, game gửi trực tiếp ngữ cảnh, lịch sử đối thoại, ký ức và trạng thái giả lập cho nhà cung cấp ở các lượt cần AI. Không đưa dữ liệu riêng tư vào hội thoại. Khóa chỉ lưu trong bộ nhớ của thẻ, không ghi vào bản lưu hay dự án. Dùng khóa riêng trên máy tin cậy. Không nhúng khóa vào bản phát hành công cộng. Khi triển khai cho nhiều người bằng khóa chung, đặt khóa và giới hạn sử dụng trên máy chủ riêng. Tên mô hình có thể đổi theo quyền truy cập của tài khoản. Nếu thiếu khóa, hết thời gian hoặc sai định dạng, game dùng kết quả cục bộ.

## Phát triển

Dùng Node.js 22.12+ hoặc Node.js 24 và npm. Tại thư mục có package.json, chạy lần lượt các lệnh cần dùng.

| Lệnh | Tác dụng |
| --- | --- |
| `npm ci` | Cài đúng phiên bản được khóa |
| `npm run dev -- --port 3000` | Chạy bản phát triển |
| `npm test` | Kiểm thử luật chơi, ký ức, lịch và phản hồi API giả lập |
| `npm run build` | Tạo trang tĩnh trong dist |
| `npm run offline` | Tạo release/Hana.html tự chứa |
| `npm run test:browser` | Chơi thử bằng Chromium với máy chủ ở cổng 3000 |
| `npm run test:browser -- --offline` | Cấp duy nhất tệp đóng gói cho trình duyệt, báo lỗi nếu tải thêm tài nguyên |
| `npm run test:vrm` | Thử nạp bộ xương VRM 1.0 tối giản và khôi phục sau lỗi |
| `npm run format` | Định dạng mã bằng Prettier |

Các kiểm thử trình duyệt dùng biến môi trường CHROMIUM cho đường dẫn trình duyệt, mặc định là /usr/bin/chromium. Khi dùng máy chủ phát triển qua proxy riêng, có thể đặt HANA_PREVIEW_HOST trong .env.local thành tên máy chủ của proxy.

Ctrl + Shift + D mở bảng phát triển. Bảng hiển thị năm chỉ số, lịch rảnh, lý do chấm điểm, phản hồi JSON và dữ kiện đã lưu. Luật thắng thua nằm trong src/engine.js. Lịch, manh mối và lời thoại nằm trong src/story.js. src/provider.js kiểm tra cấu trúc JSON và giới hạn biến động chỉ số do mô hình đề xuất.

src/speech.js phát sự kiện `hana:line` khi Hana trả lời trực tiếp. Một bộ dịch bên ngoài có thể gọi `event.detail.speakJapanese(bảnDịch)` hoặc đưa bản dịch vào Voicevox. Bản hiện tại chưa có lồng tiếng. Các thông báo giấy phép nằm trong public/THIRD-PARTY.txt.
