---
title: Xử lý sự cố
description: Giải đáp câu hỏi thường gặp.
---

## Thanh tab nhảy hoặc để lại khoảng trắng khi mở bàn phím

Đó là do Android đổi kích thước cửa sổ, không phải do ô tìm kiếm. Với React Navigation, đặt `tabBarHideOnKeyboard: true`. Với Expo, `"softwareKeyboardLayoutMode": "pan"` trong `app.json` giữ layout đứng yên.

## Lần chạm đầu vào kết quả chỉ đóng bàn phím

Đặt `keyboardShouldPersistTaps="handled"` trên danh sách.

## Ô không có bề rộng khi nằm trong row

Cho ô chiếm phần còn lại bằng `containerStyle={{ flex: 1 }}`. Xem [Trong header](/react-native-search-box/vi/examples/header/).

## Xử lý lỗi tìm kiếm thế nào?

Bắt lỗi trong `onSearch` rồi render trạng thái lỗi. Xem [Tìm trực tiếp](/react-native-search-box/vi/examples/live-search/).

## Ẩn ô khi cuộn thế nào?

Xem [Ẩn khi cuộn](/react-native-search-box/vi/examples/hide-on-scroll/).

## Placeholder dài không nằm giữa

Đặt `placeholderCollapsedMargin` bằng nửa bề rộng của nó, `searchIconCollapsedMargin` lớn hơn 10. Hoặc dùng `placeholderAlign="left"`.

## Có dùng native driver không?

Có, cho nút xoá. Bề rộng và padding là thuộc tính layout, React Native không animate native được.

## Viết test thế nào?

Dùng `inputTestID`, `cancelButtonTestID`, `clearButtonTestID`, và truyền `animated={false}` khi test.
