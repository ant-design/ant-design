import React from 'react';

import expectMemoizedContext from '../../../tests/shared/expectMemoizedContext';
import Row from '../row';
import RowContext from '../RowContext';

it('keeps RowContext stable until wrap changes', () => {
  expectMemoizedContext(
    RowContext,
    (child, changed) => <Row wrap={!changed}>{child}</Row>,
    { wrap: true },
    { wrap: false },
  );
});
