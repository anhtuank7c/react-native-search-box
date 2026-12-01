# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-01

Rewritten in TypeScript. The import, props, defaults and ref methods of 0.0.20 are kept. [What behaves differently](https://anhtuank7c.github.io/react-native-search-box/guides/migration/).

### Added

- TypeScript types (#68).
- `value`: follows the parent (#69, #81).
- `showCancelButton` (#71, #85), `placeholderAlign` (#62, #65), `animated` and `animationDuration` (#60).
- `searchDelay`, and the `search()`, `blur()` and `getText()` methods (#59).
- `beforeBlur`, `onBlur`, `afterBlur` and `collapseOnBlur` (#27, #58, thanks [AtticusFetch](https://github.com/AtticusFetch)), `onEndEditing` (#36, thanks [faogustavo](https://github.com/faogustavo)).
- `maxFontSizeMultiplierForInput` and `maxFontSizeMultiplierForCancel` (#87, #88, thanks [rsml](https://github.com/rsml)).
- `testID` props for every part (#72), `containerStyle` (#24, #45), `textInputProps`, `clearButtonAccessibilityLabel`.
- `autoFocus` also works when it turns on later (#63, thanks [JaxGit](https://github.com/JaxGit)). It is documented (#48, thanks [imSHIN](https://github.com/imSHIN)).
- Ten demos (#71), among them hide on scroll (#96) and error handling (#26), and a documentation site.

### Fixed

- Crash on React Native versions without `ViewPropTypes` (#99, #79), and string refs, which React 19 removed.
- The keyboard closing in a loop, and focus callbacks firing again and again (#9, #80).
- The box growing without end inside a row (#45).
- `onChangeText` and `onDelete` firing 200 ms late, and text centered while typing (#19).
- `placeholder` and `cancelTitle` not updating (#76, #77).
- Cancel too narrow for its title (#51), and text styles passed to its view (#18, #43, thanks [Javierb](https://github.com/Javierb)).
- Icon off center with a custom height (#31). Search icon not mirrored in RTL.
- `useNativeDriver` is always set (#94). Opacity runs on the native driver (#35).
- Hidden buttons could be pressed and were read by screen readers.

### Removed

- The `prop-types` dependency, and with it every dependency and every known vulnerability (#97, #98).

## [1.0.0-rc.1] - 2026-12-01

Release candidate of 1.0.0, with the same code.
