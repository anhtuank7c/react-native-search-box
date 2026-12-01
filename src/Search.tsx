import React, { PureComponent, createRef } from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { LayoutChangeEvent, ViewProps } from 'react-native';
import deleteIcon from '../img/delete.png';
import searchIcon from '../img/search.png';
import { BOX_PADDING, getCancelWidth, getGeometry, getInputHeight } from './layout';
import type { Geometry } from './layout';
import type { SearchProps, SearchState } from './types';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const ICON_SIZE = 14;
const IS_WEB = Platform.OS === 'web';

/** `pointerEvents` is a prop on every native version and a style on web. */
function pointerEvents(value: 'none' | 'auto') {
  return IS_WEB
    ? { props: undefined, style: { pointerEvents: value } }
    : { props: { pointerEvents: value }, style: undefined };
}

/** Hides a subtree from screen readers on iOS, Android and web. */
function hiddenFromAccessibility(hidden: boolean) {
  return {
    accessibilityElementsHidden: hidden,
    importantForAccessibility: hidden ? ('no-hide-descendants' as const) : ('auto' as const),
    'aria-hidden': hidden,
  };
}

type GeometryValues = Record<keyof Geometry, Animated.Value>;

interface InputHandle {
  focus(): void;
  blur(): void;
  isFocused(): boolean;
}

export class Search extends PureComponent<SearchProps, SearchState> {
  static defaultProps = {
    editable: true,
    blurOnSubmit: true,
    keyboardShouldPersist: false,
    searchIconCollapsedMargin: 25,
    searchIconExpandedMargin: 10,
    placeholderCollapsedMargin: 15,
    placeholderExpandedMargin: 20,
    shadowOffsetWidth: 0,
    shadowOffsetHeightCollapsed: 2,
    shadowOffsetHeightExpanded: 4,
    shadowColor: '#000',
    shadowOpacityCollapsed: 0.12,
    shadowOpacityExpanded: 0.24,
    shadowRadius: 4,
    shadowVisible: false,
    useClearButton: true,
    direction: 'ltr' as const,
    showCancelButton: true,
    collapseOnBlur: false,
    animated: true,
    animationDuration: 200,
    placeholderAlign: 'center' as const,
  };

  static getDerivedStateFromProps(props: SearchProps, state: SearchState): Partial<SearchState> | null {
    if (props.value === state.lastValue) return null;
    return { lastValue: props.value, keyword: props.value ?? state.keyword };
  }

  state: SearchState = {
    keyword: this.props.value ?? this.props.defaultValue ?? '',
    expanded: false,
    lastValue: this.props.value,
    cancelTextWidth: 0,
  };

  private input = createRef<any>();
  private mounted = false;
  private contentWidth = this.props.contentWidth ?? Dimensions.get('window').width;
  private middleWidth = this.props.middleWidth ?? this.contentWidth / 2;
  private target: Geometry = this.geometry();
  private values = createValues(this.target);
  private searchTimer: ReturnType<typeof setTimeout> | undefined;
  private blurTimer: ReturnType<typeof setTimeout> | undefined;

  componentDidMount() {
    this.mounted = true;
    if (this.props.autoFocus) this.focusInput();
  }

  componentDidUpdate(prevProps: SearchProps, prevState: SearchState) {
    if (this.props.autoFocus && !prevProps.autoFocus) this.focusInput();
    // Measuring the Cancel title is not a move. Animating it would show the title for a moment.
    const measured = this.state.cancelTextWidth !== prevState.cancelTextWidth;
    this.moveTo(this.geometry(), !measured && this.props.animated !== false);
  }

  componentWillUnmount() {
    this.mounted = false;
    clearTimeout(this.searchTimer);
    clearTimeout(this.blurTimer);
  }

  // Public methods, available through a ref.

  /** The text in the box. */
  getText = (): string => this.state.keyword;

  /** The underlying TextInput. */
  getInputRef = (): InputHandle | null => {
    const input = this.input.current;
    // React Native before 0.62 wraps animated components.
    return input?._component ?? input;
  };

  /** Replaces the text (clears it when called without one) and focuses the input. */
  focus = async (text = ''): Promise<void> => {
    await this.setKeyword(text);
    this.getInputRef()?.focus();
  };

  /** Takes the focus away from the input. The text is kept. */
  blur = (): void => {
    this.getInputRef()?.blur();
  };

  /** Runs the search, as the return key does. */
  onSearch = async (): Promise<void> => {
    clearTimeout(this.searchTimer);
    await this.runSearch(true);
  };

  /** Alias of `onSearch`. */
  search = (): Promise<void> => this.onSearch();

  onChangeText = async (text: string): Promise<void> => {
    this.scheduleSearch();
    await Promise.all([this.update({ keyword: text }), this.props.onChangeText?.(text)]);
  };

