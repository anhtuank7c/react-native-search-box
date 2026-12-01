// Builds the example pages and the gallery, in English and Vietnamese, from one list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/content/docs');
const BASE = '/react-native-search-box';

/** Texts are [English, Vietnamese]. */
const EXAMPLES = [
  {
    id: 'playground',
    title: ['Playground', 'Sân thử'],
    summary: [
      'Change the options and watch the box, its code and its events.',
      'Đổi tuỳ chọn và xem ngay ô tìm kiếm, đoạn code và các sự kiện.',
    ],
    steps: [
      [
        'Pick values. The dark panel shows the JSX that gives exactly the box above it.',
        'Focus, type, search, clear and cancel. The last four events are listed under the code.',
        'Set `animationDuration` to 1500 to see what moves.',
      ],
      [
        'Chọn giá trị. Khung tối hiện đúng đoạn JSX tạo ra ô tìm kiếm phía trên.',
        'Focus, gõ, tìm, xoá, huỷ. Bốn sự kiện gần nhất hiện dưới đoạn code.',
        'Đặt `animationDuration` là 1500 để thấy rõ phần nào chuyển động.',
      ],
    ],
    uses: ['showCancelButton', 'placeholderAlign', 'animated', 'animationDuration', 'direction', 'collapseOnBlur'],
  },
  {
    id: 'basic',
    title: ['Filter a list', 'Lọc danh sách'],
    summary: [
      'Typing filters a local list, clearing restores it. “ha noi” finds “Hà Nội”.',
      'Gõ để lọc danh sách có sẵn, xoá để hiện lại. Gõ “ha noi” vẫn ra “Hà Nội”.',
    ],
    steps: [
      [
        '`onChangeText` stores the query; the list is filtered while rendering.',
        'Without `value` the clear and Cancel buttons do not call `onChangeText`, so `onDelete` and `onCancel` reset the query.',
        '`keyboardShouldPersistTaps="handled"` on the list lets a row take the first tap.',
      ],
      [
        '`onChangeText` lưu từ khoá; danh sách được lọc ngay khi render.',
        'Khi không truyền `value`, nút xoá và Cancel không gọi `onChangeText`, nên `onDelete` và `onCancel` đặt lại từ khoá.',
        '`keyboardShouldPersistTaps="handled"` trên danh sách giúp dòng nhận được ngay lần chạm đầu.',
      ],
    ],
    uses: ['onChangeText', 'onDelete', 'onCancel', 'inputHeight', 'inputBorderRadius'],
  },
  {
    id: 'live-search',
    title: ['Live search', 'Tìm trực tiếp'],
    summary: [
      'Calls an API when typing stops, with loading, empty and error states. Search for “error” to see it fail.',
      'Gọi API khi ngừng gõ, đủ trạng thái đang tải, rỗng và lỗi. Gõ “error” để xem lỗi.',
    ],
    steps: [
      [
        '`searchDelay={350}` runs `onSearch` 350 ms after the last key, without closing the keyboard.',
        'The request number drops answers that arrive after a newer question.',
        '`try`/`catch` turns a failure into a state. “Try again” calls `search()` through the ref.',
      ],
      [
        '`searchDelay={350}` chạy `onSearch` sau phím cuối 350 ms mà không đóng bàn phím.',
        'Số thứ tự request giúp bỏ qua câu trả lời đến muộn của câu hỏi cũ.',
        '`try`/`catch` biến lỗi thành một trạng thái. Nút “Try again” gọi `search()` qua ref.',
      ],
    ],
    uses: ['searchDelay', 'onSearch', 'search()', 'placeholderAlign'],
  },
  {
    id: 'contacts',
    title: ['Contacts', 'Danh bạ'],
    summary: [
      'A sectioned list with the matching letters highlighted.',
      'Danh sách chia nhóm, tô đậm phần chữ khớp.',
    ],
    steps: [
      [
        '`collapseOnBlur` collapses the box when the list is touched, and keeps the text.',
        'A transparent `backgroundColor` blends the box into the screen.',
        '`Highlight` splits the name around the match.',
      ],
      [
        '`collapseOnBlur` thu ô lại khi chạm vào danh sách, chữ vẫn giữ nguyên.',
        '`backgroundColor` trong suốt giúp ô hoà vào nền màn hình.',
        '`Highlight` tách tên quanh phần khớp.',
      ],
    ],
    uses: ['collapseOnBlur', 'backgroundColor', 'inputStyle'],
  },
  {
    id: 'recent',
    title: ['Recent searches', 'Tìm kiếm gần đây'],
    summary: [
      'History and suggestions that fill the box and search.',
      'Lịch sử và gợi ý, bấm là điền vào ô rồi tìm luôn.',
    ],
    steps: [
      [
        '`value` and `onChangeText` keep the text in the parent. With `value`, clearing is reported too.',
        'A tap on a suggestion calls `focus(text)` and then `search()`.',
        'The collapsed margins are half the width of the placeholder, which centers a long one.',
      ],
      [
        '`value` và `onChangeText` giữ chữ ở component cha. Khi có `value`, việc xoá chữ cũng được báo.',
        'Bấm gợi ý sẽ gọi `focus(text)` rồi `search()`.',
        'Hai collapsed margin bằng nửa bề rộng placeholder, nhờ vậy placeholder dài vẫn nằm giữa.',
      ],
    ],
    uses: ['value', 'onChangeText', 'focus()', 'search()', 'placeholderCollapsedMargin', 'cancelTitle'],
  },
  {
    id: 'hide-on-scroll',
    title: ['Hide on scroll', 'Ẩn khi cuộn'],
    summary: [
      'The bar leaves when you scroll down and comes back when you scroll up.',
      'Thanh tìm kiếm ẩn khi cuộn xuống và hiện lại khi cuộn lên.',
    ],
    steps: [
      [
        '`Animated.diffClamp` follows the scroll distance between 0 and the height of the bar.',
        'The bar is moved by `translateY`, on the native driver. The list has the same height as top padding.',
        'The search box itself needs nothing special.',
      ],
      [
        '`Animated.diffClamp` bám theo quãng cuộn trong khoảng từ 0 đến chiều cao thanh.',
        'Thanh di chuyển bằng `translateY` trên native driver. Danh sách có padding trên bằng chiều cao đó.',
        'Bản thân ô tìm kiếm không cần cấu hình gì thêm.',
      ],
    ],
    uses: ['containerStyle', 'inputHeight'],
  },
  {
    id: 'header',
    title: ['In a header', 'Trong header'],
    summary: ['The box between an avatar and a button.', 'Ô tìm kiếm nằm giữa avatar và một nút.'],
    steps: [
      [
        '`containerStyle={{ flex: 1 }}` gives the box the room its neighbors leave.',
        'Cancel is clipped to the box, so it never covers the button beside it.',
        'The same works for `headerTitle` in React Navigation.',
      ],
      [
        '`containerStyle={{ flex: 1 }}` cho ô chiếm phần chỗ còn lại.',
        'Nút Cancel bị cắt trong phạm vi ô nên không đè lên nút bên cạnh.',
        'Có thể dùng y như vậy cho `headerTitle` của React Navigation.',
      ],
    ],
    uses: ['containerStyle', 'cancelTitle', 'backgroundColor'],
  },
  {
    id: 'minimal',
    title: ['Minimal', 'Tối giản'],
    summary: [
      'Left aligned, no Cancel button, no animation.',
      'Căn trái, không nút Cancel, không animation.',
    ],
    steps: [
      [
        '`showCancelButton={false}` keeps the input at full width.',
        '`placeholderAlign="left"` rests the icon and the placeholder at the leading edge.',
        '`animated={false}` turns the animation off.',
      ],
      [
        '`showCancelButton={false}` giữ ô nhập rộng hết cỡ.',
        '`placeholderAlign="left"` đặt icon và placeholder sát mép đầu.',
        '`animated={false}` tắt animation.',
      ],
    ],
    uses: ['showCancelButton', 'placeholderAlign', 'animated'],
  },
  {
    id: 'themed',
    title: ['Themed', 'Giao diện riêng'],
    summary: ['Dark, with custom icons and a glow.', 'Nền tối, icon riêng và viền sáng.'],
    steps: [
      [
        '`iconSearch` and `iconDelete` take any element.',
        'The room for Cancel is measured from its title, here “Never mind”.',
        'The shadow props change between collapsed and expanded, which makes the glow.',
      ],
      [
        '`iconSearch` và `iconDelete` nhận bất kỳ element nào.',
        'Chỗ cho nút Cancel được đo theo chữ, ở đây là “Never mind”.',
        'Các prop shadow đổi giữa lúc thu và lúc mở, tạo hiệu ứng sáng.',
      ],
    ],
    uses: ['iconSearch', 'iconDelete', 'cancelButtonTextStyle', 'keyboardAppearance', 'shadowVisible'],
  },
  {
    id: 'rtl',
    title: ['Right to left', 'Phải sang trái'],
    summary: ['Arabic, with the layout mirrored.', 'Tiếng Ả Rập, bố cục được lật ngược.'],
    steps: [
      [
        '`direction="rtl"` mirrors the icon, the text, the clear button and Cancel.',
        '`clearButtonAccessibilityLabel` translates what a screen reader says.',
      ],
      [
        '`direction="rtl"` lật icon, chữ, nút xoá và nút Cancel.',
        '`clearButtonAccessibilityLabel` dịch nội dung trình đọc màn hình đọc lên.',
      ],
    ],
    uses: ['direction', 'cancelTitle', 'clearButtonAccessibilityLabel'],
  },
];

