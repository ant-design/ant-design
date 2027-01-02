import React from 'react';
import { warning } from '@rc-component/util';
import userEvent from '@testing-library/user-event';

import Alert from '..';
import type { GetProp } from '../../_util/type';
import { accessibilityTest } from '../../../tests/shared/accessibilityTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, screen, waitFakeTimer } from '../../../tests/utils';
import Button from '../../button';
import ConfigProvider from '../../config-provider';
import Popconfirm from '../../popconfirm';
import Tooltip from '../../tooltip';
import type { AlertProps, AlertRef } from '../Alert';

const { resetWarned } = warning;

const { ErrorBoundary } = Alert;

describe('Alert', () => {
  mountTest(Alert);
  rtlTest(Alert);
  accessibilityTest(Alert);

  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('should show close button and could be closed', async () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = jest.fn();
    const { container } = render(
      <Alert
        title="Warning Text Warning Text Warning TextW arning Text Warning Text Warning TextWarning Text"
        type="warning"
        closable
        onClose={onClose}
      />,
    );

    fireEvent.click(container.querySelector('.ant-alert-close-icon')!);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('should use closable.onClose without requiring closeIcon', () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onClose = jest.fn();
    const handleClosableClose = jest.fn();
    render(
      <Alert
        title="Warning Text Warning Text Warning TextW arning Text Warning Text Warning TextWarning Text"
        type="warning"
        closable={{ onClose: handleClosableClose }}
        onClose={onClose}
      />,
    );

    fireEvent.click(screen.getByRole('button'));

    expect(onClose).toHaveBeenCalledTimes(0);
    expect(handleClosableClose).toHaveBeenCalledTimes(1);
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('should not close while closable.disabled is true and close after it is false', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onClose = jest.fn();
    const afterClose = jest.fn();
    const { rerender } = render(
      <Alert title="Notice" closable={{ disabled: true, onClose, afterClose }} />,
    );

    expect(screen.getByRole('button')).toBeDisabled();
    await user.click(screen.getByRole('button'));
    await waitFakeTimer();

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(afterClose).not.toHaveBeenCalled();

    rerender(<Alert title="Notice" closable={{ disabled: false, onClose, afterClose }} />);

    expect(screen.getByRole('button')).toBeEnabled();
    await user.click(screen.getByRole('button'));
    await waitFakeTimer();
    fireEvent.transitionEnd(screen.getByRole('alert'));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(afterClose).toHaveBeenCalledTimes(1);
  });

  it('custom action', () => {
    const { container } = render(
      <Alert
        message="Success Tips"
        type="success"
        showIcon
        action={
          <Button size="small" type="text">
            UNDO
          </Button>
        }
        closable
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should sets data attributes on alert when pass attributes to props', () => {
    render(
      <Alert data-test="test-id" data-id="12345" aria-describedby="some-label" message={null} />,
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('data-test', 'test-id');
    expect(alert).toHaveAttribute('data-id', '12345');
    expect(alert).toHaveAttribute('aria-describedby', 'some-label');
  });

  it('sets role attribute on input', () => {
    render(<Alert role="status" message={null} />);

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('should show error as ErrorBoundary when children have error', () => {
    const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(warnSpy).toHaveBeenCalledTimes(0);
    const ThrowError: React.FC = () => {
      throw new Error('This is a test error');
    };
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Error: This is a test error');
    warnSpy.mockRestore();
  });

  it('could be used with Tooltip', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    render(
      <Tooltip title="xxx" mouseEnterDelay={0}>
        <Alert
          message="Warning Text Warning Text Warning TextW arning Text Warning Text Warning TextWarning Text"
          type="warning"
        />
      </Tooltip>,
    );

    await user.hover(screen.getByRole('alert'));

    await waitFakeTimer();

    expect(document.querySelector<HTMLDivElement>('.ant-tooltip')).toBeInTheDocument();
  });

  it('could be used with Popconfirm', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    render(
      <Popconfirm title="xxx">
        <Alert
          message="Warning Text Warning Text Warning TextW arning Text Warning Text Warning TextWarning Text"
          type="warning"
        />
      </Popconfirm>,
    );
    await user.click(screen.getByRole('alert'));

    act(() => {
      jest.runAllTimers();
    });

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('could accept none react element icon', () => {
    render(<Alert title="Success Tips" type="success" showIcon icon="icon" />);

    expect(screen.getByRole('alert')).toHaveTextContent(/success tips/i);
    expect(screen.getByRole('alert')).toHaveTextContent(/icon/i);
  });

  it('should not render title div when no title', () => {
    const { container } = render(<Alert description="description" />);
    expect(!!container.querySelector('.ant-alert-title')).toBe(false);
  });

  it('should render numeric 0 for title, description and action', () => {
    const { container } = render(<Alert title={0} description={0} action={0} />);
    expect(container.querySelector('.ant-alert-title')?.textContent).toBe('0');
    expect(container.querySelector('.ant-alert-description')?.textContent).toBe('0');
    expect(container.querySelector('.ant-alert-actions')?.textContent).toBe('0');
    expect(container.querySelector('.ant-alert-with-description')).toBeTruthy();
  });

  it('close button should be hidden when closeIcon setting to null or false', () => {
    const { container, rerender } = render(<Alert closeIcon={null} />);
    expect(container.querySelector('.ant-alert-close-icon')).toBeFalsy();
    rerender(<Alert closeIcon={false} />);
    expect(container.querySelector('.ant-alert-close-icon')).toBeFalsy();
    rerender(<Alert closeIcon />);
    expect(container.querySelector('.ant-alert-close-icon')).toBeTruthy();
    rerender(<Alert />);
    expect(container.querySelector('.ant-alert-close-icon')).toBeFalsy();
  });

  it('close button should be support aria-* by closable', () => {
    const { container, rerender } = render(<Alert />);
    expect(container.querySelector('*[aria-label]')).toBeFalsy();
    rerender(<Alert closable={{ 'aria-label': 'Close' }} closeIcon="CloseIcon" />);
    expect(container.querySelector('[aria-label="Close"]')).toBeTruthy();
    rerender(<Alert closable={{ 'aria-label': 'Close' }} closeText="CloseText" />);
    expect(container.querySelector('[aria-label="Close"]')).toBeTruthy();
    rerender(<Alert closable={{ 'aria-label': 'Close', closeIcon: 'CloseIconProp' }} />);
    expect(container.querySelector('[aria-label="Close"]')).toBeTruthy();
  });

  it('should keep the aria-* of ConfigProvider closable when closable is set', () => {
    const alertConfig = { closable: { closeIcon: 'X', 'aria-label': 'Dismiss' } };
    const { container, rerender } = render(
      <ConfigProvider alert={alertConfig}>
        <Alert closable />
      </ConfigProvider>,
    );
    const getClose = () => container.querySelector('.ant-alert-close-icon');
    expect(getClose()).toHaveTextContent('X');
    expect(getClose()).toHaveAttribute('aria-label', 'Dismiss');

    rerender(
      <ConfigProvider alert={alertConfig}>
        <Alert closable={{ 'aria-label': 'Hide' }} />
      </ConfigProvider>,
    );
    expect(getClose()).toHaveAttribute('aria-label', 'Hide');
  });

  it('close button should be named from the locale', () => {
    const zhCN = { locale: 'zh-cn', global: { close: '关闭' } };
    const { container, rerender } = render(
      <ConfigProvider locale={zhCN}>
        <Alert closable />
      </ConfigProvider>,
    );
    const getClose = () => container.querySelector<HTMLElement>('.ant-alert-close-icon')!;
    expect(getClose()).toHaveAttribute('aria-label', '关闭');

    // `closeIcon` set to `true` also renders the default icon.
    rerender(
      <ConfigProvider locale={zhCN}>
        <Alert closeIcon />
      </ConfigProvider>,
    );
    expect(getClose()).toHaveAttribute('aria-label', '关闭');

    // An `aria-label` of `closable` or `ConfigProvider.alert.closable` still wins.
    rerender(
      <ConfigProvider locale={zhCN}>
        <Alert closable={{ 'aria-label': '关闭提示' }} />
      </ConfigProvider>,
    );
    expect(getClose()).toHaveAttribute('aria-label', '关闭提示');

    rerender(
      <ConfigProvider locale={zhCN} alert={{ closable: { 'aria-label': '关闭提示' } }}>
        <Alert />
      </ConfigProvider>,
    );
    expect(getClose()).toHaveAttribute('aria-label', '关闭提示');

    // An undefined `aria-label` falls back to the locale.
    rerender(
      <ConfigProvider locale={zhCN}>
        <Alert closable={{ 'aria-label': undefined }} />
      </ConfigProvider>,
    );
    expect(getClose()).toHaveAttribute('aria-label', '关闭');

    // A custom close icon keeps the name of its own content.
    const customIcons = ['知道了', <span key="span">知道了</span>];
    customIcons.forEach((icon) => {
      rerender(
        <ConfigProvider locale={zhCN}>
          <Alert closable={{ closeIcon: icon }} />
        </ConfigProvider>,
      );
      expect(getClose()).not.toHaveAttribute('aria-label');
      expect(getClose().textContent).toBe('知道了');
    });

    rerender(<Alert closable />);
    expect(getClose()).toHaveAttribute('aria-label', 'Close');
  });

  it('close button should be support custom icon by closable', () => {
    const { container, rerender } = render(<Alert />);
    expect(container.querySelector('.ant-alert-close-icon')).toBeFalsy();
    rerender(<Alert closable={{ closeIcon: 'CloseBtn' }} />);
    expect(container.querySelector('.ant-alert-close-icon')?.textContent).toBe('CloseBtn');
    rerender(<Alert closable={{ closeIcon: 'CloseBtn' }} closeIcon="CloseBtn2" />);
    expect(container.querySelector('.ant-alert-close-icon')?.textContent).toBe('CloseBtn');
    rerender(<Alert closable={{ closeIcon: 'CloseBtn' }} closeText="CloseBtn3" />);
    expect(container.querySelector('.ant-alert-close-icon')?.textContent).toBe('CloseBtn');
    rerender(<Alert closeText="CloseBtn2" />);
    expect(container.querySelector('.ant-alert-close-icon')?.textContent).toBe('CloseBtn2');
    rerender(<Alert closeIcon="CloseBtn3" />);
    expect(container.querySelector('.ant-alert-close-icon')?.textContent).toBe('CloseBtn3');
  });

  it('should warning when using closeText', () => {
    resetWarned();
    const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { container } = render(<Alert closeText="close" />);

    expect(warnSpy).toHaveBeenCalledWith(
      `Warning: [antd: Alert] \`closeText\` is deprecated. Please use \`closable.closeIcon\` instead.`,
    );

    expect(container.querySelector('.ant-alert-close-icon')?.textContent).toBe('close');

    warnSpy.mockRestore();
  });

  it('should support id and ref', () => {
    const alertRef = React.createRef<AlertRef>();
    const { container } = render(<Alert id="test-id" ref={alertRef} />);
    const element = container.querySelector<HTMLDivElement>('#test-id');
    expect(element).toBeTruthy();
    expect(alertRef.current?.nativeElement).toBeTruthy();
    expect(alertRef.current?.nativeElement).toBe(element);
  });

  it('should add outlined variant class by default and support variant prop', () => {
    const { container, rerender } = render(<Alert title="Info" />);

    expect(container.querySelector('.ant-alert')).toHaveClass('ant-alert-outlined');

    rerender(<Alert title="Info" variant="filled" />);

    expect(container.querySelector('.ant-alert')).toHaveClass('ant-alert-filled');
  });

  it('should support variant from ConfigProvider', () => {
    const { container, rerender } = render(
      <ConfigProvider alert={{ variant: 'filled' }}>
        <Alert title="Info" />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-alert')).toHaveClass('ant-alert-filled');

    rerender(
      <ConfigProvider alert={{ variant: 'filled' }}>
        <Alert title="Info" variant="outlined" />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-alert')).toHaveClass('ant-alert-outlined');
  });

  it('should apply custom styles to Alert', () => {
    const customClassNames: Required<GetProp<AlertProps, 'classNames', 'Return'>> = {
      root: 'custom-root',
      icon: 'custom-icon',
      section: 'custom-section',
      title: 'custom-title',
      description: 'custom-description',
      actions: 'custom-actions',
      close: 'custom-close',
    };

    const customStyles: Required<GetProp<AlertProps, 'styles', 'Return'>> = {
      root: { color: 'rgb(255, 0, 0)' },
      icon: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      section: { padding: '20px' },
      title: { backgroundColor: 'rgb(0, 0, 255)' },
      description: { fontSize: '20px' },
      actions: { color: 'rgb(0, 128, 0)' },
      close: { color: 'rgb(128, 0, 128)' },
    };

    render(
      <Alert
        closable
        styles={customStyles}
        classNames={customClassNames}
        title="Info Text"
        showIcon
        description="Info Description Info Description Info Description Info Description"
        type="info"
        action={
          <div>
            <button type="button">Accept</button>
            <button type="button">Decline</button>
          </div>
        }
      />,
    );

    const rootElement = document.querySelector<HTMLElement>('.ant-alert');
    const iconElement = document.querySelector<HTMLElement>('.ant-alert-icon');
    const sectionElement = document.querySelector<HTMLElement>('.ant-alert-section');
    const titleElement = document.querySelector<HTMLElement>('.ant-alert-title');
    const descriptionElement = document.querySelector<HTMLElement>('.ant-alert-description');
    const actionElement = document.querySelector<HTMLElement>('.ant-alert-actions');
    const closeElement = document.querySelector<HTMLElement>('.ant-alert-close-icon');

    // check classNames
    expect(rootElement).toHaveClass(customClassNames.root);
    expect(iconElement).toHaveClass(customClassNames.icon);
    expect(sectionElement).toHaveClass(customClassNames.section);
    expect(titleElement).toHaveClass(customClassNames.title);
    expect(descriptionElement).toHaveClass(customClassNames.description);
    expect(actionElement).toHaveClass(customClassNames.actions);
    expect(closeElement).toHaveClass(customClassNames.close);

    // check styles
    expect(rootElement).toHaveStyle({ color: customStyles.root.color });
    expect(iconElement).toHaveStyle({ backgroundColor: customStyles.icon.backgroundColor });
    expect(sectionElement).toHaveStyle({ padding: customStyles.section.padding });
    expect(titleElement).toHaveStyle({ backgroundColor: customStyles.title.backgroundColor });
    expect(descriptionElement).toHaveStyle({ fontSize: customStyles.description.fontSize });
    expect(actionElement).toHaveStyle({ color: customStyles.actions.color });
    expect(closeElement).toHaveStyle({ color: customStyles.close.color });
  });

  it('should support custom success icon', () => {
    render(
      <ConfigProvider alert={{ successIcon: 'foobar' }}>
        <Alert title="Success Tips" type="success" showIcon />
      </ConfigProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/foobar/i);
  });
});
