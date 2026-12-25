# GDD - Game Tiên Hiệp 2D (Web)

*Dec 22, 2026 · @Theodore*

## Tổng quan

Game tiên hiệp 2D phong cách pixel/thủy mặc chơi trên trình duyệt web, xây dựng bằng Phaser 3 + Vite. Backend dùng Supabase (PostgreSQL) để lưu tài khoản, tiến độ nhân vật và dữ liệu thế giới.

**Nguyên tắc cốt lõi**

- **Web-first, online:** truy cập mọi nơi có trình duyệt; Supabase đồng bộ tiến độ, chống mất save.
- **Data-driven:** nội dung (bí cảnh, vật phẩm, công pháp, tông môn) là JSON/CSV, thêm qua admin panel hoặc upload file, không cần deploy lại frontend.
- **Chiến đấu auto:** lắp công pháp trước trận; chiều sâu ở build và tích lũy, không nhặt skill ngẫu nhiên.
- **Thế giới giả lập:** đồng hồ thiên địa duy nhất, chỉ chạy khi người chơi đang active (tab mở, tương tác). Khi ẩn tab hoặc mất kết nối → dừng.
- **Hình phạt chọn lọc:** bại trận không mất trang bị, công pháp hay tu vi cốt lõi; chết theo luân hồi (kiếp mới).

**Các quyết định đã chốt (chuyển từ Android → Web)**

| Hạng mục | Android (GDD cũ) | Web (Phiên bản hiện tại) |
| --- | --- | --- |
| Nền tảng | Android, offline-first | Web (PWA), online với Supabase |
| Engine | Unity 2D, C# | Phaser 3, JavaScript/TypeScript |
| Lưu trữ | Tệp local (save export) | Supabase PostgreSQL, localStorage làm cache |
| Cập nhật nội dung | APK + gói Addressables | Vercel deploy + manifest bundle tải online |
| Đồng hồ thiên địa | Chạy khi app foreground | Chạy khi tab active, dừng khi ẩn tab/lost focus |
| Đăng nhập | Google Play Games | Supabase Auth (email, OAuth GitHub/Google) |
| Đóng gói Android | AAB + Play Console | PWA (service worker, manifest.json) — optional |

## Công nghệ và kiến trúc

**Stack**

- **Frontend:** Phaser 3 (ES modules), Vite 5, HTML/CSS/JS vanilla.
- **Backend:** Supabase (PostgreSQL, Realtime, Auth, Storage).
- **Deploy:** Vercel (frontend) + Supabase (backend).
- **Admin:** Node.js server local (127.0.0.1:8787) qua PostgREST, hoặc Supabase Dashboard.

**Kiến trúc**

```
┌─────────────────────┐
│    Browser (Web)    │
│  ┌───────────────┐  │
│  │   Phaser 3    │  │
│  │   (scenes)    │  │
│  └───────┬───────┘  │
│  ┌───────┴───────┐  │
│  │   Supabase    │  │
│  │   JS Client   │  │
│  └───────────────┘  │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│     Supabase        │
│  ┌───────────────┐  │
│  │  PostgreSQL   │  │
│  │  (tables)     │  │
│  └───────────────┘  │
│  ┌───────────────┐  │
│  │    Auth       │  │
│  └───────────────┘  │
│  ┌───────────────┐  │
│  │  Storage      │  │
│  └───────────────┘  │
└─────────────────────┘
```

**CSDL chính (Supabase)**

- `profiles`: thông tin tài khoản (uid, username, avatar, created_at).
- `characters`: nhân vật (id, user_id, name, realm, level, cultivation, root, talent, race, bloodline, created_at).
- `inventories`: vật phẩm (character_id, item_id, quantity, equipped).
- `skills`: công pháp đã học (character_id, skill_id, mastery_level, learned_at).
- `map_activities`: hoạt động bản đồ/ngao du (character_id, location, progress, reward, status).
- `world_events`: sự kiện thế giới (id, type, triggered_at, resolved).
- `tong_mon`: tông phái (id, name, reputation, resources, relations JSON).
- `content_version`: phiên bản nội dung (id, manifest_json, updated_at).

## Hệ thống tu luyện

**Tạo nhân vật:** roll ngẫu nhiên không giới hạn, hoặc tự chỉnh thuộc tính. Roll tự động chọn linh căn tốt nhất + ngộ tính max (game cân bằng theo nhân vật mạnh nhất: độ khó từ nội dung).

