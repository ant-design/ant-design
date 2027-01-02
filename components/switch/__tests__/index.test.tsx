import React from 'react';

import Switch from '..';
import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render } from '../../../tests/utils';

jest.mock('@rc-component/util', () => {
  const util = jest.requireActual('@rc-component/util');
  return {
    ...util,
    isVisible: () => true,
  };
});

// TODO: Remove this. Mock for React 19
jest.mock('react-dom', () => {
  const realReactDOM = jest.requireActual('react-dom');

  if (realReactDOM.version.startsWith('19')) {
    const realReactDOMClient = jest.requireActual('react-dom/client');
    realReactDOM.createRoot = realReactDOMClient.createRoot;
  }

  return realReactDOM;
});

describe('Switch', () => {
  focusTest(Switch, { refFocus: true });
  mountTest(Switch);
  rtlTest(Switch);

  it('should has click wave effect', () => {
    jest.useFakeTimers();
    const { container } = render(<Switch />);
    fireEvent.click(container.querySelector('.ant-switch')!);
    act(() => {
      jest.advanceTimersByTime(100);
    });

    // Second time for raf to render wave effect
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(document.querySelector('.ant-wave')).toBeTruthy();
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('should be controlled by value', () => {
    const mockChangeHandler = jest.fn();

    const { getByRole } = render(
      <Switch
        value
        onChange={mockChangeHandler}
        styles={({ props }) => ({ root: { opacity: props.checked ? 1 : 0.5 } })}
      />,
    );

    const switchNode = getByRole('switch');
    expect(switchNode).toBeTruthy();
    expect(getByRole('switch')).toBeChecked();
    expect(switchNode).toHaveStyle({ opacity: 1 });

    fireEvent.click(switchNode);

    expect(mockChangeHandler).toHaveBeenCalledWith(false, expect.anything());
    // controlled component, so still true after click
    expect(getByRole('switch')).toBeChecked();
  });

  it('should be uncontrolled by defaultValue', () => {
    const mockChangeHandler = jest.fn();

    const { getByRole } = render(
      <Switch
        defaultValue
        onChange={mockChangeHandler}
        classNames={({ props }) => ({ root: `checked-${props.checked}` })}
      />,
    );

    const switchNode = getByRole('switch');
    expect(switchNode).toBeTruthy();
    expect(getByRole('switch')).toBeChecked();
    expect(switchNode).toHaveClass('checked-true');

    fireEvent.click(switchNode);

    expect(mockChangeHandler).toHaveBeenCalledWith(false, expect.anything());
    // uncontrolled component, so false after click
    expect(getByRole('switch')).not.toBeChecked();
    expect(switchNode).toHaveClass('checked-false');
  });

  it('have static property for type detecting', () => {
    expect(Switch.__ANT_SWITCH).toBeTruthy();
  });

  it('inner element have min-height', () => {
    const { container, rerender } = render(<Switch unCheckedChildren="0" size="small" />);
    expect(container.querySelector('.ant-switch-inner-unchecked')).toHaveStyle(
      'min-height: var(--ant-switch-track-height-sm)',
    );

    rerender(<Switch unCheckedChildren="0" />);
    expect(container.querySelector('.ant-switch-inner-unchecked')).toHaveStyle(
      'min-height: var(--ant-switch-track-height)',
    );
  });
  it('support styles and classNames', () => {
    const customClassNames = {
      root: 'custom-root',
      content: 'custom-content',
    };
    const customStyles = {
      root: { color: 'rgb(255, 0, 0)' },
      content: { color: 'rgb(0, 0, 255)' },
    };
    const { container } = render(
      <Switch
        checkedChildren="on"
        unCheckedChildren="off"
        defaultChecked
        styles={customStyles}
        classNames={customClassNames}
      />,
    );
    const root = container.querySelector<HTMLElement>('.ant-switch');
    const content = container.querySelector<HTMLElement>('.ant-switch-inner-checked');
    expect(root).toHaveClass('custom-root');
    expect(content).toHaveClass('custom-content');

    expect(root).toHaveStyle('color: rgb(255, 0, 0)');
    expect(content).toHaveStyle('color: rgb(0, 0, 255)');
  });
});
