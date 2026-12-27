import { EXPAND_COLUMN } from '@rc-component/table';
import { renderHook } from '@testing-library/react';

import useFilledColumns from '../hooks/useFilledColumns';
import { SELECTION_COLUMN } from '../hooks/useSelection';
import type { ColumnsType, ColumnType } from '../interface';

describe('Table default columns', () => {
  it('preserves column sentinels and applies updated defaults at each level', () => {
    type Row = { name: string };
    const columns: ColumnsType<Row> = [
      SELECTION_COLUMN,
      { title: 'Group', children: [{ dataIndex: 'name', ellipsis: false }, { key: 'other' }] },
      EXPAND_COLUMN,
    ];
    type Props = { defaults?: Partial<ColumnType<Row>> };
    const initialProps: Props = { defaults: { ellipsis: true, align: 'end' } };
    const { result, rerender } = renderHook(
      ({ defaults }: Props) => useFilledColumns(columns, defaults),
      { initialProps },
    );
    expect(result.current[0]).toBe(SELECTION_COLUMN);
    expect(result.current[2]).toBe(EXPAND_COLUMN);
    expect(result.current[1]).toMatchObject({
      align: 'end',
      children: [{ ellipsis: false }, { ellipsis: true }],
    });
    rerender({ defaults: { align: 'center' } });
    expect(result.current[1]).toMatchObject({
      children: [{ align: 'center' }, { align: 'center' }],
    });
    rerender({});
    expect(result.current).toBe(columns);
    expect(columns[1]).not.toHaveProperty('align');
  });
});