  /** Focuses and expands the box. */
  onFocus = async (): Promise<void> => {
    const input = this.getInputRef();
    // Focusing fires the focus event, which runs the callbacks. Running them here too would
    // call them twice, and focusing an input that has the focus used to loop.
    if (this.props.editable === false || !input) return this.handleFocus();
    if (input.isFocused()) return this.expandAnimation();
    input.focus();
  };

  /** Clears the text, as the clear button does. */
  onDelete = async (): Promise<void> => {
    clearTimeout(this.searchTimer);
    await this.props.beforeDelete?.();
    await this.setKeyword('');
    await this.props.onDelete?.();
    await this.props.afterDelete?.();
  };

  /** Clears the text and collapses the box, as the Cancel button does. */
  onCancel = async (): Promise<void> => {
    clearTimeout(this.searchTimer);
    clearTimeout(this.blurTimer);
    await this.props.beforeCancel?.();
    await this.setKeyword('');
    await this.collapseAnimation();
    await this.props.onCancel?.();
    await this.props.afterCancel?.();
  };

  expandAnimation = (): Promise<void> => this.update({ expanded: true });

  collapseAnimation = async (): Promise<void> => {
    if (!this.props.keyboardShouldPersist) Keyboard.dismiss();
    await this.update({ expanded: false });
  };

  // State

  /** Does not wait for the commit: inside `act()` it comes only after the caller has finished. */
  private async update(partial: Partial<SearchState>): Promise<void> {
    if (this.mounted) this.setState(partial as SearchState);
  }

  private async setKeyword(keyword: string): Promise<void> {
    // A parent that owns the text has to hear about it. Without `value` only typing is reported.
    const notify = this.props.value !== undefined && keyword !== this.state.keyword;
    await Promise.all([this.update({ keyword }), notify ? this.props.onChangeText?.(keyword) : undefined]);
  }

  private focusInput() {
    void this.expandAnimation();
    this.getInputRef()?.focus();
  }

  private async runSearch(dismissKeyboard: boolean): Promise<void> {
    await this.props.beforeSearch?.(this.state.keyword);
    if (dismissKeyboard && !this.props.keyboardShouldPersist) Keyboard.dismiss();
    await this.props.onSearch?.(this.state.keyword);
    await this.props.afterSearch?.(this.state.keyword);
  }

  private scheduleSearch() {
    clearTimeout(this.searchTimer);
    const { searchDelay } = this.props;
    if (searchDelay === undefined) return;
    this.searchTimer = setTimeout(() => void this.runSearch(false), searchDelay);
  }

  // Events

  private handleFocus = async (): Promise<void> => {
    clearTimeout(this.blurTimer);
    await this.props.beforeFocus?.();
    await this.expandAnimation();
    await this.props.onFocus?.(this.state.keyword);
    await this.props.afterFocus?.();
  };

  private handleBlur = async (): Promise<void> => {
    if (this.props.collapseOnBlur) {
      clearTimeout(this.blurTimer);
      // Pressing Cancel blurs the input first. Collapsing at once would disable the button
      // before the press ends.
      this.blurTimer = setTimeout(() => void this.update({ expanded: false }), 200);
    }
    await this.props.beforeBlur?.();
    await this.props.onBlur?.(this.state.keyword);
    await this.props.afterBlur?.();
  };

  private handleEndEditing = () => {
    this.props.onEndEditing?.(this.state.keyword);
  };

  private handleLayout = (event: LayoutChangeEvent) => {
    this.props.onLayout?.(event);
    const { width } = event.nativeEvent.layout;
    if (width === this.contentWidth) return;
    this.contentWidth = width;
    this.middleWidth = width / 2;
    // A resize is not a collapse: it does not animate and never dismisses the keyboard.
    this.moveTo(this.geometry(), false);
  };

  private handleCancelLayout = (event: LayoutChangeEvent) => {
    this.setState({ cancelTextWidth: event.nativeEvent.layout.width });
  };

  // Animation

  private geometry(): Geometry {
    const props = this.props as SearchProps & typeof Search.defaultProps;
    return getGeometry(props, this.state, this.contentWidth, this.middleWidth);
  }

  private moveTo(next: Geometry, animated = this.props.animated !== false) {
    const previous = this.target;
    this.target = next;
    const keys = Object.keys(next) as (keyof Geometry)[];
    const changed = keys.filter((key) => next[key] !== previous[key]);
    if (!animated) {
      for (const key of changed) this.values[key].setValue(next[key]);
      return;
    }
    Animated.parallel(
      changed.map((key) =>
        Animated.timing(this.values[key], {
          toValue: next[key],
          duration: this.props.animationDuration ?? 200,
          // Width, padding and position are layout, which the native driver cannot animate.
          useNativeDriver: key === 'clear' && !IS_WEB,
        }),
      ),
      { stopTogether: false },
    ).start();
  }

