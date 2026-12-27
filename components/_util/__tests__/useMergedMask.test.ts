import { renderHook } from '@testing-library/react';

import { normalizeMaskConfig, useMergedMask } from '../hooks/useMergedMask';
import type { MaskType } from '../hooks/useMergedMask';

describe('useMergedMask', () => {
  it('does not persist a legacy closable value in a shared mask', () => {
    const mask = Object.freeze({ blur: true });
    expect(normalizeMaskConfig(mask, false)).toEqual({ blur: true, closable: false });
    expect(normalizeMaskConfig(mask, true)).toEqual({ blur: true, closable: true });
    expect(mask).toEqual({ blur: true });
  });

  it('restores context settings when local overrides are removed', () => {
    const context = { blur: true, closable: false };
    type Props = { mask?: MaskType; closable?: boolean };
    const initialProps: Props = { mask: { blur: false, closable: false }, closable: true };
    const { result, rerender } = renderHook(
      ({ mask, closable }: Props) => useMergedMask(mask, context, 'ant-modal', closable),
      { initialProps },
    );
    expect(result.current).toEqual([true, { mask: undefined }, false]);
    rerender({ mask: true, closable: true });
    expect(result.current).toEqual([true, { mask: 'ant-modal-mask-blur' }, true]);
    rerender({});
    expect(result.current).toEqual([true, { mask: 'ant-modal-mask-blur' }, false]);
  });
});
