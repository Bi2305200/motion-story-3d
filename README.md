# Motion Story 3D

## Ứng dụng Windows

[**Tải Motion Studio AI 1.0.0 cho Windows x64 (.exe, 79,7 MiB)**](https://github.com/Bi2305200/motion-story-3d/releases/download/desktop-v1.0.0/MotionStudioAI.exe) · [Hướng dẫn cài đặt và mã SHA-256](https://github.com/Bi2305200/motion-story-3d/releases/tag/desktop-v1.0.0)

Ứng dụng mở độc lập với Codex, kèm ba phim mẫu. Bạn có thể nhập kịch bản, chọn giọng Việt, sửa từng cảnh và xuất MP4 dọc hoặc ngang. Trên máy mới, xem yêu cầu trong trang phát hành trước khi cài bộ dựng V3. Bản Windows này chưa có chữ ký số.

## Skill cho Codex

Skill cho Codex trên Windows để dựng phim ngắn có lời Việt từ kịch bản TXT hoặc JSON. Skill dùng VieNeu-TTS để đọc lời, Three.js và Canvas để dựng cảnh, FFmpeg để xuất MP4 ngang hoặc dọc.

[**Tải skill V3.0.0**](https://github.com/Bi2305200/motion-story-3d/releases/download/v3.0.0/motion-story-3d-v3.zip) · [Xem SKILL.md](skills/motion-story-3d/SKILL.md) · [Hướng dẫn dựng phim](skills/motion-story-3d/references/production.md)

![Bốn khung hình từ ví dụ Trăng đi theo tàu, gồm tàu đêm, cửa sổ, sơ đồ thị sai và Mặt Trăng](docs/trang-di-theo-tau.jpg)

*Bốn khung hình từ [kịch bản Trăng đi theo tàu](skills/motion-story-3d/assets/examples/trang.json).*

## Cài vào Codex

Cần Python 3.12, Node.js kèm npm, FFmpeg và ffprobe trong PATH, cùng Chrome hoặc Edge hỗ trợ WebGL 2. Các bước dưới đây dùng PowerShell trên Windows.

1. [Tải gói ZIP](https://github.com/Bi2305200/motion-story-3d/releases/download/v3.0.0/motion-story-3d-v3.zip). Giải nén thư mục `motion-story-3d` vào `%USERPROFILE%\.codex\skills\`. Kiểm tra bên trong thư mục này có `SKILL.md` ngay dưới `motion-story-3d`. Nếu đã có bản tùy chỉnh, hãy sao lưu trước khi thay thế.
2. Chạy các lệnh dưới đây để cài thư viện và tải mô hình giọng đọc lần đầu.

```powershell
$S = Join-Path $env:USERPROFILE '.codex\skills\motion-story-3d'
$run = Join-Path $S 'scripts\studio.py'
python -X utf8 $run setup
python -X utf8 $run check
```

3. Mở lại Codex để nhận skill. Trong cuộc trò chuyện mới, thử yêu cầu sau.

> Dùng $motion-story-3d dựng video dọc 30 giây giải thích vì sao trăng như đi theo tàu. Dùng giọng Ngọc Linh, giữ phụ đề nền tối, tô xanh từ đang đọc. Xuất MP4 1080 × 1920, 60 fps và SRT.

Nếu cài trực tiếp từ mã nguồn, chỉ cần lấy thư mục [skills/motion-story-3d](skills/motion-story-3d). Có thể dùng trình cài skill của Codex với đường dẫn đó trong kho `Bi2305200/motion-story-3d`.

## Chạy ví dụ

Sau khi thiết lập, mở PowerShell trong thư mục làm việc. Lệnh đầu tạo bản thử 540p. Lệnh tiếp theo dùng lại bản thu để dựng bản dọc Full HD.

```powershell
$S = Join-Path $env:USERPROFILE '.codex\skills\motion-story-3d'
$run = Join-Path $S 'scripts\studio.py'
$story = Join-Path $S 'assets\examples\trang.json'

python -X utf8 $run build $story --out work/trang --aspect tall --size 540 --fps 30 --no-history
python -X utf8 $run build $story --out work/trang --aspect tall --size 1080 --fps 60
```

Mở `work/trang/tall.mp4`. Thư mục kết quả cũng có ảnh từng cảnh, `captions.srt`, WAV lời đọc, nhạc, hiệu ứng, bản phối, mốc thời gian và báo cáo kiểm tra.

## Dựng kịch bản riêng

Lưu kịch bản thành `kich-ban.txt` với mã hóa UTF-8. Tạo bản nháp JSON, xem lại đạo cụ, số liệu và cách ngắt cụm rồi chạy lệnh dựng.

```powershell
python -X utf8 $run plan kich-ban.txt --out work/story.json
python -X utf8 $run build work/story.json --out work/phim --aspect both --size 1080 --fps 60
```

| Muốn làm gì | Tùy chọn |
| --- | --- |
| Chọn khung hình | `--aspect tall`, `wide` hoặc `both` |
| Chỉ tạo giọng hoặc ảnh | `--mode voice` hoặc `--mode stills` |
| Đổi giọng | `--voice "Hải Đăng"` hoặc xem [danh sách giọng](skills/motion-story-3d/references/voices.md) |
| Tự thêm phụ đề trong CapCut | `--no-captions` và dùng SRT đi kèm |
| Tắt nhạc hoặc hiệu ứng | `--no-music`, `--no-sfx` |
| Chọn một trong bốn biến thể | `--variation 0` đến `--variation 3` |
| Không đọc hoặc ghi lịch sử phối cảnh | `--no-history` |

## Dữ liệu và giới hạn

- Gói cài gồm mã nguồn, tài liệu và kịch bản mẫu. Lần thiết lập đầu cần mạng để tải thư viện và mô hình. Sau đó, việc tổng hợp giọng và dựng các cảnh tích hợp chạy trên máy, không cần khóa API.
- Môi trường riêng nằm trong `%LOCALAPPDATA%\MotionStory3D\v1`. Theo mặc định, skill lưu tối đa 12 lựa chọn phối cảnh gần đây trong môi trường này. Các câu đã thu nằm trong thư mục `.takes` của dự án.
- Lệnh `plan` gợi ý cảnh theo từ khóa. Với đề tài mới, hãy kiểm tra nội dung, thông số và đạo cụ. Trình dựng kiểm tra các vùng chữ và chi tiết đã đánh dấu. Cần xem lại video trên kích thước màn hình đích trước khi đăng.
- `--art` chạy mã JavaScript cho cảnh tùy chỉnh. Chỉ dùng tệp đã kiểm tra và tin cậy.

## Tài liệu và ví dụ

- [Cấu trúc kịch bản và cách tạo đạo cụ](skills/motion-story-3d/references/direction.md)
- [Phụ đề tiếng Việt và bố cục 9:16](skills/motion-story-3d/references/tiktok.md)
- [Môi trường, tải mô hình và xử lý lỗi](skills/motion-story-3d/references/runtime.md)
- [Quán cà phê](skills/motion-story-3d/assets/ca-phe.json) · [Hộp bánh](skills/motion-story-3d/assets/examples/banh.json) · [Mã dựng hộp bánh](skills/motion-story-3d/assets/examples/banh.js)
