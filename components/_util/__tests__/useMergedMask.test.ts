import { normalizeMaskConfig } from '../hooks/useMergedMask';

describe('normalizeMaskConfig', () => {
  it('does not persist a legacy closable value in a shared mask', () => {
    const mask = Object.freeze({ blur: true });
    expect(normalizeMaskConfig(mask, false)).toEqual({ blur: true, closable: false });
    expect(normalizeMaskConfig(mask, true)).toEqual({ blur: true, closable: true });
    expect(mask).toEqual({ blur: true });
  });
});
