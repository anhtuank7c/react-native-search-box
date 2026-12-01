// Builds the props reference, in English and Vietnamese, from one list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/content/docs');

/** [group, groupVi, [name, type, default, English, Vietnamese, added in 1.0][]] */
const GROUPS = [
  ['Text', 'Nội dung', [
    ['defaultValue', 'string', "''", 'Text shown on mount.', 'Chữ lúc mới hiện.'],
    ['value', 'string', '', 'Text of the box. The box follows it whenever it changes, and reports clearing through `onChangeText`.', 'Chữ trong ô. Ô đổi theo mỗi khi prop đổi, và báo việc xoá chữ qua `onChangeText`.', 1],
    ['placeholder', 'string', "'Search'", 'Shown while empty.', 'Hiện khi ô trống.'],
    ['cancelTitle', 'ReactNode', "'Cancel'", 'Title of the Cancel button.', 'Chữ trên nút Cancel.'],
    ['autoFocus', 'boolean', 'false', 'Focus on mount, and whenever it turns on.', 'Focus lúc mount, và mỗi khi prop chuyển sang true.'],
    ['editable', 'boolean', 'true', 'Whether the text can be changed.', 'Có cho sửa chữ không.'],
    ['blurOnSubmit', 'boolean', 'true', 'Blur on the return key.', 'Bỏ focus khi bấm phím return.'],
    ['returnKeyType', 'string', "'search'", 'As on TextInput.', 'Như TextInput.'],
    ['keyboardType', 'string', "'default'", 'As on TextInput.', 'Như TextInput.'],
    ['keyboardAppearance', "'default' | 'light' | 'dark'", "'default'", 'iOS keyboard color.', 'Màu bàn phím iOS.'],
    ['autoCapitalize', 'string', '', 'As on TextInput.', 'Như TextInput.'],
    ['selectionColor', 'string', '', 'Color of the cursor and the selection.', 'Màu con trỏ và vùng chọn.'],
    ['textInputProps', 'TextInputProps', '', 'Any other TextInput prop, such as `maxLength`.', 'Mọi prop khác của TextInput, ví dụ `maxLength`.', 1],
  ]],
  ['Behavior', 'Hành vi', [
    ['showCancelButton', 'boolean', 'true', 'Show Cancel while expanded.', 'Hiện nút Cancel khi ô mở.', 1],
    ['useClearButton', 'boolean', 'true', 'Show the clear (×) button.', 'Hiện nút xoá (×).'],
    ['keyboardShouldPersist', 'boolean', 'false', 'Keep the keyboard open on search and Cancel.', 'Giữ bàn phím khi tìm và khi bấm Cancel.'],
    ['collapseOnBlur', 'boolean', 'false', 'Collapse when the focus is lost. The text is kept.', 'Thu lại khi mất focus, chữ vẫn giữ.', 1],
    ['searchDelay', 'number', '', 'Run the search this many ms after typing stops.', 'Tự tìm sau khi ngừng gõ bấy nhiêu ms.', 1],
    ['animated', 'boolean', 'true', '`false` moves without animation.', '`false` để tắt animation.', 1],
    ['animationDuration', 'number', '200', 'Milliseconds.', 'Mili giây.', 1],
    ['placeholderAlign', "'center' | 'left'", "'center'", 'Where the icon and the placeholder rest.', 'Vị trí nghỉ của icon và placeholder.', 1],
    ['direction', "'ltr' | 'rtl'", "'ltr'", 'Mirrors the layout.', 'Lật bố cục.'],
  ]],
  ['Callbacks', 'Callback', [
    ['beforeFocus', '() => any', '', 'Before the box expands.', 'Trước khi ô mở.'],
    ['onFocus', '(text) => any', '', 'The box got the focus.', 'Ô nhận focus.'],
    ['afterFocus', '() => any', '', 'After `onFocus`.', 'Sau `onFocus`.'],
    ['beforeBlur', '() => any', '', 'Before `onBlur`.', 'Trước `onBlur`.', 1],
    ['onBlur', '(text) => any', '', 'The box lost the focus.', 'Ô mất focus.', 1],
    ['afterBlur', '() => any', '', 'After `onBlur`.', 'Sau `onBlur`.', 1],
    ['beforeSearch', '(text) => any', '', 'Before the keyboard closes.', 'Trước khi đóng bàn phím.'],
    ['onSearch', '(text) => any', '', 'Return key, `search()`, or `searchDelay`.', 'Phím return, `search()` hoặc `searchDelay`.'],
    ['afterSearch', '(text) => any', '', 'After `onSearch`.', 'Sau `onSearch`.'],
    ['onChangeText', '(text) => any', '', 'The user typed. With `value`, also when the text is cleared.', 'Người dùng gõ. Khi có `value`, gọi cả lúc chữ bị xoá.'],
    ['beforeDelete', '() => any', '', 'Before the clear button clears.', 'Trước khi nút xoá làm trống ô.'],
    ['onDelete', '() => any', '', 'The clear button was pressed.', 'Đã bấm nút xoá.'],
    ['afterDelete', '() => any', '', 'After `onDelete`.', 'Sau `onDelete`.'],
    ['beforeCancel', '() => any', '', 'Before Cancel clears and collapses.', 'Trước khi Cancel xoá chữ và thu ô.'],
    ['onCancel', '() => any', '', 'Cancel was pressed. Losing the focus does not call it.', 'Đã bấm Cancel. Mất focus không gọi hàm này.'],
    ['afterCancel', '() => any', '', 'After `onCancel`.', 'Sau `onCancel`.'],
    ['onEndEditing', '(text) => any', '', 'Editing ended.', 'Kết thúc sửa chữ.', 1],
    ['onLayout', '(event) => void', '', 'The box was laid out.', 'Ô vừa được layout.'],
  ]],
  ['Style', 'Giao diện', [
    ['backgroundColor', 'string', "'grey'", 'Background of the box.', 'Nền của ô.'],
    ['containerStyle', 'ViewStyle', '', 'Outer box: margin, flex, border. Its padding stays 5.', 'Khung ngoài: margin, flex, border. Padding giữ là 5.', 1],
    ['inputStyle', 'TextStyle', '', 'The input.', 'Ô nhập.'],
    ['inputHeight', 'number', '30', 'Falls back to `inputStyle.height`.', 'Nếu không có thì lấy `inputStyle.height`.'],
    ['inputBorderRadius', 'number', '5', 'Corner radius of the input.', 'Bo góc ô nhập.'],
    ['placeholderTextColor', 'string', "'grey'", 'Also colors the text, unless `inputStyle.color` is set.', 'Cũng là màu chữ, trừ khi có `inputStyle.color`.'],
    ['titleCancelColor', 'string', "'#fff'", 'Color of the Cancel title.', 'Màu chữ Cancel.'],
    ['tintColorSearch', 'string', "'grey'", 'Color of the default search icon.', 'Màu icon tìm mặc định.'],
    ['tintColorDelete', 'string', "'grey'", 'Color of the default clear icon.', 'Màu icon xoá mặc định.'],
    ['iconSearch', 'ReactElement', '', 'Replaces the search icon.', 'Thay icon tìm.'],
    ['iconDelete', 'ReactElement', '', 'Replaces the clear icon.', 'Thay icon xoá.'],
    ['cancelButtonWidth', 'number', 'measured', 'Room for Cancel. Measured from the title, at least 70.', 'Chỗ cho nút Cancel. Đo theo chữ, tối thiểu 70.'],
    ['cancelButtonStyle', 'TextStyle', '', 'View and text of Cancel. Prefer the next two.', 'Cả khung và chữ Cancel. Nên dùng hai prop dưới.'],
    ['cancelButtonViewStyle', 'ViewStyle', '', 'View of Cancel.', 'Khung nút Cancel.'],
    ['cancelButtonTextStyle', 'TextStyle', '', 'Text of Cancel.', 'Chữ nút Cancel.'],
    ['contentWidth', 'number', 'window', 'Width assumed until the first layout.', 'Bề rộng tạm tính trước lần layout đầu.'],
    ['middleWidth', 'number', 'half', 'Center assumed until the first layout.', 'Tâm tạm tính trước lần layout đầu.'],
  ]],
  ['Position', 'Vị trí', [
    ['searchIconCollapsedMargin', 'number', '25', 'Icon to center, collapsed.', 'Icon cách tâm, khi thu.'],
    ['searchIconExpandedMargin', 'number', '10', 'Icon to edge, expanded.', 'Icon cách mép, khi mở.'],
    ['placeholderCollapsedMargin', 'number', '15', 'Placeholder to center, collapsed. Half its width centers it.', 'Placeholder cách tâm, khi thu. Đặt bằng nửa bề rộng để vào giữa.'],
    ['placeholderExpandedMargin', 'number', '20', 'Text to edge, expanded.', 'Chữ cách mép, khi mở.'],
    ['positionRightDelete', 'number', '', 'Clear button to the trailing edge.', 'Nút xoá cách mép cuối.'],
  ]],
  ['Shadow', 'Đổ bóng', [
    ['shadowVisible', 'boolean', 'false', 'iOS and web.', 'iOS và web.'],
    ['shadowColor', 'string', "'#000'", '', ''],
    ['shadowRadius', 'number', '4', '', ''],
    ['shadowOffsetWidth', 'number', '0', '', ''],
    ['shadowOffsetHeightCollapsed', 'number', '2', '', ''],
    ['shadowOffsetHeightExpanded', 'number', '4', '', ''],
    ['shadowOpacityCollapsed', 'number', '0.12', '', ''],
    ['shadowOpacityExpanded', 'number', '0.24', '', ''],
  ]],
  ['Accessibility and testing', 'Trợ năng và kiểm thử', [
    ['maxFontSizeMultiplierForInput', 'number', '', 'Limits the system font scale of the input.', 'Giới hạn cỡ chữ hệ thống cho ô nhập.', 1],
    ['maxFontSizeMultiplierForCancel', 'number', '', 'The same for Cancel.', 'Tương tự cho nút Cancel.', 1],
    ['clearButtonAccessibilityLabel', 'string', "'Clear'", 'Read by screen readers.', 'Trình đọc màn hình đọc chữ này.', 1],
    ['testID', 'string', '', 'The box.', 'Khung ngoài.', 1],
    ['inputTestID', 'string', '', 'The input.', 'Ô nhập.', 1],
    ['searchIconTestID', 'string', '', 'The search icon.', 'Icon tìm.', 1],
    ['clearButtonTestID', 'string', '', 'The clear button.', 'Nút xoá.', 1],
    ['cancelButtonTestID', 'string', '', 'The Cancel button.', 'Nút Cancel.', 1],
  ]],
];

