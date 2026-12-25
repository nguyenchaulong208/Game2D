# Migration chạy thủ công trên Supabase

Chỉ chạy các migration được chọn theo thứ tự trong SQL Editor của **project thử nghiệm**.
`004_RESET_PLAYER_PROGRESS_ONCE.sql` và `DEBUG_max_level_character.sql` là công cụ
thủ công riêng, không tự động chạy theo thứ tự migration.
Chỉ chạy từng tệp một lần; kiểm tra lỗi trước khi chạy tệp tiếp theo. Lưu lại
ngày chạy, tên project và kết quả bên ngoài SQL Editor. Không đưa mật khẩu,
service-role key hoặc access token vào repository.

Trước khi chạy, sao lưu database và xác nhận migration trước đó của dự án đã
được áp dụng, đặc biệt bảng `public.account_game_saves`.

## 005 — Tạo nhân vật nền tảng bản mới

`005_create_character_foundation.sql` tạo RPC dùng bảng `characters` quan hệ;
cần schema gốc, migration ancestry và seed Luyện Khí tầng 1. Nếu dùng reset
004, thực hiện trước khi tạo nhân vật mới. RPC chưa định nghĩa luật linh căn,
roll hoặc chống gian lận toàn bộ; quyền ghi trực tiếp và RLS hiện có cần rà soát.

## 001 — Kiếm thử nghiệm

Tệp `001_trial_sword.sql` tạo bảng riêng và hai hàm cho Thanh Trúc Kiếm.
Không sửa hoặc xóa dữ liệu trong `account_game_saves`; không tự cấp kiếm.
Mỗi nhân vật có thể nhận một kiếm thử, sau đó trang bị hoặc tháo kiếm.
Chỉ chủ tài khoản được đọc dữ liệu của mình; thao tác ghi phải qua hàm.

Giao diện local có nút **Kiếm thử nghiệm** trong tủ đồ, kết nối các hàm này.
Save JSON cũ vẫn được ứng dụng ghi trực tiếp; không coi toàn bộ hệ thống vật
phẩm hoặc chỉ số nhân vật là đã được bảo vệ. Công kích +12 hiện chỉ hiển thị
trong bảng kiếm thử, chưa áp dụng vào hệ chỉ số hoặc chiến đấu.

## 002 — Chọn hệ linh căn cho nhân vật cũ

Chạy `002_legacy_spiritual_roots.sql` sau 001. Migration tạo bảng riêng và hàm
chọn hệ một lần, không chỉnh sửa save cũ hay tự gán hệ. Hàm kiểm tra chủ sở
hữu, loại linh căn trong save và số lượng/hệ hợp lệ; linh căn biến dị chưa hỗ
trợ. Nhân vật đã có trường `rootElements` trong save không dùng luồng này.

Save JSON hiện vẫn cho client ghi trực tiếp, bao gồm loại linh căn và hệ của
nhân vật mới. Do đó migration này chỉ bảo vệ bản ghi lựa chọn riêng, **chưa**
xác thực toàn bộ dữ liệu linh căn và chưa phải giải pháp chống gian lận đầy đủ.

## 003 — Thanh Tâm Quyết thử nghiệm

Chạy `003_thanh_tam_quyet.sql` sau 002. Tạo bản ghi riêng cho mỗi nhân vật;
không tự cấp ngọc giản. Nhận một lần, lĩnh ngộ tiêu hao ngọc giản thử và lắp
hoặc tháo chủ tu qua RPC. Các thao tác lặp an toàn đối với bản ghi này. Ngọc
giản thử chưa tích hợp hệ túi đồ tổng quát; client thử cộng 5% thưởng bế quan
khi đã lắp, chưa xác thực phần thưởng ở máy chủ.
Save JSON cũ vẫn do client ghi, do đó toàn bộ tiến trình chưa được bảo vệ.
