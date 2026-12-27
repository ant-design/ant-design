import { act, renderHook } from '@testing-library/react';

import useFrameState from '../hooks/useFrameState';

describe('Form frame updates', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });
  it('keeps the update order when React batches several frames into one render', () => {
    const { result } = renderHook(() => useFrameState(''));
    act(() => {
      const update = result.current[1];
      update((value) => `${value}A`);
      update((value) => `${value}B`);
      jest.advanceTimersByTime(32);
      update((value) => `${value}C`);
      jest.advanceTimersByTime(32);
      update((value) => `${value}D`);
      jest.advanceTimersByTime(32);
    });
    expect(result.current[0]).toBe('ABCD');
  });
  it('discards pending updates when their field unmounts', () => {
    const update = jest.fn(() => 'stale');
    const { result, unmount } = renderHook(() => useFrameState('initial'));
    result.current[1](update);
    unmount();
    jest.advanceTimersByTime(32);
    expect(update).not.toHaveBeenCalled();
  });
});
