import React from 'react';

import Popover from '..';
import arrowCenterImageTest from '../../../tests/shared/arrowCenterImageTest';
import { imageDemoTest } from '../../../tests/shared/imageTest';

describe('Popover image', () => {
  // Must be first: popups only render in the first jsdom window of a test file
  describe('arrow points at center with large radius', () => {
    arrowCenterImageTest('popover-arrow-center-large-radius', 12, 'topLeft', (props) =>
      React.createElement(Popover, { ...props, title: 'topLeft', content: 'Content' }),
    );
  });

  imageDemoTest('popover', {
    onlyViewport: ['shift.tsx', 'arrow-point-at-center.tsx'],
  });
});
