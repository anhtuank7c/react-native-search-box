import React, { StrictMode, createRef } from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Keyboard, StyleSheet } from 'react-native';
import DefaultExport, { Search } from '..';
import { getCancelWidth, getGeometry, getInputHeight } from '../layout';
import type { SearchProps } from '../types';

const ids = {
  testID: 'box',
  inputTestID: 'input',
  searchIconTestID: 'icon',
  clearButtonTestID: 'clear',
  cancelButtonTestID: 'cancel',
};

/** Lets promise chains and zero-length timers finish. */
const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));
const flush = () => wait(0);

function setup(props: SearchProps = {}) {
  const ref = createRef<Search>();
  const element = (next: SearchProps) => <Search ref={ref} animated={false} {...ids} {...next} />;
  const view = render(element(props));
  return {
    ref,
    view,
    box: () => view.getByTestId('box'),
    input: () => view.getByTestId('input') as HTMLInputElement,
    update: (next: SearchProps) => view.rerender(element(next)),
    type: (text: string) => fireEvent.change(view.getByTestId('input'), { target: { value: text } }),
    press: async (id: string) => {
      fireEvent.click(view.getByTestId(id));
      await flush();
    },
    layout: (width: number) =>
      act(() => void (ref.current as any).handleLayout({ nativeEvent: { layout: { width } } })),
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('0.0.20 API', () => {
  it('keeps the default export and the named methods of the ref', () => {
    expect(DefaultExport).toBe(Search);
    const { ref } = setup();
    for (const method of [
      'focus',
      'onFocus',
      'onSearch',
      'onChangeText',
      'onDelete',
      'onCancel',
      'expandAnimation',
      'collapseAnimation',
      'getInputRef',
    ] as const) {
      expect(typeof ref.current![method]).toBe('function');
    }
    expect(ref.current!.state).toMatchObject({ keyword: '', expanded: false });
  });

  it('keeps the default props', () => {
    expect(Search.defaultProps).toMatchObject({
      editable: true,
      blurOnSubmit: true,
      keyboardShouldPersist: false,
      searchIconCollapsedMargin: 25,
      searchIconExpandedMargin: 10,
      placeholderCollapsedMargin: 15,
      placeholderExpandedMargin: 20,
      shadowVisible: false,
      useClearButton: true,
      direction: 'ltr',
    });
  });

  it('keeps the 0.0.20 positions', () => {
    const props = Search.defaultProps;
    const at = (expanded: boolean) =>
      getGeometry(props, { expanded, keyword: '', cancelTextWidth: 45 }, 400, 200);
    expect(at(false)).toMatchObject({ inputWidth: 390, placeholder: 185, searchIcon: 175 });
    expect(at(true)).toMatchObject({ inputWidth: 330, placeholder: 20, searchIcon: 10, cancel: 10 });
  });

  it('calls the callbacks in order and waits for promises', async () => {
    const calls: string[] = [];
    const log = (name: string) => async (text?: string) => {
      await Promise.resolve();
      calls.push(text === undefined ? name : `${name}:${text}`);
    };
    const names = ['Focus', 'Search', 'Delete', 'Cancel'];
    const props: Record<string, unknown> = {};
    for (const name of names) {
      for (const phase of ['before', 'on', 'after']) props[phase + name] = log(phase + name);
    }
    const t = setup(props);
    act(() => t.input().focus());
    await flush();
    t.type('a');
    await act(() => t.ref.current!.onSearch());
    await t.press('clear');
    await t.press('cancel');
    expect(calls).toEqual([
      'beforeFocus',
      'onFocus:',
      'afterFocus',
      'beforeSearch:a',
      'onSearch:a',
      'afterSearch:a',
      'beforeDelete',
      'onDelete',
      'afterDelete',
      'beforeCancel',
      'onCancel',
      'afterCancel',
    ]);
  });

  it('focus(text) replaces the text', async () => {
    const t = setup({ defaultValue: 'old' });
    await act(() => t.ref.current!.focus('new'));
    expect(t.input().value).toBe('new');
    expect(document.activeElement).toBe(t.input());
  });

  it('reports clearing through onChangeText only when value is set', async () => {
    const onChangeText = vi.fn();
    const t = setup({ onChangeText, defaultValue: 'a' });
    await t.press('clear');
    expect(onChangeText).not.toHaveBeenCalled();
  });

  it('accepts null as text', () => {
    expect(setup({ defaultValue: null as any }).input().value).toBe('');
  });

  it('runs the callbacks of a non-editable box', async () => {
    const onFocus = vi.fn();
    const t = setup({ editable: false, onFocus });
    await t.press('icon');
    expect(onFocus).toHaveBeenCalledTimes(1);
  });
});

describe('issues', () => {
  it('#9, #80: a layout change neither dismisses the keyboard nor fires callbacks', async () => {
    const dismiss = vi.spyOn(Keyboard, 'dismiss');
    const onFocus = vi.fn();
    const t = setup({ onFocus });
    for (const width of [300, 400, 300]) t.layout(width);
    await flush();
    expect(dismiss).not.toHaveBeenCalled();
    expect(onFocus).not.toHaveBeenCalled();
  });

  it('#9: pressing the icon runs the focus callbacks once', async () => {
    const onFocus = vi.fn();
    const t = setup({ onFocus });
    await t.press('icon');
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(t.ref.current!.state.expanded).toBe(true);
    // Already focused: nothing to report.
    await t.press('icon');
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('#19: focusing twice stays expanded, and text is never centered', async () => {
    const t = setup();
    act(() => t.input().focus());
    await flush();
    await act(() => t.ref.current!.onFocus());
    expect(t.ref.current!.state.expanded).toBe(true);
    const typed = { expanded: false, keyword: 'a', cancelTextWidth: 0 };
    expect(getGeometry(Search.defaultProps, typed, 400, 200).placeholder).toBe(20);
  });

  it('#18: the Cancel view gets no text styles', () => {
    const t = setup({ cancelButtonStyle: { fontSize: 20, width: 90 } });
    const view = t.view.getByText('Cancel').parentElement!;
    expect(view.style.width).toBe('90px');
    expect(view.style.fontSize).toBe('');
  });

  it('#22, #27, #36, #58: keyboardAppearance is accepted, blur and end editing are reported', async () => {
    const calls: string[] = [];
    const t = setup({
      keyboardAppearance: 'dark',
      beforeBlur: () => calls.push('before'),
      onBlur: (text) => calls.push(`on:${text}`),
      afterBlur: () => calls.push('after'),
    });
    act(() => t.input().focus());
    t.type('a');
    act(() => t.input().blur());
    await flush();
    expect(calls).toEqual(['before', 'on:a', 'after']);
    expect(t.ref.current!.state.expanded).toBe(true);
  });

  it('#58: collapseOnBlur collapses and keeps the text', async () => {
    const t = setup({ collapseOnBlur: true });
    act(() => t.input().focus());
    await flush();
    t.type('a');
    act(() => t.input().blur());
    await wait(250);
    expect(t.ref.current!.state).toMatchObject({ keyword: 'a', expanded: false });
  });

  it('#31: the icon is centered for any height', () => {
    expect(getInputHeight({})).toBe(30);
    expect(getInputHeight({ inputHeight: 50 })).toBe(50);
    expect(getInputHeight({ inputStyle: StyleSheet.create({ a: { height: 44 } }).a })).toBe(44);
    const t = setup({ inputHeight: 50 });
    expect(t.box().style.height).toBe('60px');
    expect(t.view.getByTestId('icon').parentElement!.style.top).toBe('23px');
  });

  it('#39: blurring is not cancelling', async () => {
    const onCancel = vi.fn();
    const t = setup({ onCancel });
    act(() => t.input().focus());
    act(() => t.input().blur());
    await flush();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('#45: the box is sized by its parent', () => {
    const computed = getComputedStyle(setup().box());
    expect(computed.width).toBe('100%');
    expect(computed.flexShrink).toBe('1');
  });

  it('#51: the Cancel width follows the title', () => {
    expect(getCancelWidth(undefined, 45)).toBe(70);
    expect(getCancelWidth(undefined, 120)).toBe(140);
    expect(getCancelWidth(100, 120)).toBe(100);
  });

  it('#59: searchDelay searches when typing stops, and keeps the keyboard', async () => {
    vi.useFakeTimers();
    const dismiss = vi.spyOn(Keyboard, 'dismiss');
    const onSearch = vi.fn();
    const t = setup({ onSearch, searchDelay: 300 });
    t.type('a');
    await act(() => vi.advanceTimersByTimeAsync(200));
    t.type('ab');
    await act(() => vi.advanceTimersByTimeAsync(299));
    expect(onSearch).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(onSearch.mock.calls).toEqual([['ab']]);
    expect(dismiss).not.toHaveBeenCalled();
  });

  it('#59: a pending search is dropped by return, clear, Cancel and unmount', async () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    const t = setup({ onSearch, searchDelay: 300 });
    t.type('a');
    await act(() => t.ref.current!.search());
    expect(onSearch).toHaveBeenCalledTimes(1);
    t.type('b');
    await act(() => t.ref.current!.onDelete());
    t.type('c');
    await act(() => t.ref.current!.onCancel());
    t.type('d');
    t.view.unmount();
    await vi.advanceTimersByTimeAsync(1000);
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('#60, #65: can be left aligned and without animation', () => {
    const state = { expanded: false, keyword: '', cancelTextWidth: 0 };
    const left = { ...Search.defaultProps, placeholderAlign: 'left' as const };
    expect(getGeometry(left, state, 400, 200)).toMatchObject({ placeholder: 20, searchIcon: 10 });
    const t = setup({ placeholderAlign: 'left', animated: false });
    expect(t.input().style.paddingLeft).toBe('20px');
    act(() => t.input().focus());
    expect(t.input().style.paddingLeft).toBe('20px');
  });

  it('#63, #69: autoFocus works on mount and when it turns on', () => {
    const t = setup({ autoFocus: true });
    expect(document.activeElement).toBe(t.input());
    cleanup();
    const late = setup({ autoFocus: false });
    expect(document.activeElement).not.toBe(late.input());
    late.update({ autoFocus: true });
    expect(document.activeElement).toBe(late.input());
  });

  it('#69, #81: value sets the text and follows the parent', async () => {
    const onChangeText = vi.fn();
    const t = setup({ value: 'a', onChangeText });
    expect(t.input().value).toBe('a');
    t.update({ value: 'b', onChangeText });
    expect(t.input().value).toBe('b');
    await t.press('clear');
    expect(onChangeText).toHaveBeenCalledWith('');
    t.update({ value: '', onChangeText });
    t.update({ value: 'c', onChangeText });
    expect(t.input().value).toBe('c');
  });

  it('a value that never changes does not block typing', () => {
    const t = setup({ value: 'a' });
    t.type('ab');
    expect(t.input().value).toBe('ab');
  });

  it('#76, #77: placeholder and cancelTitle update', () => {
    const t = setup({ placeholder: 'One', cancelTitle: 'Close' });
    t.update({ placeholder: 'Two', cancelTitle: 'Đóng' });
    expect(t.input().placeholder).toBe('Two');
    expect(t.view.getByText('Đóng')).toBeTruthy();
  });

  it('#85: the Cancel button can be removed', () => {
    const t = setup({ showCancelButton: false });
    expect(t.view.queryByTestId('cancel')).toBeNull();
    const props = { ...Search.defaultProps, showCancelButton: false };
    const state = { expanded: true, keyword: '', cancelTextWidth: 0 };
    expect(getGeometry(props, state, 400, 200).inputWidth).toBe(390);
  });

  it('#94, #99: renders without warnings, also in StrictMode', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const view = render(
      <StrictMode>
        <Search {...ids} shadowVisible animationDuration={1} />
      </StrictMode>,
    );
    act(() => view.getByTestId('input').focus());
    await flush();
    fireEvent.click(view.getByTestId('cancel'));
    await flush();
    expect(error.mock.calls).toEqual([]);
    expect(warn.mock.calls).toEqual([]);
  });
});

describe('behavior', () => {
  it('does not show the Cancel title while it is being measured', () => {
    const t = setup({ animated: true });
    act(() => void (t.ref.current as any).handleCancelLayout({ nativeEvent: { layout: { width: 120 } } }));
    expect(t.view.getByTestId('cancel').parentElement!.style.left).toBe('140px');
  });

  it('lets pointers reach the Cancel button once expanded', async () => {
    const t = setup();
    const clip = () => t.view.getByTestId('cancel').parentElement!.parentElement!;
    expect(clip().style.pointerEvents).toBe('none');
    act(() => t.input().focus());
    await flush();
    // Not "box-none": a browser ignores it and keeps "none".
    expect(clip().style.pointerEvents).toBe('auto');
    expect(t.view.getByTestId('cancel').parentElement!.style.pointerEvents).toBe('auto');
  });

  it('reports typing at once, with the new text', () => {
    const onChangeText = vi.fn();
    const t = setup({ onChangeText });
    t.type('a');
    t.type('ab');
    expect(onChangeText.mock.calls).toEqual([['a'], ['ab']]);
  });

  it('Cancel clears, collapses and dismisses the keyboard', async () => {
    const t = setup();
    act(() => t.input().focus());
    await flush();
    t.type('a');
    await t.press('cancel');
    expect(t.ref.current!.state).toMatchObject({ keyword: '', expanded: false });
    expect(document.activeElement).not.toBe(t.input());
  });

  it('keyboardShouldPersist keeps the keyboard on search and Cancel', async () => {
    const dismiss = vi.spyOn(Keyboard, 'dismiss');
    const t = setup({ keyboardShouldPersist: true });
    await act(() => t.ref.current!.onSearch());
    await act(() => t.ref.current!.onCancel());
    expect(dismiss).not.toHaveBeenCalled();
  });

  it('mirrors the layout in rtl', () => {
    const t = setup({ direction: 'rtl', placeholderAlign: 'left' });
    expect(t.input().style.paddingRight).toBe('20px');
    expect(t.view.getByTestId('icon').parentElement!.style.right).toBe('10px');
  });

  it('keeps hidden buttons out of reach', async () => {
    const onCancel = vi.fn();
    const t = setup({ onCancel });
    await t.press('cancel');
    expect(onCancel).not.toHaveBeenCalled();
    expect(t.view.queryAllByRole('button')).toHaveLength(0);
    t.type('a');
    expect(t.view.getByRole('button', { name: 'Clear' })).toBeTruthy();
  });

  it('passes textInputProps through, without giving up its own handlers', () => {
    const t = setup({ textInputProps: { maxLength: 5 } });
    expect(t.input().maxLength).toBe(5);
    expect(t.view.getByRole('searchbox')).toBe(t.input());
  });

  it('calls onLayout, and does nothing after unmount', async () => {
    const onLayout = vi.fn();
    const t = setup({ onLayout });
    t.layout(300);
    expect(onLayout).toHaveBeenCalled();
    const box = t.ref.current!;
    t.view.unmount();
    await box.onCancel();
    await box.focus('late');
  });
});
