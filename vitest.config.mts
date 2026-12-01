import { defineConfig } from 'vitest/config';

// The tests render the real component to the DOM through react-native-web.
export default defineConfig({
  resolve: { alias: [{ find: /^react-native$/, replacement: 'react-native-web' }] },
  test: { environment: 'jsdom', globals: true, include: ['src/__tests__/**/*.test.tsx'] },
});
