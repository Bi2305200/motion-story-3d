# Dựng phim ngắn có lời Việt

## Nhịp đọc

- Mở bằng vật hoặc hành động mà câu hỏi nhắc tới. Cho người xem thấy dữ kiện đầu ngay khi có thể. Mỗi lần đổi chữ giữ một ý trọn vẹn, thường từ hai đến năm từ. Ưu tiên một dòng. Nếu chữ co nhỏ hoặc kéo sang hai dòng, thử tách câu ở chỗ ngắt tự nhiên. Giữ số cùng đơn vị, động từ cùng bổ ngữ.
- Cho người xem thời gian đọc. Xem thử ở kích thước điện thoại và tốc độ thật, cả khi tắt tiếng. Nếu hai dòng dưới nửa giây nối tiếp nhau, thử ghép ý hoặc điều chỉnh nhịp thoại. Không buộc mọi cụm dài bằng nhau.
- Phụ đề dùng Segoe UI 800, chữ màu kem trên nền tối bo tròn. Tô nền xanh bạc hà cho từ đang đọc. Giữ nguyên dấu, chữ hoa và chữ thường như kịch bản. Dùng `captionColor` để đổi màu tô khi được yêu cầu. Dùng `metricStillOnly` nếu ảnh tĩnh cần tiêu đề nhưng phim đã đủ thông tin.
- `text` lưu câu gốc. `say` là bản phát âm tùy chọn. Các cụm trong `phrases` ghép thành `text`. Nếu muốn thu gọn số trên màn hình, điền đúng một mục `display` cho từng cụm. Khi lấy lại giọng, thời điểm chữ sẽ bám theo độ dài mới. Soát lại bằng tai vì đây là căn chỉnh ước lượng.

```json
{
  "text": "Hộp bánh vẫn ba mươi sáu nghìn.",
  "phrases": ["Hộp bánh vẫn", "ba mươi sáu nghìn."],
  "display": ["Hộp bánh vẫn", "36.000 đồng"],
  "metricStillOnly": true
}
```

Nếu cần đặt mốc chính xác, chạy `--mode voice`, nghe `voice.wav` và xem `timeline.json` trước. Thêm `captions` như sau vào cảnh, giữ thư mục đầu ra và các bản thu của lần dựng thử.

```json
{
  "text": "Hộp bánh vẫn ba mươi sáu nghìn.",
  "captions": [
    {"at": 0.10, "text": "Hộp bánh vẫn"},
    {"at": 0.82, "text": "36.000 đồng", "color": "#ffda57"}
  ]
}
```

`at` và `until` là số giây từ đầu cảnh. Đặt theo thứ tự, không chồng nhau, không vượt thời lượng cảnh. Bỏ `until` để dùng mốc tiếp theo hoặc gần hết cảnh. `captions` được ưu tiên hơn `display` và dùng cả cho SRT. Nếu thay giọng, tốc độ hoặc bản thu thì đo lại mốc thủ công. Ưu tiên ghép đúng từ trong lời thoại. Với cụm hiển thị có số từ khác lời đọc, thời gian tô từng từ được chia ước lượng. Kiểm tra lại bằng tai.

## Bố cục khi có giao diện dọc

Tỉ lệ dưới đây lấy từ ảnh giao diện 555 × 984 do người dùng chọn làm mẫu. Đây là khoảng chừa để dựng thử. Mỗi ứng dụng, kích cỡ màn hình và độ dài mô tả có thể cần điều chỉnh khác nhau.

