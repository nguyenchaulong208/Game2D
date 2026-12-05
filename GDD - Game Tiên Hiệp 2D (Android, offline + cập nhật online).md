# GDD - Game Tiên Hiệp 2D (Android, offline + cập nhật online)

Nov 25, 2026 · @Theodore

## Tổng quan

Đây là game tiên hiệp 2D chơi hoàn toàn offline trên Android, còn nội dung (bí cảnh, vật phẩm, công pháp, sự kiện, tông môn) được cập nhật online bằng gói dữ liệu và asset, không cần build lại app.

**Nguyên tắc cốt lõi**

- **Offline-first, content-online:** không có mạng vẫn chơi đầy đủ; có mạng thì tải thêm gói mới ở nền.
- **Data-driven:** mọi nội dung là dòng dữ liệu (JSON/CSV), thêm mới không cần viết code.
- **Chiến đấu auto, chiều sâu ở việc xây build:** skill lắp trước khi vào trận, không nhặt skill ngẫu nhiên trong trận.
- **Thế giới giả lập:** tuổi, thọ nguyên, tông môn và bot chạy theo một đồng hồ thiên địa duy nhất, chỉ tiến khi người chơi đang mở game và chơi.
- **Hình phạt có chọn lọc:** bại trận không mất công pháp, trang bị hay tu vi; cái chết theo quy luật luân hồi: bot và hộ đạo giả có thể chết, người chơi chết thì luân hồi sang kiếp mới.

**Các quyết định đã chốt**

| Hạng mục | Quyết định |
| --- | --- |
| Nền tảng | Android, offline, cập nhật nội dung online |
| Engine | Unity 2D, ngôn ngữ C# (Python dùng cho kiểm tra dữ liệu và cân bằng) |
| Thể loại | Tiên hiệp 2D, đồ họa thủy mặc |
| Cảnh giới | Khung kiểu Tiên Nghịch, dùng tên chung của thể loại |
| Chiến đấu | Auto-battle thời gian thực, có chế độ thủ công tùy chọn |
| Công pháp | 10 slot lắp (1 chủ tu, 5 chiến kỹ, 3 thần thông, 1 thân pháp); không cường hóa, chỉ có cấp lĩnh ngộ |
| Đội hình | Một mình hoặc đội tối đa 5 (bot) |
| Bí cảnh | Bản đồ phòng chọn đường; Tháp Tu Luyện là loại riêng |
| Tông phái | Bot mô phỏng, 3 tông MVP, mở rộng sau |
| Nhân vật | Roll không giới hạn hoặc tự chỉnh mọi thuộc tính |
| Thời gian | Một đồng hồ thiên địa duy nhất, khởi điểm 1 giờ thực = 1 tháng thiên địa (chỉnh được); thế giới chỉ tiến khi người chơi đang chơi, không có tiến độ offline |

**Phạm vi MVP (đã chốt dừng ở Kim Đan):** Luyện Khí đến Kim Đan, 3 bí cảnh, 3 tông môn, khoảng 15 bot, 30-40 skill, 30-40 trang bị, 20 affix, 3 bộ set, thọ nguyên và luân hồi, 5-6 hộ đạo giả hoặc bot chủ chốt có tuyến truyện riêng. Luyện đan, trận pháp và các cảnh giới sau Kim Đan để bản cập nhật sau.

## Công nghệ và kiến trúc

Unity 2D với C# là lựa chọn hợp nhất vì bạn đã quen C#, Addressables xử lý tốt việc cập nhật asset online, và AI hỗ trợ viết C# cho Unity khá tốt.

**Tổ chức dự án (làm một mình mà không rối)**

1. **Game.Core:** lõi logic bằng C# thuần (Assembly Definition), không dùng `MonoBehaviour` hay `UnityEngine`. Chiến đấu, tu luyện, tông môn nằm ở đây, chạy được bằng `dotnet` để giả lập hàng nghìn trận cân bằng và viết unit test.
2. **Dữ liệu dạng bảng (CSV/JSON):** soạn trong Google Sheets hoặc Excel, kiểm tra bằng Python (trùng ID, tham chiếu sai, giá trị bất thường). Không dùng ScriptableObject cho nội dung cập nhật được.
3. **Addressables chỉ cho asset:** ảnh, âm thanh, animation, prefab hiệu ứng.
4. **RNG có seed** để mô phỏng nhất quán và tái hiện lỗi.
5. **`save_version` và `content_version`** cùng migration ngay từ đầu.
6. **Làm việc với AI:** giao từng module nhỏ có test đi kèm; giữ một file `ARCHITECTURE.md` mô tả quy ước để AI không làm lệch cấu trúc.

**Luồng cập nhật nội dung**

1. Mở game, nếu có mạng thì tải `manifest.json` (danh sách gói và version) từ hosting tĩnh (Cloudflare R2/Pages, Firebase Hosting hoặc S3).
2. So `content_version`, tải gói mới ở nền, kiểm tra hash rồi mới áp dụng.
3. Hiện thông báo khi xong; không có mạng thì dùng bản cũ.
4. Chỉ tải dữ liệu và asset, không tải code thực thi, để an toàn với chính sách Google Play (cần đọc lại chính sách hiện hành trước khi phát hành).