// The list and the types must name the same props.
const types = fs.readFileSync(path.resolve(docs, '../../../../src/types.ts'), 'utf8');
const body = types.slice(types.indexOf('interface SearchProps'), types.indexOf('interface SearchState'));
const declared = [...body.matchAll(/^ {2}(\w+)\?:/gm)].map((match) => match[1]);
const listed = GROUPS.flatMap(([, , props]) => props.map(([name]) => name));
const wrong = [...declared.filter((p) => !listed.includes(p)), ...listed.filter((p) => !declared.includes(p))];
if (wrong.length) throw new Error(`Props missing from the docs or from the types: ${wrong.join(', ')}`);

const code = (text) => (text ? `\`${text.replaceAll('|', '\\|')}\`` : '');
for (const [lang, dir] of [[0, docs], [1, path.join(docs, 'vi')]]) {
  const t = (en, vi) => [en, vi][lang];
  const file = path.join(dir, 'reference/props.md');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    `---
title: Props
description: ${t('Every prop of the search box.', 'Toàn bộ prop của ô tìm kiếm.')}
---

<!-- Generated by website/scripts/props.mjs. -->

${t('All props are optional. **New** marks what 1.0 added. Every `before*`, `on*` and `after*` callback may return a promise, and the next one waits for it.', 'Mọi prop đều không bắt buộc. **Mới** là prop có từ 1.0. Các callback `before*`, `on*`, `after*` có thể trả về promise, callback sau sẽ chờ.')}

${GROUPS.map(
  ([en, vi, props]) => `## ${t(en, vi)}

| Prop | ${t('Type', 'Kiểu')} | ${t('Default', 'Mặc định')} | |
| --- | --- | --- | --- |
${props
  .map(
    ([name, type, def, enText, viText, isNew]) =>
      `| <span id="${name.toLowerCase()}"></span>${code(name)} | ${code(type)} | ${code(def)} | ${isNew ? t('**New.** ', '**Mới.** ') : ''}${t(enText, viText)} |`,
  )
  .join('\n')}`,
).join('\n\n')}
`,
  );
}
console.log(`${listed.length} props`);
