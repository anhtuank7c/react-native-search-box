# Contributing

```bash
npm install          # in the root only; the example shares its node_modules
npm run check        # types, lint, formatting, tests
npm run example      # the demo app
```

- A bug fix comes with a test in `src/__tests__`.
- A new prop goes into `src/types.ts` and `website/scripts/props.mjs`. The site does not build when they differ.
- A demo is one file in `example/demos`, listed in `example/demos/index.ts` and `website/scripts/examples.mjs`.

The site: `npm run example:web` with `EXPO_BASE_URL=/react-native-search-box/playground`, then `npm install && npm run dev` in `website/`.

To release, update `CHANGELOG.md`, then `npm version <version>` and push the tag.
