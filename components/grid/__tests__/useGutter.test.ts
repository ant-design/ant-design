import { renderHook } from '@testing-library/react';

import type { ScreenMap } from '../../_util/responsiveObserver';
import useGutter from '../hooks/useGutter';
import type { RowProps } from '../row';

describe('Grid responsive gutters', () => {
  it('resolves each axis independently, including zero and CSS lengths', () => {
    const gutter: RowProps['gutter'] = [
      { sm: 12, lg: 0 },
      { xs: 4, md: 24 },
    ];
    const wide: ScreenMap = { sm: true, md: true, lg: true };
    const { result, rerender } = renderHook((screens: ScreenMap) => useGutter(gutter, screens), {
      initialProps: wide,
    });
    expect(result.current).toEqual([0, 24]);
    rerender({ sm: true, md: true });
    expect(result.current).toEqual([12, 24]);
    rerender({ sm: true });
    expect(result.current).toEqual([12, undefined]);
    rerender({ xs: true });
    expect(result.current).toEqual([undefined, 4]);
    const fixed = renderHook(() => useGutter([{ sm: 12, lg: 0 }, '1.5rem'], wide));
    expect(fixed.result.current).toEqual([0, '1.5rem']);
  });
});