**Cảnh giới**

Theo thiết kế `Canh Gioi/Canh-Gioi.json` trong bộ asset: mỗi đại cảnh có **9 tầng**, chia thành Sơ kỳ (tầng 1–3), Trung kỳ (tầng 1–3) và Hậu kỳ (tầng 1–3). Chỉ số tầng nội bộ từ 1 đến 9; chẳng hạn tầng nội bộ 4 hiển thị là **Trung kỳ · Tầng 1**. Chuyển kỳ sau tầng nội bộ 3 và 6; sau tầng 9 là chuyển đại cảnh.

| Thứ tự | Đại cảnh | Phạm vi |
| --- | --- | --- |
| 1–3 | Luyện Khí → Trúc Cơ → Kim Đan | Phàm giới; phạm vi MVP dự kiến |
| 4–9 | Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp | Phàm giới; nội dung mở rộng |
| 10–16 | Chân Tiên → Thiên Tiên → Kim Tiên → Thái Ất Kim Tiên → Đại La Kim Tiên → Tiên Tôn → Tiên Đế | Tiên giới; nội dung mở rộng |

Nhân vật bắt đầu tại Luyện Khí Sơ kỳ tầng 1. Phi thăng diễn ra khi chuyển từ Độ Kiếp sang Chân Tiên; giới hạn thiết kế là Tiên Đế Hậu kỳ tầng 3, tương ứng tầng tổng thứ 144. Danh mục này không có nghĩa toàn bộ 16 đại cảnh đã có nội dung hoặc asset hoàn chỉnh.

**Dữ liệu cũ:** tệp thiết kế đề xuất ánh xạ bậc Trúc Cơ/Kim Đan cũ 1, 2, 3, 4 sang tầng nội bộ mới 1, 4, 7, 9; Luyện Khí giữ nguyên tầng 1–9. Đây là phương án chuyển đổi cần thiết kế và kiểm tra riêng, chưa tự thay đổi nhân vật đã lưu.

**Công thức tu vi — cần rà soát lại theo cấu trúc 9 tầng**

```
TuViCan(n) = 100 * 1.35^(n-1)
```

Bậc cuối ×3 (nút thắt trước đột phá lớn). Công thức trên là đề xuất GDD cũ; các ngưỡng trong JSON asset cũng là đề xuất, chưa chọn làm ngưỡng chính thức. Cần chốt cách đánh số `n`, làm tròn, ngưỡng và giới hạn số trước khi triển khai hoặc chuyển save.

**Linh căn**

| Loại | Hệ số tốc độ |
| --- | --- |
| Biến dị | 1.8 |
| Thiên linh căn | 1.6 |
| Song linh căn | 1.2 |
| Tam linh căn | 1.0 (mốc chuẩn) |
| Tứ linh căn | 0.8 |
| Ngũ linh căn | 0.6 |

Công pháp cùng hệ linh căn → cộng hiệu quả; trái hệ → phạt.

**Ngộ tính (1-100):** không ảnh hưởng tốc độ tu vi, chỉ ảnh hưởng đường học: rút ngắn lĩnh ngộ (tối 50%), tăng tỉ lệ biến thể công pháp, cộng nhẹ đột phá.

**Chỉ số chiến đấu:** cảnh giới là phần nhân (×2.5 mỗi đại cảnh); trang bị/pháp bảo cộng thẳng (tránh lạm phát).

**Đột phá**

- Bậc nhỏ: đủ tu vi → tự lên.
- Qua đại cảnh: cần vật phẩm (Trúc Cơ Đan), tỉ lệ thành công (Luyện→Trúc 70%, Trúc→Kim 55%).
- Thất bại: không mất tu vi, chờ hồi khí (rút ngắn bằng đan dược).
- Lôi kiếp (từ Kim Đan): mini-game, chuẩn bị pháp bảo, bùa, đan dược.

**Thời gian thiên địa:** 1 giờ thực = 1 tháng thiên địa (12 giờ chơi = 1 năm). Chỉ chạy khi tab active; dừng khi ẩn tab/lost focus/mất kết nối.

**Hai chế độ tu luyện**

