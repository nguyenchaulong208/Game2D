# Tiên Đạo · Webgame 2D

Game đang được xây dựng lại theo `GDD.md` và `KE_HOACH_LAM_LAI.md`. Bản hiện tại có giao diện Supabase Auth, tạo/chọn nhân vật cơ bản qua bảng quan hệ và cảnh Phaser xem trước Vân Châu; chưa có hoạt động tu luyện hay lưu tiến trình chơi.

## Chạy local

1. Cài Node.js và chạy `npm install`.
2. Tạo `.env.local` từ `.env.example`, điền `VITE_SUPABASE_URL` và khóa **publishable/anon** của project. Không đưa service-role key vào frontend hoặc repository.
3. Chạy `npm run dev`, mở địa chỉ Vite hiển thị.

Đăng ký có thể yêu cầu xác nhận email tùy cấu hình Supabase Auth. Không chạy SQL tự động khi khởi động.

Tạo nhân vật cần `supabase/manual-migrations/005_create_character_foundation.sql` sau khi có schema và dữ liệu Luyện Khí tầng 1. Người dùng đã báo chạy xong script 004 và 005; chưa kiểm tra chi tiết. **Không chạy lại 004 sau khi tạo nhân vật mới.**

## Cấu trúc

- `index.html`, `src/main.js`, `src/style.css`: khung web, xác thực và sảnh.
- `src/world.js`: cảnh Phaser xem trước Vân Châu, chưa có tương tác.
- `supabase/migrations/`: lịch sử SQL; không sửa migration đã áp dụng.
- `supabase/manual-migrations/`: các SQL chạy thủ công; đọc kỹ từng file. File reset là thao tác xóa một lần, không tự chạy.
- `public/assets/ui/world/van-chau.png`: hình Vân Châu trong bộ asset người dùng cung cấp. Quyền phân phối cần xác minh trước khi phát hành.
- `public/assets/fonts/fusion-pixel/`: font pixel và giấy phép đi kèm.

## Giới hạn

Bản dựng mới chưa được kiểm thử đầy đủ. Chưa thay đổi cấu trúc cảnh giới trên Supabase. Chỉ số tầng của nhân vật cũ chưa được chuyển đổi; linh căn/ngộ tính dùng dữ liệu mặc định tạm, không phải quy tắc chính thức. Các asset cũ khác tạm giữ để đối chiếu, không mặc định được dùng hoặc phân phối.
