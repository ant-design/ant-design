import React from 'react';

import Input from '..';
import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { createEvent, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import OTPInput from '../OTP/OTPInput';
import ConfigProvider from '../../config-provider';
import type { OTPProps } from '../OTP';

const { OTP } = Input;

describe('Input.OTP', () => {
  focusTest(Input.OTP, { refFocus: true });
  mountTest(Input.OTP);
  rtlTest(Input.OTP);

  const getText = (container: HTMLElement) => {
    const inputList = container.querySelectorAll<HTMLInputElement>('input');
    return Array.from(inputList)
      .map((input) => input.value || ' ')
      .join('')
      .replace(/\s*$/, '');
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('keeps supplementary digits in separate cells for default and controlled values', () => {
    const { container, rerender } = render(<OTP defaultValue="𝟙𝟚" />);
    const inputs = Array.from(container.querySelectorAll('input'));
    expect(inputs.map((input) => input.value)).toEqual(['𝟙', '𝟚', '', '', '', '']);

    rerender(<OTP value="𝟛𝟜" />);
    expect(inputs.map((input) => input.value)).toEqual(['𝟛', '𝟜', '', '', '', '']);
  });

  it('counts supplementary digits once when pasting and completing a code', () => {
    const onInput = jest.fn();
    const onChange = jest.fn();
    const { container } = render(<OTP onInput={onInput} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');

    fireEvent.input(inputs[0], { target: { value: '𝟙𝟚𝟛' } });
    expect(onChange).not.toHaveBeenCalled();
    expect(onInput).toHaveBeenCalledWith(['𝟙', '𝟚', '𝟛']);
    expect(document.activeElement).toBe(inputs[3]);

    fireEvent.input(inputs[3], { target: { value: '𝟜𝟝𝟞' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('𝟙𝟚𝟛𝟜𝟝𝟞');
  });

  it('replaces one supplementary digit without clearing later cells', () => {
    const { container } = render(<OTP defaultValue="123456" />);
    const inputs = container.querySelectorAll('input');
    fireEvent.input(inputs[2], { target: { value: '𝟛' } });
    expect(getText(container)).toBe('12𝟛456');
    expect(document.activeElement).toBe(inputs[3]);
  });

  it('uses one cell per code point for a multi-code-point emoji', () => {
    const { container } = render(<OTP value="👍🏻" length={2} />);
    const inputs = container.querySelectorAll('input');
    expect(inputs[0].value).toBe('👍');
    expect(inputs[1].value).toBe('🏻');
  });

  it('filters pasted supplementary digits before limiting the code length', () => {
    const onInput = jest.fn();
    const onChange = jest.fn();
    const { container } = render(
      <OTP
        length={4}
        formatter={(text) => text.replace(/-/g, '')}
        onInput={onInput}
        onChange={onChange}
      />,
    );
    const inputs = container.querySelectorAll('input');

    fireEvent.input(inputs[0], { target: { value: '𝟙-𝟚' } });
    expect(Array.from(inputs, (input) => input.value)).toEqual(['𝟙', '𝟚', '', '']);
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onInput).toHaveBeenCalledWith(['𝟙', '𝟚']);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(inputs[2]);

    fireEvent.input(inputs[2], { target: { value: '𝟛-𝟜𝟝' } });
    expect(Array.from(inputs, (input) => input.value)).toEqual(['𝟙', '𝟚', '𝟛', '𝟜']);
    expect(onInput).toHaveBeenCalledTimes(2);
    expect(onInput).toHaveBeenLastCalledWith(['𝟙', '𝟚', '𝟛', '𝟜']);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('𝟙𝟚𝟛𝟜');
    expect(document.activeElement).toBe(inputs[3]);
  });

  it('paste to fill all', async () => {
    const onChange = jest.fn();
    const { container } = render(<OTP onChange={onChange} />);

    fireEvent.input(container.querySelector('input')!, { target: { value: '123456' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('123456');
  });

  it('paste partial code should move focus after the pasted cells', () => {
    const { container } = render(<OTP />);

    const inputList = Array.from(container.querySelectorAll('input'));
    fireEvent.input(inputList[0], { target: { value: '123' } });

    expect(getText(container)).toBe('123');
    expect(document.activeElement).toBe(inputList[3]);
  });

  it('paste partial code from a middle cell should focus the next empty cell', () => {
    const { container } = render(<OTP defaultValue="12" />);
    const inputs = Array.from(container.querySelectorAll('input'));
    inputs[2].focus();
    fireEvent.input(inputs[2], { target: { value: '34' } });
    expect(getText(container)).toBe('1234');
    expect(document.activeElement).toBe(inputs[4]);
  });

  it('paste with filtered characters should focus the first empty cell', () => {
    const { container } = render(
      <OTP defaultValue="12" formatter={(text) => text.replace(/\D/g, '')} />,
    );
    const inputs = Array.from(container.querySelectorAll('input'));
    inputs[2].focus();
    fireEvent.input(inputs[2], { target: { value: '3a4' } });
    expect(getText(container)).toBe('1234');
    expect(document.activeElement).toBe(inputs[4]);
  });

  it.each(['123 456', '123-456', '1 2 3 4 5 6'])(
    'should format pasted text before limiting its length: %s',
    (text) => {
      const onChange = jest.fn();
      const onInput = jest.fn();
      const { container } = render(
        <OTP
          formatter={(value) => value.replace(/\D/g, '')}
          onChange={onChange}
          onInput={onInput}
        />,
      );
      const inputs = container.querySelectorAll('input');

      fireEvent.input(inputs[0], { target: { value: text } });

      expect(getText(container)).toBe('123456');
      expect(onInput).toHaveBeenCalledTimes(1);
      expect(onInput).toHaveBeenCalledWith(['1', '2', '3', '4', '5', '6']);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith('123456');
      expect(document.activeElement).toBe(inputs[5]);
    },
  );

  it('should preserve preceding cells when pasting filtered text into a middle cell', () => {
    const onChange = jest.fn();
    const { container } = render(
      <OTP defaultValue="12" formatter={(value) => value.replace(/\D/g, '')} onChange={onChange} />,
    );
    const inputs = container.querySelectorAll('input');
    inputs[2].focus();

    fireEvent.input(inputs[2], { target: { value: '3-456' } });

    expect(getText(container)).toBe('123456');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('123456');
    expect(document.activeElement).toBe(inputs[5]);
  });

  it.each(['123456789', '123 456 789'])(
    'should limit formatted pasted text to the OTP length: %s',
    (text) => {
      const onChange = jest.fn();
      const onInput = jest.fn();
      const { container } = render(
        <OTP
          length={4}
          formatter={(value) => value.replace(/\D/g, '')}
          onChange={onChange}
          onInput={onInput}
        />,
      );

      fireEvent.input(container.querySelector('input')!, { target: { value: text } });

      expect(getText(container)).toBe('1234');
      expect(onInput).toHaveBeenCalledWith(['1', '2', '3', '4']);
      expect(onChange).toHaveBeenCalledWith('1234');
    },
  );

  it('fill step by step', () => {
    const CODE = 'BAMBOO';
    const onChange = jest.fn();
    render(<OTP onChange={onChange} autoFocus />);

    for (let i = 0; i < CODE.length; i += 1) {
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.input(document.activeElement!, { target: { value: CODE[i] } });
    }

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(CODE);
  });

  it('commits a supplementary digit only once after IME composition', () => {
    const onInput = jest.fn();
    const onChange = jest.fn();
    const { container } = render(<OTP length={2} onInput={onInput} onChange={onChange} />);
    const inputs = container.querySelectorAll('input');
    inputs[0].focus();

    fireEvent.compositionStart(inputs[0]);
    fireEvent.input(inputs[0], { target: { value: 'yi' } });
    expect(onInput).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(inputs[0]);

    fireEvent.compositionEnd(inputs[0], { target: { value: '𝟙' } });
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onInput).toHaveBeenCalledWith(['𝟙']);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(inputs[1]);

    fireEvent.input(inputs[0], { target: { value: '𝟙' } });
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(inputs[1]);

    fireEvent.input(inputs[1], { target: { value: '2' } });
    expect(onInput).toHaveBeenCalledTimes(2);
    expect(onInput).toHaveBeenLastCalledWith(['𝟙', '2']);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('𝟙2');
  });

  it('should ignore IME composition text before commit', () => {
    const onInput = jest.fn();
    const { container } = render(<OTP length={4} onInput={onInput} />);

    const input = container.querySelector('input')!;

    fireEvent.compositionStart(input);
    fireEvent.input(input, { target: { value: 'ni' } });

    expect(getText(container)).toBe('');
    expect(onInput).not.toHaveBeenCalled();

    fireEvent.compositionEnd(input, { target: { value: '你' } });

    expect(getText(container)).toBe('你');
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onInput).toHaveBeenCalledWith(['你']);
  });

  it('should ignore input event marked as composing by native event', () => {
    const onInput = jest.fn();
    const { container } = render(<OTP length={4} onInput={onInput} />);
    const input = container.querySelector('input')!;
    const inputEvent = createEvent.input(input, { target: { value: 'ni' } });

    Object.defineProperty(inputEvent, 'isComposing', {
      value: true,
    });
    fireEvent(input, inputEvent);

    expect(getText(container)).toBe('');
    expect(onInput).not.toHaveBeenCalled();
  });

  it('should not commit twice when input fires right after compositionend', () => {
    const onInput = jest.fn();
    const { container } = render(<OTP length={4} onInput={onInput} />);
    const input = container.querySelector('input')!;

    fireEvent.compositionStart(input);
    fireEvent.compositionEnd(input, { target: { value: '你' } });
    fireEvent.input(input, { target: { value: '你' } });

    expect(getText(container)).toBe('你');
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onInput).toHaveBeenCalledWith(['你']);
  });

  it('should still trigger input after composition dedupe', () => {
    const onInput = jest.fn();
    const { container } = render(<OTP length={4} onInput={onInput} />);
    const input = container.querySelector('input')!;

    fireEvent.compositionStart(input);
    fireEvent.compositionEnd(input, { target: { value: '你' } });
    fireEvent.input(input, { target: { value: 'a' } });

    expect(getText(container)).toBe('a');
    expect(onInput).toHaveBeenCalledTimes(2);
    expect(onInput).toHaveBeenLastCalledWith(['a']);
  });

  it('should stop deduping input after the frame following compositionend', () => {
    const onChange = jest.fn();
    const { container } = render(
      <OTPInput index={0} value="" onActiveChange={jest.fn()} onChange={onChange} />,
    );
    const input = container.querySelector('input')!;

    fireEvent.compositionStart(input);
    fireEvent.compositionEnd(input, { target: { value: '你' } });

    expect(onChange).toHaveBeenCalledTimes(1);

    jest.runAllTimers();
    fireEvent.input(input, { target: { value: '你' } });

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(0, '你');
  });

  it('should fill multiple cells when composition commits multiple characters', () => {
    const onInput = jest.fn();
    const onChange = jest.fn();
    const { container } = render(<OTP length={2} onChange={onChange} onInput={onInput} />);
    const input = container.querySelector('input')!;

    fireEvent.compositionStart(input);
    fireEvent.input(input, { target: { value: 'nihao' } });
    fireEvent.compositionEnd(input, { target: { value: '你好' } });

    expect(getText(container)).toBe('你好');
    expect(onInput).toHaveBeenCalledTimes(1);
    expect(onInput).toHaveBeenCalledWith(['你', '好']);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('你好');
  });

  it('should not trigger callback when composition is cancelled without change', () => {
    const onInput = jest.fn();
    const { container } = render(<OTP length={4} onInput={onInput} />);
    const input = container.querySelector('input')!;

    fireEvent.compositionStart(input);
    fireEvent.compositionEnd(input, { target: { value: '' } });
    fireEvent.input(input, { target: { value: '' } });

    expect(getText(container)).toBe('');
    expect(onInput).not.toHaveBeenCalled();
  });

  it('should forward composition events from OTPInput', () => {
    const onCompositionStart = jest.fn();
    const onCompositionEnd = jest.fn();
    const { container } = render(
      <OTPInput
        index={0}
        value=""
        onActiveChange={jest.fn()}
        onChange={jest.fn()}
        onCompositionStart={onCompositionStart}
        onCompositionEnd={onCompositionEnd}
      />,
    );
    const input = container.querySelector('input')!;

    fireEvent.compositionStart(input);
    fireEvent.compositionEnd(input);

    expect(onCompositionStart).toHaveBeenCalledTimes(1);
    expect(onCompositionEnd).toHaveBeenCalledTimes(1);
  });

  it('backspace to delete', async () => {
    const CODE = 'LITTLE';

    const onChange = jest.fn();
    const { container } = render(<OTP defaultValue={CODE} onChange={onChange} />);
    expect(getText(container)).toBe(CODE);

    // Focus on the last cell
    const inputList = container.querySelectorAll('input');
    inputList[inputList.length - 1].focus();

    for (let i = 0; i < CODE.length; i += 1) {
      fireEvent.keyDown(document.activeElement!, { key: 'Backspace' });
      fireEvent.input(document.activeElement!, { target: { value: '' } });
      fireEvent.keyUp(document.activeElement!, { key: 'Backspace' });
    }

    expect(getText(container)).toBe('');

    // We do not trigger change if empty. It's safe to modify this logic if needed.
    expect(onChange).not.toHaveBeenCalled();
  });

  it('controlled', () => {
    const { container, rerender } = render(<OTP value="BAMBOO" />);
    expect(getText(container)).toBe('BAMBOO');

    rerender(<OTP value="LITTLE" />);
    expect(getText(container)).toBe('LITTLE');

    rerender(<OTP value="" />);
    expect(getText(container)).toBe('');

    rerender(<OTP value="EXCEED-RANGE" />);
    expect(getText(container)).toBe('EXCEED');

    rerender(<OTP value={null!} />);
    expect(getText(container)).toBe('');
  });

  it('focus to selection', async () => {
    const { container } = render(<OTP defaultValue="BAMBOO" />);

    const firstInput = container.querySelector('input')!;
    const selectSpy = jest.spyOn(firstInput, 'select');
    expect(selectSpy).not.toHaveBeenCalled();

    // Trigger focus
    firstInput.focus();
    await waitFakeTimer();

    expect(selectSpy).toHaveBeenCalled();
  });

  it('arrow key to switch', () => {
    const { container } = render(<OTP autoFocus defaultValue="12" />);

    const inputList = Array.from(container.querySelectorAll('input'));
    expect(document.activeElement).toEqual(inputList[0]);

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(document.activeElement).toEqual(inputList[1]);

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    expect(document.activeElement).toEqual(inputList[0]);
  });

  it('should not switch to next input when value is empty', () => {
    const onFocus = jest.fn();
    const { container } = render(<OTP autoFocus onFocus={onFocus} />);

    const inputList = Array.from(container.querySelectorAll('input'));
    expect(document.activeElement).toEqual(inputList[0]);

    // Key operation
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(inputList[0]);

    // Focus directly
    fireEvent.focus(inputList[3]);
    expect(document.activeElement).toBe(inputList[0]);
  });

  it('fill last cell', () => {
    const { container } = render(<OTP />);
    fireEvent.input(container.querySelectorAll('input')[5], { target: { value: '1' } });

    expect(getText(container)).toBe('     1');
  });

  it('formatter', () => {
    const { container } = render(
      <OTP defaultValue="bamboo" formatter={(val) => val.toUpperCase()} />,
    );
    expect(getText(container)).toBe('BAMBOO');

    // Type to trigger formatter
    fireEvent.input(container.querySelector('input')!, { target: { value: 'little' } });
    expect(getText(container)).toBe('LITTLE');
  });

  it.each(['🔒', '❤️', '👍🏻', '👨‍👩‍👧‍👦', '🇨🇳'])('accepts a single emoji mask %s', (mask) => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<OTP mask={mask} />);
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
    }
  });

  it('accepts a single supplementary mask without Intl.Segmenter', () => {
    const descriptor = Object.getOwnPropertyDescriptor(Intl, 'Segmenter');
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      Object.defineProperty(Intl, 'Segmenter', { configurable: true, value: undefined });
      const { rerender } = render(<OTP mask="🔒" />);
      expect(errSpy).not.toHaveBeenCalled();
      rerender(<OTP mask="AB" />);
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Input.OTP] `mask` prop should be a single character.',
      );
    } finally {
      try {
        if (descriptor) {
          Object.defineProperty(Intl, 'Segmenter', descriptor);
        } else {
          Reflect.deleteProperty(Intl, 'Segmenter');
        }
      } finally {
        errSpy.mockRestore();
      }
    }
  });

  it('support mask prop', () => {
    // default
    const { container, rerender } = render(<OTP defaultValue="bamboo" />);
    expect(getText(container)).toBe('bamboo');

    // support true
    rerender(<OTP defaultValue="bamboo" mask />);
    expect(getText(container)).toBe('bamboo');
    expect(
      Array.from(container.querySelectorAll('.ant-otp-mask-icon'))
        .map((node) => node.textContent)
        .join(''),
    ).toBe('••••••');
    expect(container.querySelector('input')).toHaveAttribute('type', 'password');

    // support string
    rerender(<OTP defaultValue="bamboo" mask="*" />);
    expect(getText(container)).toBe('bamboo');
    expect(container.querySelector('input')).toHaveAttribute('type', 'password');

    // support emoji
    rerender(<OTP defaultValue="bamboo" mask="🔒" />);
    expect(getText(container)).toBe('bamboo');
  });

  it.each(['abc', '😀🔒'])('warns for multiple mask characters %s', (mask) => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<OTP mask={mask} />);
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Input.OTP] `mask` prop should be a single character.',
      );
    } finally {
      errSpy.mockRestore();
    }
  });

  it('accepts a single ASCII mask', () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<OTP mask="x" />);
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      errSpy.mockRestore();
    }
  });

  it('support type', () => {
    const { container } = render(<OTP mask type="number" />);
    expect(container.querySelector('input')).toHaveAttribute('type', 'number');
  });

  it('support autoComplete', () => {
    const { container } = render(<OTP autoComplete="one-time-code" />);
    const inputs = container.querySelectorAll('input');
    expect(inputs).toHaveLength(6);
    inputs.forEach((input) => {
      expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    });
  });

  it('should call onInput with a string array when input changes', () => {
    const onInput = jest.fn();
    const { container } = render(<OTP length={4} onInput={onInput} />);

    const inputs = Array.from(container.querySelectorAll('input'));

    fireEvent.input(inputs[0], { target: { value: '1' } });
    expect(onInput).toHaveBeenCalledWith(['1']);

    fireEvent.input(inputs[2], { target: { value: '3' } });
    expect(onInput).toHaveBeenCalledWith(['1', '', '3']);

    fireEvent.input(inputs[1], { target: { value: '2' } });
    expect(onInput).toHaveBeenCalledWith(['1', '2', '3']);

    fireEvent.input(inputs[3], { target: { value: '4' } });
    expect(onInput).toHaveBeenCalledWith(['1', '2', '3', '4']);
  });

  it('disabled ctrl + z', () => {
    const { container } = render(<OTP length={4} defaultValue="1234" />);
    const inputEle = container.querySelector('input')!;
    const event = createEvent.keyDown(inputEle, { key: 'z', ctrlKey: true });
    fireEvent(inputEle, event);

    expect(event.defaultPrevented).toBeTruthy();
  });

  it('renders separator between input fields', () => {
    const { container } = render(
      <OTP
        length={4}
        separator={(index) => (
          <span key={index} className="custom-separator">
            |
          </span>
        )}
      />,
    );
    const separators = container.querySelectorAll('.custom-separator');
    expect(separators.length).toBe(3);
    separators.forEach((separator) => {
      expect(separator.textContent).toBe('|');
    });
  });

  it('renders separator when separator is a string', () => {
    const { container } = render(<OTP length={4} separator="-" />);
    const separators = container.querySelectorAll(`.ant-otp-separator`);
    expect(separators.length).toBe(3);
    separators.forEach((separator) => {
      expect(separator.textContent).toBe('-');
    });
  });

  it('renders separator when separator is a element', () => {
    const customSeparator = <div data-testid="custom-separator">X</div>;
    const { getAllByTestId } = render(<OTP length={4} separator={customSeparator} />);
    const separators = getAllByTestId('custom-separator');
    expect(separators.length).toBe(3);
    separators.forEach((separator) => {
      expect(separator.textContent).toBe('X');
    });
  });

  it('renders separator when separator returns numeric zero', () => {
    const { container } = render(<OTP length={4} separator={(index: number) => index} />);
    const separators = container.querySelectorAll(`.ant-otp-separator`);

    expect(separators.length).toBe(3);
    expect(Array.from(separators).map((separator) => separator.textContent)).toEqual([
      '0',
      '1',
      '2',
    ]);
  });

  it('renders separator when separator is numeric zero', () => {
    const { container } = render(<OTP length={4} separator={0} />);
    const separators = container.querySelectorAll(`.ant-otp-separator`);

    expect(separators.length).toBe(3);
    separators.forEach((separator) => {
      expect(separator.textContent).toBe('0');
    });
  });

  it('support function classNames and styles', () => {
    const functionClassNames = (info: { props: OTPProps }) => {
      const { props } = info;
      const { disabled } = props;
      return {
        root: 'dynamic-root',
        input: disabled ? 'dynamic-input-disabled' : 'dynamic-input-enabled',
        separator: 'dynamic-separator',
      };
    };
    const functionStyles = (info: { props: OTPProps }) => {
      const { props } = info;
      const { disabled } = props;
      return {
        root: { color: 'rgb(255, 0, 0)' },
        input: { color: disabled ? 'rgb(0, 255, 0)' : 'rgb(255, 0, 0)' },
        separator: { color: 'rgb(0, 0, 255)' },
      };
    };
    const { container, rerender } = render(
      <OTP
        length={3}
        separator="-"
        classNames={functionClassNames}
        styles={functionStyles}
        disabled
      />,
    );
    const root = container.querySelector('.ant-otp');
    const input = container.querySelector('.ant-input');
    const separator = container.querySelector('.ant-otp-separator');

    expect(root).toHaveClass('dynamic-root');
    expect(input).toHaveClass('dynamic-input-disabled');
    expect(separator).toHaveClass('dynamic-separator');

    expect(root).toHaveStyle('color: rgb(255, 0, 0)');
    expect(input).toHaveStyle('color: rgb(0, 255, 0)');
    expect(separator).toHaveStyle('color: rgb(0, 0, 255)');

    const objectClassNames = {
      root: 'dynamic-root-default',
      input: 'dynamic-input-enabled',
      separator: 'dynamic-separator-default',
    };
    const objectStyles = {
      root: { color: 'rgb(0, 255, 0)' },
      input: { color: 'rgb(255, 0, 0)' },
      separator: { color: 'rgb(0, 0, 255)' },
    };

    rerender(<OTP length={4} separator="-" classNames={objectClassNames} styles={objectStyles} />);

    expect(root).toHaveClass('dynamic-root-default');
    expect(input).toHaveClass('dynamic-input-enabled');
    expect(separator).toHaveClass('dynamic-separator-default');
    expect(root).toHaveStyle('color: rgb(0, 255, 0)');
    expect(input).toHaveStyle('color: rgb(255, 0, 0)');
    expect(separator).toHaveStyle('color: rgb(0, 0, 255)');
  });

  it('should apply rootClassName to the root element', () => {
    const { container } = render(<OTP rootClassName="bamboo" />);
    expect(container.querySelector('.ant-otp')).toHaveClass('bamboo');
  });
});

