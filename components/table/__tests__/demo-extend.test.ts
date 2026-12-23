import React from 'react';

import { extendTest } from '../../../tests/shared/demoTest';
import { act, fireEvent, render, within } from '../../../tests/utils';
import NestedTable from '../demo/nested-table';

extendTest('table', {
  skip: [
    'ajax.tsx',
    'nested-table.tsx', // Exercise a single row menu below instead of forcing every popup open.
    'virtual-list.tsx',
    'summary.tsx',
    'sticky.tsx',
    'fixed-gapped-columns.tsx',
    'fixed-columns.tsx',
    'fixed-columns-header.tsx',
    'row-selection-debug.tsx',
    'drag-sorting.tsx',
    'drag-sorting-handler.tsx',
    'drag-column-sorting.tsx',
    'auto-height.tsx',
  ],
});

it('opens only the hovered row menu in the nested table demo', () => {
  jest.useFakeTimers();
  const errorSpy = jest.spyOn(console, 'error');
  try {
    const { getAllByText, getByRole, queryByRole } = render(React.createElement(NestedTable));
    expect(queryByRole('menu')).toBeNull();

    fireEvent.mouseEnter(getAllByText('More')[0]);
    act(() => {
      jest.runOnlyPendingTimers();
    });

    const items = within(getByRole('menu')).getAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual(['Action 1', 'Action 2']);
    expect(errorSpy).not.toHaveBeenCalled();
  } finally {
    errorSpy.mockRestore();
  }
});
