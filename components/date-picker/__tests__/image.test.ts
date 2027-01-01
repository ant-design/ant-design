import React from 'react';
import type { Page } from 'puppeteer';

import DatePicker from '..';
import imageTest, { imageDemoTest } from '../../../tests/shared/imageTest';

const expectSecondPanelDateClickable = async (testPage: Page) => {
  await testPage.setViewport({ width: 375, height: 667, isMobile: true, hasTouch: true });

  const panels = (await testPage.$('.ant-picker-panels'))!;
  const { x, y, width, height } = (await panels.boundingBox())!;

  // The stacked panels should fit the screen, and the second one is reached by scrolling
  expect(x).toBeGreaterThanOrEqual(0);
  expect(x + width).toBeLessThanOrEqual(375);

  await testPage.mouse.move(x + width / 2, y + height / 2);
  await testPage.mouse.wheel({ deltaY: 1000 });
  await testPage.waitForFunction((node) => node.scrollTop > 0, {}, panels);

  // The page is static HTML, so check which date receives the click
  const clickedDate = testPage.evaluate(
    () =>
      new Promise<string | null | undefined>((resolve) => {
        document.addEventListener(
          'click',
          ({ target }) => resolve((target as HTMLElement).closest('td')?.getAttribute('title')),
          { once: true },
        );
      }),
  );
  const date = (await testPage.$('.ant-picker-cell-in-view[title="2016-12-15"]'))!;
  const box = (await date.boundingBox())!;
  await testPage.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

  expect(await clickedDate).toBe('2016-12-15');
};

describe('DatePicker image', () => {
  imageDemoTest('date-picker', {
    openTriggerClassName: 'ant-picker-dropdown',
  });

  describe('range picker on small screen', () => {
    beforeAll(async () => {
      await jestPuppeteer.resetPage();
    });

    imageTest(
      React.createElement(DatePicker.RangePicker),
      'date-picker-range-small-screen',
      __filename,
      {
        beforeScreenshot: expectSecondPanelDateClickable,
        mobile: true,
        onlyViewport: true,
        openTriggerClassName: 'ant-picker-dropdown',
      },
    );
  });
});
