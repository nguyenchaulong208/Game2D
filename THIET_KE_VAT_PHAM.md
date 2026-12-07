# Thiết kế hệ thống vật phẩm

> Định hướng cho webgame online, bản thiết kế thử nghiệm ngày 07/12/2026. Danh mục mẫu không tự cấp vật phẩm và không đồng nghĩa các chức năng đã được triển khai.

## Nguyên tắc

- Vật phẩm có ID ổn định, hình, tên, nhóm, phẩm chất và mô tả. Dữ liệu nhân vật chỉ lưu các vật phẩm đang sở hữu, tương thích `inventory.linh_thao` hiện có.
- Túi đồ hiển thị hình và số lượng; rê chuột hoặc chạm để xem thông tin, có bộ lọc nhóm. Không hiển thị vật phẩm chưa sở hữu.
- Những vật phẩm không còn định nghĩa vẫn giữ nguyên trong save; hiển thị biểu tượng dự phòng và thông tin chưa xác định.
- Các thao tác tiêu hao, cấp thưởng, trang bị, học kỹ năng và giao dịch cần được thiết kế xác thực ở máy chủ trước khi triển khai; danh mục hiện tại chỉ phục vụ hiển thị.
- Giá, công thức, cách rơi, chỉ số, tỷ lệ và điều kiện sử dụng chưa được chốt. Không suy ra rằng mọi vật phẩm đều có thể mua/bán, giao dịch hoặc cộng dồn.

## Danh mục mẫu

| Nhóm | Vật phẩm | ID | Vai trò dự kiến |
| --- | --- | --- | --- |
| Tiền tệ | Linh Thạch | `linh_thach` | Giao dịch, nâng cấp; kinh tế và lưu tiền tệ cần thiết kế thêm. |
| Nguyên liệu | Linh Thảo | `linh_thao` | Nguyên liệu; hiện đã có phần thưởng bế quan thử nghiệm. |
| Nguyên liệu | Yêu Đan | `yeu_dan` | Nguyên liệu nhiệm vụ/chế tạo. |
| Nguyên liệu | Linh Quặng | `linh_quang` | Nguyên liệu chế tạo/nâng cấp. |
| Đan dược | Hồi Linh Đan | `hoi_linh_dan` | Dự kiến hồi linh lực; chưa có hiệu ứng. |
| Đan dược | Tụ Khí Đan | `tu_khi_dan` | Dự kiến hỗ trợ tu luyện; chưa có hiệu ứng. |
| Bí tịch | Ngọc Giản Thanh Vân | `ngoc_gian_thanh_van` | Dự kiến dùng lĩnh ngộ công pháp; chưa học được. |
| Trang bị | Thanh Trúc Kiếm | `thanh_truc_kiem` | Vũ khí nhập môn; chưa có chỉ số/trang bị. |
| Trang bị | Thanh Vân Pháp Bào | `thanh_van_phap_bao` | Pháp bào nhập môn; chưa có chỉ số/trang bị. |
| Pháp bảo | Hồ Lô Dưỡng Linh | `ho_lo_duong_linh` | Dự kiến hỗ trợ linh lực; chưa có hiệu ứng. |
| Vật phẩm nhiệm vụ | Sơn Môn Lệnh | `son_mon_lenh` | Dự kiến liên quan nhiệm vụ tông môn. |
| Vật phẩm đặc biệt | Bí Cảnh Lệnh | `bi_canh_lenh` | Dự kiến dùng tham gia bí cảnh. |
| Vật phẩm đặc biệt | Bùa Hộ Bảo | `bua_ho_bao` | Dự kiến bảo vệ vật phẩm trong thử thách. |

## Phát triển tiếp

1. Thống nhất nguồn nhận, công dụng, phẩm chất, giới hạn cộng dồn và quy tắc giao dịch cho từng vật phẩm.
2. Tách vật phẩm xếp chồng khỏi trang bị có thuộc tính riêng, xây phiên bản save và migration phù hợp; tránh xóa dữ liệu cũ.
3. Làm luồng cấp thưởng/tiêu hao có xác thực, chống ghi trùng và xử lý lỗi/xung đột phiên.
4. Triển khai một kiếm mẫu: nhận, trang bị/tháo, cộng chỉ số và hiển thị thay đổi; sau đó đến đan dược, bí tịch và pháp bảo.
5. Khi có nguồn nhận, bổ sung icon, phần thưởng, thông báo và quy tắc phù hợp cho từng nội dung; tiếp tục ghi nhận quyết định trong kế hoạch dự án.
