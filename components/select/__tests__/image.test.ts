import React from 'react';
import type { Page } from 'puppeteer';

import Select from '..';
import imageTest, { imageDemoTest } from '../../../tests/shared/imageTest';
import ClearSuffixDebug from '../demo/clear-suffix-debug';

const clearSuffixDebugFilename = 'components/select/demo/clear-suffix-debug.tsx';
const interactiveSuffixSelector = '.ant-select-show-arrow';

const expectSuffixNotHitTarget = async (testPage: Page) => {
  const suffixHit = await testPage.evaluate((selector) => {
    const suffix = document.querySelector<HTMLElement>(selector);

    if (!suffix) {
      throw new Error(`Missing suffix: ${selector}`);
    }

    const { left, top, width, height } = suffix.getBoundingClientRect();
    const target = document.elementFromPoint(left + width / 4, top + height / 2);

    return target === suffix || suffix.contains(target);
  }, `${interactiveSuffixSelector} .ant-select-suffix`);

  expect(suffixHit).toBe(false);
};

describe('Select image', () => {
  describe('single select in a constrained flex container', () => {
    const longText =
      'A very long option label that should be truncated instead of widening the container';
    const options = [{ value: 'long', label: longText }];
    const flexStyle = { display: 'flex', width: 200 };
    const selectStyle = { flex: 1 };

    const renderRow = (select: React.ReactElement) =>
      React.createElement(
        'div',
        { className: 'select-flex-overflow', style: flexStyle },
        select,
        React.createElement('span', { style: { flex: '0 0 40px' } }, 'End'),
      );

    imageTest(
      React.createElement(
        'div',
        null,
        renderRow(React.createElement(Select, { placeholder: longText, style: selectStyle })),
        renderRow(
          React.createElement(Select, { defaultValue: 'long', options, style: selectStyle }),
        ),
        React.createElement(
          'div',
          { className: 'select-auto-width' },
          React.createElement(Select, { placeholder: 'Short' }),
          React.createElement(Select, { placeholder: longText }),
        ),
      ),
      'select-flex-overflow',
      'components/select/__tests__/image.test.ts',
      {
        beforeScreenshot: async (testPage) => {
          const { rows, naturalWidths } = await testPage.evaluate(() => ({
            rows: Array.from(document.querySelectorAll<HTMLElement>('.select-flex-overflow')).map(
              (row) => {
                const select = row.querySelector<HTMLElement>('.ant-select')!;
                const content =
                  select.querySelector<HTMLElement>('.ant-select-placeholder') ??
                  select.querySelector<HTMLElement>('.ant-select-content')!;
                return {
                  width: select.getBoundingClientRect().width,
                  overflows: row.scrollWidth > row.clientWidth,
                  truncated: content.scrollWidth > content.clientWidth,
                };
              },
            ),
            naturalWidths: Array.from(
              document.querySelectorAll<HTMLElement>('.select-auto-width .ant-select'),
              (select) => select.getBoundingClientRect().width,
            ),
          }));

          expect(rows).toHaveLength(2);
          rows.forEach((row) => {
            expect(row.width).toBeCloseTo(160);
            expect(row.overflows).toBe(false);
            expect(row.truncated).toBe(true);
          });
          expect(naturalWidths).toHaveLength(2);
          expect(naturalWidths[1]).toBeGreaterThan(naturalWidths[0]);
        },
      },
    );
  });

  describe('clear suffix hover', () => {
    describe('interactive suffix', () => {
      imageTest(
        React.createElement(ClearSuffixDebug),
        'select-clear-suffix-debug-interactive-hover',
        clearSuffixDebugFilename,
        {
          beforeScreenshot: expectSuffixNotHitTarget,
          hoverSelector: interactiveSuffixSelector,
        },
      );
    });

    describe('no suffix', () => {
      imageTest(
        React.createElement(ClearSuffixDebug),
        'select-clear-suffix-debug-no-suffix-hover',
        clearSuffixDebugFilename,
        { hoverSelector: '.ant-select-allow-clear:not(.ant-select-show-arrow)' },
      );
    });
  });

  imageDemoTest('select', {
    mobile: ['basic.tsx'],
    skip: ['debug-flip-shift.tsx'],
  });

  describe('clear suffix touch', () => {
    imageTest(
      React.createElement(ClearSuffixDebug),
      'select-clear-suffix-debug-touch',
      clearSuffixDebugFilename,
      { beforeScreenshot: expectSuffixNotHitTarget, mobile: true },
    );
  });
});
