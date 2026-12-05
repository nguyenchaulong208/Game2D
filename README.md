# Game Tiên Hiệp 2D

Webgame 2D phong cách thủy mặc dựa trên Phaser 3. Bản khởi đầu hiện có menu chính và một scene bí cảnh mẫu.

## Cấu trúc

- `index.html`: điểm vào trình duyệt.
- `src/main.js`: cấu hình game Phaser.
- `src/watercolor.js`: tạo nền thủy mặc bằng canvas.
- `src/scenes/`: các scene chính.

## Chạy

```bash
npm install
npm run dev
```

Mở đường dẫn mà Vite in ra, thường là `http://localhost:5173`.

## Build

```bash
npm run build
npm run preview
```

## Phạm vi

Bản hiện tại chỉ là khung chạy thử. Các hệ thống sau chưa được triển khai: dữ liệu Supabase, API backend, quản lý nhân vật, tu vi, công pháp, bí cảnh, lưu game và cập nhật nội dung online.