import React from 'react';

import Slider from '..';
import { fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import type { TooltipProps, TooltipRef } from '../../tooltip';

function tooltipProps(): TooltipProps {
  return (global as any).tooltipProps;
}

jest.mock('../../tooltip', () => {
  const ReactReal: typeof React = jest.requireActual('react');
  const Tooltip = jest.requireActual('../../tooltip');
  const TooltipComponent = Tooltip.default;
  return ReactReal.forwardRef<TooltipRef, TooltipProps>((props, ref) => {
    (global as any).tooltipProps = props;
    return <TooltipComponent {...props} ref={ref} />;
  });
});

describe('Slider.Tooltip', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('Correct show the tooltip', async () => {
    const { container } = render(<Slider defaultValue={30} />);

    const handleEle = container.querySelector('.ant-slider-handle')!;

    // Enter
    fireEvent.mouseEnter(handleEle);
    await waitFakeTimer();
    expect(tooltipProps().open).toBeTruthy();

    // Down
    fireEvent.mouseDown(handleEle);
    await waitFakeTimer();
    expect(tooltipProps().open).toBeTruthy();

    // Move(Leave)
    fireEvent.mouseLeave(handleEle);
    await waitFakeTimer();
    expect(tooltipProps().open).toBeTruthy();

    // Up
    fireEvent.mouseUp(handleEle);
    await waitFakeTimer();
    expect(tooltipProps().open).toBeFalsy();
  });

  it('range show the tooltip', async () => {
    const { container } = render(<Slider range defaultValue={[0, 100]} />);

    const handleEle = container.querySelector('.ant-slider-handle')!;

    // Enter
    fireEvent.mouseEnter(handleEle);
    await waitFakeTimer();
    expect(tooltipProps().open).toBeTruthy();
  });

  it('range should show tooltip when handle is focused', async () => {
    const { container } = render(<Slider range defaultValue={[0, 100]} />);

    const handleEle = container.querySelector('.ant-slider-handle')!;

    fireEvent.focus(handleEle);
    await waitFakeTimer();
    expect(tooltipProps().open).toBeTruthy();

    fireEvent.blur(handleEle);
    await waitFakeTimer();
    expect(tooltipProps().open).toBeFalsy();
  });

  it('range tooltip should follow the handle when formatter returns the same content', async () => {
    // Each percent of the slider is 10px wide
    const rectSpy = jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function mockRect(this: HTMLElement) {
        const isHandle = this.classList.contains('ant-slider-handle');
        return new DOMRect(isHandle ? Number.parseFloat(this.style.left) * 10 : 0, 100, 10, 10);
      });

    const renderSlider = (value: number[]) => (
      <Slider range value={value} tooltip={{ formatter: () => 'fixed' }} />
    );
    const getTooltipLeft = () =>
      Number.parseFloat(document.querySelector<HTMLElement>('.ant-tooltip')!.style.left);

    const { container, rerender } = render(renderSlider([10, 90]));
    fireEvent.focus(container.querySelector('.ant-slider-handle')!);
    await waitFakeTimer();
    const originLeft = getTooltipLeft();

    rerender(renderSlider([40, 90]));
    await waitFakeTimer();
    const movedLeft = getTooltipLeft();
    rectSpy.mockRestore();

    expect(movedLeft - originLeft).toBe(300);
  });

  it('tooltip should not display when formatter returns null', async () => {
    const formatter = (value?: number) => (value === 30 ? null : value);

    const { container: container1, rerender } = render(
      <Slider value={30} tooltip={{ formatter }} />,
    );
    const { container: container2 } = render(
      <Slider range defaultValue={[30, 60]} tooltip={{ formatter }} />,
    );

    fireEvent.mouseEnter(container1.querySelector('.ant-slider-handle')!);
    fireEvent.mouseEnter(container2.querySelector('.ant-slider-handle')!);
    await waitFakeTimer();
    expect(container1.querySelector('.ant-tooltip-open')).toBeFalsy();
    expect(container2.querySelector('.ant-tooltip-open')).toBeFalsy();

    // Still displays when the formatter returns content
    rerender(<Slider value={60} tooltip={{ formatter }} />);
    await waitFakeTimer();
    expect(container1.querySelector('.ant-tooltip-open')).toBeTruthy();
  });

  it('tooltip should not display when formatter is null or open is false', async () => {
    // https://github.com/ant-design/ant-design/issues/48668
    const { container: container1 } = render(
      <Slider defaultValue={30} tooltip={{ formatter: null }} />,
    );
    // https://github.com/ant-design/ant-design/issues/48707
    const { container: container2 } = render(
      <Slider defaultValue={30} tooltip={{ open: false }} />,
    );

    const handler1 = container1.querySelector('.ant-slider-handle')!;
    const handler2 = container2.querySelector('.ant-slider-handle')!;

    // Enter
    fireEvent.mouseEnter(handler1);
    fireEvent.mouseEnter(handler2);
    await waitFakeTimer();
    expect(container1.querySelector('.ant-tooltip-open')).toBeFalsy();
    expect(container2.querySelector('.ant-tooltip-open')).toBeFalsy();

    // Down
    fireEvent.focus(handler1);
    fireEvent.focus(handler2);
    await waitFakeTimer();
    expect(container1.querySelector('.ant-tooltip-open')).toBeFalsy();
    expect(container2.querySelector('.ant-tooltip-open')).toBeFalsy();
  });
});