**Android**

- Xuất AAB cho Google Play, APK cho test nội bộ; sao lưu keystore ở nhiều nơi.
- Tài khoản Google Play Developer (phí một lần khoảng 25 USD). Tài khoản cá nhân mới thường phải qua closed testing trước khi phát hành; quy định hay đổi nên cần kiểm tra lại trên Play Console.
- Trang cửa hàng cần chính sách quyền riêng tư, khai báo Data safety, phân loại độ tuổi; theo dõi yêu cầu target API hằng năm.
- App có thể bị hệ thống tắt nền: lưu tự động thường xuyên, dừng đồng hồ thiên địa khi app xuống nền và khôi phục đúng trạng thái khi mở lại.
- Đồng hồ thiên địa chỉ cộng thời gian chơi thực đo bằng đồng hồ đơn điệu của máy; vì không có tiến độ offline nên không cần chống đổi giờ máy cho tiến độ.
- Máy test: Galaxy S23+ cho phát triển hằng ngày; đến giai đoạn vertical slice nên có thêm một máy Android cũ RAM 3-4 GB, vì S23+ che giấu vấn đề hiệu năng.

## Hệ thống tu luyện

Tu luyện là xương sống: cảnh giới và linh căn sinh ra chỉ số nhân vật, còn ngộ tính quyết định tốc độ học công pháp. Mọi con số dưới đây là giá trị khởi điểm, sẽ chỉnh bằng mô phỏng.

**Tạo nhân vật:** roll ngẫu nhiên mọi thuộc tính không giới hạn lần, hoặc tự chỉnh tất cả. Vì ai cũng có thể chọn thiên linh căn và ngộ tính cao nhất, game cân bằng theo nhân vật mạnh nhất: độ khó đến từ nội dung (bí cảnh, kiếp nạn, đối thủ), và linh căn tốt chỉ cho lợi thế nhỏ hoặc đi kèm đánh đổi. Save lưu cờ `tự_chỉnh` để sau này dùng cho thành tựu riêng nếu cần.

**Cảnh giới (khung Tiên Nghịch, tên chung của thể loại)**

| Đại cảnh | Số bậc | Ghi chú |
| --- | --- | --- |
| Luyện Khí | 9 tầng | Nhiều mốc thưởng nhanh cho người mới |
| Trúc Cơ, Kim Đan, Nguyên Anh, Hóa Thần và các cảnh sau | 4 bậc: Sơ kỳ, Trung kỳ, Hậu kỳ, Đại viên mãn | Quyết định tạm, chỉnh sau prototype |

MVP làm đến Kim Đan (17 bậc); các cảnh sau chỉ là dòng dữ liệu thêm qua cập nhật. Tên cảnh giới là dữ liệu nên đổi tên sau chỉ mất vài phút, giúp tránh mượn nguyên tên đặc thù của một bộ truyện.

```latex
TuViCan(n) = 100 \cdot 1.35^{n-1}
```

Bậc cuối của một đại cảnh nhân thêm 3 lần (nút thắt trước đột phá lớn). Dùng kiểu `long`.

**Linh căn**

| Loại | Hệ số tốc độ tu luyện |
| --- | --- |
| Biến dị (Lôi/Băng/Phong) | 1.8 |
| Thiên linh căn (1 hệ) | 1.6 |
| Song linh căn | 1.2 |
| Tam linh căn | 1.0 (mốc chuẩn) |
| Tứ linh căn | 0.8 |
| Ngũ linh căn | 0.6 (dùng được mọi hệ công pháp) |

Công pháp cùng hệ với linh căn được cộng hiệu quả, trái hệ bị phạt.

**Ngộ tính (1-100):** không ảnh hưởng tốc độ tu vi, chỉ ảnh hưởng đường học: rút ngắn thời gian lĩnh ngộ (tối đa 50%), tăng tỉ lệ ngộ ra biến thể công pháp, cộng nhẹ tỉ lệ đột phá.

```latex
TuVi/giay = Base \cdot HeSoLinhCan \cdot HeSoChuTu \cdot LinhKhiDiaDiem \cdot (1 + BuffDanDuoc)
```

**Chỉ số chiến đấu:** cảnh giới là phần nhân (mỗi đại cảnh khoảng ×2.5 so với cảnh trước), trang bị và pháp bảo cộng thẳng, tránh nhân chồng nhiều lớp gây lạm phát. Các chỉ số: HP, Linh lực, Công, Phòng, Tốc độ, Thần thức, Bạo kích.

**Đột phá**

- Giữa các bậc nhỏ: đủ tu vi là tự lên.
- Qua đại cảnh: cần đủ tu vi bậc cuối, vật phẩm hỗ trợ (ví dụ Trúc Cơ Đan) và có tỉ lệ thành công khởi điểm: Luyện Khí lên Trúc Cơ 70%, Trúc Cơ lên Kim Đan 55%, Kim Đan lên Nguyên Anh 40%. Ngộ tính, đan dược, nơi tu luyện và cơ duyên hiệu chỉnh tỉ lệ này.
- Thất bại thường: không mất tu vi, chỉ chờ hồi khí (vài tuần thiên địa, rút ngắn bằng đan dược).
- Thất bại ở lôi kiếp (từ Kim Đan): trạng thái trọng thương, giảm khoảng 30% chỉ số và tốc độ tu luyện trong khoảng 1-3 tháng thiên địa (1-3 giờ chơi). Có ít nhất một cách chữa miễn phí (nhiệm vụ hoặc chờ) và các cách nhanh hơn như đan dược hoặc Đan Phòng của tông môn.
- Lôi kiếp là mini-game: chuẩn bị pháp bảo hộ thân, đan dược, bùa rồi vượt các đợt sét; chạy auto hoặc thủ công (né) để giảm sát thương.

