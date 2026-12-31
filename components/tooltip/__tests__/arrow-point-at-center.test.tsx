import React from 'react';
import type { TriggerProps } from '@rc-component/trigger';

import Tooltip from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Dropdown from '../../dropdown';
import Popconfirm from '../../popconfirm';
import Popover from '../../popover';
import Tour from '../../tour';

let triggerProps: TriggerProps;

jest.mock('@rc-component/trigger', () => {
  let Trigger = jest.requireActual('@rc-component/trigger/lib/mock');
  Trigger = Trigger.default || Trigger;
  const h: typeof React = jest.requireActual('react');

  return {
    default: h.forwardRef<HTMLElement, TriggerProps>((props, ref) => {
      triggerProps = props;
      return h.createElement(Trigger, { ref, ...props });
    }),
    __esModule: true,
  };
});

describe('arrow.pointAtCenter', () => {
  const arrow = { pointAtCenter: true };

  // `borderRadius: 12` derives `borderRadiusLG: 14`, which moves the arrow from 12px to 16px.
  it.each([
    ['Tooltip', 12, <Tooltip key="tooltip" open arrow={arrow} title="title" />],
    ['Popover', 16, <Popover key="popover" open arrow={arrow} content="content" />],
    ['Popconfirm', 16, <Popconfirm key="popconfirm" open arrow={arrow} title="title" />],
    [
      'Dropdown',
      16,
      <Dropdown key="dropdown" open arrow={arrow} menu={{ items: [] }}>
        <span />
      </Dropdown>,
    ],
    [
      'Tour',
      16,
      <Tour
        key="tour"
        open
        arrow={arrow}
        steps={[{ title: 'title', target: () => document.body }]}
      />,
    ],
  ])('%s offsets the popup by the arrow position in its style', (_, arrowOffset, node) => {
    render(<ConfigProvider theme={{ token: { borderRadius: 12 } }}>{node}</ConfigProvider>);

    const { topLeft, topRight } = triggerProps.builtinPlacements!;
    expect(topLeft.offset![0]).toBe(-arrowOffset - 8);
    expect(topRight.offset![0]).toBe(arrowOffset + 8);
  });
});
