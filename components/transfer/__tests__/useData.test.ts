import { renderHook } from '@testing-library/react';

import useData from '../hooks/useData';

describe('Transfer useData', () => {
  it('inserts late records in target order without changing source records', () => {
    type Row = { id: string | number; title: string };
    const numeric: Row = Object.freeze({ id: 1, title: 'Numeric' });
    const text: Row = Object.freeze({ id: '1', title: 'Text' });
    const pending: Row = Object.freeze({ id: 2, title: 'Pending' });
    const rowKey = (row: Row) => row.id;
    const { result, rerender } = renderHook(
      ({ rows, targets }: { rows: Row[]; targets: Row['id'][] }) => useData(rows, rowKey, targets),
      { initialProps: { rows: [numeric, text], targets: [2, '1'] } },
    );
    expect(result.current[1].map((row) => row.title)).toEqual(['Numeric']);
    expect(result.current[2].map((row) => row.title)).toEqual(['Text']);
    rerender({ rows: [text, numeric, pending], targets: [2, '1'] });
    expect(result.current[2].map((row) => row.title)).toEqual(['Pending', 'Text']);
    rerender({ rows: [text, numeric, pending], targets: [1] });
    expect(result.current[1].map((row) => row.title)).toEqual(['Text', 'Pending']);
    expect(result.current[2].map((row) => row.title)).toEqual(['Numeric']);
    expect(numeric).not.toHaveProperty('key');
  });
});
