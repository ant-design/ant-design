import React from 'react';

import InputNumber from '..';
import imageTest, { imageDemoTest } from '../../../tests/shared/imageTest';

describe('InputNumber image', () => {
  describe('prefix and suffix on hover', () => {
    imageTest(
      React.createElement(InputNumber, { prefix: 'USD', suffix: 'kg', defaultValue: 123 }),
      'input-number-affixes-hover',
      __filename,
      {
        beforeScreenshot: async (testPage) => {
          const selector = '.ant-input-number';
          const width = await testPage.$eval(selector, (el) => el.getBoundingClientRect().width);
          await testPage.hover(selector);

          const layout = await testPage.$eval(selector, (el) => {
            const input = el.querySelector('input')!;
            const suffix = el.querySelector('.ant-input-number-suffix')!;
            const actions = el.querySelector('.ant-input-number-actions')!;
            return {
              width: el.getBoundingClientRect().width,
              inputWidth: input.clientWidth,
              valueWidth: input.scrollWidth,
              suffixEnd: suffix.getBoundingClientRect().right,
              actionsStart: actions.getBoundingClientRect().left,
            };
          });

          expect(layout.width).toBe(width);
          expect(layout.inputWidth).toBeGreaterThan(0);
          expect(layout.inputWidth).toBeGreaterThanOrEqual(layout.valueWidth);
          expect(layout.suffixEnd).toBeLessThanOrEqual(layout.actionsStart);
        },
      },
    );
  });

  imageDemoTest('input-number');
});
