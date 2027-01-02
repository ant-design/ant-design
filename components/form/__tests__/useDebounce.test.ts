import { act, renderHook } from '@testing-library/react';

import useDebounce from '../hooks/useDebounce';

describe('Form error debounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });
  it('does not clear a newer error when a pending empty result expires', () => {
    const { result, rerender, unmount } = renderHook((errors: string[]) => useDebounce(errors), {
      initialProps: ['first'],
    });
    const tick = (ms: number) => {
      act(() => {
        jest.advanceTimersByTime(ms);
      });
    };
    rerender([]);
    tick(5);
    expect(result.current).toEqual(['first']);
    rerender(['second']);
    tick(1);
    expect(result.current).toEqual(['second']);
    tick(10);
    expect(result.current).toEqual(['second']);
    rerender([]);
    tick(10);
    expect(result.current).toEqual([]);
    const pending = jest.getTimerCount();
    rerender(['third']);
    unmount();
    expect(jest.getTimerCount()).toBe(pending);
  });
});
