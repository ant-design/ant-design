import React from 'react';
import type { PickerPanelProps } from '@rc-component/picker';
import dayjsGenerateConfig from '@rc-component/picker/generate/dayjs';
import type { Locale } from '@rc-component/picker/interface';
import { warning } from '@rc-component/util';
import Dayjs from 'dayjs';
import MockDate from 'mockdate';

import Calendar from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import enUS from '../../locale/en_US';
import Group from '../../radio/group';
import Button from '../../radio/radioButton';
import Select from '../../select';
import type { DefaultOptionType } from '../../select';
import Header from '../Header';
import type { CalendarHeaderProps } from '../Header';
import zhCN from '../locale/zh_CN';

import 'dayjs/locale/zh-cn';

const { resetWarned } = warning;

const ref: {
  calendarProps?: PickerPanelProps;
  calendarHeaderProps?: CalendarHeaderProps<unknown>;
} = {};

jest.mock('../Header', () => {
  const HeaderModule = jest.requireActual('../Header');
  const HeaderComponent = HeaderModule.default;
  return (props: CalendarHeaderProps<any>) => {
    ref.calendarHeaderProps = props;
    return <HeaderComponent {...props} />;
  };
});

jest.mock('@rc-component/picker', () => {
  const RcPicker = jest.requireActual('@rc-component/picker');
  const PickerPanelComponent = RcPicker.PickerPanel;
  return {
    ...RcPicker,
    PickerPanel: (props: PickerPanelProps) => {
      ref.calendarProps = props;
      return <PickerPanelComponent {...props} />;
    },
  };
});

