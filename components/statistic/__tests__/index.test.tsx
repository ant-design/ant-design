import React from 'react';
import dayjs from 'dayjs';
import { renderToString } from 'react-dom/server';

import type { CountdownProps } from '..';
import Statistic from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import Tooltip from '../../tooltip';
import StatisticNumber from '../Number';
import { formatTimeStr } from '../utils';

describe('Statistic', () => {
  mountTest(Statistic);
  mountTest(() => <Statistic.Timer type="countdown" />);
  rtlTest(Statistic);

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('`-` is not a number', () => {
    const { container } = render(<Statistic value="-" />);
    expect(container.querySelector('.ant-statistic-content')!.textContent).toBe('-');
  });

  it('renders semantic nodes for zero title, prefix, and suffix', () => {
    const { container } = render(<Statistic title={0} prefix={0} suffix={0} />);

    expect(container.querySelector('.ant-statistic-title')).toHaveTextContent('0');
    expect(container.querySelector('.ant-statistic-content-prefix')).toHaveTextContent('0');
    expect(container.querySelector('.ant-statistic-content-suffix')).toHaveTextContent('0');
  });

  it('customize formatter', () => {
    const formatter = jest.fn(() => 93);
    const { container } = render(<Statistic value={1128} formatter={formatter} />);
    expect(formatter).toHaveBeenCalledWith(1128);
    expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe('93');
  });

  it.each([
    ['$$', '1$$128'],
    ['$&', '1$&128'],
    ['$`', '1$`128'],
    ["$'", "1$'128"],
  ])('uses the groupSeparator %s literally', (groupSeparator, expected) => {
    const { container } = render(<Statistic value={1128} groupSeparator={groupSeparator} />);
    expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe(expected);
  });

  it('groupSeparator', () => {
    const { container } = render(<Statistic value={1128} groupSeparator="__TEST__" />);
    expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe(
      '1__TEST__128',
    );
  });

  it('fallback groupSeparator to empty string in internal number', () => {
    const { container } = render(<StatisticNumber value={1128} prefixCls="ant-statistic" />);
    expect(container.querySelector('.ant-statistic-content-value-int')?.textContent).toBe('1128');
  });

  it('fallback empty integer part to 0 in internal number', () => {
    const { container } = render(
      <StatisticNumber value=".5" prefixCls="ant-statistic" decimalSeparator="." />,
    );
    expect(container.textContent).toBe('0.5');
  });

  it('expand exponential notation', () => {
    [
      [0.0000001, 2, '0.00'],
      [-0.00000012345, 9, '-0.000000123'],
      [1.5e21, undefined, '1,500,000,000,000,000,000,000'],
      [Number.MIN_VALUE, 2, '0.00'],
    ].forEach(([value, precision, expectValue]) => {
      const { container } = render(
        <Statistic value={value as number} precision={precision as number} />,
      );
      expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe(
        expectValue,
      );
    });
  });

  it('not a number', () => {
    const { container } = render(<Statistic value="bamboo" />);
    expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe('bamboo');
  });

  it('support negative number', () => {
    const { asFragment } = render(
      <Statistic title="Account Balance (CNY)" value={-112893.12345} precision={2} />,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('allow negative precision', () => {
    [
      [-1, -1112893.1212, '-1,112,893'],
      [-2, -1112893.1212, '-1,112,893'],
      [-3, -1112893.1212, '-1,112,893'],
      [-1, -1112893, '-1,112,893'],
      [-1, 1112893, '1,112,893'],
    ].forEach(([precision, value, expectValue]) => {
      const { container } = render(<Statistic precision={precision as any} value={value} />);
      expect(container.querySelector('.ant-statistic-content-value-int')!.textContent).toBe(
        expectValue,
      );
      expect(container.querySelectorAll('.ant-statistic-content-value-decimal').length).toBe(0);
    });
  });

  it('loading with skeleton', async () => {
    let loading = false;
    const { container, rerender } = render(
      <Statistic title="Active Users" value={112112} loading={loading} />,
    );
    expect(container.querySelectorAll('.ant-skeleton')).toHaveLength(0);
    expect(container.querySelectorAll('.ant-statistic-content')).toHaveLength(1);

    loading = true;
    rerender(<Statistic title="Active Users" value={112112} loading={loading} />);
    expect(container.querySelectorAll('.ant-skeleton')).toHaveLength(1);
    expect(container.querySelectorAll('.ant-statistic-content')).toHaveLength(0);
  });

  it('data attrs', () => {
    const { container } = render(
      <Statistic value={1128} data-abc="1" aria-label="label" role="status" />,
    );
    expect(container.querySelector('.ant-statistic')!.getAttribute('data-abc')).toBe('1');
    expect(container.querySelector('.ant-statistic')!.getAttribute('aria-label')).toBe('label');
    expect(container.querySelector('.ant-statistic')!.getAttribute('role')).toBe('status');

    const { container: countdownContainer } = render(
      <Statistic.Countdown data-xyz="x" aria-label="y" role="contentinfo" />,
    );
    expect(countdownContainer.querySelector('.ant-statistic')!.getAttribute('data-xyz')).toBe('x');
    expect(countdownContainer.querySelector('.ant-statistic')!.getAttribute('aria-label')).toBe(
      'y',
    );
    expect(countdownContainer.querySelector('.ant-statistic')!.getAttribute('role')).toBe(
      'contentinfo',
    );
  });

  describe('Timer', () => {
    it('countdown', async () => {
      const onChange = jest.fn();
      const onFinish = jest.fn();

      const { container } = render(
        <Statistic.Timer
          type="countdown"
          data-xyz="x"
          aria-label="y"
          role="contentinfo"
          value={Date.now() + 1500}
          onChange={onChange}
          onFinish={onFinish}
        />,
      );

      // Data attributes
      expect(container.querySelector('.ant-statistic')!).toHaveAttribute('data-xyz', 'x');
      expect(container.querySelector('.ant-statistic')!).toHaveAttribute('aria-label', 'y');
      expect(container.querySelector('.ant-statistic')!).toHaveAttribute('role', 'contentinfo');

      // Now value
      expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe('00:00:01');

      // Pass 0.5s
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(onChange).toHaveBeenCalledWith(expect.any(Number));
      expect(onFinish).not.toHaveBeenCalled();

      // Pass time
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      // Call twice to confirm `onFinish` is called only once
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe('00:00:00');
      expect(onFinish).toHaveBeenCalled();
      expect(onFinish).toHaveBeenCalledTimes(1);
    });
    it('should show warning when using countdown', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      render(<Statistic.Countdown />);
      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: Countdown] `<Statistic.Countdown />` is deprecated. Please use `<Statistic.Timer type="countdown" />` instead.',
      );
    });

    it('resets silently when an updated deadline expires before the effect runs', () => {
      const now = Date.now();
      const onChange = jest.fn();
      const onFinish = jest.fn();

      const Demo = ({ value }: { value: number }) => {
        React.useLayoutEffect(() => {
          if (value === now + 7) {
            jest.setSystemTime(now + 8);
          }
        }, [value]);

        return (
          <Statistic.Timer
            type="countdown"
            format="SSS"
            value={value}
            onChange={onChange}
            onFinish={onFinish}
          />
        );
      };

      const { container, rerender } = render(<Demo value={now + 900} />);
      expect(container.textContent).toBe('900');

      const setIntervalSpy = jest.spyOn(window, 'setInterval');
      rerender(<Demo value={now + 7} />);
      expect(setIntervalSpy).not.toHaveBeenCalled();
      setIntervalSpy.mockRestore();
      expect(container.textContent).toBe('000');
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(container.textContent).toBe('000');
      expect(onChange).not.toHaveBeenCalled();
      expect(onFinish).not.toHaveBeenCalled();

      rerender(<Demo value={Date.now() + 100} />);
      act(() => {
        jest.advanceTimersByTime(200);
      });
      expect(onChange).toHaveBeenCalled();
      expect(onFinish).toHaveBeenCalledTimes(1);
    });

    it('countup', async () => {
      const onChange = jest.fn();
      const onFinish = jest.fn();
      const before = dayjs().add(-30, 'minute').valueOf();

      const { container } = render(
        <Statistic.Timer
          type="countup"
          data-xyz="x"
          aria-label="y"
          role="contentinfo"
          value={before}
          onChange={onChange}
          onFinish={onFinish}
        />,
      );

      // Data attributes
      expect(container.querySelector('.ant-statistic')!).toHaveAttribute('data-xyz', 'x');
      expect(container.querySelector('.ant-statistic')!).toHaveAttribute('aria-label', 'y');
      expect(container.querySelector('.ant-statistic')!).toHaveAttribute('role', 'contentinfo');

      // Now value
      expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe('00:30:00');

      // Pass 1s
      act(() => {
        jest.advanceTimersByTime(1000);
      });
      expect(onChange).toHaveBeenCalledWith(expect.any(Number));
      expect(onFinish).not.toHaveBeenCalled();

      // Now value
      expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe('00:30:01');
    });

    it('ssr', async () => {
      const onChange = jest.fn();
      const onFinish = jest.fn();

      const html = renderToString(
        <Statistic.Timer
          type="countdown"
          value={Date.now() + 2300}
          onChange={onChange}
          onFinish={onFinish}
        />,
      );

      document.body.innerHTML = html;

      expect(document.querySelector('.ant-statistic-content-value')!.textContent).toBe('-');
    });
  });

  describe('Deprecated Countdown', () => {
    it('render correctly', () => {
      const now = dayjs()
        .add(2, 'd')
        .add(11, 'h')
        .add(28, 'm')
        .add(9, 's')
        .add(3, 'ms')
        .toISOString();
      [
        ['H:m:s', '59:28:9'],
        ['HH:mm:ss', '59:28:09'],
        ['HH:mm:ss:SSS', '59:28:09:003'],
        ['DD-HH:mm:ss', '02-11:28:09'],
      ].forEach(([format, value]) => {
        const { container } = render(<Statistic.Countdown format={format} value={now} />);
        expect(container.querySelector('.ant-statistic-content-value')!.textContent).toBe(value);
      });
    });

    it('time going', async () => {
      jest.useFakeTimers();
      const now = Date.now() + 1000;
      const onFinish = jest.fn();

      const { unmount } = render(<Statistic.Countdown value={now} onFinish={onFinish} />);

      await waitFakeTimer(10);

      unmount();
      expect(onFinish).not.toHaveBeenCalled();
      jest.clearAllTimers();
      jest.useRealTimers();
    });

    it('responses hover events', () => {
      const onMouseEnter = jest.fn();
      const onMouseLeave = jest.fn();
      const { container } = render(
        <Statistic onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} />,
      );
      fireEvent.mouseEnter(container.firstChild!);
      expect(onMouseEnter).toHaveBeenCalled();
      fireEvent.mouseLeave(container.firstChild!);
      expect(onMouseLeave).toHaveBeenCalled();
    });

    it('responses hover events for Countdown', () => {
      const onMouseEnter = jest.fn();
      const onMouseLeave = jest.fn();
      const { container } = render(
        <Statistic.Countdown onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} />,
      );
      fireEvent.mouseEnter(container.firstChild!);
      expect(onMouseEnter).toHaveBeenCalled();
      fireEvent.mouseLeave(container.firstChild!);
      expect(onMouseLeave).toHaveBeenCalled();
    });

    describe('time onchange', () => {
      it("called if time has't passed", async () => {
        jest.useFakeTimers();
        const deadline = Date.now() + 10 * 1000;
        let remainingTime;

        const onChange: CountdownProps['onChange'] = (value) => {
          remainingTime = value;
        };
        render(<Statistic.Countdown value={deadline} onChange={onChange} />);
        // container.update();
        await waitFakeTimer(100);
        expect(remainingTime).toEqual(expect.any(Number));
        expect(remainingTime).toBeGreaterThan(0);
        jest.clearAllTimers();
        jest.useRealTimers();
      });
    });

    describe('time finished', () => {
      it('not call if time already passed', async () => {
        const now = Date.now() - 1000;
        const onFinish = jest.fn();
        render(<Statistic.Countdown value={now} onFinish={onFinish} />);

        await waitFakeTimer();
        expect(onFinish).not.toHaveBeenCalled();
      });

      it('called if finished', async () => {
        jest.useFakeTimers();
        const now = Date.now() + 10;
        const onFinish = jest.fn();
        render(<Statistic.Countdown value={now} onFinish={onFinish} />);
        await waitFakeTimer();
        expect(onFinish).toHaveBeenCalled();
        jest.clearAllTimers();
        jest.useRealTimers();
      });
    });
  });

  describe('utils', () => {
    it('format should support escape', () => {
      expect(formatTimeStr(1000 * 60 * 60 * 24, 'D [Day]')).toBe('1 Day');
    });
  });

  it('should works for statistic timer', async () => {
    const onOpenChange = jest.fn();
    const ref = React.createRef<any>();

    const { container } = render(
      <Tooltip title="countdown" onOpenChange={onOpenChange} ref={ref}>
        <Statistic.Timer type="countdown" value={Date.now() + 1000 * 60 * 2} format="m:s" />
      </Tooltip>,
    );

    expect(container.getElementsByClassName('ant-statistic')).toHaveLength(1);
    const statistic = container.getElementsByClassName('ant-statistic')[0];

    fireEvent.mouseEnter(statistic);
    await waitFakeTimer();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(document.querySelector('.ant-tooltip')).not.toHaveClass('ant-tooltip-hidden');
    expect(container.querySelector('.ant-tooltip-open')).not.toBeNull();

    fireEvent.mouseLeave(statistic);
    await waitFakeTimer();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(document.querySelector('.ant-tooltip')).toHaveClass('ant-tooltip-hidden');
    expect(container.querySelector('.ant-tooltip-open')).toBeNull();
  });
});
