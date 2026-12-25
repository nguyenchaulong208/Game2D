# Kế hoạch phát triển Game Tiên Hiệp 2D

> **25/12/2026 — Làm lại dự án:** theo yêu cầu, giữ cả hai GDD và toàn bộ SQL; đã gỡ mã, kiểm thử và script prototype cũ. Khung mới có giao diện xác thực, tạo/chọn nhân vật và bản đồ Phaser xem trước, chưa có gameplay. Nội dung lịch sử bên dưới chỉ để tham khảo, không phản ánh tính năng hiện tại. Định hướng, các mâu thuẫn và thứ tự làm lại xem `KE_HOACH_LAM_LAI.md`.
>
> **Quyết định cảnh giới:** áp dụng cấu trúc asset gồm 16 đại cảnh, mỗi cảnh 9 tầng; GDD web đã được cập nhật. Ngưỡng tu vi và chuyển đổi dữ liệu cũ chưa được chốt hoặc thực hiện.

> Tài liệu làm việc chung để chọn việc tiếp theo, theo dõi kết quả và điều chỉnh phạm vi. Cập nhật sau mỗi thay đổi đáng kể. Ngày rà soát: 07/12/2026.

## 1. Mục tiêu dự án

Xây dựng **webgame online** tu tiên 2D phong cách pixel tiên hiệp mềm mại, trong đó người chơi tạo nhân vật, tu luyện trong động phủ, khám phá thế giới, tìm tài nguyên, phát triển công pháp và tham gia các sự kiện. Trước mắt phát triển và kiểm thử bản web trên máy tính và điện thoại; khả năng đóng gói Android và cập nhật nội dung tiếp tục được xem xét trong các giai đoạn sau.

**Quyết định hiện tại:** Đây là webgame online theo tài khoản. Tạm thời chưa có tương tác giữa người chơi theo thời gian thực; hoạt động và đồng hồ thiên địa dừng khi người chơi đăng xuất. Các tính năng tương tác khác và cách xử lý khi chuyển tab hoặc mất kết nối sẽ được thiết kế riêng, không mặc định giống đăng xuất.

**Vòng chơi đầu tiên:** Tạo nhân vật → Vào động phủ → Bế quan nhận tu vi → Đột phá → Khám phá địa điểm → Thu thập tài nguyên → Trở về tiếp tục tu luyện.

**Công nghệ đang chạy:** Vite + JavaScript; Phaser 3 cho cảnh động phủ, HTML/CSS cho bản đồ và các màn hình thông tin; Supabase cho tài khoản và dữ liệu lưu hiện tại. Đây là mô tả mã nguồn hiện tại, không phải cam kết thiết kế cuối cùng cho mọi nền tảng.

## 2. Quy ước theo dõi

- `[x]` Đã có trong mã nguồn. Không đồng nghĩa đã kiểm thử đầy đủ hoặc đã phát hành.
- `[~]` Đã có một phần, là bản thử nghiệm, hoặc còn việc kiểm thử / thiết kế.
- `[ ]` Chưa thực hiện.
- Mỗi hạng mục nên có kết quả người chơi nhận được và tiêu chí kiểm tra; không đánh dấu hoàn thành chỉ vì build thành công.
- Công việc thực hiện trên bản sao dự án, cập nhật lên nhánh `working`; chủ dự án tự kiểm tra và merge vào `main`. Khi có thay đổi trên `working`, lấy bản mới và giữ lại công việc hiện có trước khi cập nhật.
- Mỗi lần kết thúc một bước: cập nhật trạng thái, ngày, commit và nội dung kiểm tra tại mục 8; đưa hạn chế chưa kiểm tra vào mục 7.
- Duy trì checklist thế giới mô phỏng ở mục 2.1 và các việc chi tiết ở mục 6; sau mỗi bước cập nhật kết quả, kiểm thử, giới hạn và quyết định còn mở. Ý tưởng chưa được duyệt không tự trở thành luật game.

### 2.1. Checklist tổng quan thế giới mô phỏng

Danh sách định hướng để không bỏ sót; thứ tự và phạm vi triển khai tiếp tục được thống nhất theo từng giai đoạn.

- [~] **Nhân vật:** tạo/chọn nhân vật, chủng tộc, thiên phú, huyết mạch, linh căn, ngộ tính, bảng thông tin; quy tắc hiệu ứng và save có thẩm quyền còn thiếu.
- [~] **Tu luyện:** bế quan, tu vi, cảnh giới và đột phá bản thử; cần chốt công thức, phần thưởng, điều kiện, cân bằng và xử lý thời gian.
- [ ] **Công pháp và kỹ năng:** bí tịch, lĩnh ngộ, chủ tu, chiến kỹ, thần thông, thân pháp, cấp và ô lắp.
- [~] **Vật phẩm và trang bị:** danh mục/túi đồ và kiếm thử; còn nguồn nhận, tiêu hao, trang bị tổng quát, phẩm chất, hiệu ứng và giao dịch.
- [~] **Chiến đấu và sinh vật:** có U Ảnh Thú và trận tự động thử trong Yêu Lâm; chỉ số/phần thưởng, kỹ năng, AI, cân bằng và xác thực còn thiếu.
- [~] **Thế giới và địa điểm:** bản đồ, động phủ và hoạt động thử; còn cảnh khám phá, di chuyển, thu thập, bí cảnh và mở khóa.
- [ ] **Mô phỏng thế giới:** thời gian thiên địa, chu kỳ, NPC, hành vi, quan hệ, sự kiện và tính liên tục; cần chốt phạm vi và quy tắc online.
- [ ] **Xã hội và tiến trình:** tông môn, NPC, nhiệm vụ, danh vọng, kinh tế, chế tạo, luyện đan và trao đổi; xác định thứ tự ưu tiên.
- [ ] **Vòng đời tu sĩ:** thọ nguyên, kiếp nạn, tử vong và luân hồi; xác định có đưa vào MVP và tác động tới save hay không.
- [~] **Tài khoản và dữ liệu:** Supabase/save bản thử; cần xác thực phía máy chủ, quyền truy cập, chống ghi trùng, xung đột, migration và khôi phục.
- [ ] **Trải nghiệm và phát hành:** giao diện/chạm desktop–điện thoại, tiếp cận, hiệu năng, âm thanh, giấy phép asset, Android và kiểm thử thiết bị thực.
- [~] **Nguồn UI tham khảo:** đã khảo sát NES.css, Uiverse và một số gói UI trên itch.io. Chưa chọn/tải/tích hợp; cần xác minh giấy phép từng asset, đặc biệt quyền đưa file vào repository công khai. Game UI Database cấm dùng nội dung cho tạo asset bằng AI.
- [~] **Giao diện pixel:** dùng font Fusion Pixel có kiểm tra bộ ký tự tiếng Việt và đồng bộ khung/nút HTML + chữ Phaser. Cần rà soát trực quan từng màn, kích thước/độ tương phản và thao tác chạm.
- [~] **Tạo hình và nền pixel:** dùng phiên bản giảm độ phân giải nearest-neighbor của ảnh nhân vật và ảnh động phủ hiện có; giữ nguyên file gốc. Đây là xử lý thử, chưa phải sprite pixel vẽ tay, cần kiểm tra chất lượng và quyền ảnh nguồn trước phát hành.
- [ ] **Cân bằng và vận hành:** dữ liệu cấu hình, kiểm tra tham chiếu, đo trải nghiệm, nội dung thử, phiên bản, theo dõi lỗi và quy trình phát hành.

