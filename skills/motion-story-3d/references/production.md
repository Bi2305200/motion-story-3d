# Dựng phim với Motion Story 3D V3

## Chọn cách kể

Bắt đầu từ ý người xem cần hiểu. Dùng một phong cách chính và một cách chuyển góc nhìn để làm rõ điều khó thấy. Xem [phim mẫu](../assets/examples/trang.json) với tám đoạn. Kịch bản có ba lớp hình gồm hành trình tàu đêm, sơ đồ thay đổi góc nhìn và hai thiên thể. Chỉ dùng nội dung, tiêu đề và số liệu của mẫu khi làm chính câu chuyện này.

| Nhu cầu | `prop` | Cách điều khiển |
| --- | --- | --- |
| Đồ vật 3D | Các đạo cụ trong [hướng dẫn dựng](direction.md) | `move` nhận `push`, `pull`, `arc`, `rise`. `cut` nhận `track` để đi qua hai bố cục 3D liền kề hoặc `cut` để cắt thẳng. |
| Đồ họa số liệu | `meter` | Điền `number`, `maximum`, `unit` và `heading`. Chỉ dùng khi thang đo có nghĩa. Đừng lấy số thứ tự hay năm làm giá trị. |
| Không gian | `moon`, `saturn`, `orbit` | `heading` đặt tiêu đề. `orbit` minh họa Trái Đất và Mặt Trăng. Điền `distance` khi đã xác minh. Hình ảnh là minh họa nghệ thuật, không dùng làm bản đồ hoặc hình đo theo tỉ lệ. |
| Phong cảnh chuyển động | `bridge`, `window`, `ridge`, `return`, `end` | `bridge` nhận `heading` và `subhead`. `window` và `ridge` dùng chung cửa sổ, nối bằng `cut` để tiếp tục tiến máy. `return` lùi về toa tàu. `end` kết bằng mờ dần. |
| Sơ đồ thị sai | `diagram`, `angles` | Đường ngắm đến cây và núi. Để hai cảnh liền nhau, gắn tiêu đề đúng với vật minh họa. |

Các mẫu chuyên biệt trên dùng phụ đề bên dưới. Hai mẫu chuyên biệt nối tiếp dùng `dissolve` mặc định hoặc `cut` để cắt thẳng. Khi đổi giữa đạo cụ 3D và mẫu chuyên biệt, trình dựng cắt thẳng. Cảnh tự dựng dùng `--art` vẫn hoạt động.

## Giữ nhịp và sự đa dạng

- Với đề bài mới, tự viết kịch bản phù hợp và dùng `plan` cho bản nháp. Lệnh này phân loại theo từ khóa. Luôn xem lại file, đặc biệt các ý trừu tượng, danh từ đa nghĩa, tên riêng, tỉ lệ và con số. Đừng giữ thẻ chữ làm hình chính khi có thể kể bằng hành động. Tạo đạo cụ mới hoặc mã cảnh riêng cho chủ đề thiếu mẫu.
- Giữ nguyên lời người dùng, tách ghi chú dựng ra khỏi lời đọc. Trong mỗi cảnh, `pace` nhân với `--pace`. Khoảng tốc độ sau khi nhân là 0,68 đến 1,5. `pre` và `post` là khoảng nghỉ đầu và cuối tính bằng giây. Chọn số giây phù hợp với nhịp câu. Sau khi thuyết minh, giữ nhịp nghỉ cho người xem quan sát. Có thể sửa `wordStarts` thành danh sách mốc bắt đầu từng từ tính từ đầu cảnh theo đúng thứ tự `text`. Xem `timeline.json` trước và nghe lại sau khi sửa. Mốc theo năng lượng giọng nói chỉ là ước lượng.
- `variation` nhận 0 đến 3. Bốn biến thể đổi đường máy quay, màu nền và nhịp nhạc ở các cảnh 3D mặc định. Chỉ dẫn trong kịch bản được ưu tiên. Các cảnh minh họa có bản màu riêng. Với mỗi kịch bản mới, đổi thêm góc mở, bối cảnh và thứ tự hành động theo nội dung.
- Khi dựng xong phim mặc định, lưu tối đa 12 lựa chọn gần đây tại thư mục runtime trong `visual-history-v3.json`. Chỉ ghi dấu nhận diện nội dung, biến thể, bối cảnh và tên nhạc. Khi chưa chỉ định biến thể, ưu tiên phương án khác hai kịch bản vừa dựng. Cùng đầu vào được ưu tiên dùng lại biến thể đã chọn. Dùng `--no-history` để bỏ qua cả đọc và ghi lịch sử. Mẫu dùng `--art` tự quyết định hình ảnh.
- `music` nhận `nocturne`, `steps`, `pocket`, `breeze`, `daylight` hoặc `none`. Nếu cần, thêm `"sfx": [{"at": 1.2, "type": "bell", "gain": 0.55, "pan": -0.3}]` trong cảnh. Chọn `swish`, `click`, `bell`, `thump`. Mốc tính bằng giây trong cảnh. Pan trái tới phải từ −1 tới 1. Không đặt hiệu ứng ngoài đoạn đọc.
- Bản phối hai kênh hạ nhạc dưới lời, điều chỉnh âm lượng theo toàn phim. Mục tiêu khoảng −15,5 LUFS, giới hạn độ tăng để giữ khoảng trống cho đỉnh âm. Kiểm tra `audio.json` và nghe bản MP4. Các tệp WAV riêng lưu từng lớp trước khi xử lý toàn bản phối.

## Kiểm tra

Khi viết cảnh riêng, nhập `beginFrame` và `checkBox` từ `./motion.js`. Đầu mỗi khung gọi `beginFrame(i,t)`. Sau khi tính hình chiếu, gọi `checkBox(ctx,'subject',left,top,right,bottom)` bằng tọa độ pixel cho vùng cần nhìn rõ. Các lớp chữ dùng tên `heading`, `subhead`, `title`, `figure`, `unit`, `label` hoặc `note`. `subtitle` tự đăng ký khi vẽ. Đừng đánh dấu cả nền, vật trang trí hoặc vệt sáng thành vùng cần đọc.

Bản dựng kiểm tra từng hộp đã đăng ký, lưu `tall-layout.json` hoặc `wide-layout.json` và bốn khung mẫu mỗi cảnh trong thư mục `review`. Nếu chữ tràn hoặc chồng chi tiết đánh dấu, tệp `.partial.mp4` chỉ dùng để chẩn đoán. Xem `examples` lấy chỉ số cảnh tính từ 0 và thời điểm trong cảnh từ 0 đến 1. Dịch vật hoặc chỉnh máy, dựng lại và xem bằng mắt. Kiểm tra vùng giao diện theo [quy tắc của người dùng](tiktok.md). Không coi báo cáo tự động là bảo đảm cho tất cả các thiết bị hoặc cho các vật thể chưa đăng ký.

## Nguồn của ví dụ Trăng đi theo tàu

[Caltech Cool Cosmos](https://coolcosmos.ipac.caltech.edu/ask/177-Why-does-the-Moon-follow-me-when-I-move) giải thích hiện tượng. [NASA Moon Facts](https://science.nasa.gov/moon/facts/) cho biết khoảng cách trung bình giữa Trái Đất và Mặt Trăng là 384.400 km.
