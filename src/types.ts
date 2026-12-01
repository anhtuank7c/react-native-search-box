import type { ReactElement, ReactNode } from 'react';
import type {
  KeyboardTypeOptions,
  LayoutChangeEvent,
  ReturnKeyTypeOptions,
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from 'react-native';

/** A callback may return a promise; the next callback in the sequence waits for it. */
export type Callback<Args extends unknown[] = []> = (...args: Args) => unknown;

/** Props the box drives itself. Everything else on TextInput can go through `textInputProps`. */
type OwnedTextInputProps =
  | 'value'
  | 'defaultValue'
  | 'style'
  | 'editable'
  | 'placeholder'
  | 'placeholderTextColor'
  | 'onChangeText'
  | 'onFocus'
  | 'onBlur'
  | 'onEndEditing'
  | 'onSubmitEditing';

export interface SearchProps {
  // Text
  /** Text shown on mount. */
  defaultValue?: string;
  /**
   * Text of the box. The box follows this prop whenever it changes, and reports clearing
   * (Cancel, the clear button, `focus()`) through `onChangeText`.
   */
  value?: string;
  /** Default `'Search'`. */
  placeholder?: string;
  /** Default `'Cancel'`. */
  cancelTitle?: ReactNode;
  /** Focus on mount, and whenever the prop turns from `false` to `true`. */
  autoFocus?: boolean;
  /** Default `true`. */
  editable?: boolean;
  /** Default `true`. */
  blurOnSubmit?: boolean;
  /** Default `'search'`. */
  returnKeyType?: ReturnKeyTypeOptions;
  keyboardType?: KeyboardTypeOptions;
  keyboardAppearance?: 'default' | 'light' | 'dark';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  selectionColor?: string;
  /** Any other TextInput prop. */
  textInputProps?: Omit<TextInputProps, OwnedTextInputProps>;

  // Behavior
  /** Keep the keyboard open on search and on cancel. Default `false`. */
  keyboardShouldPersist?: boolean;
  /** Show the clear (×) button. Default `true`. */
  useClearButton?: boolean;
  /** Show the Cancel button while the box is expanded. Default `true`. */
  showCancelButton?: boolean;
  /** Collapse when the input loses focus. The text is kept. Default `false`. */
  collapseOnBlur?: boolean;
  /** Run the search this many milliseconds after the user stops typing. Off by default. */
  searchDelay?: number;
  /** `false` moves everything into place without animation. Default `true`. */
  animated?: boolean;
  /** Milliseconds. Default `200`. */
  animationDuration?: number;
  /** Where the icon and the placeholder rest while collapsed. Default `'center'`. */
  placeholderAlign?: 'center' | 'left';
  /** Default `'ltr'`. */
  direction?: 'ltr' | 'rtl';

  // Callbacks
  beforeFocus?: Callback;
  onFocus?: Callback<[text: string]>;
  afterFocus?: Callback;
  beforeBlur?: Callback;
  onBlur?: Callback<[text: string]>;
  afterBlur?: Callback;
  beforeSearch?: Callback<[text: string]>;
  onSearch?: Callback<[text: string]>;
  afterSearch?: Callback<[text: string]>;
  onChangeText?: Callback<[text: string]>;
  beforeCancel?: Callback;
  onCancel?: Callback;
  afterCancel?: Callback;
  beforeDelete?: Callback;
  onDelete?: Callback;
  afterDelete?: Callback;
  onEndEditing?: Callback<[text: string]>;
  onLayout?: (event: LayoutChangeEvent) => void;

  // Style
  backgroundColor?: string;
  /** Also the color of the text, unless `inputStyle` sets one. */
  placeholderTextColor?: string;
  titleCancelColor?: string;
  tintColorSearch?: string;
  tintColorDelete?: string;
  /** Style of the outer box: margins, flex, borders. */
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  /** Applied to both the Cancel view and its text. Prefer the two props below. */
  cancelButtonStyle?: StyleProp<TextStyle>;
  cancelButtonViewStyle?: StyleProp<ViewStyle>;
  cancelButtonTextStyle?: StyleProp<TextStyle>;
  /** Width reserved for Cancel. By default it is measured from the title, at least `70`. */
  cancelButtonWidth?: number;
  /** Default: `inputStyle.height`, or `30`. */
  inputHeight?: number;
  inputBorderRadius?: number;
  iconSearch?: ReactElement | null;
  iconDelete?: ReactElement | null;
  /** Width assumed until the first layout. Default: the window width. */
  contentWidth?: number;
  /** Center assumed until the first layout. Default: half of the content width. */
  middleWidth?: number;

  // Position
  /** Distance of the clear button from the trailing edge. */
  positionRightDelete?: number;
  /** Distance from the center. Default `25`. */
  searchIconCollapsedMargin?: number;
  /** Distance from the leading edge. Default `10`. */
  searchIconExpandedMargin?: number;
  /** Distance from the center. Default `15`. */
  placeholderCollapsedMargin?: number;
  /** Distance from the leading edge. Default `20`. */
  placeholderExpandedMargin?: number;

  // Shadow
  /** Default `false`. */
  shadowVisible?: boolean;
  shadowColor?: string;
  shadowRadius?: number;
  shadowOffsetWidth?: number;
  shadowOffsetHeightCollapsed?: number;
  shadowOffsetHeightExpanded?: number;
  shadowOpacityCollapsed?: number;
  shadowOpacityExpanded?: number;

  // Accessibility and testing
  maxFontSizeMultiplierForInput?: number | null;
  maxFontSizeMultiplierForCancel?: number | null;
  /** Default `'Clear'`. */
  clearButtonAccessibilityLabel?: string;
  testID?: string;
  inputTestID?: string;
  searchIconTestID?: string;
  clearButtonTestID?: string;
  cancelButtonTestID?: string;
}

export interface SearchState {
  keyword: string;
  expanded: boolean;
  /** Last `value` seen, to tell a change of the prop from a change of the text. */
  lastValue: string | undefined;
  cancelTextWidth: number;
}