- Chừa lề trái 8%, phải 19%, trên 19% và dưới 22% cho phần chữ và chi tiết chính. Ở khung 1080 × 1920, khung kiểm tra nằm gần x = 86–875, y = 365–1498. Nền và chi tiết trang trí có thể phủ toàn khung.
- Đặt tiêu đề trong khoảng 19–31% chiều cao, tính cả dấu tiếng Việt. Giữ hành động chính ở khoảng 32–66% khi có tiêu đề. Để giá, khuôn mặt và đầu vật thể cách vùng nút bên phải, kể cả khi máy tiến gần. Khi thiếu chỗ, thu ngắn tiêu đề, đổi góc máy hoặc lần lượt hiện từng ý.
- Tâm phụ đề đặt tại 44,5% chiều rộng và 71,6% chiều cao, thấp hơn vật thể chính. Tránh di chuyển phụ đề giữa câu. Nếu đặt `"lane": "upper"` cho cả cảnh, đảo vị trí tiêu đề và phụ đề. Kiểm tra lại khoảng trống trước khi xuất.
- Khi tạo cảnh riêng, nhập `checkBox` từ `./motion.js`. Gọi `checkBox(C,'title',x0,y0,x1,y1)` với tọa độ điểm ảnh thật của tiêu đề. Có thể dùng cùng hàm cho hình chiếu của vùng đọc trên đạo cụ 3D khi vùng đó cần được nhìn thấy. `Text bounds` chỉ kiểm tra những phần đã đăng ký. Duyệt thêm cảnh đầu, lúc chuyển động nhanh, lúc số xuất hiện và lúc dừng với giao diện mẫu bật. Tắt lớp giao diện khi xuất MP4.

## Camera và chuyển động

- Vẽ hành động theo thời gian trong không gian 3D. Chuẩn bị chuyển động, tăng tốc, dừng và cho vật ổn định. Trọng lực dùng quỹ đạo cong, điểm tiếp xúc có bóng và âm thanh. Độ nảy giảm sau mỗi lần chạm. Hạn chế lắc camera khi người xem cần đọc.
- Khi chuyển cảnh, giữ lại một đồ vật hoặc điểm nhìn. Chẳng hạn camera bám theo chiếc bánh rời hộp, đi theo đường bay rồi dừng trên chiếc đĩa. Đồng bộ tiếng chạm với khung hình tiếp xúc. Để hình đứng đủ lâu cho người xem hiểu kết quả.
- Dùng `smooth` hoặc `ramp` cho đường máy, `spring` cho dao động nhỏ. Trong cảnh tùy chỉnh, nhập từ `./motion.js` như `assets/scene.js`. Với cảnh nhanh, gọi `expose(C,t,d,project.fps,fast?3:1,u=>paint(i,u,still))` rồi mới vẽ `metric` và `subtitle`. Hàm `paint` phải dựng lại đầy đủ khung hình theo thời gian chuẩn hóa `u` và cho cùng kết quả khi tua lùi. Ảnh tĩnh dùng một mẫu. Kiểm tra lại ở 1080 vì bản nháp 540 bỏ qua lấy mẫu phụ.
- Tránh tăng fps bằng lặp khung. Mặc định dựng 60 hình riêng mỗi giây. Kiểm tra âm thanh, điểm rơi của câu kết và khoảng nghỉ cuối trước khi xuất.

## Mẫu dựng liên tục

Tham khảo [cảnh hộp bánh](../assets/examples/banh.js) và [sáu đoạn thoại mẫu](../assets/examples/banh.json). Dùng lệnh này với biến PowerShell đã chỉ ra trong SKILL.md.

```powershell
python -X utf8 $run build "$S/assets/examples/banh.json" --art "$S/assets/examples/banh.js" --out work/banh-mau --aspect tall --size 540
```

Mẫu này tự căn phụ đề theo bản thu mới và dùng nhạc, tiếng động mặc định. Bản phim hoàn thiện có bộ mốc phụ đề chỉnh tay và hiệu ứng âm thanh riêng trong gói dự án. Nhánh `pose` theo dõi bánh qua hai vùng trên bàn, `paint` kết xuất hình ảnh trong kính lúp, `finish` vẽ tia sáng và chữ sau khi lấy mẫu chuyển động. Mã mẫu gắn với đúng sáu cảnh và các số liệu của câu chuyện. Với kịch bản khác, viết lại dữ liệu, hoạt động của vật, số liệu in sẵn và mốc máy quay. Không dùng lại phép tính hay con số kết luận của câu chuyện cũ.