**Thời gian thiên địa:** chỉ có một đồng hồ duy nhất cho cả thế giới và nhân vật, khởi điểm 1 giờ thực = 1 tháng thiên địa (12 giờ chơi = 1 năm), chỉnh được trong file cấu hình. Mọi thời lượng (lĩnh ngộ, hồi khí, đột phá, trọng thương) tính bằng thời gian thiên địa nhưng được rút ngắn so với truyện: ví dụ lĩnh ngộ một công pháp lớn mất vài tháng thiên địa thay vì một năm, tức vài giờ chơi. Thế giới chỉ tiến khi người chơi đang mở game và chơi.

**Hai chế độ tu luyện**

| Chế độ | Mục đích | Phần thưởng |
| --- | --- | --- |
| Bế quan | Tăng tu vi | Tu vi ổn định, ít sự kiện |
| Ngao du (lịch luyện) | Khám phá thế giới | Tu vi chậm hơn (khoảng 50-70% bế quan) nhưng có kỳ ngộ: bí tịch, vật liệu, NPC, di tích, tin tức tông phái |

Ngao du cho phép chọn bản đồ; không chọn thì ngẫu nhiên, kèm xác suất nhỏ gặp kỳ ngộ hiếm ngoài danh sách. Mỗi bản đồ có bảng sự kiện, vật liệu và bí tịch riêng, mở khóa theo cảnh giới, và là gói nội dung cập nhật online.

**Không có tiến độ offline:** đóng game hoặc đưa app xuống nền thì đồng hồ thiên địa dừng. Ngao du là một kiểu lịch luyện trong game, không phải chế độ treo máy: người chơi chọn bản đồ, hành trình diễn ra theo đồng hồ thiên địa, sinh sự kiện bằng RNG có seed và hiển thị thành nhật ký hành trình. Sự kiện lớn có lựa chọn hệ quả thì tạm dừng đồng hồ, chờ người chơi quyết định.

## Thế giới giả lập, thọ nguyên và luân hồi

Game được xây như một giả lập thế giới tu tiên sống thật, không xoay quanh người chơi: NPC có tuổi, thọ nguyên, tuyến truyện riêng và có thể chết. Mọi sinh linh, kể cả người chơi, theo cùng quy luật luân hồi và thiên đạo.

**Đồng hồ thiên địa:** tuổi, thọ nguyên, mùa, vòng mô phỏng tông môn, hạn chót nhiệm vụ, biên niên sử và mọi thời lượng hành động đều chạy theo đồng hồ này. Đồng hồ chỉ chạy khi người chơi đang mở game và chơi, đóng game thì thế giới đứng yên; nó tạm dừng khi có sự kiện cần quyết định.

**Thọ nguyên (giá trị khởi điểm, chỉnh sau mô phỏng)**

| Cảnh giới | Thọ nguyên |
| --- | --- |
| Phàm nhân | 70 năm |
| Luyện Khí | 120 năm |
| Trúc Cơ | 250 năm |
| Kim Đan | 500 năm |
| Nguyên Anh | 1.000 năm |

Đột phá cộng thêm thọ nguyên; đan dược kéo dài thọ nguyên là vật phẩm hiếm. NPC được sinh ra theo phân bố tuổi, trong đó nhiều lão nhân gần cuối thọ, để có sẵn áp lực tìm cách kéo dài thọ nguyên.

**Luân hồi:** người chơi chết (hết thọ nguyên hoặc bị giết) không game over mà luân hồi sang kiếp mới trong cùng thế giới, khi thời gian đã trôi qua. Tạo nhân vật mới theo hệ thống roll hoặc tự chỉnh, giữ lại một phần di sản có giới hạn (ví dụ ấn ký công pháp đã Viên mãn, cộng nhẹ ngộ tính), và thế giới nhớ kiếp trước như một truyền thuyết. NPC chết có thể chuyển thế và gặp lại sau nhiều năm. Bại trận trong bí cảnh không phải là chết, chỉ mất vật phẩm của lượt đó. Cứu một người khỏi cái chết là nghịch thiên, phải trả giá bằng tuyến nhiệm vụ và tài nguyên.

**Hộ đạo giả:** cao nhân bảo hộ và chỉ dạy người chơi, không có từ đầu game mà là một cơ duyên tình cờ gặp (như Dược lão với Tiêu Viêm). Họ sống chết như mọi NPC khác, không có bảo hộ cốt truyện.

