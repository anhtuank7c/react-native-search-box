import { StyleSheet } from 'react-native';
import type { SearchProps } from './types';

export const DEFAULT_INPUT_HEIGHT = 30;
/** Space around the input, inside the box. */
export const BOX_PADDING = 5;
/** Space between the input and the Cancel title. */
export const CANCEL_GAP = 10;
export const DEFAULT_CANCEL_WIDTH = 70;

type Margins =
  | 'searchIconCollapsedMargin'
  | 'searchIconExpandedMargin'
  | 'placeholderCollapsedMargin'
  | 'placeholderExpandedMargin';

type GeometryProps = SearchProps & Required<Pick<SearchProps, Margins>>;

/** The animated numbers, at rest. */
export interface Geometry {
  inputWidth: number;
  placeholder: number;
  searchIcon: number;
  cancel: number;
  clear: number;
  shadowOpacity: number;
}

export function getCancelWidth(cancelButtonWidth: number | undefined, textWidth: number): number {
  return (
    cancelButtonWidth || Math.max(DEFAULT_CANCEL_WIDTH, Math.ceil(textWidth) + CANCEL_GAP + BOX_PADDING * 2)
  );
}

/** Where everything rests. Every animation is a move from one geometry to the next. */
export function getGeometry(
  props: GeometryProps,
  state: { expanded: boolean; keyword: string; cancelTextWidth: number },
  width: number,
  middle: number,
): Geometry {
  const { expanded, keyword } = state;
  const cancelWidth = getCancelWidth(props.cancelButtonWidth, state.cancelTextWidth);
  const showCancel = expanded && props.showCancelButton !== false;
  // Text is never centered, only the empty box is.
  const leading = expanded || keyword.length > 0 || props.placeholderAlign === 'left';

  return {
    inputWidth: Math.max(0, showCancel ? width - cancelWidth : width - BOX_PADDING * 2),
    placeholder: leading
      ? props.placeholderExpandedMargin
      : Math.max(0, middle - props.placeholderCollapsedMargin),
    searchIcon: leading
      ? props.searchIconExpandedMargin
      : Math.max(0, middle - props.searchIconCollapsedMargin),
    cancel: showCancel ? CANCEL_GAP : cancelWidth,
    clear: keyword.length > 0 ? 1 : 0,
    shadowOpacity: (expanded ? props.shadowOpacityExpanded : props.shadowOpacityCollapsed) ?? 0,
  };
}

export function getInputHeight(props: Pick<SearchProps, 'inputHeight' | 'inputStyle'>): number {
  if (typeof props.inputHeight === 'number') return props.inputHeight;
  const height = StyleSheet.flatten(props.inputStyle)?.height;
  return typeof height === 'number' ? height : DEFAULT_INPUT_HEIGHT;
}
