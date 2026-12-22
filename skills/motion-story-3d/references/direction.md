# Đạo diễn một video từ kịch bản

Chọn một hành động nhìn thấy được cho từng lời giải thích. Ví dụ khi nói về tiền tiết kiệm, đặt đồng xu trên đường rơi vào khe heo đất. Khi nói đến thay đổi giá, giữ nguyên sản phẩm, chỉ thay giá. Khi giải thích một quá trình, dùng cùng vị trí cho những vật thể lặp lại.

## Kịch bản

Tệp TXT dùng UTF-8. Mỗi dòng hoặc câu là một cảnh, câu rất dài được chia nhỏ. Lệnh `plan` tạo dữ liệu ban đầu dựa trên từ khóa. Hãy soát lại ý nghĩa của từng cảnh trước khi xuất phim. JSON cho phép chỉ đạo cụ thể hơn.

```json
{
  "title": "Gieo hạt",
  "voice": "Thùy Dung",
  "set": "studio",
  "scenes": [
    {
      "text": "Một hạt nhỏ, một mầm xanh.",
      "phrases": ["Một hạt nhỏ,", "một mầm xanh."],
      "prop": "plant",
      "label": "Giai đoạn đầu",
      "value": "Nảy mầm",
      "accent": "#a6edc7",
      "cue": 0.46,
      "poster": 0.88
    }
  ]
}
```

- Chỉ cần `scenes` và `text` trong từng cảnh. Nội dung trong `say` được đọc thay cho `text` khi cần phiên âm hoặc mở rộng số. `phrases` phải ghép lại đúng từng từ của `text`. Nên giữ một con số, đơn vị hay cụm từ có nghĩa trong cùng nhóm. Bỏ `phrases` để chia tự động.
- Khi dựng video ngắn, xem [bố cục, nhịp và phụ đề](tiktok.md) để chọn `display` hoặc `captions`.
- `set` nhận `cafe` hoặc `studio`. Nếu bỏ trống, chương trình chọn quán khi có ly cà phê và chọn studio cho chủ đề còn lại.
- `label` và `value` là hai dòng nhấn ý, cho phép bỏ trống. `tag` là chữ trên vật thể hỗ trợ in chữ. `cue` đặt thời điểm xuất hiện nhãn theo tỷ lệ độ dài cảnh, `poster` đặt khung hình ảnh tĩnh theo cùng thang 0 đến 1. Màu `accent` dùng mã hex sáng để đọc được chữ tối.
- Các giá trị `prop` gồm `takeaway` (ly mang đi), `brew` (ấm rót cà phê), `bank` (heo đất), `trip` (vali, xu và máy bay), `plant`, `clock`, `phone`, `idea`, `chart` và `card`. Với `chart` hãy dùng `values` từ dữ liệu thật, chẳng hạn `[3,5,8]`. Nên dùng từ hai đến sáu số không âm cùng đơn vị. Các cột mặc định chỉ để minh họa, không dùng để khẳng định số liệu. Với `card`, điền `tag` ngắn để tránh ngắt ý. Các con số và công thức trong lời thoại do người dựng kiểm tra.
- Xem ví dụ đầy đủ trong `assets/ca-phe.json`. Thay cả phần diễn đạt và đạo cụ theo kịch bản, kiểm tra đơn vị và logic trước khi tạo giọng.

## Dựng cảnh mới

Trong dự án mới, chép `assets/scene.js` sang `work/art.js`. Truyền `--art work/art.js` cho cả lần xuất thử và lần xuất chính. Chỉ chạy mã đã đọc và kiểm tra. Trình dựng cung cấp Three.js và RoundedBoxGeometry cục bộ. Không phụ thuộc dịch vụ web hay đồng hồ chạy thật.

Hàm `other(g, sc)` tạo đạo cụ tại gốc tọa độ của bục. Trục Y hướng lên, phía trước là +Z. Đặt chân ở y = 0, giữ bề ngang xấp xỉ 3 đơn vị và chiều cao dưới 3 đơn vị. Thêm nhánh trước đoạn xử lý `clock`. Ví dụ sau tạo hai khối giải thích một phép gộp.

```js
if(k==='merge'){
 const left=box(g,-1,.46,0,.92,.92,.92,aqua,.075)
 const right=box(g,1,.46,0,.92,.92,.92,amber,.075)
 return t=>{
   const offset=1.04-.58*ease((t-.14)/.52)
   left.position.x=-offset
   right.position.x=offset
 }
}
```

Dùng `"prop":"merge"` trong tệp JSON của ví dụ trên. Đạo cụ tạo một lần rồi nhận `t` từ 0 đến 1. Mọi tọa độ, góc và kích thước phải suy ra từ `t`, kể cả khi xem lùi. Giữ các vật liên kết trong cùng một nhóm. Với chuyển động có va chạm, đặt điểm tiếp xúc, chuyển động tiếp diễn và thời gian nghỉ. Chỉnh độ cao, hướng nhìn của camera trong `paint` nếu vật thể bị che. Kiểm tra trực tiếp cả hai bố cục. Có thể thay hàm `studio` hoặc `room` để đổi bối cảnh.
