# Môi trường chạy trên Windows

Máy cài ban đầu đã có Python 3.12, Node.js và npm, Chrome, FFmpeg và ffprobe. Các thư viện riêng nằm trong `%LOCALAPPDATA%\MotionStory3D\v1`. Thư mục này giữ môi trường Python, Three.js và mô hình âm thanh. Không di chuyển môi trường Python giữa hai máy.

## Kiểm tra và khôi phục

Trong PowerShell, nếu cần khôi phục trên máy mới, giải nén thư mục `motion-story-3d` vào thư mục skills của Codex. Mở thư mục skill và chạy các lệnh sau. Lệnh setup tải các gói cùng mô hình. Khi máy đã được cài đầy đủ, bỏ qua setup.

```powershell
python -X utf8 scripts/studio.py setup
python -X utf8 scripts/studio.py check
python -X utf8 scripts/studio.py voices
python -X utf8 scripts/studio.py build assets/ca-phe.json --out ban-thu --size 540
```

- Dùng `MOTION_CHROME` để chỉ đường dẫn đến trình duyệt nếu Chrome hoặc Edge ở vị trí khác. WebGL 2 dùng card đồ họa nếu có thể. Trình dựng mở một phiên ẩn tạm thời, chỉ nạp các mô đun cục bộ của phim.
- Chạy `voices --fetch` để tải lại mô hình bị thiếu. Các lần dựng thông thường bật chế độ ngoại tuyến cho kho mô hình. Tên giọng cần đúng dấu. Bộ phụ thuộc giữ `tokenizers==0.22.2` vì đã gặp lỗi thiếu phương thức encode với bản 1.0.0.
- Câu đọc bị vấp có thể sửa qua `say` hoặc chia thành hai cảnh. Đổi lời hoặc tên giọng sẽ tạo bản thu mới. Cờ `--new-takes` tạo lại mọi câu trong lần chạy đó. Giữ thư mục `.takes` nếu cần khôi phục chính xác bản lồng tiếng.
- Thư mục kết quả có `voice.wav`, `music.wav`, `effects.wav`, `mix.wav`, `captions.srt`, `timeline.json`, ảnh trong `wide` và `tall`, cùng các MP4 đã chọn. Ảnh riêng giữ nhãn chính và bỏ phụ đề. Chế độ stills không gọi bộ đọc. Chế độ voice không mở Chrome.
- Mức `--size` là cạnh ngắn 360, 540, 720, 1080 hoặc 1440. Chọn fps trong 24, 25, 30, 50, 60. Duyệt nhanh ở 540 và xuất chính ở 1080. Mặc định là 60 fps. Ở 720 trở lên, trình dựng lấy thêm mẫu cho chuyển động nhanh khi dùng cảnh mặc định. Chọn thư mục riêng cho mỗi phiên bản để tránh nhầm tệp đầu ra cũ.

## Thành phần

Dự án dùng [VieNeu-TTS](https://pypi.org/project/vieneu/) và [mô hình v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) với ONNX, [Three.js](https://threejs.org/), [Playwright](https://playwright.dev/python/) và [FFmpeg](https://ffmpeg.org/). Skill không chứa khóa API hay tệp trọng số. Các mô hình được tải qua kho của nhà phát triển. Giọng mặc định là giọng tổng hợp có sẵn. Khi xuất bản, người dựng cần kiểm tra quyền dùng tài nguyên bổ sung của mình.

Phụ đề sử dụng Segoe UI có sẵn trên Windows, trọng lượng 800. Nếu thay hệ điều hành, kiểm tra lại khả năng hiển thị tiếng Việt và khoảng cách chữ trước khi xuất.

## Phiên bản 3

V3 tiếp tục dùng môi trường v1 trên đĩa. Thư viện SciPy phục vụ lọc âm và xử lý chuyển tiếp. Xem [hướng dẫn dựng phim](production.md) để biết cách đọc báo cáo âm thanh, kiểm tra chồng chữ và dùng lại các cảnh minh họa. Mỗi lần dựng nên có một thư mục dự án riêng, dùng chung thư mục ấy khi chuyển giữa bản giọng, bản nháp và bản cuối.
