# 📄 LeetCode to PDF

Extension trình duyệt (Chrome/Edge, Manifest V3) xuất đề LeetCode ra **PDF đẹp để in giấy** — phong cách *sakuga* (giấy trắng, mực tím lavender, accent hồng, viền vẽ tay).

Hoàn hảo khi bạn muốn **giải bài bằng tay trên giấy**: một phần đọc đề, một phần viết approach + code tay.

| Nút bấm trên LeetCode | PDF in ra — trang đề |
|---|---|
| ![Nút Export to PDF trên LeetCode](docs/demo-button.png) | ![Trang đề PDF](docs/demo-page1.png) |

| PDF in ra — approach + complexity | PDF in ra — khung code để viết tay |
|---|---|
| ![Trang solution: approach](docs/demo-page2.png) | ![Trang solution: code](docs/demo-page3.png) |

---

## ✨ Tính năng

- **Nút "📄 Export to PDF"** nổi ở góc phải dưới mọi trang đề (`leetcode.com/problems/*`)
- Scrape đề bài tự động — ưu tiên đọc data JSON có sẵn của trang (`__NEXT_DATA__`, ổn định), fallback đọc DOM
- Giữ nguyên **toàn bộ format** của đề: in đậm/nghiêng, danh sách, ví dụ (khung nền lavender), constraints, code block, ảnh
- Badge difficulty màu riêng (🟢 Easy / 🟡 Medium / 🔴 Hard) + pill tags
- Solution liền sau đề: khung **Approach** kẻ dòng ngang để viết tay, khung **Time/Space complexity**, khung **Code** trắng tinh
- Lề chuẩn A4 (25mm) áp dụng **mọi trang** qua `@page`, khung không bao giờ bị cắt đôi giữa trang (`break-inside: avoid`)

## 📦 Cài đặt

1. Tải/clone repo này
2. Mở `chrome://extensions` (hoặc `edge://extensions`)
3. Bật **Developer mode** (góc trên phải)
4. **Load unpacked** → chọn thư mục repo
5. Vào một đề bất kỳ (vd. [leetcode.com/problems/two-sum](https://leetcode.com/problems/two-sum/)) → bấm nút **📄 Export to PDF**

Chi tiết kèm xử lý sự cố: xem [docs/HUONG-DAN.md](docs/HUONG-DAN.md).

## 🖨️ In

Trong dialog in của Chrome:

| Tuỳ chọn | Giá trị |
|---|---|
| Destination | *Save as PDF* hoặc máy in |
| Margins | **Default** (lề do CSS `@page` tự quản) |
| Background graphics | ✅ bật để giữ nền lavender của code block |

## 🗂️ Cấu trúc

```
├── manifest.json     # Manifest V3, content script chạy trên /problems/*
├── content.js        # Toàn bộ logic: scrape → dựng trang in → window.print()
└── test/
    └── preview.html  # Xem trước trang in với dữ liệu mẫu (?long=1 để test đề dài)
```

## ⚙️ Cách hoạt động

1. Content script chờ React render xong phần description, chèn nút bấm
2. Bấm nút → scrape: `__NEXT_DATA__` (HTML đề sạch + tags) → fallback DOM selectors
3. Dựng trang HTML in hoàn chỉnh trong tab mới → tự gọi `window.print()`

Chi tiết kỹ thuật (luồng dữ liệu, chiến lược scrape, xử lý ngắt trang): [docs/KY-THUAT.md](docs/KY-THUAT.md).

## 🎨 Phong cách thiết kế

Lấy cảm hứng từ [sakuga-vfx](https://github.com/finktheartist/sakuga-vfx):

| Biến | Màu | Dùng cho |
|---|---|---|
| `--sk-ink` | `#2b2a4e` | mực chữ, viền khung |
| `--sk-line` | `#7c6fd0` | dòng kẻ, đường nét đứt, shadow |
| `--sk-acc` | `#ff5c8a` | gạch chân nhãn, điểm nhấn |
| `--sk-soft` | `#f4f2fb` | nền code block, pill tags |

Viền khung "vẽ tay" nhờ `border-radius` lệch: `255px 15px 225px 15px / 15px 225px 15px 255px`. Nút bấm có hiệu ứng squash-and-stretch khi hover.

## 📄 License

MIT