## 3. Hiện trạng được xác định từ mã nguồn

| Hạng mục | Trạng thái | Thực tế và giới hạn |
| --- | --- | --- |
| Tài khoản và nhân vật | [~] | Có đăng nhập, tạo/chọn nhân vật và dữ liệu nhân vật; cần kiểm thử lại toàn bộ luồng. |
| Lưu tiến trình | [~] | Có lưu theo tài khoản qua Supabase, kiểm tra phiên và revision; cần kiểm thử xử lý mất kết nối và xung đột phiên. |
| Bản đồ | [~] | Có bảy địa điểm và tương tác bản đồ; phần lớn chưa có cảnh riêng. |
| Động phủ | [~] | Có di chuyển ngang, điểm tương tác, tủ đồ và quay về bản đồ; cần kiểm tra hiển thị và thao tác trên trình duyệt/màn hình nhỏ. |
| Bế quan | [~] | Bản thử 10 giây, có ảnh nhân vật ngồi, chuyển động nhẹ và thông báo phần thưởng; không phải chuỗi hoạt họa từng khung hình. |
| Tu vi và đột phá | [~] | Có ngưỡng, thanh tiến độ, bảng điều kiện và đột phá thủ công; thông số, chi phí và tỉ lệ 100% hiện là bản thử nghiệm. |
| Ẩn tên tương tác | [~] | Động phủ ẩn chữ theo khoảng cách ngang và hiện lại khi đi xa; cần kiểm tra thực tế khả năng tương tác. |
| Sửa lỗi Phaser | [~] | Đã import Phaser trong các scene và build thành công; cần xác nhận trong trình duyệt sau khi cập nhật game. |
| Khám phá/ngao du | [~] | Có hoạt động thử theo thời gian trên bản đồ; chưa phải hành trình và hệ sự kiện đầy đủ. |
| Chiến đấu, công pháp, tông môn, thế giới sống | [ ] | Có ý tưởng trong GDD; chưa xem là tính năng hoàn chỉnh. |

**Lưu ý:** `README.md` và GDD hiện có thông tin lịch sử có thể không còn khớp mã nguồn. Tài liệu này mô tả hiện trạng theo lần rà soát nêu trên; xác nhận lại khi bắt đầu từng việc.

## 4. Các quyết định cần thống nhất

| Vấn đề | Tài liệu cũ / bản đang chạy | Quyết định cần chốt |
| --- | --- | --- |
| Nền tảng và engine | GDD cũ chọn Unity 2D, Android offline; bản hiện tại là web dùng Phaser 3 + Vite. | Tiếp tục lấy bản web Phaser làm nền trước mắt; xác định cách đóng gói Android ở giai đoạn riêng. Nếu đổi engine, lập kế hoạch chuyển đổi trước khi thực hiện. |
| Online và lưu tài khoản | GDD cũ mô tả game offline; website hiện dùng Supabase và cần kết nối để lưu. | **Đã chốt: website là webgame online.** Thiết kế lưu theo tài khoản, xử lý mất kết nối và xung đột phiên; không mặc định áp dụng yêu cầu offline-first của GDD cũ. |
| Đột phá | GDD đề xuất tự lên bậc nhỏ, qua đại cảnh có vật phẩm và xác suất; bản thử hiện đột phá thủ công, tiêu tu vi và 100% thành công. | Chốt quy tắc chính thức, chi phí, cách xử lý thất bại và cân bằng trước khi thay bản thử. |
| Thời gian | GDD yêu cầu đồng hồ thiên địa chỉ chạy khi chơi; bản thử có bộ đếm 10 giây. | **Đã chốt tạm thời: dừng hoạt động và đồng hồ khi đăng xuất.** Kiểm tra thống nhất giữa các màn, khi đăng xuất/đăng nhập lại; thiết kế riêng cách xử lý chuyển tab và mất kết nối. |
| Phần thưởng | Bế quan thử cho tu vi và linh thảo; GDD phân biệt tu luyện và thu thập qua ngao du. | Quyết định nguồn linh thảo chính thức và cân bằng để mỗi hoạt động có mục đích riêng. |
| Phạm vi MVP | GDD dự kiến tới Kim Đan, nhiều hệ thống và nội dung. | Giữ đây là mục tiêu dài hơn; chốt lát cắt chơi được nhỏ trước, sau đó đánh giá lại khối lượng MVP. |

