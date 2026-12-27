import { renderHook } from '@testing-library/react';

import type { ThemeConfig } from '../context';
import useTheme from '../hooks/useTheme';

describe('ConfigProvider theme inheritance', () => {
  it('distinguishes a local empty theme from no theme during updates', () => {
    const parent: ThemeConfig = { cssVar: { key: 'parent' }, token: { colorPrimary: '#111' } };
    type Props = { theme?: ThemeConfig };
    const initialProps: Props = { theme: {} };
    const { result, rerender } = renderHook(({ theme }: Props) => useTheme(theme, parent), {
      initialProps,
    });
    const localKey = result.current?.cssVar?.key;
    expect(localKey).toBeDefined();
    expect(localKey).not.toBe('parent');
    rerender({});
    expect(result.current).toBe(parent);
    rerender({ theme: {} });
    expect(result.current?.cssVar?.key).toBe(localKey);
    expect(result.current?.token?.colorPrimary).toBe('#111');
  });
});
