# Game Tiên Hiệp 2D

Webgame 2D phong cách pixel tiên hiệp mềm mại dựa trên Phaser 3 + Vite. Bản hiện có menu, chọn/tạo nhân vật, màn hình nhân vật và tu trì demo.

## Cấu trúc

- `index.html`: điểm vào trình duyệt.
- `src/main.js`: cấu hình game Phaser.
- `src/watercolor.js`: tạo nền thủy mặc bằng canvas.
- `src/lib/ui.js`: component UI dùng chung.
- `src/lib/characters.js`: tạo nhân vật, nhãn cảnh giới/linh căn, tăng tu vi.
- `src/lib/save.js`: lưu/trải lòng save versioned trong `localStorage`.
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

## Hệ thống nhân vật

- Lưu trong `localStorage` key `game2d.save.v1`.
- Có thể tạo nhiều nhân vật; mỗi nhân vật có tên, linh căn, cảnh giới/bậc, ngộ tính và tu vi.
- Nút **Tu Trì** tăng tu vi +100 và tự lên bậc theo ngưỡng của Luyện Khí/Trúc Cơ/Kim Đan.
- Schema Supabase đã tạo tách riêng: master content, player progress, runtime/save. Frontend hiện lưu local; nối Supabase ở bước sau.
- `src/lib/supabase.js` đã chuẩn bị client Supabase; cấu hình bằng `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

## Assets

- `public/assets/fly-to-freedom/`: pack handpainted watercolor của Chibizilla, CC0.
- Dùng `background_00.png`, `startscreen.png`, `player1-sprite.png` cho menu/màn hình nhân vật.
- Chi tiết nguồn và giấy phép: `ASSET-CREDITS.md`.
- `public/assets/xianxia/world-map-background.png` (1672x941): nền bản đồ tiên cảnh đã copy từ `Templates/xianxia-main-screen/assets/`; ảnh concept chỉ dùng để tham chiếu thiết kế.

## Phạm vi

Bản hiện tại là vertical slice menu → chọn/tạo nhân vật → màn hình nhân vật → tu trì. Chưa có combat, crafting, online save và cập nhật nội dung.
## Bản đồ và hoạt động thử nghiệm

Lát cắt hai lớp: chọn **Động Phủ** trên bản đồ rồi nhấn **Tiến vào**. Trong động, nhấn mặt đất để di chuyển, nhấn bồ đoàn để bế quan, tủ đồ để xem trạng thái phát triển, hoặc cửa động để trở lại bản đồ. Trên bản đồ, kéo để di chuyển; dùng nút +/−, con lăn hoặc chụm hai ngón tay để điều chỉnh độ phóng đại. Những khu vực khác hiện chưa có cảnh riêng. Nền động dùng tranh concept của dự án; nhân vật vẫn là hình minh họa tạm, chưa phải sprite hoạt hình theo hướng.

Bản đồ Phaser dùng bảy địa điểm từ template v0.2. Động Phủ mở hoạt động Bế quan. Vân Mộng Bí Cảnh và U Minh Yêu Lâm mở hoạt động Ngao du khi đạt yêu cầu cảnh giới. Mỗi lượt thử kéo dài 10 giây chơi và lưu tu vi, đồng hồ thiên địa, hoạt động đang dở và kết quả gần nhất theo nhân vật. Đồng hồ chạy ở màn bản đồ và dừng khi chuyển tab hoặc rời màn.
