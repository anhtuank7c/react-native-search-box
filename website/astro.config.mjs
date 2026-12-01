// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

const repo = 'https://github.com/anhtuank7c/react-native-search-box';

export default defineConfig({
  site: 'https://anhtuank7c.github.io',
  base: '/react-native-search-box',
  // The example sources shown on the pages live outside the site folder.
  vite: { server: { fs: { allow: ['..'] } } },
  integrations: [
    starlight({
      title: 'Search Box',
      description: 'An animated, iOS-style search bar for React Native. Live demos, copyable code.',
      logo: { src: './src/assets/logo.svg', alt: 'Search Box' },
      favicon: '/favicon.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: repo },
        { icon: 'npm', label: 'npm', href: 'https://www.npmjs.com/package/react-native-search-box' },
      ],
      editLink: { baseUrl: `${repo}/edit/master/website/` },
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        vi: { label: 'Tiếng Việt', lang: 'vi' },
      },
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        { label: 'Start here', translations: { vi: 'Bắt đầu' }, items: [{ slug: 'getting-started' }] },
        {
          label: 'Examples',
          translations: { vi: 'Ví dụ' },
          items: [
            'examples', 'examples/playground', 'examples/basic', 'examples/live-search', 'examples/contacts',
            'examples/recent', 'examples/hide-on-scroll', 'examples/header', 'examples/minimal',
            'examples/themed', 'examples/rtl',
          ].map((slug) => ({ slug })),
        },
        {
          label: 'Guides',
          translations: { vi: 'Hướng dẫn' },
          items: [{ slug: 'guides/migration' }, { slug: 'guides/troubleshooting' }],
        },
        {
          label: 'Reference',
          translations: { vi: 'Tham khảo' },
          items: [{ slug: 'reference/props' }, { slug: 'reference/methods' }],
        },
      ],
    }),
  ],
});
