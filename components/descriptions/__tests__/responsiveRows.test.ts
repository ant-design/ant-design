import { renderHook } from '@testing-library/react';

import type { DescriptionsItemType } from '..';
import type { ScreenMap } from '../../_util/responsiveObserver';
import useItems from '../hooks/useItems';
import useRow from '../hooks/useRow';

describe('Descriptions responsive rows', () => {
  it('recomputes the remaining width for filled and trailing items', () => {
    const items: DescriptionsItemType[] = [
      { key: 'name', span: { xs: 1, lg: 2 } },
      { key: 'value', span: 'filled' },
      { key: 'note' },
    ];
    type Props = { columns: number; screens: ScreenMap };
    const initialProps: Props = { columns: 4, screens: { lg: true } };
    const { result, rerender } = renderHook(
      ({ columns, screens }: Props) => {
        const rows = useRow(columns, useItems(screens, items));
        return rows.map((row) => row.map((item) => item.span ?? 1));
      },
      { initialProps },
    );
    expect(result.current).toEqual([[2, 2], [4]]);
    rerender({ columns: 2, screens: { xs: true } });
    expect(result.current).toEqual([[1, 1], [2]]);
    rerender(initialProps);
    expect(result.current).toEqual([[2, 2], [4]]);
    expect(items[1].span).toBe('filled');
    expect(items[2]).not.toHaveProperty('span');
  });
});
