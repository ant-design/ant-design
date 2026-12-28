import React from 'react';
import dayjs from 'dayjs';

import allowClearTest from '../../../tests/shared/allowClearTest';
import { render } from '../../../tests/utils';
import DatePicker from '../../date-picker';
import zhCN from '../../locale/zh_CN';
import TimePicker from '../../time-picker';

const date = dayjs('2026-10-13');

allowClearTest([
  {
    name: 'DatePicker',
    configKey: 'datePicker',
    render: (props) => <DatePicker defaultValue={date} {...props} />,
  },
  {
    name: 'RangePicker',
    configKey: 'datePicker',
    render: (props) => <DatePicker.RangePicker defaultValue={[date, date]} {...props} />,
  },
  {
    name: 'TimePicker',
    configKey: 'timePicker',
    render: (props) => <TimePicker defaultValue={date} {...props} />,
  },
  {
    name: 'TimeRangePicker',
    configKey: 'timePicker',
    render: (props) => <TimePicker.RangePicker defaultValue={[date, date]} {...props} />,
  },
]);

it('uses the picker locale as the default clear label', () => {
  const locale = { ...zhCN.DatePicker!, lang: { ...zhCN.DatePicker!.lang, clear: 'Clear date' } };
  const { getByRole, rerender } = render(<DatePicker defaultValue={date} locale={locale} />);
  expect(getByRole('button', { name: 'Clear date' })).toBeInTheDocument();
  rerender(<DatePicker.RangePicker defaultValue={[date, date]} locale={locale} />);
  expect(getByRole('button', { name: 'Clear date' })).toBeInTheDocument();
});