describe('Calendar', () => {
  mountTest(Calendar);
  rtlTest(Calendar, true);

  function openSelect(wrapper: HTMLElement, className: string) {
    let target = wrapper.querySelector(className)!;
    target = target.querySelector('.ant-select') || target;
    fireEvent.mouseDown(target);
  }

  function findSelectItem(wrapper: HTMLElement) {
    return wrapper.querySelectorAll('.ant-select-item-option')!;
  }

  function clickSelectItem(wrapper: HTMLElement, index = 0) {
    fireEvent.click(findSelectItem(wrapper)[index]);
  }

  it('should support nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Calendar>>();
    const { container } = render(<Calendar ref={ref} fullscreen={false} />);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-picker-calendar'));
  });

  // https://github.com/ant-design/ant-design/issues/30392
  it('should be able to set undefined or null', () => {
    expect(() => {
      render(<Calendar value={null as any} />);
    }).not.toThrow();

    expect(() => {
      render(<Calendar value={undefined} />);
    }).not.toThrow();
  });

  it('Calendar should be selectable', () => {
    MockDate.set(Dayjs('2000-01-01').valueOf());

    const onSelect = jest.fn();
    const onChange = jest.fn();
    const { container } = render(<Calendar onSelect={onSelect} onChange={onChange} />);

    fireEvent.click(container.querySelector('.ant-picker-cell')!);
    expect(onSelect).toHaveBeenCalledWith(expect.anything(), { source: 'date' });

    const value = onSelect.mock.calls[0][0];
    expect(Dayjs.isDayjs(value)).toBe(true);

    expect(onChange).toHaveBeenCalled();

    MockDate.reset();
  });

  it('only Valid range should be selectable', () => {
    const onSelect = jest.fn();
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2018-02-02'), Dayjs('2018-02-18')];
    const wrapper = render(
      <Calendar onSelect={onSelect} validRange={validRange} defaultValue={Dayjs('2018-02-02')} />,
    );
    fireEvent.click(wrapper.container.querySelectorAll('[title="2018-02-01"]')[0]);
    fireEvent.click(wrapper.container.querySelectorAll('[title="2018-02-02"]')[0]);
    expect(onSelect.mock.calls.length).toBe(1);
  });

  it('allows both boundary days when validRange includes a time of day', () => {
    const onSelect = jest.fn();
    const { container } = render(
      <Calendar
        defaultValue={Dayjs('2018-02-10T12:00:00')}
        validRange={[Dayjs('2018-02-02T23:59:00'), Dayjs('2018-02-18T00:01:00')]}
        onSelect={onSelect}
      />,
    );
    for (const day of ['01', '02', '18', '19']) {
      fireEvent.click(container.querySelector(`[title="2018-02-${day}"]`)!);
    }
    expect(onSelect.mock.calls.map(([date]) => date.format('YYYY-MM-DD'))).toEqual([
      '2018-02-02',
      '2018-02-18',
    ]);
  });

  it('dates other than in valid range should be disabled', () => {
    const onSelect = jest.fn();
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2018-02-02'), Dayjs('2018-02-18')];
    const { container } = render(
      <Calendar onSelect={onSelect} validRange={validRange} defaultValue={Dayjs('2018-02-02')} />,
    );
    fireEvent.click(container.querySelector('[title="2018-02-20"]')!);
    const elem = container
      .querySelector('[title="2018-02-20"]')!
      .className.includes('ant-picker-cell-disabled');
    expect(elem).toBe(true);
    expect(onSelect.mock.calls.length).toBe(0);
  });

  it('months other than in valid range should be disabled', () => {
    const onSelect = jest.fn();
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2018-02-02'), Dayjs('2018-05-18')];
    const { container } = render(
      <Calendar
        onSelect={onSelect}
        validRange={validRange}
        defaultValue={Dayjs('2018-02-02')}
        mode="year"
      />,
    );
    expect(
      container.querySelector('[title="2018-01"]')?.className.includes('ant-picker-cell-disabled'),
    ).toBe(true);
    expect(
      container.querySelector('[title="2018-02"]')?.className.includes('ant-picker-cell-disabled'),
    ).toBe(false);
    expect(
      container.querySelector('[title="2018-06"]')?.className.includes('ant-picker-cell-disabled'),
    ).toBe(true);
    fireEvent.click(container.querySelector('[title="2018-01"]')!);
    fireEvent.click(container.querySelector('[title="2018-03"]')!);
    expect(onSelect.mock.calls.length).toBe(1);
  });

  it('months other than in valid range should not be shown in header', () => {
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2017-02-02'), Dayjs('2018-05-18')];
    const { container } = render(<Calendar validRange={validRange} />);
    openSelect(container, '.ant-picker-calendar-year-select');
    clickSelectItem(container);
    openSelect(container, '.ant-picker-calendar-month-select');
    // 2 years and 11 months
    expect(container.querySelectorAll('.ant-select-item-option').length).toBe(13);
  });

  it('getDateRange should returns a disabledDate function', () => {
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2018-02-02'), Dayjs('2018-05-18')];
    render(<Calendar validRange={validRange} defaultValue={Dayjs('2018-02-02')} />);
    expect(ref.calendarProps?.disabledDate?.(Dayjs('2018-06-02'), {} as any)).toBe(true);
    expect(ref.calendarProps?.disabledDate?.(Dayjs('2018-04-02'), {} as any)).toBe(false);
  });

  it('validRange should work with disabledDate function', () => {
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2018-02-02'), Dayjs('2018-05-18')];
    render(
      <Calendar
        validRange={validRange}
        disabledDate={(data) => data.isSame(Dayjs('2018-02-03'))}
      />,
    );

    expect(ref.calendarProps?.disabledDate?.(Dayjs('2018-02-01'), {} as any)).toBe(true);
    expect(ref.calendarProps?.disabledDate?.(Dayjs('2018-02-02'), {} as any)).toBe(false);
    expect(ref.calendarProps?.disabledDate?.(Dayjs('2018-02-03'), {} as any)).toBe(true);
    expect(ref.calendarProps?.disabledDate?.(Dayjs('2018-02-04'), {} as any)).toBe(false);
    expect(ref.calendarProps?.disabledDate?.(Dayjs('2018-06-01'), {} as any)).toBe(true);
  });

  it('Calendar MonthSelect should display correct label', () => {
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2018-02-02'), Dayjs('2019-06-1')];
    const wrapper = render(<Calendar validRange={validRange} defaultValue={Dayjs('2019-01-01')} />);
    expect(wrapper.container.children[0]).toMatchSnapshot();
  });

  it('Calendar should change mode by prop', () => {
    const monthMode = 'month';
    const yearMode = 'year';
    const wrapper = render(<Calendar />);
    expect(ref.calendarHeaderProps?.mode).toBe(monthMode);
    wrapper.rerender(<Calendar mode={yearMode} />);
    expect(ref.calendarHeaderProps?.mode).toBe(yearMode);
  });

  it('Calendar should switch mode', () => {
    const monthMode = 'month';
    const yearMode = 'year';
    const onPanelChangeStub = jest.fn();
    const wrapper = render(<Calendar mode={yearMode} onPanelChange={onPanelChangeStub} />);
    expect(ref.calendarHeaderProps?.mode).toBe(yearMode);
    wrapper.rerender(<Calendar mode={monthMode} onPanelChange={onPanelChangeStub} />);
    expect(ref.calendarHeaderProps?.mode).toBe(monthMode);
    expect(onPanelChangeStub).toHaveBeenCalledTimes(0);
  });

  it('Calendar should support locale', () => {
    MockDate.set(Dayjs('2018-10-19').valueOf());

    const wrapper = render(<Calendar locale={zhCN} />);
    expect(wrapper.container.children[0]).toMatchSnapshot();
    MockDate.reset();
  });

  it('Calendar locale support should override ConfigProvider locale', () => {
    MockDate.set(Dayjs('2018-10-19').valueOf());

    const wrapper = render(
      <ConfigProvider locale={enUS}>
        <Calendar locale={zhCN} />
      </ConfigProvider>,
    );
    expect(wrapper.container.querySelector('.ant-picker-content thead')?.textContent).toBe(
      '一二三四五六日',
    );
    MockDate.reset();
  });

  describe('onPanelChange', () => {
    it('trigger when click last month of date', () => {
      const onPanelChange = jest.fn();
      const date = Dayjs('1990-09-03');
      const wrapper = render(<Calendar onPanelChange={onPanelChange} value={date} />);

      fireEvent.click(Array.from(wrapper.container.querySelectorAll('.ant-picker-cell'))[0]!);

      expect(onPanelChange).toHaveBeenCalled();
      expect(onPanelChange.mock.calls[0][0].month()).toBe(date.month() - 1);
    });

    it('not trigger when in same month', () => {
      const onPanelChange = jest.fn();
      const date = Dayjs('1990-09-03');
      const wrapper = render(<Calendar onPanelChange={onPanelChange} value={date} />);

      fireEvent.click(Array.from(wrapper.container.querySelectorAll('.ant-picker-cell'))[10]!);

      expect(onPanelChange).not.toHaveBeenCalled();
    });
  });

  it('switch should work correctly without prop mode', async () => {
    const onPanelChange = jest.fn();
    const date = Dayjs(new Date(Date.UTC(2017, 7, 9, 8)));
    const wrapper = render(<Calendar onPanelChange={onPanelChange} value={date} />);

    expect(ref.calendarHeaderProps?.mode).toBe('month');
    expect(wrapper.container.querySelectorAll('.ant-picker-date-panel').length).toBe(1);
    expect(wrapper.container.querySelectorAll('.ant-picker-month-panel').length).toBe(0);
    fireEvent.click(wrapper.container.querySelector('.ant-radio-button-input[value="year"]')!);
    expect(wrapper.container.querySelectorAll('.ant-picker-date-panel').length).toBe(0);
    expect(wrapper.container.querySelectorAll('.ant-picker-month-panel').length).toBe(1);

    expect(onPanelChange).toHaveBeenCalled();
    expect(onPanelChange.mock.calls[0][1]).toBe('year');
  });

  const createWrapper = (
    start: Dayjs.Dayjs,
    end: Dayjs.Dayjs,
    value: Dayjs.Dayjs,
    onValueChange: (v: Dayjs.Dayjs) => void,
  ) => {
    const wrapper = render(
      // @ts-ignore
      <Header
        prefixCls="ant-picker-calendar"
        generateConfig={dayjsGenerateConfig}
        onChange={onValueChange}
        value={value}
        validRange={[start, end]}
        locale={{ year: '年' } as Locale}
      />,
    );
    openSelect(wrapper.container, '.ant-picker-calendar-year-select');
    clickSelectItem(wrapper.container);
  };

  it('if value.month > end.month, set value.month to end.month', () => {
    const value = Dayjs('1990-01-03');
    const start = Dayjs('2019-04-01');
    const end = Dayjs('2019-11-01');
    const onValueChange = jest.fn();
    createWrapper(start, end, value, onValueChange);
    expect(onValueChange).toHaveBeenCalledWith(value.year(2019).month(3), 'year');
  });

  it('if start.month > value.month, set value.month to start.month', () => {
    const value = Dayjs('1990-01-03');
    const start = Dayjs('2019-11-01');
    const end = Dayjs('2019-03-01');
    const onValueChange = jest.fn();
    createWrapper(start, end, value, onValueChange);
    expect(onValueChange).toHaveBeenCalledWith(value.year(2019).month(10), 'year');
  });

  it('if change year and month > end month, set value.month to end.month', () => {
    const value = Dayjs('2018-11-03');
    const start = Dayjs('2000-01-01');
    const end = Dayjs('2019-03-01');
    const onValueChange = jest.fn();
    const { container } = render(
      <Header
        prefixCls="ant-picker-calendar"
        generateConfig={dayjsGenerateConfig}
        onChange={onValueChange}
        value={value}
        validRange={[start, end]}
        // @ts-ignore
        locale={{ year: '年' }}
      />,
    );
    openSelect(container, '.ant-picker-calendar-year-select');
    const elements = Array.from(container.querySelectorAll<HTMLElement>('.ant-select-item-option'));
    const lastIndex = elements.length - 1;
    fireEvent.click(elements[lastIndex]);
    expect(onValueChange).toHaveBeenCalledWith(value.year(2019).month(2), 'year');
  });

  it('onMonthChange should work correctly', () => {
    const start = Dayjs('2018-11-01');
    const end = Dayjs('2019-03-01');
    const value = Dayjs('2018-12-03');
    const onValueChange = jest.fn();
    const wrapper = render(
      <Header
        prefixCls="ant-picker-calendar"
        generateConfig={dayjsGenerateConfig}
        onChange={onValueChange}
        value={value}
        validRange={[start, end]}
        // @ts-ignore
        locale={{ year: '年', locale: 'zh_CN' }}
        mode="month"
      />,
    );
    openSelect(wrapper.container, '.ant-picker-calendar-month-select');
    clickSelectItem(wrapper.container);
    expect(onValueChange).toHaveBeenCalledWith(value.month(10), 'month');
  });

  // https://github.com/ant-design/ant-design/issues/59691
  describe('keeps the date within validRange', () => {
    const validRange: [Dayjs.Dayjs, Dayjs.Dayjs] = [Dayjs('2018-03-15'), Dayjs('2019-10-20')];

    it.each([
      { select: 'year', value: '2019-03-10', option: 'first', expected: '2018-03-15' },
      { select: 'year', value: '2018-10-25', option: 'last', expected: '2019-10-20' },
      { select: 'month', value: '2018-04-10', option: 'first', expected: '2018-03-15' },
      { select: 'month', value: '2019-04-25', option: 'last', expected: '2019-10-20' },
    ])('when selecting the $option $select', ({ select, value, option, expected }) => {
      const onSelect = jest.fn();
      const { container } = render(
        <Calendar defaultValue={Dayjs(value)} validRange={validRange} onSelect={onSelect} />,
      );
      openSelect(container, `.ant-picker-calendar-${select}-select`);
      const options = findSelectItem(container);
      fireEvent.click(options[option === 'first' ? 0 : options.length - 1]);
      expect(onSelect).toHaveBeenCalledWith(Dayjs(expected), { source: select });
    });

    it.each([
      { value: '2018-04-10', month: '2018-03', expected: '2018-03-15' },
      { value: '2019-09-21', month: '2019-10', expected: '2019-10-20' },
      { value: '2019-09-20', month: '2019-08', expected: '2019-08-20' },
    ])('when clicking $month in the year mode', ({ value, month, expected }) => {
      const onSelect = jest.fn();
      const { container } = render(
        <Calendar
          defaultValue={Dayjs(value)}
          mode="year"
          validRange={validRange}
          onSelect={onSelect}
        />,
      );
      fireEvent.click(container.querySelector(`[title="${month}"]`)!);
      expect(onSelect).toHaveBeenCalledWith(Dayjs(expected), { source: 'month' });
    });

    it('without changing the time and locale of the value', () => {
      const onSelect = jest.fn();
      const { container } = render(
        <Calendar
          defaultValue={Dayjs('2018-04-10 08:00').locale('zh-cn')}
          mode="year"
          validRange={[Dayjs('2018-03-15 10:30').locale('en'), validRange[1]]}
          onSelect={onSelect}
        />,
      );
      fireEvent.click(container.querySelector('[title="2018-03"]')!);
      const [date] = onSelect.mock.calls[0];
      expect(date.format('YYYY-MM-DD HH:mm')).toBe('2018-03-15 08:00');
      expect(date.locale()).toBe('zh-cn');
    });
  });

  it('onTypeChange should work correctly', () => {
    const onTypeChange = jest.fn();
    const value = Dayjs('2018-12-03');
    const wrapper = render(
      <Header<Dayjs.Dayjs>
        prefixCls="ant-picker-calendar"
        generateConfig={dayjsGenerateConfig}
        onModeChange={onTypeChange}
        locale={{ year: '年', month: '月', locale: 'zh_CN' } as any}
        value={value}
        // @ts-ignore
        type="date"
      />,
    );
    fireEvent.click(Array.from(wrapper.container.querySelectorAll(`.ant-radio-button-input`))[1]!);
    expect(onTypeChange).toHaveBeenCalledWith('year');
  });

  it('headerRender should work correctly', () => {
    const onMonthChange = jest.fn();
    const onYearChange = jest.fn();
    const onTypeChange = jest.fn();

    // Year
    const headerRender = jest.fn(({ value }) => {
      const year = value.year();
      const options: DefaultOptionType[] = [];
      for (let i = year - 100; i < year + 100; i += 1) {
        options.push({ label: i, value: i });
      }
      return (
        <Select
          size="small"
          popupMatchSelectWidth={false}
          className="my-year-select"
          onChange={onYearChange}
          value={String(year)}
          options={options}
        />
      );
    });
    const uiWithYear = <Calendar fullscreen={false} headerRender={headerRender} />;
    const wrapperWithYear = render(uiWithYear);

    openSelect(wrapperWithYear.container, '.ant-select');
    wrapperWithYear.rerender(uiWithYear);

    const elements = Array.from(findSelectItem(wrapperWithYear.container));
    const lastIndex = elements.length - 1;
    fireEvent.click(elements[lastIndex]);

    expect(onYearChange).toHaveBeenCalled();

    // Month
    const headerRenderWithMonth = jest.fn(({ value }) => {
      const start = 0;
      const end = 12;
      const months: string[] = [];
      const monthOptions: DefaultOptionType[] = [];
      const current = value.clone();
      const localeData = value.localeData();
      for (let i = 0; i < 12; i += 1) {
        current.month(i);
        months.push(localeData.monthsShort(current));
      }
      for (let index = start; index < end; index += 1) {
        monthOptions.push({ label: months[index], value: index });
      }
      const month = value.month();
      return (
        <Select
          size="small"
          popupMatchSelectWidth={false}
          className="my-month-select"
          onChange={onMonthChange}
          value={String(month)}
          options={monthOptions}
        />
      );
    });
    const uiWithMonth = <Calendar fullscreen={false} headerRender={headerRenderWithMonth} />;
    const wrapperWithMonth = render(uiWithMonth);
    openSelect(wrapperWithMonth.container, '.ant-select');
    wrapperWithMonth.rerender(uiWithMonth);

    const monthElements = Array.from(findSelectItem(wrapperWithMonth.container));
    const lastIdx = monthElements.length - 1;
    fireEvent.click(monthElements[lastIdx]);

    expect(onMonthChange).toHaveBeenCalled();

    // Type
    const headerRenderWithTypeChange = jest.fn(({ type }) => (
      <Group size="small" onChange={onTypeChange} value={type}>
        <Button value="month">Month</Button>
        <Button value="year">Year</Button>
      </Group>
    ));

    const wrapperWithTypeChange = render(
      <Calendar fullscreen={false} headerRender={headerRenderWithTypeChange} />,
    );

    const _elements = Array.from(
      wrapperWithTypeChange.container.querySelectorAll<HTMLElement>('.ant-radio-button-input'),
    );
    const _lastIndex = _elements.length - 1;
    fireEvent.click(_elements[_lastIndex]);

    expect(onTypeChange).toHaveBeenCalled();
  });

  it('dateFullCellRender', () => {
    const { container } = render(
      <Calendar dateFullCellRender={() => <div className="light">Bamboo</div>} />,
    );
    expect(container.querySelectorAll('.light')[0].innerHTML).toBe('Bamboo');
  });

  it('monthFullCellRender', () => {
    const { container } = render(
      <Calendar mode="year" monthFullCellRender={() => <div className="bamboo">Light</div>} />,
    );
    expect(container.querySelectorAll('.bamboo')[0].innerHTML).toBe('Light');
  });

  it('fullCellRender in date', () => {
    const { container } = render(
      <Calendar fullCellRender={() => <div className="light">Bamboo</div>} />,
    );
    expect(container.querySelectorAll('.light')[0].innerHTML).toBe('Bamboo');
  });

  it('fullCellRender in month', () => {
    const { container } = render(
      <Calendar mode="year" fullCellRender={() => <div className="bamboo">Light</div>} />,
    );
    expect(container.querySelectorAll('.bamboo')[0].innerHTML).toBe('Light');
  });

  it('when fullscreen is false, the element returned by dateFullCellRender should be interactive', () => {
    const onClick = jest.fn();
    const { container } = render(
      <Calendar
        fullscreen={false}
        dateFullCellRender={() => (
          <div className="bamboo" onClick={onClick}>
            Light
          </div>
        )}
      />,
    );
    fireEvent.click(container.querySelectorAll('.bamboo')[0]);
    expect(onClick).toHaveBeenCalled();
  });

  it('deprecated dateCellRender and monthCellRender', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <Calendar
        dateCellRender={() => <div className="bamboo">Light</div>}
        monthCellRender={() => <div className="bar">Bar</div>}
      />,
    );
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: Calendar] `monthCellRender` is deprecated. Please use `cellRender` instead.',
    );
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: Calendar] `dateCellRender` is deprecated. Please use `cellRender` instead.',
    );

    expect(container.querySelector('.bamboo')).toBeTruthy();

    fireEvent.click(Array.from(container.querySelectorAll(`.ant-radio-button-input`))[1]!);
    expect(container.querySelector('.bar')).toBeTruthy();
    errSpy.mockRestore();
  });

  it('deprecated dateFullCellRender and monthFullCellRender', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <Calendar
        dateFullCellRender={() => <div className="bamboo">Light</div>}
        monthFullCellRender={() => <div className="bar">Bar</div>}
      />,
    );
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: Calendar] `dateFullCellRender` is deprecated. Please use `fullCellRender` instead.',
    );
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: Calendar] `monthFullCellRender` is deprecated. Please use `fullCellRender` instead.',
    );
    expect(container.querySelector('.bamboo')).toBeTruthy();
    fireEvent.click(Array.from(container.querySelectorAll(`.ant-radio-button-input`))[1]!);
    expect(container.querySelector('.bar')).toBeTruthy();
    errSpy.mockRestore();
  });

  it('support Calendar.generateCalendar', () => {
    jest.useFakeTimers().setSystemTime(new Date('2000-01-01').getTime());

    const MyCalendar = Calendar.generateCalendar(dayjsGenerateConfig);
    const { container } = render(<MyCalendar />);
    expect(container.firstChild).toMatchSnapshot();

    jest.useRealTimers();
  });
  it('support classNames and styles', () => {
    const customClassNames = {
      root: 'custom-root',
      header: 'custom-header',
      body: 'custom-body',
      content: 'custom-content',
      item: 'custom-item',
    };
    const customStyles = {
      root: { backgroundColor: 'rgba(0, 123, 255, 0.8)' },
      header: { backgroundColor: 'rgba(83, 99, 116, 0.8)' },
      body: { backgroundColor: 'rgba(21, 83, 41, 0.8)' },
      content: { backgroundColor: 'rgba(255, 149, 0, 0.8)' },
      item: { backgroundColor: 'rgba(255, 81, 0, 0.8)' },
    };
    const { container } = render(<Calendar styles={customStyles} classNames={customClassNames} />);
    const root = container.querySelector('.ant-picker-calendar');
    const header = container.querySelector('.ant-picker-calendar-header');
    const item = container.querySelector('.ant-picker-cell');
    const body = container.querySelector('.ant-picker-body');
    const content = container.querySelector('.ant-picker-content');
    expect(root).toHaveStyle(customStyles.root);
    expect(header).toHaveStyle(customStyles.header);
    expect(body).toHaveStyle(customStyles.body);
    expect(content).toHaveStyle(customStyles.content);
    expect(item).toHaveStyle(customStyles.item);
    expect(root).toHaveClass(customClassNames.root);
    expect(header).toHaveClass(customClassNames.header);
    expect(body).toHaveClass(customClassNames.body);
    expect(content).toHaveClass(customClassNames.content);
    expect(item).toHaveClass(customClassNames.item);
  });

  it('should support deep merge locale with partial fields', () => {
    MockDate.set(Dayjs('2018-10-19').valueOf());

    const { container } = render(
      <Calendar
        locale={{ lang: { shortWeekDays: ['一', '二', '三', '四', '五', '六', '日'] } } as any}
      />,
    );

    expect(container.querySelector('.ant-picker-content thead')).toHaveTextContent(
      '一二三四五六日',
    );

    expect(container.querySelector('.ant-radio-group .ant-radio-button-label')).toHaveTextContent(
      'Month',
    );

    MockDate.reset();
  });
});
