import { renderHook } from '@testing-library/react';

import useStackConfig from '../hooks/useStackConfig';
import type { StackConfigInput } from '../hooks/useStackConfig';

describe('Notification stack configuration', () => {
  it('inherits absent fields and preserves local zero and false overrides', () => {
    const defaults = Object.freeze({ threshold: 5, offset: 12 });
    type Props = { stack: StackConfigInput };
    const initialProps: Props = { stack: { threshold: undefined, offset: 0 } };
    const { result, rerender } = renderHook(({ stack }: Props) => useStackConfig(stack, defaults), {
      initialProps,
    });
    expect(result.current).toEqual({ threshold: 5, offset: 0 });
    rerender({ stack: false });
    expect(result.current).toBe(false);
    rerender({ stack: true });
    expect(result.current).toEqual({ threshold: 5, offset: 12 });
    rerender({ stack: { threshold: 2 } });
    expect(result.current).toEqual({ threshold: 2, offset: 12 });
  });
});
