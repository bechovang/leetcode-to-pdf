# 📘 Hướng dẫn sử dụng

## Cài đặt

### Chrome / Edge

1. Tải repo (zip hoặc `git clone`)
2. Vào trang tiện ích:
   - Chrome: gõ `chrome://extensions` vào thanh địa chỉ
   - Edge: gõ `edge://extensions`
3. Bật **Developer mode** (chuyển đổi ở góc trên phải)
4. Bấm **Load unpacked** → chọn thư mục chứa `manifest.json`
5. Cố định tiện ích lên thanh công cụ nếu muốn (icon ghim)

### Kiểm tra cài đặt thành công

Mở một đề bất kỳ, ví dụ `https://leetcode.com/problems/two-sum/` — sau khi trang load xong phần Description, thấy nút **📄 Export to PDF** ở góc phải dưới màn hình là OK.

## Sử dụng

1. Mở đề bài trên leetcode.com
2. Bấm **📄 Export to PDF** — nút có trạng thái loading (`Export to PDF…`) trong lúc đọc đề
3. Tab mới mở ra trang in đẹp → dialog in tự hiện
4. Chọn **Save as PDF** (hoặc máy in) → Save

### Tuỳ chọn trong dialog in

| Tuỳ chọn | Nên đặt | Lý do |
|---|---|---|
| Margins | **Default** | Lề đã được quản bằng CSS `@page` (25mm) |
| Background graphics | **Bật** | Giữ nền lavender của code block, pill tags |
| Scale | 100 | Không cần thu nhỏ |

### Kết quả

- **Phần đề**: tiêu đề + badge difficulty + tags, thân đề giữ nguyên format (ví dụ nền lavender, code block, constraints), đề dài tự tràn sang các trang sau với lề đều
- **Phần solution** (liền sau đề): khung **Approach** 15 dòng kẻ để viết tay → khung **Time / Space** → khung **Code** trắng để viết code tay

## Xử lý sự cố

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Không thấy nút Export | Trang chưa load xong phần Description | Chờ 1–2 giây; hoặc F5 rồi chờ load đủ |
| Alert "Không đọc được đề bài" | LeetCode đổi cấu trúc DOM / dữ liệu | Báo issue kèm link đề — cần cập nhật selector |
| Popup bị chặn | Trình duyệt chặn `window.open` | Cho phép popup cho leetcode.com |
| Chữ sát mép giấy | Đặt Margins: None trong dialog | Chọn lại **Margins: Default** |
| Mất màu nền lavender | Background graphics tắt | Bật **Background graphics** |
| Trang solution bị cắt giữa khung | Lỗi hiếm gặp do version trình duyệt | Cập nhật Chrome/Edge mới nhất |

## Gỡ cài đặt

`chrome://extensions` → thẻ **LeetCode to PDF** → **Remove**.

## Lưu ý

- Chỉ hoạt động trên `leetcode.com/problems/*` và `leetcode.cn/problems/*`
- Ưu tiên đề **dạng text**; đề có nhiều ảnh/diagram vẫn in được nhưng phụ thuộc LeetCode trả HTML đầy đủ
- Extension **không gửi dữ liệu đi đâu cả** — mọi thứ xử lý cục bộ trong trình duyệt
