import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import Checkbox from '..';
import { resetWarned } from '../../_util/warning';
import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render } from '../../../tests/utils';
import Tooltip from '../../tooltip';

describe('Checkbox', () => {
  focusTest(Checkbox, { refFocus: true });
  mountTest(Checkbox);
  rtlTest(Checkbox);

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('responses hover events', () => {
    const onMouseEnter = jest.fn();
    const onMouseLeave = jest.fn();

    const { container } = render(
      <Checkbox onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} />,
    );

    fireEvent.mouseEnter(container.querySelector('label')!);
    expect(onMouseEnter).toHaveBeenCalled();

    fireEvent.mouseLeave(container.querySelector('label')!);
    expect(onMouseLeave).toHaveBeenCalled();
  });

  // https://github.com/ant-design/ant-design/issues/59700
  it('should keep Tooltip open when moving from the checkbox to its label', () => {
    const onOpenChange = jest.fn();

    const { container } = render(
      <Tooltip title="Tooltip" onOpenChange={onOpenChange}>
        <Checkbox>Checkbox</Checkbox>
      </Tooltip>,
    );
    const input = container.querySelector('input')!;
    const label = container.querySelector('.ant-checkbox-label')!;

    // Browsers fire both pointer and mouse events
    const move = (from: Element, to: Element) => {
      fireEvent.pointerOut(from, { relatedTarget: to });
      fireEvent.pointerOver(to, { relatedTarget: from });
      fireEvent.mouseOut(from, { relatedTarget: to });
      fireEvent.mouseOver(to, { relatedTarget: from });
    };

    move(document.body, input);
    act(() => {
      jest.runAllTimers();
    });
    expect(onOpenChange).toHaveBeenCalledWith(true);

    move(input, label);
    act(() => {
      jest.runAllTimers();
    });
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });

  it('warning if set `value`', () => {
    resetWarned();

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<Checkbox value />);
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Checkbox] `value` is not a valid prop, do you mean `checked`?',
    );
    errorSpy.mockRestore();
  });

  // https://github.com/ant-design/ant-design/issues/50768
  it('onFocus / onBlur', () => {
    const onBlur = jest.fn();
    const onFocus = jest.fn();

    const { container } = render(<Checkbox onBlur={onBlur} onFocus={onFocus} />);
    const inputEl = container.querySelector('input')!;

    fireEvent.focus(inputEl);
    fireEvent.blur(inputEl);

    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it.each([undefined, false, true])(
    'preserves native indeterminate after activation with checked=%s',
    (checked) => {
      const onChange = jest.fn();
      const { container } = render(
        <Checkbox indeterminate checked={checked} onChange={onChange}>
          Partial selection
        </Checkbox>,
      );
      const input = container.querySelector('input')!;
      fireEvent.click(input);
      expect(input.indeterminate).toBe(true);
      expect(onChange).toHaveBeenCalledTimes(1);
      fireEvent.click(container.querySelector('label')!);
      expect(input.indeterminate).toBe(true);
      expect(onChange).toHaveBeenCalledTimes(2);
    },
  );

  it('allows onChange to clear indeterminate', () => {
    const Demo = () => {
      const [indeterminate, setIndeterminate] = React.useState(true);
      return <Checkbox indeterminate={indeterminate} onChange={() => setIndeterminate(false)} />;
    };
    const { container } = render(<Demo />);
    const input = container.querySelector('input')!;
    fireEvent.click(input);
    expect(input).toBeChecked();
    expect(input.indeterminate).toBe(false);
  });

  it('should reflect indeterminate state correctly', () => {
    const { rerender, container } = render(<Checkbox indeterminate />);

    const checkboxInput = container.querySelector('input')!;
    expect(checkboxInput.indeterminate).toBe(true);

    rerender(<Checkbox indeterminate={false} />);

    expect(checkboxInput.indeterminate).toBe(false);
  });

  it('event bubble should not trigger twice', () => {
    const onClick = jest.fn();
    const onRootClick = jest.fn();

    const { container } = render(
      <div onClick={onRootClick}>
        <Checkbox onClick={onClick} />
      </div>,
    );

    // Click on label
    fireEvent.click(container.querySelector('label')!);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onRootClick).toHaveBeenCalledTimes(1);
    act(() => {
      jest.runAllTimers();
    });

    // Click on input
    fireEvent.click(container.querySelector('input')!);
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(onRootClick).toHaveBeenCalledTimes(2);
    act(() => {
      jest.runAllTimers();
    });

    // Click on input again
    fireEvent.click(container.querySelector('input')!);
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(onRootClick).toHaveBeenCalledTimes(3);
  });

  // Cascader, Tree and TreeSelect set a logical margin on the checkbox, which follows its direction
  it('should force ltr on the checkmark only', () => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>
        <Checkbox />
      </StyleProvider>,
    );

    expect(container.querySelector('.ant-checkbox')).not.toHaveStyle({ direction: 'ltr' });
    expect(extractStyle(cache, { plain: true })).toMatch(
      /\.ant-checkbox:after\{[^}]*direction:ltr;/,
    );
  });
});