- **Cách gặp:** xác suất thấp, qua ngao du, kỳ ngộ, bí cảnh, di tích; mỗi người chơi gặp khác nhau hoặc không gặp. Hình thức đa dạng: tàn hồn trong pháp bảo, lão ẩn cư, linh thể, thần thú.
- **Quyền lợi:** chỉ dạy (tăng tốc lĩnh ngộ, mở nhánh công pháp) và bảo hộ có giới hạn (cứu mạng trong lôi kiếp hoặc bí cảnh).
- **Giá phải trả:** mỗi lần can thiệp làm họ hao tổn; họ có kẻ thù riêng kéo theo rắc rối; chỉ giữ 1-2 hộ đạo giả cùng lúc.
- **Nguy cơ:** khi họ gặp nạn (bị bắt, trọng thương, sắp hết thọ), hệ thống mở một tuyến cứu có hạn chót theo đồng hồ thiên địa. Cứu được thì họ tiếp tục, thất bại thì họ chết và để lại di sản (công pháp, pháp bảo, di nguyện).

**Tuyến truyện:** mỗi hộ đạo giả và bot chủ chốt có một tuyến viết tay riêng, gồm 4-6 giai đoạn và các nhánh kết thúc (sống, chết, di nguyện). MVP làm 5-6 tuyến, các bot còn lại dùng khuôn mẫu chung. Nội dung lưu thành dữ liệu riêng; dùng AI viết nháp rồi duyệt tay, có thể soạn bằng công cụ miễn phí như Ink hoặc Yarn Spinner.

**Bế quan dài:** người chơi tự chọn số năm bế quan.

- Thọ nguyên của người chơi trừ đúng số năm bế quan, nên số năm tối đa là thọ nguyên còn lại.
- Tu vi nhận được giảm dần theo số năm và bị chặn bởi cảnh giới hiện tại, không nhảy qua đại cảnh.
- Thế giới chạy hàng loạt vòng mô phỏng trong lúc bế quan. Khi có sự kiện lớn liên quan người thân thiết (hộ đạo giả bị bắt, tông môn bị diệt), dòng thời gian ngắt, hiện thông báo và chờ người chơi quyết định xuất quan hay tiếp tục, rồi mới chạy tiếp.
- Về kỹ thuật, bế quan 100 năm khoảng 1.200 vòng mô phỏng: vòng phải đủ nhẹ để chạy trong vài giây, chạy ở luồng nền và hiện thanh tiến trình.

**Biên niên sử:** màn ghi lại lịch sử thế giới (ai chết, tông nào diệt, ai đột phá) để thế giới có trí nhớ.

## Thiên đạo, kinh tế và lưu game

**Tốc độ thời gian:** người chơi tự chỉnh tốc độ chạy của đồng hồ thiên địa (dừng, chậm, bình thường, nhanh) cho cả tu luyện lẫn thế giới. Khi có sự kiện cần quyết định, đồng hồ tạm dừng.

**Thiên đạo:** ngoài thọ nguyên, thiên đạo chi phối gameplay bằng ba luật: nhân quả và nghiệp (giết người, cứu người, nhận ơn để lại hệ quả về sau, ảnh hưởng đến luân hồi và kỳ ngộ), đại kiếp của thế giới theo chu kỳ, và thiên tai ngẫu nhiên. Con số chi tiết chưa chốt, sẽ chỉnh sau prototype.

**Kinh tế:** linh thạch do thiên địa sinh ra. Vật liệu cũng vậy, có hai nguồn: di vật tạo ra từ thượng cổ (hữu hạn, nằm trong bí cảnh và di tích) và vật sinh ra từ thiên địa tuần hoàn (tái sinh theo chu kỳ). Đề xuất: lượng linh khí và linh mạch của mỗi vùng là một chỉ số của thế giới, để tông môn tranh giành linh mạch và khớp với mô phỏng tông môn.

**Quy mô thế giới:** chưa xác định (số vùng bản đồ, số NPC, có thành thị và kinh tế NPC hay không). MVP chỉ giữ 3 tông, 3 bí cảnh và số bot đã nêu.

**Lưu game:** xuất và nhập save thành tệp (kèm `save_version`, mã hóa nhẹ và checksum), hoặc đồng bộ qua Google Play Games. Vì có luân hồi và thế giới sống, mất save là mất cả thế giới nên cần cả hai đường.

**Thời lượng chơi:** tùy người chơi, không đặt mục tiêu số giờ cố định từ Luyện Khí đến Kim Đan; công thức tu vi chỉnh theo kết quả mô phỏng và prototype.

**Sau MVP:** ưu tiên hoàn thiện và làm game ổn định trước, rồi mới thêm content mới (cảnh giới sau Kim Đan, tông môn, bí cảnh, luyện đan, trận pháp) qua gói nội dung.

## Chiến đấu và công pháp

Chiến đấu là auto-battle thời gian thực nhìn ngang 2D, build lắp sẵn trước khi vào trận. Chiều sâu nằm ở việc xây build và tích lũy công pháp theo cơ duyên, không ở may rủi nhặt skill trong trận.

**Vòng lặp:** chuẩn bị (lắp công pháp, trang bị) → vào bí cảnh hoặc ngao du → auto-battle → nhận loot, bí tịch → về chỉnh build.

**Kho và slot công pháp**