## 5. Lộ trình và tiêu chí hoàn thành

### Giai đoạn 0 — Ổn định phiên bản hiện tại

**Mục tiêu:** người chơi vào được game và hoàn thành vòng bế quan thử mà không mất tiến trình.

- [ ] Kiểm tra lỗi `Phaser is not defined` sau khi cập nhật phiên bản: tải trang → đăng nhập → chọn nhân vật → vào động phủ; ghi lại lỗi nếu còn.
- [ ] Chạy thử trên trình duyệt desktop và điện thoại: màn hình dọc/ngang, thao tác chạm, chữ không che nhân vật; kiểm tra việc ẩn/hiện tên và tương tác khi tên ẩn.
- [ ] Kiểm tra từ bế quan đến đột phá: tu vi chưa đủ / vừa đủ / dư, phần thưởng, tủ đồ, điều kiện và trạng thái tối đa.
- [ ] Kiểm tra chuyển động phủ ↔ bản đồ, tải lại trang, chuyển tab và lỗi mạng khi đang lưu; xác nhận không nhận thưởng hai lần hoặc mất dữ liệu.
- [ ] Rà soát các điểm bất nhất ở mục 4; cập nhật README để khớp thực tế sau khi xác minh.

**Hoàn thành khi:** có kết quả kiểm thử theo từng luồng, lỗi chặn chơi được sửa, các hạn chế còn lại được ghi rõ. Không cần mở rộng tính năng trước khi luồng cơ bản ổn định.

### Giai đoạn 1 — Hoàn thiện vòng tu luyện đầu tiên

- [~] Thanh tu vi và bảng đột phá: đã có bản đầu, cần kiểm thử giao diện, số liệu và giới hạn cảnh giới.
- [ ] Thống nhất quy tắc tu luyện/đột phá ở mục 4; cập nhật bảng điều kiện theo quy tắc được duyệt.
- [~] Bế quan: thêm bảng thời gian và phần thưởng dự kiến trước khi bắt đầu; kết quả hiển thị sau khi hoàn thành. Đã có lưu trạng thái rời/quay lại; chưa kiểm thử các luồng này.
- [~] Thêm hiệu ứng đột phá: đã có ánh sáng, vòng linh khí và thông báo sau khi lưu thành công; bảng đột phá cho biết tu vi còn thiếu. Chưa kiểm tra giao diện trực tiếp.
- [ ] Tủ đồ và tài nguyên hiển thị số lượng đúng sau khi nhận thưởng và mở lại game.

**Hoàn thành khi:** người chơi hiểu cách kiếm tu vi, biết lúc nào có thể đột phá và thấy tiến trình được lưu chính xác.

### Giai đoạn 2 — Khám phá địa điểm đầu tiên

- [~] Yêu Lâm mở từ Luyện Khí tầng 6 theo địa điểm hiện có; có cảnh Phaser thử và lối về bản đồ/động phủ.
- [~] Cảnh 2D dựng bằng hình khối pixel và sprite sẵn có; có nhiều lớp rừng, chạm di chuyển ngang, điểm Linh Thảo, nút thu thập và thanh tiến độ. Chưa có nhãn tự ẩn hoặc rà soát desktop/điện thoại.
- [~] Thu thập thử: 10 giây, +1 Linh Thảo, có trạng thái và nhật ký; tiếp tục giữ phần thưởng ngao du cũ đối với lượt đã bắt đầu. Thông số chưa chốt, chưa kiểm thử và chưa xác thực máy chủ.
- [ ] Chốt thời lượng, giới hạn và nguồn thưởng thu thập; tạo cảnh và tương tác khám phá.
- [ ] Quay về động phủ, kiểm tra vật phẩm và tiến trình được lưu.

**Hoàn thành khi:** chơi trọn vòng động phủ → khám phá → nhận tài nguyên → trở về mà không mất hoặc nhân đôi phần thưởng.

### Giai đoạn 3 — Nền tảng nội dung và save

- [ ] Tách dữ liệu cảnh giới, vật phẩm, địa điểm và phần thưởng ra cấu hình có ID ổn định; kiểm tra dữ liệu và tham chiếu.
- [ ] Định nghĩa phiên bản save/nội dung, migration và cách xử lý phiên bản không tương thích; sao lưu và phục hồi có kiểm thử.
- [ ] Hoàn thiện lưu theo tài khoản, xử lý mất kết nối, thử lưu lại và xung đột phiên; kiểm tra phân quyền và bảo vệ dữ liệu.
- [ ] Thiết kế thử manifest, phiên bản gói và xác thực dữ liệu/asset cho webgame online; xác định cách thông báo khi tải nội dung thất bại.

**Hoàn thành khi:** thêm một địa điểm/vật phẩm thử qua dữ liệu, có quy trình cập nhật/khôi phục đã kiểm thử và không làm hỏng save cũ.

### Giai đoạn 4 — Chiến đấu và công pháp thử nghiệm

- [ ] Thiết kế chỉ số, một kẻ địch, một trận auto cơ bản và kết quả thắng/thua.
- [ ] Thêm một công pháp, trang bị thử và bảng phần thưởng; kiểm tra tương tác giữa chỉ số và cảnh giới.
- [ ] Thử một bí cảnh nhỏ hoặc một trận trong khu khám phá; đo và điều chỉnh nhịp chơi.

**Hoàn thành khi:** người chơi chuẩn bị → chiến đấu → nhận kết quả → tiếp tục chơi; có số liệu thử để cân bằng.

### Giai đoạn 5 — Mở rộng nội dung MVP

