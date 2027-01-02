import { act, renderHook } from '@testing-library/react';

import usePercent from '../usePercent';

describe('Spin auto progress', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });
  it('stops ticking at the plateau and resets on the next run', () => {
    const baseline = jest.getTimerCount();
    type Props = { spinning: boolean; percent: number | 'auto' };
    const initialProps: Props = { spinning: true, percent: 'auto' };
    const { result, rerender, unmount } = renderHook(
      ({ spinning, percent }: Props) => usePercent(spinning, percent),
      { initialProps },
    );
    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe(5);
    act(() => {
      jest.advanceTimersByTime(120000);
    });
    expect(result.current).toBeGreaterThan(96);
    expect(result.current).toBeLessThan(100);
    expect(jest.getTimerCount()).toBe(baseline);
    rerender({ spinning: false, percent: 'auto' });
    rerender(initialProps);
    expect(result.current).toBe(0);
    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe(5);
    rerender({ spinning: true, percent: 42 });
    expect(result.current).toBe(42);
    expect(jest.getTimerCount()).toBe(baseline);
    rerender(initialProps);
    unmount();
    expect(jest.getTimerCount()).toBe(baseline);
  });
});