| Tầng | Giới hạn | Ý nghĩa |
| --- | --- | --- |
| Kho công pháp (đã lĩnh ngộ) | Không giới hạn | Sưu tầm theo cơ duyên |
| Bộ lắp sẵn | 10 slot | 1 chủ tu, 5 chiến kỹ, 3 thần thông, 1 thân pháp |
| Nút bấm trong trận | 4-5 | Chỉ 5 chiến kỹ cần thao tác; còn lại tự chạy nền |

- **Chủ tu:** quyết định hệ, chỉ số nền, tốc độ tu luyện.
- **Chiến kỹ:** 4 skill thường và 1 tuyệt chiêu.
- **Thần thông (bị động):** hiệu ứng thường trực, cộng hưởng.
- **Thân pháp/Bảo mệnh:** né, độn thuật hoặc cứu mạng.
- Cho lưu 3-5 bộ build dự phòng để đổi nhanh theo hệ quái.

**Nguồn skill (đều ra dạng bí tịch):** Tông phái (Tàng Kinh Các, đổi bằng điểm cống hiến), Bí cảnh (ngọc giản rơi hiếm, có thể trái hệ), Ngao du (kỳ ngộ, di tích, NPC).

**Lĩnh ngộ:** bí tịch phải lĩnh ngộ mới dùng được. Tốn thời gian thiên địa (chạy khi đang chơi) và/hoặc tài nguyên; thời gian phụ thuộc phẩm cấp bí tịch, ngộ tính và cảnh giới. Có tỉ lệ nhỏ ngộ ra biến thể. Giới hạn 1-2 công pháp lĩnh ngộ cùng lúc ban đầu.

**Cấp lĩnh ngộ (không có cường hóa skill nào khác)**

| Cấp | Hệ số sức mạnh (khởi điểm) | Cách tăng |
| --- | --- | --- |
| Sơ nhập | ×1.0 | Lĩnh ngộ xong bí tịch |
| Tiểu thành | ×1.25 | Dùng trong chiến đấu tích thành thạo |
| Đại thành | ×1.6 | Như trên, kèm điều kiện cảnh giới |
| Viên mãn | ×2.0 | Như trên, kèm vật phẩm ngộ đạo hoặc sự kiện |

Tháp Tu Luyện là nơi chính để tăng thành thạo mà không rủi ro.

**Chiều sâu build:** tương khắc ngũ hành (quái bí cảnh có hệ); synergy bằng hệ thống tag (Bỏng, Đóng băng, Trúng độc...); thứ tự ưu tiên và điều kiện dùng skill đơn giản (ví dụ hồi phục khi HP dưới 40%); giới hạn linh lực buộc cân bằng giữa công mạnh và duy trì lâu.

**Tự động và thủ công:** chuyển đổi bất cứ lúc nào, kể cả giữa trận. Thủ công cho bấm skill, né dấu hiệu cảnh báo của boss, chọn mục tiêu, và chỉ mạnh hơn auto một chút; không bắt buộc và không tăng phần thưởng riêng cho thủ công. Có x2/x3 tốc độ trận.

**Đội hình (tối đa 5)**

- Một mình hoặc 2-5 thành viên (gồm người chơi); thiếu người vẫn vào được. Quái tự co giãn theo số thành viên (hệ số không tuyến tính).
- Loot tổng tăng theo đội nhưng phần mỗi người giảm nhẹ, để chơi một mình vẫn đáng cân nhắc.
- Bot có vai trò (tank, trị liệu, sát thương, hỗ trợ), bộ công pháp riêng 4-6 skill, độ thân thiết với người chơi.
- Điều khiển bot: mệnh lệnh chung cho cả đội (tấn công tập trung, phòng thủ, tiết kiệm linh lực) và chỉnh riêng từng bot (vai trò, ưu tiên skill, điều kiện dùng skill).

**Pháp bảo và tải trọng thần thức:** pháp bảo mang được nhiều, mỗi món tốn một lượng thần thức và tổng không vượt ngưỡng của nhân vật (ngưỡng tăng theo cảnh giới). Pháp bảo cùng tên không cộng dồn, bonus cộng thẳng hoặc có trần, và pháp bảo không sửa skill.

**Dữ liệu một skill (ví dụ):**

```json
{
  "id": "skill_hoa_cau_thuat",
  "element": "fire",
  "tier": "huyen",
  "cooldown": 4.0,
  "mana_cost": 20,
  "effects": [
    {"type": "damage", "scale": {"stat": "spirit", "ratio": 1.4}},
    {"type": "apply_status", "status": "burn", "chance": 0.3, "duration": 5}
  ],
  "tags": ["fire", "projectile", "single_target"],
  "learn_req": {"realm": "truc_co", "root": "fire"}
}
```

**Hiệu năng:** 5 thành viên cùng quái và hiệu ứng dễ nặng máy yếu. Dùng sprite atlas, object pooling, giới hạn particle, hiệu ứng rút gọn cho bot, và tùy chọn chất lượng hiệu ứng trong cài đặt. Hiệu ứng hình ảnh của skill đóng gói thành Addressables bundle theo từng skill hoặc nhóm skill.

**MVP:** 30-40 skill (5 hệ × 6-8 skill), 2-3 tag synergy mỗi hệ.

## Bí cảnh và item