  // Rendering

  private getShadowStyle(): object | undefined {
    const { props } = this;
    if (!props.shadowVisible) return undefined;
    const { expanded } = this.state;
    const height = expanded ? props.shadowOffsetHeightExpanded : props.shadowOffsetHeightCollapsed;
    if (IS_WEB) {
      const opacity = (expanded ? props.shadowOpacityExpanded : props.shadowOpacityCollapsed) ?? 0;
      const color = `color-mix(in srgb, ${props.shadowColor} ${opacity * 100}%, transparent)`;
      return { boxShadow: `${props.shadowOffsetWidth}px ${height}px ${props.shadowRadius}px ${color}` };
    }
    return {
      shadowOffset: { width: props.shadowOffsetWidth, height },
      shadowColor: props.shadowColor,
      shadowOpacity: this.values.shadowOpacity,
      shadowRadius: props.shadowRadius,
    };
  }

  private renderInput(inputHeight: number, isRtl: boolean) {
    const { props, values } = this;
    return (
      <AnimatedTextInput
        autoCorrect={false}
        returnKeyType={props.returnKeyType || 'search'}
        keyboardType={props.keyboardType || 'default'}
        keyboardAppearance={props.keyboardAppearance || 'default'}
        autoCapitalize={props.autoCapitalize}
        selectionColor={props.selectionColor}
        blurOnSubmit={props.blurOnSubmit}
        maxFontSizeMultiplier={props.maxFontSizeMultiplierForInput ?? undefined}
        underlineColorAndroid="transparent"
        // On web the "search" role is a landmark; the field itself is a "searchbox".
        {...(IS_WEB ? { role: 'searchbox' as const } : { accessibilityRole: 'search' as const })}
        {...props.textInputProps}
        ref={this.input}
        testID={props.inputTestID ?? props.textInputProps?.testID}
        style={[
          styles.input,
          { textAlign: isRtl ? 'right' : 'left' },
          props.placeholderTextColor ? { color: props.placeholderTextColor } : undefined,
          props.inputStyle,
          { height: inputHeight },
          props.inputBorderRadius ? { borderRadius: props.inputBorderRadius } : undefined,
          { width: values.inputWidth },
          isRtl ? { paddingRight: values.placeholder } : { paddingLeft: values.placeholder },
          this.getShadowStyle(),
        ]}
        editable={props.editable}
        value={this.state.keyword}
        onChangeText={this.onChangeText}
        placeholder={props.placeholder || 'Search'}
        placeholderTextColor={props.placeholderTextColor || 'grey'}
        onSubmitEditing={this.onSearch}
        onEndEditing={this.handleEndEditing}
        onFocus={this.handleFocus}
        onBlur={this.handleBlur}
      />
    );
  }

