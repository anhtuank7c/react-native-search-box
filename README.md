# react-native-search-box

**English** | [Tiếng Việt](https://github.com/anhtuank7c/react-native-search-box/blob/master/README.vi.md)

An animated, iOS-style search bar for React Native. No dependencies, no native code. iOS, Android and web, with TypeScript types.

**[Documentation with live demos and copyable code →](https://anhtuank7c.github.io/react-native-search-box/)**

<table>
  <tr>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/examples/basic/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/basic.png" width="250" alt="Filter a list"><br><b>Filter a list</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/examples/live-search/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/live-search.png" width="250" alt="Live search"><br><b>Live search</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/examples/contacts/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/contacts.png" width="250" alt="Contacts"><br><b>Contacts</b></a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/examples/recent/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/recent.png" width="250" alt="Recent searches"><br><b>Recent searches</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/examples/header/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/header.png" width="250" alt="In a header"><br><b>In a header</b></a></td>
    <td align="center"><a href="https://anhtuank7c.github.io/react-native-search-box/examples/themed/"><img src="https://raw.githubusercontent.com/anhtuank7c/react-native-search-box/master/docs/demo/themed.png" width="250" alt="Themed"><br><b>Themed</b></a></td>
  </tr>
</table>

Also: [playground](https://anhtuank7c.github.io/react-native-search-box/examples/playground/), [hide on scroll](https://anhtuank7c.github.io/react-native-search-box/examples/hide-on-scroll/), [minimal](https://anhtuank7c.github.io/react-native-search-box/examples/minimal/), [right to left](https://anhtuank7c.github.io/react-native-search-box/examples/rtl/).

## Installation

```bash
npm install react-native-search-box
```

Works in Expo Go, needs no linking. React 16.8 and React Native 0.60 or later.

## Usage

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

### Search when typing stops

```tsx
<Search searchDelay={350} onSearch={async (text) => setResults(await api.search(text))} />
```

### Left aligned, without Cancel or animation

```tsx
<Search placeholderAlign="left" showCancelButton={false} animated={false} />
```

### In a row

```tsx
<View style={{ flexDirection: 'row' }}>
  <Avatar />
  <Search containerStyle={{ flex: 1 }} />
</View>
```

### Control it through a ref

```tsx
const box = useRef<Search>(null);

await box.current?.focus('shoes');
await box.current?.search();
```

## API

| Group | Props |
| --- | --- |
| Text | `value` `defaultValue` `placeholder` `cancelTitle` `autoFocus` `editable` `textInputProps` |
| Behavior | `searchDelay` `showCancelButton` `useClearButton` `collapseOnBlur` `keyboardShouldPersist` `placeholderAlign` `animated` `animationDuration` `direction` |
| Callback | `onChangeText` `onSearch` `onFocus` `onBlur` `onDelete` `onCancel` (with `before*` / `after*`) |
| Style | `containerStyle` `inputStyle` `inputHeight` `backgroundColor` `iconSearch` `iconDelete` … |
| Testing | `testID` `inputTestID` `cancelButtonTestID` `clearButtonTestID` |

Full reference: [props](https://anhtuank7c.github.io/react-native-search-box/reference/props/), [methods](https://anhtuank7c.github.io/react-native-search-box/reference/methods/).

## Upgrading from 0.0.20

Props, defaults and ref methods are kept. A few behaviors changed, see [Migration](https://anhtuank7c.github.io/react-native-search-box/guides/migration/) and the [changelog](https://github.com/anhtuank7c/react-native-search-box/blob/master/CHANGELOG.md).

## Help

[Troubleshooting](https://anhtuank7c.github.io/react-native-search-box/guides/troubleshooting/) · [Contributing](https://github.com/anhtuank7c/react-native-search-box/blob/master/CONTRIBUTING.md) · [Security](https://github.com/anhtuank7c/react-native-search-box/blob/master/SECURITY.md)

## License

[MIT](https://github.com/anhtuank7c/react-native-search-box/blob/master/LICENSE)
