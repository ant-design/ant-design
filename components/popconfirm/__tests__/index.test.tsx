import React from 'react';
import { spyElementPrototype, warning } from '@rc-component/util';

import Popconfirm from '..';
import { TriggerMockContext } from '../../../tests/shared/demoTestContext';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import Button from '../../button';
import ConfigProvider from '../../config-provider';

const { resetWarned } = warning;

// TODO: Remove this. Mock for React 19
jest.mock('react-dom', () => {
  const realReactDOM = jest.requireActual('react-dom');

  if (realReactDOM.version.startsWith('19')) {
    const realReactDOMClient = jest.requireActual('react-dom/client');
    realReactDOM.createRoot = realReactDOMClient.createRoot;
  }

  return realReactDOM;
});

describe('Popconfirm', () => {
  mountTest(() => <Popconfirm title="test" />);
  rtlTest(() => <Popconfirm title="test" />);

  beforeAll(() => {
    spyElementPrototype(HTMLElement, 'offsetParent', {
      get: () => ({}),
    });
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('should popup Popconfirm dialog', () => {
    const onOpenChange = jest.fn();

    const wrapper = render(
      <Popconfirm
        title={<span className="popconfirm-test">Are you sure delete this task?</span>}
        okText="Yes"
        cancelText="No"
        mouseEnterDelay={0}
        mouseLeaveDelay={0}
        onOpenChange={onOpenChange}
      >
        <span>Delete</span>
      </Popconfirm>,
    );

    const triggerNode = wrapper.container.querySelectorAll('span')[0];
    fireEvent.click(triggerNode);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(wrapper.container.querySelectorAll('.popconfirm-test').length).toBe(1);

    fireEvent.click(triggerNode);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should show overlay when trigger is clicked', async () => {
    const popconfirm = render(
      <Popconfirm title="code" autoAdjustOverflow={false}>
        <span>show me your code</span>
      </Popconfirm>,
    );

    expect(popconfirm.container.querySelector('.ant-popover')).toBe(null);

    const triggerNode = popconfirm.container.querySelectorAll('span')[0];
    fireEvent.click(triggerNode);

    await waitFakeTimer(100);

    expect(popconfirm.container.querySelector('.ant-popover')).not.toBeNull();
    expect(popconfirm.container.querySelector('.ant-popover')).toHaveClass(
      'ant-popover-placement-top',
    );
    expect(popconfirm.container.querySelector('.ant-popover')).toMatchSnapshot();
  });

  it('shows content for render functions', async () => {
    const makeRenderFunction = (content: string) => () => content;

    const popconfirm = render(
      <Popconfirm title={makeRenderFunction('some-title')}>
        <span>show me your code</span>
      </Popconfirm>,
    );

    expect(popconfirm.container.querySelector('.ant-popover')).toBe(null);

    const triggerNode = popconfirm.container.querySelectorAll('span')[0];
    fireEvent.click(triggerNode);
    await waitFakeTimer(100);

    expect(popconfirm.container.querySelector('.ant-popover')).not.toBe(null);
    expect(popconfirm.container.querySelector('.ant-popover')?.innerHTML).toContain('some-title');
    expect(popconfirm.container.querySelector('.ant-popover')).toMatchSnapshot();
  });

  it('should be controlled by open', () => {
    jest.useFakeTimers();
    const popconfirm = render(
      <Popconfirm title="code">
        <span>show me your code</span>
      </Popconfirm>,
    );

    expect(popconfirm.container.querySelector('.ant-popover')).toBe(null);
    popconfirm.rerender(
      <Popconfirm title="code" open>
        <span>show me your code</span>
      </Popconfirm>,
    );

    expect(popconfirm.container.querySelector('.ant-popover')).not.toBe(null);
    expect(popconfirm.container.querySelector('.ant-popover')).not.toHaveClass(
      'ant-popover-hidden',
    );

    popconfirm.rerender(
      <Popconfirm title="code" open={false}>
        <span>show me your code</span>
      </Popconfirm>,
    );
    act(() => {
      jest.runAllTimers();
    });
    expect(popconfirm.container.querySelector('.ant-popover')).not.toBe(null);
    jest.useRealTimers();
  });

  it('should render title when it is the number 0', () => {
    const { container } = render(
      <Popconfirm title={0} open>
        <span>show me your code</span>
      </Popconfirm>,
    );
    const titleNode = container.querySelector('.ant-popconfirm-title');
    expect(titleNode).not.toBe(null);
    expect(titleNode?.textContent).toContain('0');
  });

  it('should render icon when it is the number 0', () => {
    const { container } = render(
      <Popconfirm title="code" icon={0} open>
        <span>show me your code</span>
      </Popconfirm>,
    );
    const iconNode = container.querySelector('.ant-popconfirm-message-icon');
    expect(iconNode).not.toBe(null);
    expect(iconNode).toHaveTextContent('0');
  });

  it('should trigger onConfirm and onCancel', async () => {
    const confirm = jest.fn();
    const cancel = jest.fn();
    const onOpenChange = jest.fn();
    const popconfirm = render(
      <Popconfirm title="code" onConfirm={confirm} onCancel={cancel} onOpenChange={onOpenChange}>
        <span>show me your code</span>
      </Popconfirm>,
    );
    const triggerNode = popconfirm.container.querySelector('span')!;
    fireEvent.click(triggerNode);
    await waitFakeTimer();

    fireEvent.click(popconfirm.container.querySelector('.ant-btn-primary')!);
    expect(confirm).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    fireEvent.click(triggerNode);
    await waitFakeTimer();

    fireEvent.click(popconfirm.container.querySelector('.ant-btn')!);
    expect(cancel).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should trigger both onConfirm and okButtonProps.onClick', async () => {
    const onConfirm = jest.fn();
    const onClick = jest.fn();
    const onOpenChange = jest.fn();
    const popconfirm = render(
      <Popconfirm
        title="code"
        defaultOpen
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
        okButtonProps={{ onClick }}
      >
        <span>show me your code</span>
      </Popconfirm>,
    );

    fireEvent.click(popconfirm.container.querySelector('.ant-btn-primary')!);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should trigger both onCancel and cancelButtonProps.onClick', async () => {
    const onCancel = jest.fn();
    const onClick = jest.fn();
    const onOpenChange = jest.fn();
    const popconfirm = render(
      <Popconfirm
        title="code"
        defaultOpen
        onCancel={onCancel}
        onOpenChange={onOpenChange}
        cancelButtonProps={{ onClick }}
      >
        <span>show me your code</span>
      </Popconfirm>,
    );

    fireEvent.click(popconfirm.container.querySelector('.ant-btn')!);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should allow retry after onConfirm throws synchronously', async () => {
    const error = new Error('Confirm failed');
    const onConfirm = jest.fn().mockImplementationOnce(() => {
      throw error;
    });
    const onOpenChange = jest.fn();
    const onError = jest.fn((event: ErrorEvent) => event.preventDefault());
    window.addEventListener('error', onError);

    try {
      const { container } = render(
        <Popconfirm title="Confirm" defaultOpen onConfirm={onConfirm} onOpenChange={onOpenChange}>
          <span>Delete</span>
        </Popconfirm>,
      );
      const okButton = container.querySelector('.ant-btn-primary')!;

      fireEvent.click(okButton);

      expect(onError).toHaveBeenCalled();
      expect(onError.mock.calls[0][0].error).toBe(error);
      expect(onOpenChange).not.toHaveBeenCalled();

      fireEvent.click(okButton);

      expect(onConfirm).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    } finally {
      window.removeEventListener('error', onError);
    }
  });

  it('closes only after the onConfirm promise resolves', async () => {
    let resolveConfirm!: () => void;
    const pending = new Promise<void>((resolve) => {
      resolveConfirm = resolve;
    });
    const onConfirm = jest.fn(() => pending);
    const onOpenChange = jest.fn();
    const { getByText, getByRole } = render(
      <Popconfirm
        title="Are you sure?"
        okText="Confirm"
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
      >
        <span>Delete</span>
      </Popconfirm>,
    );

    fireEvent.click(getByText('Delete'));
    await waitFakeTimer();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    fireEvent.click(getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFakeTimer(1, 1);
    expect(onOpenChange).not.toHaveBeenCalledWith(false);

    await act(async () => {
      resolveConfirm();
      await pending;
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should support customize icon', () => {
    const popconfirm = render(
      <Popconfirm title="code" icon={<span className="customize-icon">custom-icon</span>}>
        <span>show me your code</span>
      </Popconfirm>,
    );

    const triggerNode = popconfirm.container.querySelectorAll('span')[0];
    fireEvent.click(triggerNode);
    expect(popconfirm.container.querySelectorAll('.customize-icon').length).toBe(1);
  });

  it('should prefixCls correctly', () => {
    const btnPrefixCls = 'custom-btn';
    const wrapper = render(
      <Popconfirm
        open
        title="x"
        prefixCls="custom-popconfirm"
        okButtonProps={{ prefixCls: btnPrefixCls }}
        cancelButtonProps={{ prefixCls: btnPrefixCls }}
      >
        <span>show me your code</span>
      </Popconfirm>,
    );

    expect(wrapper.container.querySelectorAll('.custom-popconfirm').length).toBeGreaterThan(0);
    expect(wrapper.container.querySelectorAll('.custom-btn').length).toBeGreaterThan(0);
  });

  it('should support defaultOpen', () => {
    const wrapper = render(
      <Popconfirm title="code" defaultOpen>
        <span>show me your code</span>
      </Popconfirm>,
    );
    expect(wrapper.container.querySelector('.ant-popover')).toBeTruthy();
  });

  it('should not open in disabled', () => {
    const wrapper = render(
      <Popconfirm title="code" disabled>
        <span>click me</span>
      </Popconfirm>,
    );
    const triggerNode = wrapper.container.querySelectorAll('span')[0];
    fireEvent.click(triggerNode);
    expect(wrapper.container.querySelector('.ant-popover')).toBeFalsy();
  });

  it('should be closed by pressing ESC', () => {
    const onOpenChange = jest.fn();
    const wrapper = render(
      <TriggerMockContext.Provider value={{ mock: false }}>
        <Popconfirm
          title="title"
          mouseEnterDelay={0}
          mouseLeaveDelay={0}
          onOpenChange={onOpenChange}
        >
          <span>Delete</span>
        </Popconfirm>
      </TriggerMockContext.Provider>,
    );
    const triggerNode = wrapper.container.querySelectorAll('span')[0];
    fireEvent.click(triggerNode);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should not warn memory leaking if setState in async callback', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});

    const Test = () => {
      const [show, setShow] = React.useState(true);

      if (show) {
        return (
          <Popconfirm
            title="will unmount"
            onConfirm={() =>
              new Promise((resolve) => {
                setTimeout(() => {
                  setShow(false);
                  resolve(true);
                }, 300);
              })
            }
          >
            <Button className="clickTarget">Test</Button>
          </Popconfirm>
        );
      }
      return <Button>Unmounted</Button>;
    };

    const { container } = render(
      <div>
        <Test />
      </div>,
    );

    expect(container.textContent).toBe('Test');

    fireEvent.click(container.querySelector('.clickTarget')!);
    fireEvent.click(container.querySelector('.ant-btn-primary')!);

    await waitFakeTimer(500);
    expect(container).toHaveTextContent('Unmounted');
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it('should trigger onPopupClick', async () => {
    const onPopupClick = jest.fn();

    const popconfirm = render(
      <Popconfirm title={<div className="bamboo" />} onPopupClick={onPopupClick}>
        <span>show me your code</span>
      </Popconfirm>,
    );
    const triggerNode = popconfirm.container.querySelector('span')!;
    fireEvent.click(triggerNode);
    await waitFakeTimer();
    fireEvent.click(popconfirm.container.querySelector('.bamboo')!);
    expect(onPopupClick).toHaveBeenCalledTimes(1);
    fireEvent.click(popconfirm.container.querySelector('.ant-popover-container')!);
    expect(onPopupClick).toHaveBeenCalledTimes(2);
  });

  it('allows a reused PurePanel to close again without onConfirm', () => {
    const PurePanel = Popconfirm._InternalPanelDoNotUseOrYouWillBeFired;
    const onClick = jest.fn();
    const first = jest.fn();
    const second = jest.fn();
    const props = { okText: 'Apply', okButtonProps: { onClick } };
    const { getByText, rerender } = render(<PurePanel {...props} title="First" close={first} />);
    const button = getByText('Apply');
    first.mockImplementationOnce(() => {
      fireEvent.click(button);
    });
    fireEvent.click(button);
    expect(first).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<PurePanel {...props} title="Second" close={second} />);
    fireEvent.click(getByText('Apply'));
    expect(second).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('should trigger onPopupClick in PurePanel', () => {
    const onPopupClick = jest.fn();
    const PurePanel = Popconfirm._InternalPanelDoNotUseOrYouWillBeFired;
    const { container } = render(<PurePanel title="test" onPopupClick={onPopupClick} />);

    fireEvent.click(container.querySelector('.ant-popconfirm-title')!);
    expect(onPopupClick).toHaveBeenCalledTimes(1);
  });

  it('okText & cancelText could be empty', () => {
    render(
      <Popconfirm title="" okText="" cancelText="" open>
        <span />
      </Popconfirm>,
    );

    expect(document.body.querySelectorAll('.ant-btn')[0].textContent).toBe('Cancel');
    expect(document.body.querySelectorAll('.ant-btn')[1].textContent).toBe('OK');
  });

  it('should apply custom styles to Popconfirm', () => {
    const customClassNames = {
      container: 'custom-container',
      root: 'custom-root',
    };

    const customStyles = {
      container: { padding: 10 },
      root: { padding: 20 },
    };

    const { container } = render(
      <Popconfirm classNames={customClassNames} title="" styles={customStyles} open>
        <span />
      </Popconfirm>,
    );

    const popconfirmElement = container.querySelector('.ant-popconfirm');
    const popconfirmBodyElement = container.querySelector('.ant-popover-container');

    // 验证 classNames
    expect(popconfirmElement).toHaveClass('custom-root');
    expect(popconfirmBodyElement).toHaveClass('custom-container');

    // 验证 styles
    expect(popconfirmElement).toHaveStyle({ padding: '20px' });
    expect(popconfirmBodyElement).toHaveStyle({ padding: '10px' });
  });
  it('ConfigProvider support arrow props', () => {
    const TooltipTestComponent = () => {
      const [configArrow, setConfigArrow] = React.useState(true);

      return (
        <ConfigProvider
          popconfirm={{
            arrow: configArrow,
          }}
        >
          <button onClick={() => setConfigArrow(false)} className="configArrow" type="button">
            showconfigArrow
          </button>
          <Popconfirm open title>
            <div className="target">target</div>
          </Popconfirm>
        </ConfigProvider>
      );
    };
    const { container } = render(<TooltipTestComponent />);
    const getTooltipArrow = () => container.querySelector('.ant-popover-arrow');
    const configbtn = container.querySelector('.configArrow');

    expect(getTooltipArrow()).not.toBeNull();
    fireEvent.click(configbtn!);
    expect(getTooltipArrow()).toBeNull();
  });
  it('ConfigProvider with arrow set to false, Tooltip arrow controlled by prop', () => {
    const TooltipTestComponent = () => {
      const [arrow, setArrow] = React.useState(true);

      return (
        <ConfigProvider
          popover={{
            arrow: false,
          }}
        >
          <button onClick={() => setArrow(!arrow)} className="toggleArrow" type="button">
            toggleArrow
          </button>
          <Popconfirm open arrow={arrow} title>
            <div className="target">target</div>
          </Popconfirm>
        </ConfigProvider>
      );
    };

    const { container } = render(<TooltipTestComponent />);

    const getTooltipArrow = () => container.querySelector('.ant-popover-arrow');
    const toggleArrowBtn = container.querySelector('.toggleArrow');

    // Initial render, arrow should be visible because Tooltip's arrow prop is true
    expect(getTooltipArrow()).not.toBeNull();

    // Click the toggleArrow button to hide the arrow
    fireEvent.click(toggleArrowBtn!);
    expect(getTooltipArrow()).toBeNull();

    // Click the toggleArrow button again to show the arrow
    fireEvent.click(toggleArrowBtn!);
    expect(getTooltipArrow()).not.toBeNull();
  });

  it('should warn when onOpenChange has more than one argument', () => {
    resetWarned();
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const onOpenChange = (_open: boolean, _e?: React.MouseEvent) => {};
    render(
      <Popconfirm title="test" onOpenChange={onOpenChange}>
        <span>Delete</span>
      </Popconfirm>,
    );

    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Popconfirm] The second `onOpenChange` parameter is internal and unsupported. Please lock to a previous version if needed.',
    );

    errorSpy.mockRestore();
  });

  // Test `styles` (useMergeSemantic path) and `className` (direct injection path)
  // to cover both ConfigProvider tooltip injection mechanisms
  it('ConfigProvider tooltip config should not leak into Popconfirm', () => {
    const { container } = render(
      <ConfigProvider
        tooltip={{
          className: 'custom-tooltip-root',
          styles: {
            arrow: { background: 'red' },
          },
        }}
      >
        <Popconfirm title="Are you sure?" open>
          <span>Delete</span>
        </Popconfirm>
      </ConfigProvider>,
    );

    const popconfirm = container.querySelector('.ant-popover');
    expect(popconfirm).not.toHaveClass('custom-tooltip-root');

    const arrow = container.querySelector('.ant-popover-arrow');
    expect(arrow).not.toHaveStyle({ background: 'red' });
  });
});
