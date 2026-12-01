---
title: Methods
description: What the ref of the search box can do.
---

```tsx
const box = useRef<Search>(null);

<Search ref={box} onSearch={find} />;

await box.current?.focus('shoes');
await box.current?.search();
```

| Method | |
| --- | --- |
| <span id="focus"></span>`focus(text = '')` | Replaces the text and focuses. Without an argument it clears the text. |
| <span id="blur"></span>`blur()` | Takes the focus away and keeps the text. |
| <span id="search"></span>`search()` | Runs the search, as the return key does. `onSearch()` is the same. |
| <span id="gettext"></span>`getText()` | The text in the box. |
| <span id="getinputref"></span>`getInputRef()` | The underlying TextInput. |
| `onFocus()` | Focuses and expands, keeping the text. |
| `onChangeText(text)` | Changes the text as if it had been typed. |
| `onDelete()` | Presses the clear button. |
| `onCancel()` | Presses Cancel. |
| `expandAnimation()` / `collapseAnimation()` | Expands or collapses without the callbacks. |
