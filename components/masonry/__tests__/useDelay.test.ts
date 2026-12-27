import { renderHook } from '@testing-library/react';

import useDelay from '../hooks/useDelay';

describe('Masonry delayed measurements', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });
  it('runs the latest measurement once when props change before the frame', () => {
    const first = jest.fn();
    const next = jest.fn();
    const { result, rerender, unmount } = renderHook(({ measure }) => useDelay(measure), {
      initialProps: { measure: first },
    });
    result.current();
    result.current();
    rerender({ measure: next });
    jest.advanceTimersByTime(32);
    expect(first).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
    result.current();
    unmount();
    jest.advanceTimersByTime(32);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