Bí cảnh là vòng lặp thu thập chính: mỗi lượt vào sinh một bản đồ phòng rẽ nhánh theo seed, người chơi chọn đường và cân nhắc rút lui hay đi sâu.

**Cấu trúc bản đồ:** 6-10 tầng, mỗi tầng 2-3 phòng để chọn; chỉ thấy loại phòng, không thấy nội dung chi tiết. Cần gợi ý thông tin (biểu tượng hệ, mức nguy hiểm mờ) để chọn có cơ sở chứ không thuần may rủi.

| Phòng | Nội dung | Rủi ro / thưởng |
| --- | --- | --- |
| Chiến đấu | Đàn quái thường | Thấp / loot cơ bản, vật liệu |
| Tinh anh | Quái mạnh | Trung / loot tốt, bí tịch hiếm |
| Kho báu | Rương, có thể có bẫy | Ngẫu nhiên |
| Kỳ ngộ | Sự kiện chọn lựa, NPC | Đánh đổi (mất máu lấy bí tịch...) |
| Linh tuyền | Hồi HP và linh lực | Không thưởng |
| Thương nhân | Đổi vật phẩm bằng linh thạch hoặc vật liệu | Không rủi ro |
| Boss | Phòng cuối | Cao / loot đảm bảo |

**Rút lui và bại trận:** sau mỗi tầng người chơi chọn rút lui (giữ toàn bộ thưởng) hoặc đi tiếp. Bại trận thì mất toàn bộ vật phẩm nhặt trong lượt đó; đồ mang vào và đồ đã có trước đó giữ nguyên. Nên có điểm cất giữ (vật phẩm đạt mốc tầng 5 được bảo vệ, hoặc Bùa Hộ Bảo dùng một lần) để bại trận không quá cay.

**Điều kiện vào:** cảnh giới tối thiểu/tối đa, số lượt mỗi ngày hoặc Bí Cảnh Lệnh. Mỗi bí cảnh có hệ chủ đạo nên người chơi đổi build trước khi vào.

**Các loại bí cảnh**

| Loại | Đặc điểm |
| --- | --- |
| Cốt truyện | Cố định, mở theo cảnh giới, thưởng bí tịch đặc thù |
| Luân phiên | Đổi theo ngày hoặc tuần, cập nhật online qua manifest |
| Sự kiện | Có thời hạn, thưởng độc quyền |
| Chiến trường tông môn | Phục vụ chiến tranh tông môn (xem phần Tông phái) |
| Tháp Tu Luyện | Bí cảnh luyện tập riêng, xem bên dưới |

**Tháp Tu Luyện:** các tầng liên tiếp, không rẽ nhánh, độ khó tăng dần. Thưởng chủ yếu là tu vi, điểm thành thạo công pháp và vật liệu lĩnh ngộ, rất ít trang bị. Dùng để thử build và tăng cấp lĩnh ngộ không rủi ro; có kỷ lục tầng cao nhất.

**Phẩm cấp:** Hoàng → Huyền → Địa → Thiên (thống nhất với công pháp).

**Ô trang bị**

| Ô | Số lượng | Ghi chú |
| --- | --- | --- |
| Vũ khí chính | 1 | Quyết định chỉ số công và hệ |
| Vũ khí phụ | 1 | Hiệu ứng hỗ trợ, nhỏ hơn vũ khí chính |
| Pháp bảo | Nhiều | Giới hạn bởi tải trọng thần thức; hiệu ứng riêng, không sửa skill |
| Giáp | 1 | Phòng thủ, kháng hệ |

**Affix:** số affix theo phẩm: Hoàng 0-1, Huyền 1-2, Địa 2-3, Thiên 3-4. Mỗi affix có khoảng giá trị và tag (Hỏa, Bỏng, Hồi linh...) nối vào hệ synergy. Trang bị cộng thẳng, cảnh giới mới là phần nhân.

**Bộ set:** loại 2 món và 4 món, thưởng hiệu ứng theo chủ đề; mỗi bí cảnh có một set đặc trưng để có lý do quay lại.

**Nâng cấp:** +0 đến +10 bằng vật liệu và linh thạch; thất bại chỉ mất vật liệu, không phá hủy trang bị. Thêm tái luyện affix (đổi một affix bằng vật liệu hiếm) làm nơi tiêu tài nguyên dài hạn.

**Loot và chống xui:** mỗi phòng và boss tham chiếu một bảng loot có trọng số (điều kiện cảnh giới và hệ); có pity (nhiều lần liên tiếp không ra phẩm Địa trở lên thì lần sau tăng tỉ lệ); túi đồ có giới hạn kèm phân giải tự động đồ phẩm thấp thành vật liệu.

**Dữ liệu một trang bị (ví dụ):**

```json
{
  "id": "weapon_hoa_van_kiem",
  "type": "weapon",
  "tier": "dia",
  "element": "fire",
  "base_stats": {"atk": 120},
  "affix_slots": 3,
  "affix_pool": ["fire_dmg_pct", "burn_chance", "mana_regen_flat"],
  "set_id": "set_hoa_long",
  "realm_req": "truc_co"
}
```