describe('Input.OTP a11y', () => {
  it('should name each cell from the locale', () => {
    const { container, rerender } = render(<Input.OTP length={4} />);
    const getLabels = () =>
      Array.from(container.querySelectorAll('input')).map((input) =>
        input.getAttribute('aria-label'),
      );
    expect(getLabels()).toEqual([
      'Character 1 of 4',
      'Character 2 of 4',
      'Character 3 of 4',
      'Character 4 of 4',
    ]);

    rerender(
      <ConfigProvider
        // eslint-disable-next-line no-template-curly-in-string
        locale={{ locale: 'fr', Input: { otpCell: 'Chiffre ${index} sur ${total}' } }}
      >
        <Input.OTP length={2} />
      </ConfigProvider>,
    );
    expect(getLabels()).toEqual(['Chiffre 1 sur 2', 'Chiffre 2 sur 2']);
  });

  it('should set aria-invalid on the cells, not on the group', () => {
    const { container, rerender } = render(<Input.OTP aria-invalid />);
    const group = container.querySelector('[role="group"]')!;
    const inputs = () => Array.from(container.querySelectorAll('input'));
    expect(group).not.toHaveAttribute('aria-invalid');
    inputs().forEach((input) => {
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    rerender(<Input.OTP status="error" />);
    inputs().forEach((input) => {
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    rerender(<Input.OTP />);
    inputs().forEach((input) => {
      expect(input).not.toHaveAttribute('aria-invalid');
    });
  });
});