  private renderSearchIcon(top: number, isRtl: boolean) {
    const { props, values } = this;
    const position = isRtl ? { right: values.searchIcon } : { left: values.searchIcon };
    return (
      <Animated.View style={[styles.icon, { top }, position]}>
        <TouchableOpacity
          activeOpacity={1}
          accessible={false}
          focusable={false}
          testID={props.searchIconTestID}
          onPress={this.onFocus}
        >
          {props.iconSearch || renderImage(searchIcon, props.tintColorSearch)}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  private renderClearButton(top: number, isRtl: boolean, cancelWidth: number) {
    const { props, state } = this;
    if (!props.useClearButton) return null;
    const visible = state.keyword.length > 0;
    const showCancel = state.expanded && props.showCancelButton;
    const distance = props.positionRightDelete || (showCancel ? cancelWidth : BOX_PADDING * 3);
    const events = pointerEvents(visible ? 'auto' : 'none');
    return (
      <Animated.View
        {...events.props}
        {...hiddenFromAccessibility(!visible)}
        style={[
          styles.icon,
          { top, opacity: this.values.clear },
          isRtl ? { left: distance } : { right: distance },
          events.style,
        ]}
      >
        <TouchableOpacity
          disabled={!visible}
          activeOpacity={1}
          hitSlop={CLEAR_HIT_SLOP}
          accessibilityRole="button"
          accessibilityLabel={props.clearButtonAccessibilityLabel ?? 'Clear'}
          testID={props.clearButtonTestID}
          onPress={this.onDelete}
        >
          {props.iconDelete || renderImage(deleteIcon, props.tintColorDelete)}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  private renderCancelButton(isRtl: boolean, cancelWidth: number) {
    const { props, state, values } = this;
    if (!props.showCancelButton) return null;
    const events = pointerEvents(state.expanded ? 'auto' : 'none');
    return (
      // Clips the button, so that a box narrower than the screen does not show it while collapsed.
      <View
        {...events.props}
        {...hiddenFromAccessibility(!state.expanded)}
        style={[
          styles.cancelClip,
          { width: Math.max(0, cancelWidth - BOX_PADDING) },
          isRtl ? { left: 0 } : { right: 0 },
          events.style,
        ]}
      >
        <Animated.View
          {...events.props}
          style={[
            styles.cancelTrack,
            isRtl
              ? { flexDirection: 'row-reverse', right: values.cancel }
              : { flexDirection: 'row', left: values.cancel },
            events.style,
          ]}
        >
          <TouchableOpacity
            disabled={!state.expanded}
            accessibilityRole="button"
            testID={props.cancelButtonTestID}
            onPress={this.onCancel}
          >
            <View
              style={[
                styles.cancelButton,
                { alignItems: isRtl ? 'flex-end' : 'flex-start' },
                getViewStyle(props.cancelButtonStyle),
                props.cancelButtonViewStyle,
              ]}
            >
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={props.maxFontSizeMultiplierForCancel ?? undefined}
                onLayout={this.handleCancelLayout}
                style={[
                  styles.cancelText,
                  props.titleCancelColor ? { color: props.titleCancelColor } : undefined,
                  props.cancelButtonStyle,
                  props.cancelButtonTextStyle,
                ]}
              >
                {props.cancelTitle || 'Cancel'}
              </Text>
            </View>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  render() {
    const { props } = this;
    const isRtl = props.direction === 'rtl';
    const inputHeight = getInputHeight(props);
    const height = inputHeight + BOX_PADDING * 2;
    const iconTop = (height - ICON_SIZE) / 2;
    const cancelWidth = getCancelWidth(props.cancelButtonWidth, this.state.cancelTextWidth);
    return (
      <View
        testID={props.testID}
        onLayout={this.handleLayout}
        style={[
          styles.container,
          { height, minHeight: height, flexDirection: isRtl ? 'row-reverse' : 'row' },
          props.backgroundColor ? { backgroundColor: props.backgroundColor } : undefined,
          props.containerStyle,
        ]}
      >
        {this.renderInput(inputHeight, isRtl)}
        {this.renderSearchIcon(iconTop, isRtl)}
        {this.renderClearButton(iconTop, isRtl, cancelWidth)}
        {this.renderCancelButton(isRtl, cancelWidth)}
      </View>
    );
  }
}

function createValues(geometry: Geometry): GeometryValues {
  const values = {} as GeometryValues;
  for (const key of Object.keys(geometry) as (keyof Geometry)[]) {
    values[key] = new Animated.Value(geometry[key]);
  }
  return values;
}

function renderImage(source: number, tintColor = 'grey') {
  return (
    <Animated.Image
      source={source}
      // The style works on every native version; web only takes the prop.
      {...(IS_WEB ? { tintColor } : undefined)}
      style={[styles.image, IS_WEB ? undefined : { tintColor }]}
    />
  );
}

/** `cancelButtonStyle` styles the view and the text. A view warns about the text-only keys. */
function getViewStyle(style: SearchProps['cancelButtonStyle']): ViewProps['style'] {
  const flat = StyleSheet.flatten(style) as Record<string, unknown> | undefined;
  if (!flat) return undefined;
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(flat)) {
    if (!/^(color$|font|text|lineHeight|letterSpacing)/.test(key)) result[key] = flat[key];
  }
  return result;
}

const CLEAR_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

const styles = StyleSheet.create({
  container: {
    // Takes the room its parent leaves, in a row as well as in a column, and never grows with
    // its own content. minHeight keeps the height in a column that overflows.
    width: '100%',
    flexShrink: 1,
    minWidth: 0,
    backgroundColor: 'grey',
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: BOX_PADDING,
  },
  input: {
    // The width is a guess until the first layout. It must not cover what is next to the box.
    maxWidth: '100%',
    paddingTop: 5,
    paddingBottom: 5,
    borderColor: '#444',
    backgroundColor: '#f7f7f7',
    borderRadius: 5,
    fontSize: 13,
  },
  icon: {
    position: 'absolute',
    height: ICON_SIZE,
    width: ICON_SIZE,
  },
  image: {
    height: ICON_SIZE,
    width: ICON_SIZE,
  },
  cancelClip: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  cancelTrack: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    // Wider than any title, so the title is measured unconstrained.
    width: 500,
    alignItems: 'center',
  },
  cancelButton: {
    justifyContent: 'center',
    backgroundColor: 'transparent',
    minWidth: 60,
    height: 50,
  },
  cancelText: {
    fontSize: 14,
    color: '#fff',
  },
});

export default Search;
