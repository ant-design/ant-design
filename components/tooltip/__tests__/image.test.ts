import React from 'react';

import Tooltip from '..';
import arrowCenterImageTest from '../../../tests/shared/arrowCenterImageTest';
import { imageDemoTest } from '../../../tests/shared/imageTest';

describe('Tooltip image', () => {
  // Must be first: popups only render in the first jsdom window of a test file
  describe('arrow points at center with large radius', () => {
    arrowCenterImageTest('tooltip-arrow-center-large-radius', 16, 'rightTop', (props) =>
      React.createElement(Tooltip, { ...props, title: 'rightTop' }),
    );
  });

  imageDemoTest('tooltip', {
    onlyViewport: ['shift.tsx'],
  });
});
