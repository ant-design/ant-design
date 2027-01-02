import React from 'react';
import { render } from '@testing-library/react';

import TimePicker from '..';
import ConfigProvider from '../../config-provider';
import slSI from '../../locale/sl_SI';
import sqAL from '../../locale/sq_AL';

describe('TimePicker column labels per locale', () => {
  it.each([
    ['sl_SI', slSI],
    ['sq_AL', sqAL],
  ])('%s gives every time column an accessible name', (_name, locale) => {
    render(
      <ConfigProvider locale={locale}>
        <TimePicker open use12Hours format="h:mm:ss a" />
      </ConfigProvider>,
    );
    const labels = Array.from(document.querySelectorAll('.ant-picker-time-panel-column')).map(
      (ul) => ul.getAttribute('aria-label'),
    );
    expect(labels).toEqual([
      'Select an hour',
      'Select a minute',
      'Select a second',
      'Select a meridiem',
    ]);
  });

  it.each([
    ['sl_SI', slSI],
    ['sq_AL', sqAL],
  ])('%s shows AM and PM in the meridiem column', (_name, locale) => {
    render(
      <ConfigProvider locale={locale}>
        <TimePicker open use12Hours format="h:mm:ss a" />
      </ConfigProvider>,
    );
    const meridiem = document.querySelectorAll('.ant-picker-time-panel-column')[3];
    const texts = Array.from(meridiem.querySelectorAll('li')).map((li) => li.textContent);
    expect(texts).toEqual(['AM', 'PM']);
  });
});
