import { renderHook } from '@testing-library/react';

import type { InputRef } from '..';
import useRemovePasswordTimeout from '../hooks/useRemovePasswordTimeout';

describe('Input value attribute cleanup', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('coalesces a burst, allows the next cleanup and cancels pending work on unmount', () => {
    const input = document.createElement('input');
    input.type = 'password';
    input.setAttribute('value', 'sample');
    const ref = { current: { input } as InputRef };
    const { result, unmount } = renderHook(() => useRemovePasswordTimeout(ref));
    const baseline = jest.getTimerCount();
    result.current();
    result.current();
    result.current();
    expect(jest.getTimerCount()).toBe(baseline + 1);
    jest.runOnlyPendingTimers();
    expect(input).not.toHaveAttribute('value');
    input.setAttribute('value', 'next');
    result.current();
    jest.runOnlyPendingTimers();
    expect(input).not.toHaveAttribute('value');
    input.setAttribute('value', 'pending');
    result.current();
    unmount();
    jest.runOnlyPendingTimers();
    expect(input).toHaveAttribute('value', 'pending');
  });
});