| Chế độ | Mục đích | Phần thưởng |
| --- | --- | --- |
| Bế quan | Tăng tu vi nhanh | Tu vi ổn định, ít sự kiện |
| Ngao du | Khám phá | Tu vi chậm hơn (50-70% bế quan) + kỳ ngộ |

**Không có tiến độ offline:** đóng tab → dừng đồng hồ. Không chống đổi giờ hệ thống cho tiến độ.

## Thế giới giả lập, thọ nguyên và luân hồi

**Thọ nguyên (khởi điểm)**

| Cảnh giới | Thọ nguyên |
| --- | --- |
| Phàm nhân | 70 năm |
| Luyện Khí | 120 năm |
| Trúc Cơ | 250 năm |
| Kim Đan | 500 năm |

**Luân hồi:** hết thọ hoặc bị giết → kiếp mới. Giữ lại di sản có giới hạn (ấn ký công pháp, ngộ tính nhẹ). Thế giới nhớ kiếp trước.

**Hộ đạo giả:** NPC cao nhân, gặp ngẫu nhiên qua kỳ ngộ. Chỉ dạy (tăng tốc lĩnh ngộ), bảo hộ (giới hạn). Mỗi người chơi 1-2 người; họ có thể chết và để di sản.

**Bế quan dài:** chọn số năm ≤ thọ nguyên còn lại. Thế giới chạy mô phỏng nền, hiện thanh tiến trình. Khi có sự kiện lớn (hộ đạo giả gặp nạn) → ngắt chờ quyết định.

**Biên niên sử:** ghi lại lịch sử thế giới (ai chết, tông diệt, đột phá) → lưu Supabase.

## Thiên đạo, kinh tế và lưu game

**Tốc độ đồng hồ:** dừng/chậm/bình thường/nhanh; sự kiện cần quyết định → tạm dừng.

**Thiên đạo:** nhân quả/nghiệp (hệ quả sau này), đại kiếp theo chu kỳ, thiên tai ngẫu nhiên.

**Kinh tế:** linh thạch từ thiên địa sinh ra. Vật liệu: di vật thượng cổ (hữu hạn, bí cảnh) + thiên địa tuần hoàn (tái sinh theo chu kỳ).

**Lưu game:** Supabase đồng bộ real-time; localStorage làm cache offline. Export/import save (JSON, mã hóa nhẹ, checksum) làm dự phòng.

**PWA:** optional service worker + manifest.json để thêm vào màn hình chính, chạy fullscreen, offline cache tối thiểu.

## Chiến đấu và công pháp

**Vòng lặp:** chuẩn bị (lắp công pháp, trang bị) → vào bí cảnh/ngao du → auto-battle → nhận loot → về chỉnh build.

**Kho và slot công pháp**

| Tầng | Giới hạn | Ý nghĩa |
| --- | --- | --- |
| Kho (đã lĩnh ngộ) | Không giới hạn | Sưu tầm theo cơ duyên |
| Bộ lắp sẵn | 10 slot | 1 chủ tu, 5 chiến kỹ, 3 thần thông, 1 thân pháp |
| Nút bấm trong trận | 4-5 | 5 chiến kỹ cần thao tác; còn lại auto |

**Lĩnh ngộ:** tốn thời gian thiên địa (chỉ chạy khi active). Cấp: Sơ nhập (×1.0) → Tiểu thành (×1.25) → Đại thành (×1.6) → Viên mãn (×2.0).

**Chiều sâu build:** tương khắc ngũ hành, synergy tag (Bỏng, Đóng băng, Trúng độc), thứ tự ưu tiên skill, giới hạn linh lực.

**Đội hình (tối đa 5):** người chơi + bot (vai trò: tank, trị liệu, sát thương, hỗ trợ). Bot tự co giãn quái theo số thành viên.

**MVP:** 30-40 skill, 30-40 trang bị, 20 affix, 3 bộ set.

## Bí cảnh và item

**Cấu trúc bản đồ:** 6-10 tầng, mỗi tầng 2-3 phòng chọn; thấy loại phòng (chiến đấu, tinh anh, kho báu, kỳ ngộ, linh tuyền, thương nhân, boss).

**Rút lui/bại trận:** sau mỗi tầng chọn rút lui (giữ thưởng) hoặc đi tiếp. Bại trận → mất loot trong lượt; đồ mang vào giữ nguyên. Bùa hộ bảo hoặc item tầng 5+ được bảo vệ.