**Rủi ro:** lạm phát loot (cần điểm tiêu thụ: nâng cấp, tái luyện, phân giải); phình dữ liệu (affix × set × phẩm tăng rất nhanh, nên MVP giữ 3 bí cảnh, 30-40 trang bị, 20 affix, 3 set); chỉ lưu trạng thái hiện tại của bản đồ và chỉ nạp asset của phòng đang đánh.

## Tông phái (bot)

Tông môn do bot điều khiển, mô phỏng theo từng vòng rời rạc (mỗi vòng = 1 tháng thiên địa) bằng RNG có seed, chạy theo đồng hồ thiên địa khi người chơi đang chơi (và chạy hàng loạt khi bế quan). Mỗi vòng ra bản tin tông môn để người chơi đọc. Cách này nhẹ cho máy, nhất quán và dễ tái hiện lỗi.

**Thế giới MVP:** 3 tông (chính phái, ma đạo, trung lập), mở rộng thêm sau bằng gói nội dung. Mỗi tông có hệ chủ đạo, tính cách (hiếu chiến, bảo thủ, buôn bán), chỉ số, quan hệ với tông khác và danh sách NPC chủ chốt.

| Chỉ số tông môn | Ý nghĩa |
| --- | --- |
| Nhân lực | Số đệ tử và chất lượng |
| Tài nguyên | Linh thạch, linh mạch |
| Danh vọng | Uy tín với toàn giới |
| Quân lực | Sức mạnh chiến đấu |
| Quan hệ | Thiện cảm với từng tông khác |

**Mỗi vòng mô phỏng:** mỗi tông tung sự kiện theo trọng số phụ thuộc chỉ số và tính cách: thu nhận đệ tử, trưởng lão đột phá, khai thác linh mạch, tranh chấp tài nguyên, kết minh, giao tranh nhỏ, chiến tranh tông môn (chuỗi nhiều vòng), thiên tai, bí cảnh mở (liên kết với bí cảnh luân phiên). Mỗi sự kiện ghi lý do để mô phỏng giải thích được và thế giới có logic. Dự kiến khoảng 40 loại sự kiện ở MVP.

**Người chơi trong tông môn**

- **Gia nhập:** có điều kiện (linh căn, danh vọng, thử luyện). Chuyển tông hoặc phản tông có hậu quả về quan hệ.
- **Tán tu:** cho phép chơi không vào tông nào, tự do nhưng thiếu tài nguyên tông môn; cần đủ nội dung (nhiệm vụ tán tu, ngao du, bí cảnh, thương nhân) để đi hết game.
- **Chức vị:** Ngoại môn → Nội môn → Chân truyền → Trưởng lão → Chưởng môn. MVP làm 3 chức đầu. Thăng chức theo cống hiến, cảnh giới và danh vọng, không chỉ theo tu vi.

| Chức vị | Quyền lợi |
| --- | --- |
| Ngoại môn | Nhiệm vụ cơ bản, kho công pháp thấp |
| Nội môn | Tàng Kinh Các tầng giữa, vào bí cảnh tông môn |
| Chân truyền | Công pháp trấn phái, đồng môn bot mạnh |
| Trưởng lão | Ra nhiệm vụ cho bot, ảnh hưởng chính sách |
| Chưởng môn | Quyết định lớn (kết minh, tuyên chiến) |

**Tính năng tông phái:** nhiệm vụ tông môn sinh theo ngày thiên địa (đổi lấy điểm cống hiến); Tàng Kinh Các đổi bí tịch; Đan Phòng và Khí Phòng đổi đan dược, pháp bảo và chữa trọng thương; linh mạch tông môn để bế quan tăng tốc tu vi.

**Chiến tranh tông môn:** kết quả phụ thuộc cả mô phỏng và đóng góp của người chơi. Người chơi có thể can thiệp gián tiếp bằng nhiệm vụ, hoặc chiến đấu trực tiếp tại một chiến trường riêng (loại bí cảnh dành cho chiến tranh), với kết quả trận ảnh hưởng chỉ số và cục diện của tông môn.

**Đồng môn bot**

- Mỗi bot có tên, tính cách, xuất thân, linh căn, cảnh giới, bộ công pháp 4-6 skill và vai trò trong đội.
- Độ thân thiết tăng khi cùng vào bí cảnh, làm nhiệm vụ, tặng quà; ảnh hưởng hiệu suất trong đội và mở sự kiện riêng.
- Bot có cuộc sống riêng: tu luyện, đột phá, đổi tông. Mọi bot đều theo quy luật luân hồi và thiên đạo như người thường: có thể chết vì hết thọ nguyên, trọng thương hoặc bị giết, không có bảo hộ cốt truyện. Bot chủ chốt chỉ khác ở chỗ có tuyến truyện riêng (xem mục Thế giới giả lập).
- Quan hệ: sư huynh/đệ, đối thủ, đạo lữ, kẻ thù; MVP làm 2-3 loại. MVP khoảng 15 bot.

**Dữ liệu và cập nhật:** tông môn, NPC, bảng sự kiện mô phỏng (điều kiện, trọng số, hiệu ứng, văn bản), nhiệm vụ, chức vị đều là bảng dữ liệu thêm qua manifest. Văn bản sự kiện dùng mẫu câu ghép biến (tên, địa danh); có thể dùng AI sinh theo khuôn mẫu rồi duyệt tay.