const note = '{/* Generated by website/scripts/examples.mjs. */}';

function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

for (const [lang, dir, prefix] of [
  [0, docs, BASE],
  [1, path.join(docs, 'vi'), `${BASE}/vi`],
]) {
  const t = (en, vi) => [en, vi][lang];
  for (const example of EXAMPLES) {
    write(
      path.join(dir, 'examples', `${example.id}.mdx`),
      `---
title: ${JSON.stringify(example.title[lang])}
description: ${JSON.stringify(example.summary[lang])}
---

${note}

import Demo from '~/components/Demo.astro';
import Source from '~/components/Source.astro';
import Uses from '~/components/Uses.astro';

${example.summary[lang]}

<Demo demo="${example.id}">

### ${t('How it works', 'Cách hoạt động')}

${example.steps[lang].map((step, i) => `${i + 1}. ${step}`).join('\n')}

<Uses items={${JSON.stringify(example.uses)}} />

</Demo>

## ${t('Full source', 'Toàn bộ source')}

${t('This is the code running in the phone. Copy it into your app.', 'Đây chính là đoạn code đang chạy trong điện thoại. Chép vào app của bạn là dùng được.')}

<Source files={["example/demos/${example.id}.tsx"]} />
`,
    );
  }
  write(
    path.join(dir, 'examples', 'index.mdx'),
    `---
title: ${t('Examples', 'Ví dụ')}
description: ${t('Ten live demos with their full source.', 'Mười demo chạy thật kèm toàn bộ source.')}
---

${note}

import { CardGrid, LinkCard } from '@astrojs/starlight/components';

${t('Every demo runs on its page, next to the exact code it is made of.', 'Mỗi demo chạy ngay trên trang, bên cạnh đúng đoạn code tạo ra nó.')}

<CardGrid>
${EXAMPLES.map((e) => `  <LinkCard title=${JSON.stringify(e.title[lang])} description=${JSON.stringify(e.summary[lang])} href="${prefix}/examples/${e.id}/" />`).join('\n')}
</CardGrid>
`,
  );
}
console.log(`${EXAMPLES.length * 2} example pages`);
