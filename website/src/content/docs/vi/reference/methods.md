---
title: Method
description: Những gì ref của ô tìm kiếm làm được.
---

```tsx
const box = useRef<Search>(null);

<Search ref={box} onSearch={find} />;

await box.current?.focus('giày');
await box.current?.search();
```

| Method | |
| --- | --- |
| <span id="focus"></span>`focus(text = '')` | Thay chữ rồi focus. Không truyền gì thì xoá chữ. |
| <span id="blur"></span>`blur()` | Bỏ focus, giữ chữ. |
| <span id="search"></span>`search()` | Chạy tìm kiếm như phím return. `onSearch()` giống hệt. |
| <span id="gettext"></span>`getText()` | Chữ đang có trong ô. |
| <span id="getinputref"></span>`getInputRef()` | TextInput bên trong. |
| `onFocus()` | Focus và mở ô, giữ chữ. |
| `onChangeText(text)` | Đổi chữ như người dùng gõ. |
| `onDelete()` | Như bấm nút xoá. |
| `onCancel()` | Như bấm Cancel. |
| `expandAnimation()` / `collapseAnimation()` | Mở hoặc thu ô mà không gọi callback. |
