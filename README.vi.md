# react-native-search-box

[English](https://github.com/anhtuank7c/react-native-search-box/blob/master/README.md) | **Tiếng Việt**

Thanh tìm kiếm kiểu iOS có animation cho React Native. Không dependency, không code native. Chạy trên iOS, Android và web, có sẵn kiểu TypeScript.

**[Tài liệu có demo chạy thật và code chép được ngay →](https://anhtuank7c.github.io/react-native-search-box/vi/)**

<table>
  <tr>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/vi/examples/basic/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/basic.png" width="250" alt="Lọc danh sách"><br><b>Lọc danh sách</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/vi/examples/live-search/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/live-search.png" width="250" alt="Tìm trực tiếp"><br><b>Tìm trực tiếp</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/vi/examples/contacts/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/contacts.png" width="250" alt="Danh bạ"><br><b>Danh bạ</b></a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/vi/examples/recent/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/recent.png" width="250" alt="Tìm kiếm gần đây"><br><b>Tìm kiếm gần đây</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/vi/examples/header/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/header.png" width="250" alt="Trong header"><br><b>Trong header</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/vi/examples/themed/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/themed.png" width="250" alt="Giao diện riêng"><br><b>Giao diện riêng</b></a></td>
  </tr>
</table>

Còn có: [playground](https://anhtuank7c.github.io/react-native-search-box/vi/examples/playground/), [hide on scroll](https://anhtuank7c.github.io/react-native-search-box/vi/examples/hide-on-scroll/), [minimal](https://anhtuank7c.github.io/react-native-search-box/vi/examples/minimal/), [right to left](https://anhtuank7c.github.io/react-native-search-box/vi/examples/rtl/).

## Cài đặt

```bash
npm install react-native-search-box
```

Chạy trong Expo Go, không cần link. React 16.8 và React Native 0.60 trở lên.

## Cách dùng

```tsx
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import Search from 'react-native-search-box';

const cities = ['Berlin', 'Hà Nội', 'Paris', 'Tokyo'];

export default function App() {
  const [query, setQuery] = useState('');

  return (
    <View style={{ flex: 1 }}>
      <Search value={query} onChangeText={setQuery} />
      <FlatList
        data={cities.filter((city) => city.toLowerCase().includes(query.toLowerCase()))}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <Text style={{ padding: 16 }}>{item}</Text>}
        keyExtractor={(city) => city}
      />
    </View>
  );
}
```

### Tìm khi ngừng gõ

```tsx
<Search searchDelay={350} onSearch={async (text) => setResults(await api.search(text))} />
```

### Căn trái, không Cancel, không animation

```tsx
<Search placeholderAlign="left" showCancelButton={false} animated={false} />
```

### Nằm trong một hàng

```tsx
<View style={{ flexDirection: 'row' }}>
  <Avatar />
  <Search containerStyle={{ flex: 1 }} />
</View>
```

### Điều khiển qua ref

```tsx
const box = useRef<Search>(null);

await box.current?.focus('shoes');
await box.current?.search();
```

## API

| Nhóm | Props |
| --- | --- |
| Nội dung | `value` `defaultValue` `placeholder` `cancelTitle` `autoFocus` `editable` `textInputProps` |
| Hành vi | `searchDelay` `showCancelButton` `useClearButton` `collapseOnBlur` `keyboardShouldPersist` `placeholderAlign` `animated` `animationDuration` `direction` |
| Callback | `onChangeText` `onSearch` `onFocus` `onBlur` `onDelete` `onCancel` (kèm `before*` / `after*`) |
| Giao diện | `containerStyle` `inputStyle` `inputHeight` `backgroundColor` `iconSearch` `iconDelete` … |
| Kiểm thử | `testID` `inputTestID` `cancelButtonTestID` `clearButtonTestID` |

Tra cứu đầy đủ: [props](https://anhtuank7c.github.io/react-native-search-box/vi/reference/props/), [method](https://anhtuank7c.github.io/react-native-search-box/vi/reference/methods/).

## Nâng cấp từ 0.0.20

Prop, giá trị mặc định và method của ref được giữ nguyên. Một vài hành vi thay đổi, xem [hướng dẫn nâng cấp](https://anhtuank7c.github.io/react-native-search-box/vi/guides/migration/) và [changelog](https://github.com/anhtuank7c/react-native-search-box/blob/master/CHANGELOG.md).

## Trợ giúp

[Xử lý sự cố](https://anhtuank7c.github.io/react-native-search-box/vi/guides/troubleshooting/) · [Đóng góp](https://github.com/anhtuank7c/react-native-search-box/blob/master/CONTRIBUTING.md) · [Bảo mật](https://github.com/anhtuank7c/react-native-search-box/blob/master/SECURITY.md)

## Giấy phép

[MIT](https://github.com/anhtuank7c/react-native-search-box/blob/master/LICENSE)