- [ ] Mở rộng tới Kim Đan theo quy tắc được chốt; rà soát mức tăng và nội dung ở mỗi giai đoạn.
- [ ] Thiết kế tông môn, NPC, nhiệm vụ và kỳ ngộ theo thứ tự ưu tiên sau khi vòng chơi cơ bản ổn định.
- [ ] Triển khai bí cảnh, công pháp, trang bị và hệ phần thưởng theo dữ liệu; thống nhất số lượng thực tế trước khi sản xuất hàng loạt.
- [ ] Thử đồng hồ thiên địa, sự kiện thế giới, thọ nguyên và luân hồi theo từng lát cắt nhỏ; xác nhận quy tắc trước khi tích hợp.

**Hoàn thành khi:** phạm vi MVP được chốt và toàn bộ luồng thuộc phạm vi đó đã được kiểm thử; không tự coi toàn bộ ý tưởng GDD là đã triển khai.

### Giai đoạn 6 — Android và chuẩn bị phát hành

- [ ] Chọn phương án đóng gói Phaser web cho Android nếu triển khai Android, sau khi xác định kết nối mạng, cập nhật nội dung và thiết bị mục tiêu.
- [ ] Kiểm thử hiệu năng, bộ nhớ, màn hình, âm thanh, lưu/khôi phục khi app xuống nền và không có mạng.
- [ ] Kiểm tra bản quyền asset, nguồn ghi công và yêu cầu phát hành thực tế tại thời điểm triển khai.
- [ ] Tạo bản APK thử nghiệm; sau kiểm thử và quyết định phát hành, chuẩn bị AAB nếu cần.

**Hoàn thành khi:** có bản thử trên thiết bị thực, danh sách lỗi và quy trình phát hành được xác nhận.

## 6. Việc ưu tiên tiếp theo

**Cập nhật làm việc:** tiếp tục kiểm thử khi bổ sung tính năng. Người dùng đã xác nhận các thao tác game đã thử hoạt động đúng; chưa có bảng kết quả chi tiết cho toàn bộ giai đoạn 0. Các mục chưa được xác nhận vẫn để mở.

**Bước 0.1 — Kiểm thử lỗi Phaser và vòng chơi hiện có.**

1. Cập nhật bản có commit sửa import Phaser vào môi trường thử, đăng nhập và vào động phủ.
2. Thử bế quan, xem thanh tu vi, đột phá khi đủ và khi chưa đủ; kiểm tra hiển thị trên desktop và điện thoại.
3. Thử rời động phủ, quay lại và tải lại trang để kiểm tra trạng thái/lưu.
4. Ghi lại kết quả, lỗi và phiên bản; sửa lỗi chặn chơi trước khi bắt đầu giai đoạn tiếp theo.

**Kết quả kiểm tra ban đầu (07/12/2026):** build thành công; 4 kiểm thử logic tự động đạt: điều kiện đột phá, tu vi dư, chuyển đại cảnh/giới hạn và phần thưởng bế quan. Chưa kiểm tra được luồng đăng nhập, hiển thị, tương tác hoặc lưu Supabase trong trình duyệt: môi trường kiểm thử chưa khởi chạy được trình duyệt cục bộ. Giai đoạn 0 vẫn đang thực hiện. Chạy lại kiểm thử bằng `npm test`.

**Kết quả bàn giao còn lại:** bảng kiểm giao diện và lưu thực tế đạt/chưa đạt kèm lỗi cụ thể, và bản sửa nếu phát hiện lỗi. Khi người dùng đã thử, ghi phản hồi vào nhật ký dưới đây.

### Hướng tiếp theo — Linh căn → tu luyện → công pháp/kỹ năng

Thứ tự đề xuất, không tự xem các thông số là quyết định chính thức. Thiết kế và kiểm thử một lát cắt nhỏ trước khi mở rộng nội dung.

1. **Linh căn:** chốt mô hình và dữ liệu ngũ hành, sau đó thiết kế cách tạo, hiển thị và lưu tương thích nhân vật cũ.
   - [~] Có dữ liệu mẫu tiên hiệp trong `DU_LIEU_TU_TIEN_MAU.md` và `src/lib/cultivation-content.js`: ngũ hành, loại linh căn, chủng tộc, thiên phú, huyết mạch; hiệu ứng chưa được áp dụng.
   - [~] Nhân vật mới có thể chọn đúng số hệ ngũ hành theo loại và lưu `rootElements`; biến dị và nhân vật cũ vẫn chưa xác định. Đã có kiểm thử logic; cần kiểm thử tạo/tải trong trình duyệt, và xác thực phía máy chủ.
   - [~] Lựa chọn một lần cho nhân vật cũ: người dùng đã chạy `supabase/manual-migrations/002_legacy_spiritual_roots.sql`. API đã từ chối số hệ sai, hệ trùng và hệ không hợp lệ mà không tạo bản ghi; chưa kiểm tra chọn hợp lệ, chọn lặp hay thao tác trên giao diện. Biến dị chưa hỗ trợ. Save JSON và linh căn nhân vật mới vẫn do client ghi.
   - [~] Hồ sơ trước khi vào thế giới và bảng nhân vật dùng cùng quy tắc đọc hệ mới/cũ; không tự thay dữ liệu cũ. Có kiểm thử logic nhưng chưa kiểm thử giao diện và mất kết nối đầy đủ.
   - [ ] Thống nhất ý nghĩa loại linh căn hiện có (thiên, song, tam, tứ, ngũ và biến dị), số hệ, cách chọn/ngẫu nhiên và quy tắc hiếm.
   - [ ] Quyết định biểu diễn Kim, Mộc, Thủy, Hỏa, Thổ; hệ biến dị và mức tương hợp có dùng ngay hay để sau.
   - [ ] Định nghĩa ID ổn định, xác thực, hiển thị và migration cho save cũ. Không tự suy đoán hệ từ loại linh căn đã lưu; thống nhất cách xử lý nhân vật cũ trước khi cập nhật.
   - [ ] Thiết kế kiểm thử tạo mới, tải lại, dữ liệu thiếu/không hợp lệ và hiển thị trên điện thoại.
