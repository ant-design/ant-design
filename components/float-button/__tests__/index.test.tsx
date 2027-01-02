import React from 'react';

import FloatButton from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, waitFakeTimer } from '../../../tests/utils';

describe('FloatButton', () => {
  mountTest(FloatButton);
  rtlTest(FloatButton);
  it('should correct render', () => {
    const { container } = render(<FloatButton />);
    expect(container.firstChild).toMatchSnapshot();
  });
  it('should render <button> when href not exist', () => {
    const { container } = render(<FloatButton href={undefined} />);
    expect(container.querySelector('button')).toBeTruthy();
  });
  it('should render <a> when href exist', () => {
    const url = 'https://ant.design/index-cn';
    const target = '_blank';
    const { container } = render(<FloatButton href={url} target={target} />);
    expect(container.querySelector('a')).toBeTruthy();
    expect(container.querySelector('a')?.href).toBe(url);
    expect(container.querySelector('a')?.target).toBe(target);
  });
  it('support type', () => {
    const [defaultType, primaryType] = ['default', 'primary'] as const;
    const { container, rerender } = render(<FloatButton type={defaultType} />);
    expect(container.querySelector(`.ant-float-btn-${defaultType}`)).toBeTruthy();
    rerender(<FloatButton type={primaryType} />);
    expect(container.querySelector(`.ant-float-btn-${primaryType}`)).toBeTruthy();
  });
  it('support shape', () => {
    const [defaultShape, squareShape] = ['circle', 'square'] as const;
    const { container, rerender } = render(<FloatButton shape={defaultShape} />);
    expect(container.querySelector(`.ant-float-btn-${defaultShape}`)).toBeTruthy();
    rerender(<FloatButton shape={squareShape} />);
    expect(container.querySelector(`.ant-float-btn-${squareShape}`)).toBeTruthy();
  });
  it('support disabled', () => {
    const { container, rerender } = render(<FloatButton />);
    const button = container.querySelector('button')!;
    expect(button.disabled).toBe(false);

    rerender(<FloatButton disabled />);
    expect(button.disabled).toBe(true);

    rerender(<FloatButton disabled={false} />);
    expect(button.disabled).toBe(false);
  });
  it('support onClick & onMouseEnter & onMouseLeave', () => {
    const onClick = jest.fn();
    const onMouseEnter = jest.fn();
    const onMouseLeave = jest.fn();
    const { container } = render(
      <FloatButton onClick={onClick} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} />,
    );
    const element = container.querySelector('.ant-float-btn')!;
    fireEvent.click(element);
    expect(onClick).toHaveBeenCalled();
    fireEvent.mouseEnter(element);
    expect(onMouseEnter).toHaveBeenCalled();
    fireEvent.mouseLeave(element);
    expect(onMouseLeave).toHaveBeenCalled();
  });
  it('should console Error', () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<FloatButton description="test" shape="circle" />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: FloatButton] supported only when `shape` is `square`. Due to narrow space for text, short sentence is recommended.',
    );
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: FloatButton] `description` is deprecated. Please use `content` instead.',
    );
    errSpy.mockRestore();
  });

  describe('tooltip', () => {
    it('tooltip should support number `0`', async () => {
      jest.useFakeTimers();
      const { container } = render(<FloatButton tooltip={0} />);
      fireEvent.mouseEnter(container.querySelector<HTMLDivElement>('.ant-float-btn')!);
      await waitFakeTimer();
      const element = container
        .querySelector('.ant-tooltip')
        ?.querySelector('.ant-tooltip-container');
      expect(element?.textContent).toBe('0');
      jest.clearAllTimers();
      jest.useRealTimers();
    });
    it('tooltip should support tooltipProps', async () => {
      jest.useFakeTimers();
      const { container } = render(<FloatButton tooltip={{ title: 'hi' }} />);
      fireEvent.mouseEnter(container.querySelector<HTMLDivElement>('.ant-float-btn')!);
      await waitFakeTimer();
      const element = container
        .querySelector('.ant-tooltip')
        ?.querySelector('.ant-tooltip-container');
      expect(element?.textContent).toBe('hi');
      jest.clearAllTimers();
      jest.useRealTimers();
    });
  });

  it('support badge number', () => {
    const { container } = render(<FloatButton badge={{ count: 10 }} />);
    const badgeElement = container?.querySelector<HTMLSpanElement>('.ant-float-btn .ant-badge');
    expect(badgeElement?.querySelector<HTMLElement>('.ant-badge-count')).toBeTruthy();
  });

  it('support badge dot', () => {
    const { container } = render(<FloatButton badge={{ dot: true }} />);
    const badgeElement = container?.querySelector<HTMLSpanElement>('.ant-float-btn .ant-badge');
    expect(badgeElement?.querySelector<HTMLElement>('.ant-badge-dot')).toBeTruthy();
  });

  it('support button htmlType', () => {
    const type = 'submit';
    const { container } = render(<FloatButton htmlType={type} />);
    const element = container?.querySelector<HTMLButtonElement>('.ant-float-btn');
    expect(element?.type).toBe(type);
  });

  it('should render numeric 0 content without fallback icon', () => {
    const { container } = render(<FloatButton content={0} shape="square" />);
    expect(container.querySelector('.ant-float-btn-icon-only')).toBeFalsy();
    expect(container.querySelector('.ant-float-btn')?.textContent).toContain('0');
  });

  it('should render numeric 0 icon without fallback icon', () => {
    const { container } = render(<FloatButton icon={0} />);
    expect(container.querySelector('.ant-float-btn-icon')?.textContent).toBe('0');
    expect(container.querySelector('.ant-float-btn svg')).toBeFalsy();
  });
});
