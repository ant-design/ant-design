import React from 'react';

import expectMemoizedContext from '../../../tests/shared/expectMemoizedContext';
import Anchor from '../Anchor';
import AnchorContext from '../context';

it('keeps the anchor context stable until the direction changes', () => {
  expectMemoizedContext(
    AnchorContext,
    (child, changed) => (
      <Anchor affix={false} direction={changed ? 'horizontal' : 'vertical'}>
        {child}
      </Anchor>
    ),
    { direction: 'vertical' },
    { direction: 'horizontal' },
  );
});