2. **Tu luyện:** thống nhất luật chơi trước khi thay số thử hiện tại.
   - [~] Bế quan mẫu có thưởng theo loại linh căn, hiển thị trước khi bắt đầu và ghi cố định theo lượt; lượt cũ thiếu thông tin giữ mức 100. Hệ số là bản thử, chưa xác thực máy chủ hay kiểm thử toàn luồng mạng.
   - [ ] Chốt thời gian, tốc độ, nguồn tu vi, ảnh hưởng linh căn/công pháp, và phần thưởng Linh Thảo.
   - [ ] Chốt đột phá bậc nhỏ/đại cảnh, chi phí, điều kiện, khả năng thất bại, tu vi dư và giới hạn.
   - [~] Khi lưu thất bại, game về sảnh; sảnh chặn vào game và tạo nhân vật cho đến khi tải lại dữ liệu tài khoản. Bản đồ cũng tạm dừng đồng hồ. Chưa kiểm thử mất mạng hoặc phản hồi lưu không chắc chắn trên trình duyệt; dữ liệu đang hiển thị có thể chưa được máy chủ xác nhận.
   - [ ] Thiết kế dừng khi đăng xuất; quy định riêng khi chuyển tab, mất mạng, tải lại và nhiều phiên. Kiểm tra không mất hoặc nhân đôi thưởng.
   - [ ] Thiết kế tính toán, xác thực và ghi nhận tiến trình phía máy chủ trước khi dùng làm cơ chế online chính thức.
3. **Công pháp và kỹ năng:** bắt đầu bằng một chủ tu, sau đó mới thử chiến kỹ.
   - [~] Có danh mục ID mẫu và mục xem trước trong bảng nhân vật; chưa cấp, học, lắp, lưu hoặc áp dụng hiệu ứng.
   - [~] Migration 003 đã được người dùng chạy; API thử nhận, lĩnh ngộ, lắp/tháo và đọc lại đạt. Chủ tu thử cộng 5% bế quan trên client; chưa kiểm thử toàn bộ giao diện và lượt bế quan thực tế, ngọc giản chưa thuộc túi đồ tổng quát.
   - [ ] Chốt khái niệm bí tịch, học/lĩnh ngộ, điều kiện, có tiêu hao bí tịch hay không và các ô lắp.
   - [ ] Thiết kế một chủ tu mẫu; thử học, lắp/tháo và thể hiện tác động tu luyện sau khi chốt công thức.
   - [ ] Thiết kế một chiến kỹ, linh lực, thời gian hồi và một trận thử; chưa coi 10 ô dự kiến trong giao diện là tính năng đã mở.
   - [ ] Quy định lưu, xác thực phía máy chủ, chống nhận/học trùng và xử lý xung đột.

**Nền cần hoàn thiện song song:**

- [~] Chỉ số chiến đấu thử: có công thức client theo cảnh giới và kiếm +12; cần chốt cân bằng, định nghĩa chỉ số hiện tại/tối đa và chuyển tính toán có thẩm quyền sang máy chủ trước khi có chiến đấu thật.
- [~] Thanh Trúc Kiếm: API thử cấp một lần, trang bị/tháo và đọc lại đã thử với tài khoản thử; giao diện trong canvas và bố cục điện thoại còn cần xác nhận. Kiếm hiện lưu riêng, chưa phải hệ trang bị tổng quát.
- [ ] Kiểm tra phân quyền và bảo vệ toàn bộ tiến trình: save JSON hiện vẫn cho client ghi. Có RPC riêng cho kiếm không làm toàn bộ save an toàn; thiết kế migration và kiểm thử trước khi thay đổi quyền.
- [ ] Hoàn thiện quy trình migration: lưu SQL trong `supabase/manual-migrations/`, sao lưu, người dùng chạy trên project thử và xác nhận kết quả; kiểm tra tái tạo database mới trước phát hành.
- [ ] Quyết định cách tổ chức mã quy tắc thử ở client so với dữ liệu máy chủ, tránh hai nguồn chân lý khi tích hợp.

## 7. Rủi ro và việc cần theo dõi

- Bản build thành công chưa chứng minh hoạt động đúng trên trình duyệt hoặc điện thoại.
- Webgame cần xử lý mất kết nối rõ ràng, tránh mất tiến trình và kiểm tra việc khôi phục phiên sau khi kết nối lại.
- GDD cũ và bản prototype khác nhau về engine, đột phá và phần thưởng; cần tránh áp dụng ngầm một trong hai như quyết định cuối cùng.
- Mã và nội dung hai nhánh có thể thay đổi song song; kiểm tra lịch sử và giữ thay đổi của người dùng trước mỗi lần cập nhật.
- Ngưỡng, thời lượng, phần thưởng, hình ảnh và hoạt ảnh hiện là bản thử; cần đo trải nghiệm, cân bằng và thống nhất bản quyền trước khi phát hành.

Tạm thời chưa triển khai tương tác thời gian thực giữa người chơi và không tính tiến trình sau khi đăng xuất. Khi thay đổi định hướng, cập nhật kế hoạch và thiết kế lưu/đồng hồ trước khi triển khai.

## 8. Nhật ký tiến trình

