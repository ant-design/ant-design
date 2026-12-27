import { act, renderHook } from '@testing-library/react';

import { useMultipleSelect } from '../hooks/useMultipleSelect';

describe('useMultipleSelect', () => {
  it('uses original positions and the full data when selecting backwards', () => {
    const data = ['a', 'b', 'c', 'd'];
    const { result } = renderHook(() =>
      useMultipleSelect<string, number>((item, index, items) => {
        expect(items).toBe(data);
        expect(data[index]).toBe(item);
        return index;
      }),
    );
    const keys = new Set([0, 3]);
    act(() => {
      result.current[1](3);
    });
    act(() => {
      expect(result.current[0](2, data, keys)).toEqual([2]);
    });
    expect(keys).toEqual(new Set([0, 2, 3]));

    act(() => {
      expect(result.current[0](2, data, keys)).toEqual([2, 3]);
    });
    expect(keys).toEqual(new Set([0]));
  });
});
