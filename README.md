# Game Tiên Hiệp 2D (Web)

*Webgame 2D phong cách pixel tiên hiệp, xây dựng bằng Phaser 3 + Supabase.*

Xem **GDD.md** để biết chi tiết thiết kế, hệ thống và lộ trình.

## Cấu trúc

- `index.html`: điểm vào trình duyệt.
- `src/main.js`: cấu hình game Phaser.
- `src/watercolor.js`: tạo nền thủy mặc bằng canvas.
- `src/lib/ui.js`: component UI dùng chung.
- `src/lib/characters.js`: tạo nhân vật, nhãn cảnh giới/linh căn, tăng tu vi.
- `src/lib/save.js`: lưu/trải lòng save versioned trong `localStorage`.
- `src/ui/components.js`: UI components (StatusBar, TabBar, CharacterStats).
- `src/scenes/HomeScene.js`: màn hình chính 7 tab.
- `src/scenes/WorldMapScene.js`: bản đồ tiên cảnh HUD theo hướng main screen.
- `src/scenes/CharacterSelectScene.js`: chọn/tạo nhân vật.
- `public/assets/xianxia/world-map-background.png`: nền bản đồ tiên cảnh.
- `public/assets/fly-to-freedom/`: bộ asset handpainted watercolor từ OpenGameArt.
- `ASSET-CREDITS.md`: ghi nguồn và giấy phép asset.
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

## Giao diện người dùng

### HomeScene — Màn hình chính 7 tab

Giao diện chính gồm 3 phần:

| Phần | Mô tả |
| --- | --- |
| **Header** | Tiêu đề "TIÊN ĐẠO" + nút Menu |
| **Status Bar** | 4 chỉ số: Tu vi, Máu, Pháp lực, Tu vi ngày |
| **Tab Content** | Nội dung thay đổi theo tab đang chọn |
| **Tab Bar** | 7 tab: Nhân Vật, Tu luyện, Công pháp, Túi đồ, Bí cảnh, Tông môn, Thêm |

### 7 Tabs

| Tab | Nội dung |
| --- | --- |
| 👤 **Nhân Vật** | 5 chỉ số (lực chiến, thông tuệ, tốc độ, công kích, phòng thủ) + thông tin nhân vật |
| ☯ **Tu luyện** | 4 chế độ (tu luyện, bế quan, ngao du, luyện đan) với nút action |
| 📜 **Công pháp** | Danh sách công pháp đã học + nút lĩnh ngộ |
| 🎒 **Túi đồ** | Vật phẩm + chức năng trang bị/phân giải |
| 🗺️ **Bí cảnh** | Danh sách bí cảnh + nút bắt đầu |
| ⚔️ **Tông môn** | Thông tin tông môn + chức năng gia nhập/chiến tranh |
| ⚙️ **Thêm** | Cài đặt (âm thanh, nhạc, xuất/nhập save, thông tin) |

### UI Components (`src/ui/components.js`)

- `addStatusBar(scene, options)`: Thanh trạng thái 4 chỉ số
- `addTabBar(scene, options)`: Thanh điều hướng 7 tab
- `addCharacterStats(scene, options)`: 5 chỉ số nhân vật
- `addCultivationModes(scene, options)`: 4 chế độ tu luyện

## Hệ thống nhân vật

- Lưu trong `localStorage` key `game2d.save.v1`.
- Có thể tạo nhiều nhân vật; mỗi nhân vật có tên, linh căn, cảnh giới/bậc, ngộ tính và tu vi.
- Nút **Tu Trì** tăng tu vi +100 và tự lên bậc theo ngưỡng của Luyện Khí/Trúc Cơ/Kim Đan.
- Schema Supabase đã tạo tách riêng: master content, player progress, runtime/save. Frontend hiện lưu local; nối Supabase ở bước sau.
- `src/lib/supabase.js` đã chuẩn bị client Supabase; cấu hình bằng `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

## Assets

- **UI Assets** (mới): `public/assets/ui/` — chứa toàn bộ UI assets từ `D:/OneDrive/LONG/Working/Coding/Game/2D/Assets/UI/`
  - `home/jade-lake.png`: Nền màn hình HomeScene (2.7MB)
  - `character/avatar-male.png`: Avatar nam (1.5MB)
  - `character/meditation-male.png`: Nhân vật ngồi thiền (1.5MB)
  - `world/van-chau.png`: Nền bản đồ Vân Châu (2.9MB)
  - `shared/icons/*.svg`: Icon UI (bag, lock, lotus, map, profile, quest)
  - `shared/hud.css`: Styles cho HUD
  - `assets.json`: Manifest chứa ID, path, size, SHA-256 cho mỗi asset
- `public/assets/pixel/`: Asset pixel legacy (fallback)
- `public/assets/fly-to-freedom/`: Pack handpainted watercolor của Chibizilla, CC0.
- Dùng `background_00.png`, `startscreen.png`, `player1-sprite.png` cho menu/màn hình nhân vật.
- Chi tiết nguồn và giấy phép: `ASSET-CREDITS.md`.

## Phạm vi

Bản hiện tại là vertical slice menu → chọn/tạo nhân vật → HomeScene (7 tab) → tu trì. Chưa có combat, crafting, online save và cập nhật nội dung.

## Bản đồ và hoạt động thử nghiệm

Lát cắt hai lớp: chọn **Động Phủ** trên bản đồ rồi nhấn **Tiến vào**. Trong động, nhấn mặt đất để di chuyển, nhấn bồ đoàn để bế quan, tủ đồ để xem trạng thái phát triển, hoặc cửa động để trở lại bản đồ. Trên bản đồ, kéo để di chuyển; dùng nút +/−, con lăn hoặc chụm hai ngón tay để điều chỉnh độ phóng đại. Những khu vực khác hiện chưa có cảnh riêng. Nền động dùng tranh concept của dự án; nhân vật vẫn là hình minh họa tạm, chưa phải sprite hoạt hình theo hướng.

Bản đồ Phaser dùng bảy địa điểm từ template v0.2. Động Phủ mở hoạt động Bế quan. Vân Mộng Bí Cảnh và U Minh Yêu Lâm mở hoạt động Ngao du khi đạt yêu cầu cảnh giới. Mỗi lượt thử kéo dài 10 giây chơi và lưu tu vi, đồng hồ thiên địa, hoạt động đang dở và kết quả gần nhất theo nhân vật. Đồng hồ chạy ở màn bản đồ và dừng khi chuyển tab hoặc rời màn.