| Ngày | Nội dung | Trạng thái / kiểm tra | Phiên bản |
| --- | --- | --- | --- |
| 09/12/2026 | Thêm U Ảnh Thú và trận tự động thử tại Yêu Lâm. | Chạm ma thú hoặc nút khiêu chiến; sinh lực chỉ tồn tại trong trận, có thắng/thua và rút lui về bản đồ; không có chiến lợi phẩm hay mất đồ. Dùng chỉ số nền client, chưa áp dụng kiếm/công pháp, chưa lưu hoặc xác thực trận; chưa build/kiểm thử theo yêu cầu. | Chưa commit |
| 09/12/2026 | Mở rộng cảnh Yêu Lâm theo phản hồi quá đơn giản. | Thêm rừng nhiều lớp, trăng, sương, bia đá và linh hỏa trang trí; nhân vật đi ngang tới Linh Thảo và có thanh tiến độ. Đồ họa là hình khối dựng bằng mã, chưa có chiến đấu/sự kiện; theo yêu cầu chưa chạy build hay kiểm thử trực quan. | Chưa commit |
| 09/12/2026 | Tạo cảnh Phaser thử cho U Minh Yêu Lâm, vào từ bản đồ và thu thập Linh Thảo. | Cảnh hình khối pixel, nhân vật đứng, điểm/nút thu thập và lối về; tương thích lượt thu thập/ngao du forest cũ. Theo yêu cầu chưa chạy build hay kiểm thử; chưa có di chuyển, chiến đấu, kiểm tra giao diện hoặc xác thực phần thưởng máy chủ. | Chưa commit |
| 09/12/2026 | Chuẩn bị công cụ thủ công đưa một nhân vật thử lên Kim Đan bậc 4/4 theo yêu cầu. | `supabase/manual-migrations/DEBUG_max_level_character.sql` chỉ chỉnh nhân vật theo user ID và character ID; cần sao lưu, đóng phiên và người dùng tự chạy. Chưa chạy SQL hoặc kiểm thử; không dùng cho dữ liệu phát hành. | Chưa commit |
| 09/12/2026 | Bắt đầu giai đoạn khám phá với hoạt động thu thập Linh Thảo thử ở Yêu Lâm. | Chọn Yêu Lâm trên bản đồ rồi dùng nút thu thập; 10 giây nhận 1 Linh Thảo, giữ lượt ngao du cũ. Theo yêu cầu chưa chạy kiểm thử/build; chưa có cảnh riêng, chưa kiểm tra lưu hoặc xác thực phần thưởng máy chủ. | Chưa commit |
| 09/12/2026 | Chặn vào lại game và tạo nhân vật sau lỗi lưu trong cùng phiên dữ liệu. | Build và 24 kiểm thử logic hiện có đạt; chưa có kiểm thử tự động cho sảnh hoặc thử mất mạng thực tế. Khi tải lại, trạng thái được đọc từ máy chủ; chưa bảo đảm chống mất/nhân thưởng. | Chưa commit |
| 09/12/2026 | Dừng tiến trình bản đồ khi lưu thất bại và yêu cầu tải lại. | Build và 24 kiểm thử logic hiện có đạt; chưa có kiểm thử tự động cho lỗi lưu này hoặc kiểm thử mất mạng thực tế. Không bảo đảm chống mất/nhân thưởng, chưa thay cơ chế xác thực máy chủ. | Chưa commit |
| 07/12/2026 | Động phủ, bế quan, hình nhân vật ngồi và ẩn tên tương tác. | Đã có bản thử; chưa ghi nhận kết quả kiểm thử trình duyệt đầy đủ. | `95e7065`, `b0e6db7`, `c9335c5` trên `working` |
| 07/12/2026 | Thanh tu vi, bảng điều kiện đột phá. | Build và kiểm tra logic ngưỡng cơ bản đạt; chưa kiểm tra giao diện trực tiếp. | `96a6aa5` trên `working` |
| 07/12/2026 | Import Phaser trong các scene sau báo lỗi. | Build đạt; cần người dùng / kiểm thử xác nhận vào động phủ được. | `6816388` trên `working` |
| 07/12/2026 | Tạo kế hoạch và đối chiếu mã nguồn, GDD. | Đã lập lộ trình; trạng thái là đánh giá ban đầu, cần cập nhật theo kết quả kiểm thử. | Xem commit chứa tài liệu này |

| 07/12/2026 | Xác nhận website là webgame online. | Đã cập nhật định hướng game online. | Xem commit chứa cập nhật này |
| 07/12/2026 | Chốt tạm thời phạm vi online. | Chưa có tương tác thời gian thực giữa người chơi; hoạt động và đồng hồ dừng khi đăng xuất. | Xem commit chứa cập nhật này |
| 07/12/2026 | Bắt đầu giai đoạn 0: kiểm thử logic tu luyện. | Build và 4 kiểm thử tự động đạt; kiểm thử trình duyệt/tài khoản/lưu còn chờ. | Xem commit chứa cập nhật này |
| 07/12/2026 | Tạm hoãn kiểm thử theo yêu cầu; bổ sung hiệu ứng đột phá. | Đã có hiệu ứng và thông báo sau khi lưu thành công; chưa kiểm tra trực tiếp. | Xem commit chứa cập nhật này |
| 07/12/2026 | Bổ sung bảng bế quan trước khi bắt đầu và thống nhất thông số thưởng. | Đã triển khai; theo yêu cầu tạm bỏ qua kiểm thử. | Xem commit chứa cập nhật này |

| 07/12/2026 | Chuyển hình ảnh game sang phong cách pixel tiên hiệp mềm mại theo yêu cầu. | Đã thay ảnh nền bản đồ, động phủ, chân dung và nhân vật; tạo hình đứng/ngồi vẫn dùng chuyển động đơn giản, chưa có spritesheet hoạt họa. Tạm bỏ qua kiểm thử theo yêu cầu. | Xem commit chứa cập nhật này |
| 07/12/2026 | Thêm hoạt ảnh đi 4 khung hình cho hai tạo hình trong động phủ. | Nhân vật đứng khi dừng, phát chu kỳ bước khi di chuyển và đổi tư thế khi bế quan; kiểm thử tạm hoãn theo yêu cầu. | Xem commit chứa cập nhật này |
| 07/12/2026 | Bắt đầu hệ thống vật phẩm và túi đồ có biểu tượng pixel Linh Thảo. | Đọc số lượng từ dữ liệu nhân vật hiện có; hiển thị ô, số lượng và chi tiết; kiểm thử tạm hoãn theo yêu cầu. | Xem commit chứa cập nhật này |

