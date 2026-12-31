import type React from 'react';

import type { TourProps } from '../.';
import { extendTest } from '../../../tests/shared/demoTest';

jest.mock('../.', () => {
  const OriReact: typeof React = jest.requireActual('react');
  const OriTour = jest.requireActual('../.').default;
  const ProxyTour = OriReact.forwardRef<any, TourProps>((props, ref) =>
    OriReact.createElement(OriTour, { ...props, open: true, ref }),
  );
  Object.assign(ProxyTour, {
    useTour: OriTour.useTour,
    _InternalPanelDoNotUseOrYouWillBeFired: OriTour._InternalPanelDoNotUseOrYouWillBeFired,
  });
  return ProxyTour;
});

extendTest('tour', { skip: ['render-panel.tsx'] });