**Rủi ro:** phình phạm vi (hệ thống dễ ngốn thời gian nhất, nên giữ đúng MVP); mô phỏng vô nghĩa nếu người chơi không thấy hậu quả (cần nhật ký rõ và vài mốc cốt truyện cứng); số vòng mô phỏng lớn khi bế quan dài (chạy luồng nền, hiện thanh tiến trình).

## Art, âm thanh và nguồn miễn phí

Phong cách thủy mặc, tối ưu chi phí cho một người làm: nền và giao diện thủy mặc (đẹp, rẻ, có bản sắc), nhân vật và quái là sprite đơn giản hoặc ảnh tĩnh kèm chuyển động đơn giản (di chuyển, rung, phát sáng) thay vì animation khung hình đầy đủ. Đây là hướng tạm, chốt lại sau khi thử vài mẫu thật.

| Hạng mục | Nguồn / công cụ | Lưu ý |
| --- | --- | --- |
| Nền, tranh, họa tiết | Open Access của bảo tàng (Met, Cleveland Museum of Art, Smithsonian), Wikimedia Commons | Ưu tiên CC0 hoặc public domain |
| Icon, UI, hiệu ứng | OpenGameArt, itch.io (lọc asset miễn phí) | CC-BY phải ghi công |
| Tự tạo bằng AI | ComfyUI chạy local với model/LoRA thủy mặc | Kiểm tra giấy phép thương mại của từng model; giữ một bộ prompt/seed chuẩn để đồng nhất phong cách |
| Chỉnh sửa | Krita, Inkscape | Tách nền, vẽ icon |
| Chuyển động | Unity 2D Animation | Chuyển động đơn giản |
| Font | Noto Serif, Be Vietnam Pro, kèm một font thư pháp cho tiêu đề | Thử hiển thị đủ dấu tiếng Việt |
| Âm thanh | Freesound, OpenGameArt, Free Music Archive | Nhạc cổ phong (cổ cầm, sáo trúc) |

Lập file `CREDITS.md` ngay từ đầu, ghi nguồn và giấy phép của từng asset.

## Lộ trình, ngân sách hiệu năng và rủi ro

Lộ trình đi qua 7 giai đoạn, trong đó hot-update được làm sớm vì sửa kiến trúc về sau rất tốn công.

&#91;embedded content: lộ trình · 7 giai đoạn\]

Hot-update đứng trước Vertical slice để mọi nội dung sau đó đều đi qua cơ chế gói dữ liệu.

**Ngân sách hiệu năng (đề xuất)**

- APK/AAB ban đầu dưới khoảng 100-150 MB; nội dung còn lại tải theo gói (theo bí cảnh, tông phái, âm thanh), không ép tải hết.
- Chiến đấu 5 người giữ ổn định 30 FPS ở mức hiệu ứng thấp, đo bằng Unity Profiler.

**Công cụ cân bằng:** chạy headless `Game.Core` hàng nghìn trận để kiểm tra DPS, độ sống sót, tốc độ tiến cảnh giới, lạm phát loot và pity; dùng Python hoặc Excel cho các bảng dữ liệu.

**Rủi ro chính**

| Rủi ro | Cách xử lý |
| --- | --- |
| Phình phạm vi | Chốt MVP; luyện đan, trận pháp và cảnh giới sau Kim Đan để bản cập nhật sau |
| Kinh tế game khi không có server | Mô phỏng sớm, có điểm tiêu thụ tài nguyên, pity |
| Hiệu năng máy yếu | Object pooling, sprite atlas, tùy chọn chất lượng hiệu ứng, test trên máy cũ |
| Bế quan dài tạo nhiều vòng mô phỏng | Vòng mô phỏng nhẹ, chạy luồng nền, hiện thanh tiến trình, tự ngắt khi có sự kiện lớn |
| Chính sách Google Play | Chỉ tải dữ liệu và asset; đọc lại chính sách; đi qua closed testing |
| Bản quyền tên và asset | Dùng tên chung của thể loại, lập `CREDITS.md`, kiểm tra giấy phép model |
| Tu luyện nhàm khi chỉ chờ tu vi | Xen kẽ lĩnh ngộ, bí cảnh, nhiệm vụ tông môn, ngao du |

**Câu hỏi còn mở**

- Tên cảnh giới cuối cùng và số cảnh giới sau Kim Đan (đề xuất 9 đại cảnh theo tên chung của thể loại, chưa chốt).
- Chốt phong cách thủy mặc sau khi thử vài mẫu thật.
- Tên và tính cách của 3 tông MVP (đề xuất: Thái Hư Kiếm Tông, Huyết Ma Cốc, Vạn Bảo Minh, chưa chốt); danh sách 5-6 hộ đạo giả và bot chủ chốt có tuyến truyện riêng.
- Kiếm tiền: để sau MVP, hướng dự kiến là quảng cáo (chưa chốt chi tiết).
- Cốt truyện: chưa có nội dung; nhân vật tự tạo hoàn toàn, thế giới là giả lập với tuyến truyện riêng cho từng hộ đạo giả và bot chủ chốt.
- Quy mô thế giới: số vùng bản đồ, số NPC, có thành thị và kinh tế NPC hay không (chưa xác định).