**Tháp Tu Luyện:** tầng liên tiếp, độ khó tăng dần; luyện thành thạo skill, thử build, ít rủi ro.

**Phẩm cấp:** Hoàng → Huyền → Địa → Thiên.

**Ô trang bị:** Vũ khí chính/phụ, Pháp bảo (giới hạn thần thức), Giáp.

**Affix:** Hoàng 0-1, Huyền 1-2, Địa 2-3, Thiên 3-4. Trang bị cộng thẳng; cảnh giới nhân.

**Loot và chống xui:** bảng loot trọng số theo cảnh giới/hệ; pity (sau nhiều lần không ra Địa trở lên → tăng tỉ lệ); túi đồ giới hạn + phân giải tự động đồ thấp.

## Tông phái (bot)

**Thế giới MVP:** 3 tông (chính phái, ma đạo, trung lập). Mô phỏng theo vòng rời (1 tháng thiên địa), chạy khi active.

**Chỉ số tông môn:** Nhân lực, Tài nguyên, Danh vọng, Quân lực, Quan hệ.

**Mỗi vòng mô phỏng:** sự kiện theo trọng số (thu nhận đệ tử, đột phá, khai thác linh mạch, tranh chấp, chiến tranh, thiên tai...).

**Người chơi trong tông môn**

| Chức vị | Quyền lợi |
| --- | --- |
| Ngoại môn | Nhiệm vụ cơ bản, kho công pháp thấp |
| Nội môn | Tàng Kinh Các, bí cảnh tông môn |
| Chân truyền | Công pháp trấn phái, đồng môn mạnh |
| Trưởng lão | Ra nhiệm vụ, ảnh hưởng chính sách |
| Chưởng môn | Quyết định lớn |

**Chiến tranh tông môn:** kết quả từ mô phỏng + đóng góp người chơi; chiến trường riêng.

**Đồng môn bot:** ~15 bot, có tính cách, quan hệ, độ thân thiết. Bot có thể chết theo luân hồi.

## Art, âm thanh và nguồn miễn phí

**Phong cách:** pixel mềm mại kết hợp thủy mặc, asset CC0/public domain, AI tạo bằng ComfyUI (local).

| Hạng mục | Nguồn |
| --- | --- |
| Nền, tranh | Wikimedia Commons, OpenGameArt, AI (ComfyUI) |
| Sprite, UI | OpenGameArt, itch.io, AI |
| Icon, hiệu ứng | OpenGameArt, AI |
| Âm thanh | Freesound, Free Music Archive |
| Font | Noto Serif, Be Vietnam Pro |

## Lộ trình phát triển

**Giai đoạn 1: Vertical slice**
- Menu → chọn/tạo nhân vật → bản đồ → bế quan/ngao du → chiến đấu cơ bản.
- Supabase Auth + lưu character/inventory real-time.
- 3 bí cảnh, 30 skill, 30 trang bị.

**Giai đoạn 2: Mở rộng**
- Tông môn (3 tông), bot (~15), chiến tranh.
- Hệ thống lĩnh ngộ, affix, set trang bị.
- PWA (service worker, offline cache).

**Giai đoạn 3: Nội dung**
- Cảnh giới sau Kim Đan, bí cảnh mới, công pháp mới.
- Update online qua manifest bundle.

## Rủi ro và cách xử lý

| Rủi ro | Xử lý |
| --- | --- |
| Phình phạm vi | Chốt MVP; cảnh giới sau, luyện đan, trận pháp để sau |
| Hiệu năng web | Object pooling, sprite atlas, lazy load asset |
| Lost tab/refresh | Supabase real-time sync; localStorage cache |
| Balance | Python headless test (headless Phaser); mô phỏng 1000 trận |
| Chính sách web | PWA progressive enhancement; không ép install |

## Câu hỏi mở

- Tên 3 tông MVP và bot chủ chốt (chưa chốt).
- Tuyến truyện hộ đạo giả (chưa có nội dung).
- Quy mô thế giới: số vùng, NPC, kinh tế (chưa xác định).
- Monetization: để sau MVP (quảng cáo, donation, premium skin).

---

**Hoàn thành khi:** vertical slice playable, Supabase sync hoạt động, không tự coi toàn bộ ý tưởng GDD Android là đã triển khai.
