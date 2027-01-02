import React from 'react';
import type { Page } from 'puppeteer';

import { ConfigProvider } from '../../components';
import type { TooltipProps } from '../../components';
import imageTest from './imageTest';

type ArrowPopupProps = Pick<
  TooltipProps,
  | 'arrow'
  | 'autoAdjustOverflow'
  | 'children'
  | 'getPopupContainer'
  | 'motion'
  | 'open'
  | 'placement'
>;

const expectArrowAtTarget = async (page: Page) => {
  const distance = await page.evaluate(() => {
    const target = document.querySelector('[data-arrow-target]')!.getBoundingClientRect();
    const popup = document.querySelector('[class*="-placement-"]')!;
    const arrow = popup.querySelector('[class$="-arrow"]')!.getBoundingClientRect();
    const vertical = /-placement-(left|right)/.test(popup.className);

    return vertical
      ? arrow.top + arrow.height / 2 - target.top
      : arrow.left + arrow.width / 2 - target.left;
  });

  expect(Math.abs(distance)).toBeLessThan(0.5);
};

// jsdom has no layout, so popups treat the target as hidden and skip the alignment
const markVisible = (node: HTMLElement | null) => {
  if (node) {
    Object.defineProperty(node, 'offsetParent', { value: node.parentElement });
  }
};

/**
 * Popups are aligned in jsdom, where every rect is empty, and painted in the browser.
 * A zero-size target has the same rect in both, so the painted arrow must point at it.
 */
export default function arrowCenterImageTest(
  identifier: string,
  borderRadius: number,
  placement: TooltipProps['placement'],
  renderPopup: (props: ArrowPopupProps) => React.ReactElement,
) {
  imageTest(
    <ConfigProvider theme={{ token: { borderRadius } }}>
      <div style={{ height: 160, paddingBlockStart: 100, paddingInlineStart: 100 }}>
        <div style={{ position: 'relative', width: 0, height: 0 }}>
          {renderPopup({
            open: true,
            // Otherwise the screenshot is taken before the popup fades in
            motion: { motionName: '' },
            placement,
            arrow: { pointAtCenter: true },
            autoAdjustOverflow: false,
            getPopupContainer: (node) => node.parentElement!,
            children: (
              <div
                ref={markVisible}
                data-arrow-target
                style={{ width: 0, height: 0, outline: '2px solid red' }}
              />
            ),
          })}
        </div>
      </div>
    </ConfigProvider>,
    identifier,
    identifier,
    { waitForAlign: true, beforeScreenshot: expectArrowAtTarget },
  );
}
