# Kế hoạch làm lại Game Tiên Hiệp 2D

Ngày 25/12/2026. Phạm vi: làm lại game trên nhánh `working`, giữ hai GDD và toàn bộ SQL. Không thay đổi database đang chạy; không tự coi tài liệu đề xuất là luật đã duyệt.

## Đã thực hiện

- [x] Đọc tổng quan thư mục `D:\OneDrive\LONG\Working\Coding\Game\2D\Assets`, tài liệu sản xuất và các SQL chính.
- [x] Đối chiếu `working` với `origin/working`: cùng commit tại thời điểm bắt đầu, cây làm việc sạch.
- [x] Gỡ các file được Git theo dõi trong `src/`, `tests/`, `scripts/` và `index.html` của prototype cũ.
- [~] Đã dựng lại khung Vite, đăng nhập/đăng ký/đăng xuất Supabase Auth và sảnh chờ. Theo yêu cầu chưa build/kiểm thử; chưa tự chạy SQL hoặc xóa tiến trình game.
- [~] Bổ sung giao diện liệt kê, tạo và chọn nhân vật trong phiên qua bảng quan hệ và RPC trong SQL 005. Người dùng báo đã chạy xong SQL 004 và 005; chưa có kết quả kiểm tra chi tiết. Nhân vật mới dùng thuộc tính schema mặc định tạm.
- [~] Từ sảnh có thể mở cảnh Phaser xem trước bản đồ Vân Châu và quay lại. Chưa có di chuyển nhân vật, tiến trình hoặc lưu vị trí; theo yêu cầu chưa build/kiểm thử.
- [~] Thanh Khê có nhân vật nam/nữ Luyện Khí từ asset, chạm cảnh hoặc dùng nút để đi ngang; thử tọa thiền tại chỗ, thu công hoặc di chuyển để dừng. Đây chỉ là hình ảnh, không cộng tu vi hay lưu tiến trình. Vị trí chỉ trong cảnh hiện tại, vào lại đặt về giữa; tạo hình Luyện Khí tạm đại diện cho cảnh giới khác. Theo yêu cầu chưa build/kiểm thử; quyền ảnh cần xác minh.
- [~] Bổ sung bộ đếm tu luyện xem trước trong phiên theo mức thử 2 tu vi/giây từ tài liệu Thanh Khê; thu công, di chuyển, ẩn tab hoặc mất focus dừng xem trước. Không ghi hay cộng tu vi thật, không phải quy tắc cân bằng hoặc xác thực máy chủ; chưa build/kiểm thử.
- [~] Thêm cảnh xem trước Vân Hạc và năm điểm; có thao tác chạm bia và thử câu đố cầu 3×3 theo thiết kế, trạng thái chỉ trong phiên và đặt lại khi rời cảnh. Chưa mở lượt bí cảnh thật, kiểm tra điều kiện, tiêu hao lệnh, phòng Hồ Ngọc, cấp thưởng hay lưu trạng thái; hình chưa tách vật thể, chưa kiểm thử và quyền phân phối cần xác minh.
- [~] Dược viên thử trong phiên: chọn cắt lá/nhổ gốc và xác nhận, mô phỏng độc bào tử và rửa tại suối; một nguồn chỉ hái một lần trong bản thử. Số phần chỉ minh họa, không cấp đồ; độc chưa giảm tốc độ và trạng thái không được lưu. Chưa build/kiểm thử theo yêu cầu.
- [~] Danh mục client `src/realms.js` ghi 16 đại cảnh theo asset và nhãn 9 tầng; sảnh hiện hồ sơ nhân vật được chọn và cảnh báo nếu cấu trúc máy chủ không khớp 9 tầng. Chưa đồng bộ danh mục vào database, chưa chốt ngưỡng, theo yêu cầu chưa build/kiểm thử.
- [~] Theo phản hồi màn chơi giống danh sách mô phỏng, thay lối vào thế giới bằng một màn Thanh Khê thống nhất có HUD, cảnh Phaser, di chuyển và tọa thiền. Tu vi vẫn là bộ đếm thử không lưu; chưa phải vòng chơi hoàn chỉnh. Các màn xem trước Vân Hạc cũ hiện không còn là lối chơi chính và cần thiết kế lại. Chưa build/kiểm thử theo yêu cầu.
- [x] Giữ hai GDD, toàn bộ SQL, lịch sử Git, `.env.local` và dữ liệu Supabase. Chưa thay đổi bất kỳ migration nào.
- [~] Giữ tạm asset, template, cấu hình, tài liệu khác và công cụ thiết kế trong repo để đối chiếu. Chỉ xóa phần không dùng sau khi xác định được bản thay thế và quyền sử dụng; thư mục nguồn OneDrive không bị sửa.
- [ ] Xác nhận quyền đưa từng asset và nguồn vào repository công khai; chưa tìm thấy hồ sơ giấy phép được đặt tên rõ ràng trong thư mục asset.

## Nguồn tham khảo

