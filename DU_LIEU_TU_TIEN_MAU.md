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

Trong lát cắt bế quan thử nghiệm, **loại** linh căn điều chỉnh thưởng tu vi
trên mức cơ bản 100: thiên 110%, song 105%, tam 100%, tứ 95%, ngũ 90%,
biến dị/chưa nhận diện 100%. Các hệ Kim–Mộc–Thủy–Hỏa–Thổ chưa ảnh hưởng.
Thưởng được ghi vào lượt khi bắt đầu; lượt cũ thiếu thông tin thưởng vẫn nhận
100 như trước. Đây là số mẫu trên client, chưa phải cân bằng chính thức hay
giao dịch được máy chủ xác thực.

Nhân vật mới chọn đúng số hệ trong màn tạo nhân vật; save lưu thêm mảng
`rootElements` với ID ngũ hành. Linh căn biến dị chưa gán hệ. Nhân vật cũ
chỉ có `rootCode` tiếp tục hiển thị **chưa xác định**, không tự gán hay sửa
save. Quy tắc hiện là bản thử và xác thực mới thực hiện trên client; cần
thiết kế lựa chọn cho nhân vật cũ và xác thực máy chủ trước khi phát hành.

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

- **Thanh Tâm Quyết** (`thanh_tam_quyet`): chủ tu nhập môn, bản thử cộng 5%
  tu vi bế quan sau hệ số linh căn, làm tròn số nguyên. Cần chốt nguồn nhận và
  cân bằng; hiệu ứng hiện tính trên client.
- **Thanh Phong Kiếm** (`thanh_phong_kiem`): chiến kỹ đơn thể dự kiến; chưa chốt hệ, sát thương,
  tiêu hao linh lực hoặc hồi chiêu.
- **Lưu Vân Bộ** (`luu_van_bo`): thân pháp dự kiến hỗ trợ sinh tồn; chưa chốt cơ chế né tránh.

Không tự gán các hệ này cho nhân vật hoặc coi là kỹ năng đã học. Trước khi
triển khai cần thống nhất số liệu, quy tắc, luồng nhận và xác thực máy chủ.
Danh mục xem trước trong `src/lib/techniques.js` chưa được ghi vào save.