| 07/12/2026 | Đổi thông tin túi đồ sang tooltip. | Rê chuột để xem; chạm để xem/ẩn trên màn hình cảm ứng. Chưa kiểm thử theo yêu cầu. | Xem commit chứa cập nhật này |

| 07/12/2026 | Thiết kế tám nhóm vật phẩm, bổ sung danh mục mẫu có hình và lọc túi đồ. | Dữ liệu hiển thị; công dụng, cấp thưởng và giao dịch chưa triển khai. Kiểm thử tạm hoãn theo yêu cầu. | Xem commit chứa cập nhật này |

| 07/12/2026 | Thử Thanh Trúc Kiếm với bảng Supabase riêng và nút trong tủ đồ. | Người dùng đã chạy migration; thử API nhận một lần, trang bị/tháo và đọc lại đạt trên tài khoản thử. Build và 11 kiểm thử logic đạt; chưa kiểm thử thao tác canvas trực tiếp. Công kích +12 chỉ hiển thị trong bảng kiếm, chưa áp dụng vào hệ chỉ số/chiến đấu. Save JSON cũ vẫn do client ghi. | Chưa commit |

| 07/12/2026 | Tạo chỉ số chiến đấu nền thử nghiệm theo cảnh giới. | Công thức tính trên client trong `src/lib/combat-stats.js`; bảng nhân vật cộng kiếm khi đọc được trạng thái trang bị. Ngũ hành chưa xác định, chưa có trận đấu hay xác thực chỉ số trên máy chủ. | Chưa commit |
| 07/12/2026 | Bảng nhân vật và xác nhận thử nghiệm. | Đã thêm hình nhân vật, ô trang bị/công pháp dự kiến và bảng chỉ số; người dùng xác nhận các thao tác đã thử hoạt động đúng. Cần ghi kết quả chi tiết cho các luồng chưa kiểm tra và kiểm thử màn hình nhỏ. | Chưa commit |
| 07/12/2026 | Định hướng tiếp theo: linh căn → tu luyện → công pháp/kỹ năng. | Đã bổ sung câu hỏi thiết kế, lưu/migration, xác thực và tiêu chí kiểm thử ở mục 6; chưa chốt quy tắc chi tiết. | Chưa commit |
| 07/12/2026 | Bổ sung dữ liệu tu tiên mẫu cho chủng tộc, huyết mạch, thiên phú và linh căn. | Danh mục mẫu giữ ID hiện có; chưa thay save, chưa gán ngũ hành cho nhân vật cũ hoặc áp dụng hiệu ứng. | Chưa commit |
| 07/12/2026 | Cho nhân vật mới chọn hệ linh căn ngũ hành. | Chọn đúng số hệ theo loại, lưu bổ sung trong save; nhân vật cũ và biến dị chưa xác định. Xác thực client, chưa kiểm tra tạo/tải trên trình duyệt hay xác thực máy chủ. | Chưa commit |
| 07/12/2026 | Bổ sung checklist thế giới mô phỏng và chuẩn bị lựa chọn linh căn cho nhân vật cũ. | SQL 002 và giao diện đã chuẩn bị; chưa áp dụng SQL hay kiểm thử luồng trên Supabase. Các hệ thống thế giới mở là danh sách định hướng, chưa chốt toàn bộ phạm vi. | Chưa commit |
| 07/12/2026 | Kiểm tra migration linh căn cũ trên Supabase thử nghiệm. | Người dùng xác nhận đã chạy SQL 002; API đọc được bảng và từ chối ba trường hợp không hợp lệ, không tự chọn hệ cho Lâm Vân. Màn tạo nhân vật hiển thị ô chọn hệ; chưa kiểm tra chọn hợp lệ/lưu lại và giao diện chọn một lần. | Chưa commit |
| 07/12/2026 | Điều chỉnh bố cục động phủ màn hình dọc theo ảnh phản hồi. | Đưa cảnh lên gần phần đầu và tách thanh tu vi khỏi các nút; cần kiểm tra lại trên thiết bị thật và nhiều kích thước. | Chưa commit |
| 07/12/2026 | Rà soát hiển thị bằng UI UX Pro Max; điều chỉnh canvas theo tỷ lệ vùng nhìn, vùng an toàn và nút ở bản đồ/bảng nhân vật. | Build và 18 kiểm thử logic đạt; đã xem ảnh động phủ tại một kích thước trình duyệt. Chưa kiểm thử đủ mọi màn, xoay thiết bị, kích thước điện thoại hay toàn bộ tương tác Phaser. | Chưa commit |
| 07/12/2026 | Thống nhất hướng pixel tiên hiệp: giữ Phaser/canvas cho cảnh chơi, HTML/CSS cho bảng thông tin. | Lượt đầu đồng bộ khung, nút và trạng thái tương tác; chưa hoàn tất Art Bible, font pixel tiếng Việt, tài nguyên mới hoặc rà soát trực quan toàn bộ màn hình. | Chưa commit |
| 07/12/2026 | Điều chỉnh các nút và khung chính theo chất liệu ngọc/viền kim loại. | Đã thay kiểu nút ở đăng nhập, sảnh, bản đồ, bảng nhân vật và nút Phaser dùng chung; build và 18 kiểm thử logic đạt. Các hộp thoại Phaser, asset nút chuyên dụng và kiểm thử trực quan nhiều màn hình vẫn cần hoàn thiện. | Chưa commit |
| 07/12/2026 | Giảm độ thô thanh đầu động phủ theo phản hồi. | Nút màn dọc gọn và bớt viền, chữ Phaser được vẽ ở độ phân giải cao hơn; build và 18 kiểm thử logic đạt. Cần người dùng kiểm tra lại độ nét và bố cục trên màn hình thực tế. | Chưa commit |
| 07/12/2026 | Thiết kế lại HUD động phủ theo phản hồi. | Thay hai nút chữ nhật lớn bằng cụm biểu tượng có nhãn, bố trí lại tên/cảnh giới/thanh tu vi. Cần kiểm tra trực quan và chạm trên nhiều kích thước, ký tự biểu tượng có thể phụ thuộc font thiết bị. | Chưa commit |
| 07/12/2026 | Tủ đồ mở kèm thông tin nhân vật; bỏ chữ dưới biểu tượng HUD. | Tủ đồ hiển thị danh sách vật phẩm trong bảng nhân vật và có lối vào túi đồ chi tiết; build và 18 kiểm thử logic đạt. Chưa kiểm thử thao tác trực tiếp trong canvas, biểu tượng cần rà soát khả năng nhận biết. | Chưa commit |
| 07/12/2026 | Đưa Thanh Trúc Kiếm vào danh sách vật phẩm. | Kiếm sở hữu từ Supabase hiển thị trong nhóm trang bị và bảng nhân vật; chọn ô kiếm để trang bị/tháo. Build và 18 kiểm thử logic đạt; chưa kiểm thử trực tiếp tooltip/chạm trong canvas. | Chưa commit |
| 07/12/2026 | Thử khung nhật ký chung và nền phủ kín trong các cảnh chơi hiện có. | Bản đồ và động phủ dùng nhật ký thu gọn được; nhật ký chỉ lưu trong phiên, chưa phải chat người chơi. Cần kiểm thử giao diện/chạm, thông báo và độ che khuất tại nhiều màn hình. | Chưa commit |
| 07/12/2026 | Thử HUD chân dung và dấu tương tác trong động phủ. | Bỏ dải nền trên, dùng chân dung và thanh tu vi gọn; thay chữ nổi bằng biểu tượng, rê chuột hiện tên. Build và 18 kiểm thử logic đạt; cần kiểm tra khả năng nhận biết/chạm trên điện thoại và hiển thị font biểu tượng. | Chưa commit |
| 07/12/2026 | Chuyển lối vào túi đồ từ tủ trong cảnh lên HUD. | Biểu tượng HUD mở bảng nhân vật kèm túi đồ; chiếc tủ vẫn nằm trong ảnh nền cũ, cần thay nền khi có asset phù hợp. Chưa kiểm tra chạm thực tế. | Chưa commit |
| 07/12/2026 | Thay nền động phủ bằng ảnh hồ/cây hoa người dùng cung cấp. | Dùng một lớp ảnh phủ cảnh, màn dọc cắt hai mép; đã đặt lại vị trí thử. Cần kiểm tra trực quan/chạm và xác minh nguồn, giấy phép trước phát hành; ảnh không cùng phong cách pixel với nhân vật hiện tại. | Chưa commit |
| 07/12/2026 | Đồng bộ hiển thị hệ linh căn trong hồ sơ và bảng nhân vật. | Dùng chung quy tắc đọc dữ liệu mới/cũ, không tự gán hệ; build và 19 kiểm thử logic đạt. Chưa thử chọn hệ cũ hợp lệ, chọn lặp, giao diện và mất kết nối. | Chưa commit |
| 07/12/2026 | Thử vòng tu luyện liên kết loại linh căn. | Bế quan giữ thưởng cố định theo lượt, hiển thị dự kiến và tương thích lượt cũ; hệ số và thưởng Linh Thảo chưa phải quyết định cuối. Cần kiểm thử UI, quay lại/tải lại, mất mạng, xung đột và xác thực máy chủ. | Chưa commit |
| 07/12/2026 | Tạo danh mục xem trước công pháp mẫu. | Có Thanh Tâm Quyết, Thanh Phong Kiếm, Lưu Vân Bộ và kiểm thử dữ liệu; chưa có luồng nhận/học/lắp hay hiệu ứng. | Chưa commit |
| 07/12/2026 | Chuẩn bị vòng Thanh Tâm Quyết và migration 003. | Có giao diện/RPC thử nhận một lần, lĩnh ngộ tiêu hao và lắp/tháo; chưa chạy migration hay kiểm thử API thực tế, chưa áp dụng hiệu ứng tu luyện. | Chưa commit |
| 07/12/2026 | Nối hiệu ứng bế quan thử của Thanh Tâm Quyết. | Client cộng 5% khi đã học/lắp, cố định thưởng theo lượt; cần chạy migration 003, thử luồng thực tế, mất mạng và chuyển tính toán có thẩm quyền sang máy chủ. | Chưa commit |
| 07/12/2026 | Kiểm tra API Thanh Tâm Quyết trên Supabase thử nghiệm. | Migration 003 đã chạy; kiểm tra nhận và học lặp, lắp/tháo, đọc lại và từ chối nhân vật không tồn tại đạt. Lâm Vân đã học, hiện tháo chủ tu; chưa thử toàn vòng giao diện/bế quan và mất mạng. | Chưa commit |
| 07/12/2026 | Hiển thị công pháp đã học trong túi đồ. | Đọc trạng thái Supabase và hiển thị công pháp đã học ở nhóm Công pháp, kể cả chưa lắp; ngọc giản chưa lĩnh ngộ ở nhóm Bí tịch. Build và 24 kiểm thử logic đạt; cần thử trực tiếp giao diện và các trường hợp lỗi mạng. | Chưa commit |
| 07/12/2026 | Nối vật phẩm công pháp tới bảng quản lý. | Chọn ngọc giản/công pháp trong túi đồ chi tiết để mở phần lĩnh ngộ/lắp; cần kiểm tra trực tiếp thao tác chuột, chạm và điều hướng trở lại. | Chưa commit |
| 09/12/2026 | Chuyển chữ và khung UI sang hướng pixel kiểu NES. | Dùng Fusion Pixel OFL, đã kiểm tra 102 ký tự tiếng Việt chọn mẫu; build và 24 kiểm thử logic đạt, đã xem màn đăng nhập. Chưa kiểm tra đủ các màn/kích thước; nền động phủ do người dùng cung cấp chưa phải pixel art. | Chưa commit |
