# 🔧 Tài liệu kỹ thuật

Tài liệu này dành cho ai muốn hiểu/sửa/mở rộng extension.

## Kiến trúc

Extension là **content script** thuần, không background service worker, không cần quyền đặc biệt:

```
leetcode.com/problems/<slug>
        │
        ▼
content.js (chạy trên trang)
  ├── waitForPage()      chờ React render xong description
  ├── createButton()     chèn nút 📄 Export to PDF (shadow-free, style inline + <style>)
  └── click handler
        ├── scrape()               đọc dữ liệu đề
        ├── buildPrintHtml(data)   dựng trang in (template string)
        └── window.open + document.write + print()
```

Toàn bộ nằm trong một file `content.js`, bọc trong IIFE, có cờ `window.__lcToPdfLoaded` chống inject kép (SPA navigation).

## Luồng scrape (chiến lược 2 lớp)

### Lớp 1 — `fromNextData()` (ưu tiên)

Đọc `<script id="__NEXT_DATA__">` — JSON data mà Next.js nhúng sẵn trong trang LeetCode:

```
props.pageProps.dehydratedState.queries[].state.data.question
  ├── questionFrontendId → số đề ("1")
  ├── title              → tên đề
  ├── difficulty         → Easy | Medium | Hard
  ├── topicTags[].name   → mảng tags
  └── content            → HTML thân đề (đã format đầy đủ)
```

Ưu điểm: HTML sạch, có đủ constraints + follow-up, **không phụ thuộc class CSS** (LeetCode dùng class hash đổi tên thường xuyên).
Hạn chế: phụ thuộc cấu trúc JSON — nếu LeetCode đổi schema phải cập nhật path.

### Lớp 2 — `fromDom()` (fallback)

Nếu JSON không có (hoặc schema đổi), đọc trực tiếp DOM:

| Dữ liệu | Selector (thử lần lượt) |
|---|---|
| Thân đề | `div[data-track-load="description_content"]`, `[class*="_1lMA2"]`, `.elfUWc` |
| Tiêu đề | `h1 a`, `div[class*="title"] a[href*="/problems/"]`, cuối cùng dùng `document.title` |
| Difficulty | nút badge trong phần meta của đề |
| Tags | `a[href*="topics="] span` |

Điều kiện chấp nhận: text của thân đề ≥ 40 ký tự (tránh đọc nhầm skeleton/loading).

## Trang in

### Phát hành

Bấm nút → `window.open('', '_blank')` → `document.write(html)` → sau `load` gọi `w.print()` (có cờ `printed` chống gọi kép; timeout 900ms dự phòng khi `load` đã bắn trước).

> Không dùng jsPDF/Puppeteer: HTML + CSS print cho kết quả đẹp hơn nhiều với đề chứa format phức tạp, và giữ toàn bộ việc render cho trình duyệt.

### Cấu trúc HTML in

```html
<div class="sheet-problem">  đề: qno, h1, meta (badge+tags), desc  </div>
<div class="sheet-solution"> MY SOLUTION, Approach, Time/Space, Code </div>
```

### Nguyên tắc pagination (các lỗi đã xử lý)

| Quy tắc | Lý do |
|---|---|
| Lề nằm ở `@page { margin: 25mm 25mm 22mm }`, **không** dùng padding khối | Padding khối chỉ tồn tại đầu/cuối khối — trang do ngắt giữa khối sẽ mất lề. `@page` áp cho mọi trang |
| **Không** đặt `min-height: 297mm` cho khối | Kích hoạt rounding của engine in → sinh trang trắng thừa; footer absolute đáy khối bị "kẹt" giữa trang |
| **Không** dùng footer `position: fixed` | Chrome in fixed element lên mọi trang và thường đè lên nội dung |
| **Không** ép `page-break` trước solution | Solution chảy liền sau đề; khoảng trắng lớn bị coi là khó chịu |
| Mỗi khung solution có `break-inside: avoid` | Khung không đủ chỗ thì xuống trang mới **nguyên vẹn**, không bị cắt viền |
| Khung Code cao cố định 115mm | Vừa đủ to để viết tay, chắc chắn vừa 1 trang |

### Hook test

`window.__lcToPdf = { scrape, buildPrintHtml }` được export cuối IIFE — vô hại trên production, dùng bởi `test/preview.html` để render trang in với dữ liệu mẫu **không cần LeetCode**:

```bash
cd <thư mục repo>
python -m http.server 8471
# mở http://localhost:8471/test/preview.html        (đề ngắn)
# mở http://localhost:8471/test/preview.html?long=1 (đề dài/hard)
```

## UI bấm nút (sakuga style)

- Palette đặt trong object `SK` đầu file: `ink #2b2a4e`, `line #7c6fd0`, `acc #ff5c8a`, `card #fff`, `soft #f4f2fb` — đồng bộ với CSS trang in qua template string
- Viền vẽ tay: `border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px`
- Hover: `scale(1.06) rotate(-1deg)` + shadow đổi hồng (squash-and-stretch); active: `scale(0.95)`
- Loading: class `.loading` + animation `lc-dots` (đếm chấm), scrape chạy sau `setTimeout 30ms` để UI kịp vẽ

## Điểm cần lưu ý khi sửa

1. **LeetCode đổi cấu trúc thường xuyên** — nếu scrape vỡ, sửa `fromDom()` selector trước, rồi `fromNextData()` path
2. `document.write` vào `about:blank` an toàn vì nội dung do chính extension dựng; `data.html` (từ LeetCode) được nhét vào `innerHTML` — đây là HTML có sẵn của trang người dùng tự truy cập, không fetch ngoài
3. LeetCode chạy React SPA — điều hướng giữa các đề không reload trang; cờ `__lcToPdfLoaded` giữ nút duy nhất, selector chờ `waitForPage` tránh chèn nút khi chưa có nội dung
4. Khi đổi kích thước khung Code, nhớ tổng khối solution phải < 1 trang A4 trừ lề `@page` (nội dung usable ≈ 160mm × 250mm)

## Roadmap ý tưởng

- [ ] Tuỳ chọn bật/tắt tags, hints
- [ ] Gộp nhiều đề thành 1 PDF (worksheet luyện tập)
- [ ] Nút export trong thanh công cụ (action popup) thay vì nút nổi
- [ ] Số trang ở footer (đếm khi render, chèn tĩnh)
