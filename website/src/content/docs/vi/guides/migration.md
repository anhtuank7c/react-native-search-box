---
title: Nâng cấp từ 0.0.20
description: Những gì thay đổi khi lên 1.0.
---

Cách import, prop, giá trị mặc định và method của ref giữ nguyên. Đa số app chỉ cần đổi số phiên bản. Các hành vi khác đi:

| | 0.0.20 | 1.0 |
| --- | --- | --- |
| `onChangeText` | Trễ 200 ms | Ngay lập tức |
| `onDelete` | Trễ 200 ms | Ngay lập tức |
| Bấm icon tìm | Callback focus chạy hai lần | Một lần |
| Layout thay đổi | Thu ô và đóng bàn phím | Chỉ đổi kích thước |
| `value` | Bị bỏ qua | Được theo. Xoá chữ sẽ gọi `onChangeText` |
| Chữ khi ô thu | Nằm giữa | Sát mép đầu |
| Nút xoá khi ô thu | Ẩn | Hiện nếu có chữ |
| `cancelTitle` dài | Bị cắt | Tự đo, trừ khi đặt `cancelButtonWidth` |
| Bề rộng | Phình theo nội dung khi nằm trong row | Do khung cha quyết định |
| `direction="rtl"` | Icon tìm nằm bên trái | Được lật |
| `propTypes` | Package `prop-types` | Kiểu TypeScript |
| `ref.refs.input_keyword` | String ref | `ref.getInputRef()` |
