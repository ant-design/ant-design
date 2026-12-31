import { renderHook } from '@testing-library/react';

import useRefs from '../hooks/useRefs';

describe('Masonry item refs', () => {
  it('forgets detached keys and accepts a replacement with the same key', () => {
    const { result, rerender } = renderHook(() => useRefs());
    const first = document.createElement('div');
    const second = document.createElement('div');
    const replacement = document.createElement('div');
    const [setRef] = result.current;
    setRef(0, first);
    setRef('0', second);
    setRef(0, null);
    rerender();
    expect(result.current[1](0)).toBeUndefined();
    expect(result.current[1]('0')).toBe(second);
    result.current[0](0, replacement);
    expect(result.current[1](0)).toBe(replacement);
  });
});