| Nguồn | Nội dung và giới hạn |
| --- | --- |
| `GDD.md` | GDD web, Phaser/Vite, Supabase; đã cập nhật cấu trúc cảnh giới theo asset ngày 25/12/2026. |
| `GDD - Game Tiên Hiệp 2D (Android, offline + cập nhật online).md` | GDD cũ, giữ để tham khảo; không tự áp dụng yêu cầu Android/offline cho bản web. |
| `Assets/Checklist/Checklist-Asset-v48.md` | Checklist sản xuất và danh mục; dấu hoàn tất áp dụng cho sản phẩm mô tả, không chứng minh chức năng game hoàn chỉnh. |
| `Assets/UI/` | Mẫu độc lập, `assets.json` có ID/hash; chưa phải ứng dụng có lưu dữ liệu thật. |
| `Assets/design03/` | Đề xuất Vân Hạc và tu luyện tại chỗ. Nền, sơ đồ, video là minh họa; nhiều vật thể còn cần tách. |
| `Assets/Canh Gioi/Canh-Gioi.json` | Nguồn cấu trúc đã chọn: 16 đại cảnh × 9 tầng. Các ngưỡng và ánh xạ từ client cũ vẫn cần duyệt trước khi áp dụng. |
| Các gói 09 và 10 | Danh mục icon, vật liệu, đan dược, vật mang tri thức và mẫu kiếm; nhiều ID, công dụng và nguồn rơi còn chờ duyệt. |
| `Assets/YeuLam/` | Icon vật liệu yêu thú, không phải sprite đối thủ; checklist ghi sprite và hoạt ảnh chiến đấu còn thiếu. |

## Đối chiếu SQL và dữ liệu

- [~] Theo yêu cầu xóa tiến trình của mọi tài khoản, không yêu cầu sao lưu: người dùng báo đã chạy xong `supabase/manual-migrations/004_RESET_PLAYER_PROGRESS_ONCE.sql`. Chưa nhận bảng kết quả hoặc kiểm kê bảng phát sinh ngoài repo. Tài khoản, profile và danh mục được thiết kế để giữ.
- [~] Seed SQL cũ khai báo Trúc Cơ/Kim Đan có 4 bậc, xung đột thiết kế 9 tầng. Chưa xóa danh mục cảnh giới: NPC và ma thú có thể tham chiếu các tầng, cần kiểm kê thực tế và thiết kế lại seed trước khi xử lý mà không làm hỏng nội dung liên quan.
- [~] `account_game_saves` chứa JSON theo tài khoản và revision, client cũ được cấp quyền ghi. Bảng quan hệ `characters` và các bảng nhân vật, đồ, bí cảnh tồn tại riêng; không mặc định chúng đang được đồng bộ. Chưa kiểm kê database thực tế.
- [~] `001`–`003` là các lát cắt thử nghiệm và phụ thuộc save JSON; `DEBUG_max_level_character.sql` là công cụ chỉnh dữ liệu thử, không phải migration phát hành.
- [ ] Chốt nguồn dữ liệu có thẩm quyền và phương án giữ/chuyển nhân vật, túi đồ, linh căn, kiếm và công pháp cũ trước khi đổi schema.
- [ ] Rà từng migration, seed, RLS, quyền, ràng buộc và tính tương thích với thiết kế mới. Không sửa file migration đã áp dụng; chuẩn bị migration mới trong `supabase/manual-migrations/` để người dùng tự chạy sau sao lưu.
- [ ] Không tự xóa bảng, reset database, chạy SQL trên Supabase hoặc cấp lại dữ liệu. Cần xác nhận kết quả chi tiết thao tác xóa tiến trình một lần khi thực hiện rà soát.

## Quyết định cần thống nhất

- [x] Chốt cấu trúc cảnh giới theo asset: 16 đại cảnh, mỗi đại cảnh 9 tầng; cập nhật GDD web. MVP dự kiến đến Kim Đan, các cảnh sau là mở rộng.
- [ ] Chốt ngưỡng tu vi, quy tắc chuyển đổi và kiểm tra dữ liệu cũ trước khi thay SQL hoặc save. Ánh xạ cũ 1/2/3/4 → 1/4/7/9 chỉ là đề xuất, chưa chạy.
- [ ] Tu luyện tại chỗ và Vân Hạc là đề xuất mới; xác nhận phạm vi, quy tắc, thời gian hoạt động và mối liên hệ với GDD trước khi coi là chính thức.
- [ ] Quyền sở hữu, nguồn gốc và quyền phân phối asset; đối chiếu ID cũ trước khi tạo ID chính thức.
- [ ] Cơ chế chiến đấu, loot và cảnh Yêu Lâm chưa có đủ asset hoặc cân bằng; không chuyển các giá trị thử cũ thành luật game.

## Thứ tự làm lại đề xuất

1. [ ] Chốt phạm vi lát cắt đầu tiên, các quyết định còn mâu thuẫn và chiến lược dữ liệu.
2. [~] Dựng lại bộ khung web và hướng dẫn chạy; dùng nền Vân Châu đã có để thử local, chưa xác nhận quyền phân phối. Chưa kiểm tra màn hình hay kết nối Auth.
3. [ ] Thiết kế và kết nối tài khoản, nhân vật, lưu theo tài khoản; xử lý migration và bảo vệ dữ liệu trước khi mở rộng.
4. [ ] Làm lát cắt tu luyện tại chỗ và thế giới theo phạm vi được duyệt; sau đó mở bí cảnh từng phần.
5. [ ] Thiết kế chiến đấu/yêu thú, phần thưởng và dữ liệu theo từng lát cắt; không mặc định các mẫu minh họa là hoàn chỉnh.

## Kiểm tra và giới hạn

Theo yêu cầu trước đó, chưa chạy build hoặc kiểm thử ở bước này. Các file prototype bị gỡ vẫn có trong lịch sử Git; không khôi phục hoặc xóa dữ liệu khác nếu chưa xác định rõ. `package.json` và workflow cũ còn cần rà soát; README đã cập nhật theo khung mới.
