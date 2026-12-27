import { renderHook } from '@testing-library/react';

import useLazyKVMap from '../hooks/useLazyKVMap';

describe('Table record lookup', () => {
  it('indexes child arrays without traversing scalar metadata', () => {
    type Row = { id: number; children?: number | Row[]; nested?: Row[] };
    const leaf = { id: 2 };
    const alternate = { id: 3 };
    const rows: Row[] = [
      { id: 0, children: 2 },
      { id: 1, children: [leaf], nested: [alternate] },
    ];
    const getKey = (row: Row) => row.id;
    const { result, rerender } = renderHook(
      ({ data, field }: { data: Row[]; field: string }) => useLazyKVMap(data, field, getKey),
      { initialProps: { data: rows, field: 'children' } },
    );
    expect(result.current[0](0)).toBe(rows[0]);
    expect(result.current[0](2)).toBe(leaf);
    rerender({ data: rows, field: 'nested' });
    expect(result.current[0](2)).toBeUndefined();
    expect(result.current[0](3)).toBe(alternate);
    const replacement = { id: 3 };
    rerender({ data: [replacement], field: 'nested' });
    expect(result.current[0](3)).toBe(replacement);
  });
});
