import React from 'react';

import Table from '..';
import imageTest, { imageDemoTest } from '../../../tests/shared/imageTest';

describe('Table image', () => {
  imageDemoTest('table', {
    skip: ['virtual-list.tsx', 'row-selection-debug.tsx', 'sticky.tsx', 'auto-height.tsx'],
  });

  describe('tree expand icons in forced colors', () => {
    beforeAll(() => page.emulateMediaFeatures([{ name: 'forced-colors', value: 'active' }]));
    afterAll(() => page.emulateMediaFeatures([]));

    imageTest(
      React.createElement(Table, {
        columns: [{ title: 'Name', dataIndex: 'key' }],
        dataSource: [
          { key: 'Design', children: [{ key: 'Components', children: [{ key: 'Table' }] }] },
        ],
        expandable: { defaultExpandedRowKeys: ['Design'] },
        pagination: false,
      }),
      'table-expand-icons-forced-colors',
      __filename,
      { onlyViewport: true },
    );
  });
});
