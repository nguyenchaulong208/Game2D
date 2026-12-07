# Dữ liệu tu tiên mẫu

Bộ mẫu phục vụ phát triển webgame, không phải luật cân bằng đã chốt. Dữ liệu
tham chiếu trong `src/lib/cultivation-content.js` **không tự cấp hay áp dụng
hiệu ứng**. Các ID đang dùng trong save được giữ nguyên.

## Ngũ hành và linh căn

| ID | Hệ | Hướng chủ đề |
| --- | --- | --- |
| `kim` | Kim | Sắc bén, kiên định |
| `moc` | Mộc | Sinh trưởng, hồi phục |
| `thuy` | Thủy | Nhu hòa, thích ứng |
| `hoa` | Hỏa | Bộc phát, nhiệt lực |
| `tho` | Thổ | Vững chắc, phòng hộ |

Linh căn mẫu: thiên một hệ, song hai hệ, tam ba hệ, tứ bốn hệ, ngũ năm hệ.
Biến dị là trường hợp riêng chưa chốt số hệ hay danh sách hệ. Nhãn ngũ hành
hiện chỉ là chủ đề, chưa quy định sát thương, tương khắc hay tốc độ tu luyện.

Save hiện chỉ lưu `rootCode` chỉ loại linh căn; **không có thông tin xác định
từng hệ**. Không thể suy ra nhân vật cũ có hệ nào. Trước khi lưu các hệ cần
chốt cách tạo cho nhân vật mới, lựa chọn hoặc gán cho nhân vật cũ, xác thực
phía máy chủ và migration không làm mất dữ liệu.

## Chủng tộc và thiên phú mẫu

| ID tộc | Tộc | Thiên phú mẫu | Hướng dự kiến |
| --- | --- | --- | --- |
| `human` | Nhân tộc | `bach_nghe` — Bách Nghệ | Hỗ trợ lĩnh ngộ công pháp sơ cấp |
| `beast` | Yêu tộc | `da_tinh` — Dã Tính | Hỗ trợ hồi phục sau khi thắng yêu thú |
| `spirit` | Linh tộc | `cam_linh` — Cảm Linh | Hỗ trợ gặp kỳ ngộ linh vật |

Đây là thiên phú gắn với chủng tộc theo giao diện hiện tại. Trường `talent`
trong save hiện là **ngộ tính dạng số**, không phải ID thiên phú; không đổi
nghĩa trường này. Điều kiện và lượng hiệu ứng chưa chốt.

## Huyết mạch mẫu

| ID | Tên | Chủng tộc | Hướng dự kiến |
| --- | --- | --- | --- |
| `common` | Phổ thông | Mọi tộc | Không có hiệu ứng đặc biệt |
| `sword` | Huyền Kiếm | Nhân tộc | Sau thức tỉnh, hỗ trợ kiếm đạo |
| `fox` | Thanh Hồ | Yêu tộc | Sau thức tỉnh, hỗ trợ thân pháp hoặc cảm nhận |
| `wood` | Mộc Linh | Linh tộc | Sau thức tỉnh, hỗ trợ sinh trưởng hoặc hồi phục |

Trạng thái thức tỉnh thực tế, điều kiện, cấp và chỉ số chưa triển khai. Chữ
“chưa thức tỉnh” trên giao diện hiện chỉ là nhãn; không suy ra save đã có
trường trạng thái.

## Định hướng tu luyện và công pháp mẫu

- **Thanh Tâm Quyết:** chủ tu nhập môn, dự kiến giúp ổn định tâm cảnh và hỗ
  trợ hấp thu linh khí. Chưa chốt ID lưu, nguồn nhận hay hiệu ứng.
- **Thanh Phong Kiếm:** chiến kỹ đơn thể dự kiến; chưa chốt hệ, sát thương,
  tiêu hao linh lực hoặc hồi chiêu.
- **Lưu Vân Bộ:** thân pháp dự kiến hỗ trợ sinh tồn; chưa chốt cơ chế né tránh.

Không tự gán các hệ này cho nhân vật hoặc coi là kỹ năng đã học. Trước khi
triển khai cần thống nhất số liệu, quy tắc, luồng nhận và xác thực máy chủ.
