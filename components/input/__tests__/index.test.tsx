import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { FastColor } from '@ant-design/fast-color';

import type { InputProps, InputRef } from '..';
import Input from '..';
import { resetWarned } from '../../_util/warning';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, waitFor } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import theme from '../../theme';
import { triggerFocus } from '../Input';

describe('Input', () => {
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterEach(() => {
    errorSpy.mockReset();
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  mountTest(Input);
  mountTest(Input.Group);

  rtlTest(Input);

  it('renders the grouped input in RTL', () => {
    const { getByRole } = render(
      <ConfigProvider direction="rtl">
        <Input.Group>
          <Input />
        </Input.Group>
      </ConfigProvider>,
    );
    const input = getByRole('textbox');
    expect(input.closest('.ant-input-group')).toHaveClass('ant-input-group-rtl');
    expect(input).toHaveClass('ant-input-rtl');
  });

  it('should support maxLength', () => {
    const { asFragment } = render(<Input maxLength={3} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('select() selects the entire value', () => {
    const ref = React.createRef<InputRef>();
    const value = 'Ant Design';
    const { container } = render(<Input ref={ref} defaultValue={value} />);
    const input = container.querySelector('input')!;
    input.setSelectionRange(1, 3);
    ref.current!.select();
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(value.length);
  });

  it('should support size', () => {
    const { asFragment, container } = render(<Input size="large" />);
    expect(container.querySelector('input')).toHaveClass('ant-input-lg');
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should support size in form', () => {
    const { asFragment, container } = render(
      <Form size="large">
        <Form.Item>
          <Input />
        </Form.Item>
      </Form>,
    );
    expect(container.querySelector('input')).toHaveClass('ant-input-lg');
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  describe('focus trigger warning', () => {
    it('uses the merged clear configuration when detecting an affix change', () => {
      const Demo = ({ disabled }: { disabled: boolean }) => (
        <ConfigProvider input={{ allowClear: { disabled } }}>
          <Input allowClear />
        </ConfigProvider>
      );
      const { getByRole, rerender } = render(<Demo disabled />);
      const input = getByRole('textbox');
      input.focus();
      rerender(<Demo disabled={false} />);
      expect(getByRole('textbox')).not.toBe(input);
      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining('dynamic add or remove prefix / suffix'),
      );
    });

    it('not trigger', () => {
      const { container, rerender } = render(<Input suffix="bamboo" />);

      fireEvent.focus(container.querySelector('input')!);

      rerender(<Input suffix="light" />);
      expect(errorSpy).not.toHaveBeenCalled();
    });
    it('trigger warning', () => {
      const { container, rerender, unmount } = render(<Input />);
      container.querySelector('input')?.focus();
      rerender(<Input suffix="light" />);
      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: Input] When Input is focused, dynamic add or remove prefix / suffix will make it lose focus caused by dom structure change. Read more: https://ant.design/components/input/#FAQ',
      );
      unmount();
    });
  });

  describe('click focus', () => {
    it('click outside should also get focus', () => {
      const { container } = render(<Input suffix={<span className="test-suffix" />} />);
      const onFocus = jest.spyOn(container.querySelector('input')!, 'focus');
      fireEvent.click(container.querySelector('.test-suffix')!);
      expect(onFocus).toHaveBeenCalled();
    });

    it('not get focus if out of component', () => {
      const holder = document.createElement('span');
      document.body.appendChild(holder);

      const Popup = () => createPortal(<span className="popup" />, holder);

      const { container } = render(
        <Input
          suffix={
            <span className="test-suffix">
              <Popup />
            </span>
          }
        />,
      );

      const onFocus = jest.spyOn(container.querySelector('input')!, 'focus');
      fireEvent.mouseDown(document.querySelector('.popup')!);
      fireEvent.mouseUp(document.querySelector('.popup')!);

      expect(onFocus).not.toHaveBeenCalled();
      document.body.removeChild(holder);
    });
  });

  it('set mouse cursor position', () => {
    const defaultValue = '11111';
    const valLength = defaultValue.length;
    const ref = React.createRef<InputRef>();
    const { container } = render(<Input ref={ref} autoFocus defaultValue={defaultValue} />);
    ref.current?.setSelectionRange(valLength, valLength);
    expect(container.querySelector('input')?.selectionStart).toBe(5);
    expect(container.querySelector('input')?.selectionEnd).toBe(5);
  });

  it('warning for Input.Group', () => {
    resetWarned();
    render(<Input.Group />);

    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Input.Group] `Input.Group` is deprecated. Please use `Space.Compact` instead.',
    );
  });
});

describe('prefix and suffix', () => {
  it('should support className when has suffix', () => {
    const { container } = render(<Input suffix="suffix" className="my-class-name" />);
    expect((container.firstChild as Element).className.includes('my-class-name')).toBe(true);
    expect(container.querySelector('input')?.className.includes('my-class-name')).toBe(false);
  });

  it('should support className when has prefix', () => {
    const { container } = render(<Input prefix="prefix" className="my-class-name" />);
    expect((container.firstChild as Element).className.includes('my-class-name')).toBe(true);
    expect(container.querySelector('input')?.className.includes('my-class-name')).toBe(false);
  });

  it('should support hidden when has prefix or suffix', () => {
    const { container } = render(
      <>
        <Input prefix="prefix" hidden className="prefix-with-hidden" />
        <Input suffix="suffix" hidden className="suffix-with-hidden" />
      </>,
    );

    expect(container.querySelector('.prefix-with-hidden')?.getAttribute('hidden')).toBe('');
    expect(container.querySelector('.suffix-with-hidden')?.getAttribute('hidden')).toBe('');
  });

  it('should apply colorText token to filled variant without affix', async () => {
    const colorText = '#445566';

    const { container } = render(
      <ConfigProvider theme={{ token: { colorText } }}>
        <Input variant="filled" placeholder="Filled" defaultValue="Default" />
      </ConfigProvider>,
    );

    const input = container.querySelector('input') as HTMLInputElement;

    await waitFor(() => {
      expect(['var(--ant-color-text)', 'rgb(68, 85, 102)']).toContain(
        getComputedStyle(input).color,
      );
    });
  });

  it('should support colorErrorAffix token for error status affix', async () => {
    const { container } = render(
      <ConfigProvider
        theme={{
          token: {
            colorErrorAffix: '#12abcd',
          },
        }}
      >
        <Input status="error" prefix="prefix" suffix="suffix" />
      </ConfigProvider>,
    );

    const prefix = container.querySelector('.ant-input-prefix') as HTMLSpanElement;
    const suffix = container.querySelector('.ant-input-suffix') as HTMLSpanElement;

    await waitFor(() => {
      const colors = ['var(--ant-color-error-affix)', 'rgb(18, 171, 205)'];
      expect(colors).toContain(getComputedStyle(prefix).color);
      expect(colors).toContain(getComputedStyle(suffix).color);
    });
  });

  it('should support colorWarningAffix token for warning status affix', async () => {
    const { container } = render(
      <ConfigProvider
        theme={{
          token: {
            colorWarningAffix: '#12abcd',
          },
        }}
      >
        <Input status="warning" prefix="prefix" suffix="suffix" />
      </ConfigProvider>,
    );

    const prefix = container.querySelector('.ant-input-prefix') as HTMLSpanElement;
    const suffix = container.querySelector('.ant-input-suffix') as HTMLSpanElement;

    await waitFor(() => {
      const colors = ['var(--ant-color-warning-affix)', 'rgb(18, 171, 205)'];
      expect(colors).toContain(getComputedStyle(prefix).color);
      expect(colors).toContain(getComputedStyle(suffix).color);
    });
  });
});

describe('Input setting hidden', () => {
  it('should support hidden when has prefix or suffix or showCount or allowClear or addonBefore or addonAfter', () => {
    const { container } = render(
      <>
        <Input
          hidden
          className="input"
          showCount
          allowClear
          prefix="11"
          suffix="22"
          addonBefore="http://"
          addonAfter=".com"
          defaultValue="mysite1"
        />
        <Input.Search
          hidden
          className="input-search"
          showCount
          allowClear
          prefix="11"
          suffix="22"
          addonBefore="http://"
          addonAfter=".com"
          defaultValue="mysite1"
        />
        <Input.TextArea
          hidden
          className="input-textarea"
          showCount
          allowClear
          prefix="11"
          // @ts-ignore
          suffix="22"
          addonBefore="http://"
          addonAfter=".com"
          defaultValue="mysite1"
        />
        <Input.Password
          hidden
          className="input-password"
          showCount
          allowClear
          prefix="11"
          suffix="22"
          addonBefore="http://"
          addonAfter=".com"
          defaultValue="mysite1"
        />
      </>,
    );

    expect(container.querySelector('.input')?.getAttribute('hidden')).toBe('');
    expect(container.querySelector('.input-search')?.getAttribute('hidden')).toBe('');
    expect(container.querySelector('.input-textarea')?.getAttribute('hidden')).toBe('');
    expect(container.querySelector('.input-password')?.getAttribute('hidden')).toBe('');
  });
});

describe('As Form Control', () => {
  it('should be reset when wrapped in form.getFieldDecorator without initialValue', () => {
    const Demo = () => {
      const [form] = Form.useForm();
      const reset = () => {
        form.resetFields();
      };

      return (
        <Form form={form}>
          <Form.Item name="input">
            <Input />
          </Form.Item>
          <Form.Item name="textarea">
            <Input.TextArea />
          </Form.Item>
          <button type="button" onClick={reset}>
            reset
          </button>
        </Form>
      );
    };

    const { container } = render(<Demo />);
    fireEvent.change(container.querySelector('input')!, { target: { value: '111' } });
    fireEvent.change(container.querySelector('textarea')!, { target: { value: '222' } });
    expect(container.querySelector('input')?.value).toBe('111');
    expect(container.querySelector('textarea')?.value).toBe('222');
    fireEvent.click(container.querySelector('button')!);
    expect(container.querySelector('input')?.value).toBe('');
    expect(container.querySelector('textarea')?.value).toBe('');
  });
});

describe('should support showCount', () => {
  it('maxLength', () => {
    const { container } = render(<Input maxLength={5} showCount value="12345" />);
    expect(container.querySelector('input')?.getAttribute('value')).toBe('12345');
    expect(container.querySelector('.ant-input-show-count-suffix')?.innerHTML).toBe('5 / 5');
  });

  it('control exceed maxLength', () => {
    const { container } = render(<Input maxLength={5} showCount value="12345678" />);
    expect(container.querySelector('input')?.getAttribute('value')).toBe('12345678');
    expect(container.querySelector('.ant-input-show-count-suffix')?.innerHTML).toBe('8 / 5');
  });

  it('count formatter', () => {
    const { container } = render(
      <Input
        maxLength={5}
        showCount={{
          formatter: ({ value, count, maxLength }) => `${value}, ${count}, ${maxLength}`,
        }}
        value="12345"
      />,
    );
    expect(container.querySelector('input')?.getAttribute('value')).toBe('12345');
    expect(container.querySelector('.ant-input-show-count-suffix')?.innerHTML).toBe('12345, 5, 5');
  });

  it('count', () => {
    const { container } = render(
      <Input
        count={{
          show: ({ value, count, maxLength }) => `${value}, ${count}, ${maxLength}`,
          max: 5,
        }}
        value="12345"
      />,
    );
    expect(container.querySelector('input')?.getAttribute('value')).toBe('12345');
    expect(container.querySelector('.ant-input-show-count-suffix')?.innerHTML).toBe('12345, 5, 5');
  });
});

describe('Input allowClear', () => {
  it('should support allowClear.disabled', () => {
    const { container, rerender } = render(
      <Input allowClear={{ clearIcon: 'clear', disabled: true }} defaultValue="111" />,
    );
    expect(container.querySelector('.ant-input-clear-icon')).not.toBeInTheDocument();

    rerender(<Input allowClear={{ clearIcon: 'clear', disabled: false }} defaultValue="111" />);
    expect(container.querySelector('.ant-input-clear-icon-hidden')).toBeFalsy();
  });

  it('should change type when click', () => {
    const { asFragment, container } = render(<Input allowClear />);
    fireEvent.change(container.querySelector('input')!, { target: { value: '111' } });
    expect(container.querySelector('input')?.value).toBe('111');
    expect(asFragment().firstChild).toMatchSnapshot();
    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(container.querySelector('input')?.value).toBe('');
  });

  it('should not show icon if value is undefined, null or empty string', () => {
    // @ts-ignore
    const wrappers = [null, undefined, ''].map((val) => render(<Input allowClear value={val} />));
    wrappers.forEach(({ asFragment, container }) => {
      expect(container.querySelector('input')?.value).toBe('');
      expect(container.querySelector('.ant-input-clear-icon-hidden')).toBeTruthy();
      expect(asFragment().firstChild).toMatchSnapshot();
    });
  });

  it('should not show icon if defaultValue is undefined, null or empty string', () => {
    const wrappers = [null, undefined, ''].map((val) =>
      // @ts-ignore
      render(<Input allowClear defaultValue={val} />),
    );
    wrappers.forEach(({ asFragment, container }) => {
      expect(container.querySelector('input')?.value).toBe('');
      expect(container.querySelector('.ant-input-clear-icon-hidden')).toBeTruthy();
      expect(asFragment().firstChild).toMatchSnapshot();
    });
  });

  it('should trigger event correctly', () => {
    let argumentEventObjectType;
    let argumentEventObjectValue;
    const onChange: InputProps['onChange'] = (e) => {
      argumentEventObjectType = e.type;
      argumentEventObjectValue = e.target.value;
    };
    const { container } = render(<Input allowClear defaultValue="111" onChange={onChange} />);
    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    expect(argumentEventObjectType).toBe('click');
    expect(argumentEventObjectValue).toBe('');
    expect(container.querySelector('input')?.value).toBe('');
  });

  it('should trigger event correctly on controlled mode', () => {
    let argumentEventObjectType;
    let argumentEventObjectValue;
    const onChange: InputProps['onChange'] = (e) => {
      argumentEventObjectType = e.type;
      argumentEventObjectValue = e.target.value;
    };
    const { container } = render(<Input allowClear value="111" onChange={onChange} />);
    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    expect(argumentEventObjectType).toBe('click');
    expect(argumentEventObjectValue).toBe('');
    expect(container.querySelector('input')?.value).toBe('111');
  });

  it('should focus input after clear', () => {
    const { container, unmount } = render(<Input allowClear defaultValue="111" />, {
      container: document.body,
    });
    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    expect(document.activeElement).toBe(container.querySelector('input'));
    unmount();
  });

  ['disabled', 'readOnly'].forEach((prop) => {
    it(`should not support allowClear when it is ${prop}`, () => {
      const { container } = render(<Input allowClear defaultValue="111" {...{ [prop]: true }} />);
      expect(container.querySelector('.ant-input-clear-icon-hidden')).toBeTruthy();
    });
  });

  // https://github.com/ant-design/ant-design/issues/27444
  it('should support className', () => {
    const { container } = render(<Input allowClear className="my-class-name" />);
    expect((container.firstChild as Element).className.includes('my-class-name')).toBe(true);
    expect(container.querySelector('input')?.className.includes('my-class-name')).toBe(false);
  });

  // https://github.com/ant-design/ant-design/issues/31200
  it('should not lost focus when clear input', () => {
    const onBlur = jest.fn();
    const { container, unmount } = render(
      <Input allowClear defaultValue="value" onBlur={onBlur} />,
      {
        container: document.body,
      },
    );
    container.querySelector('input')?.focus();
    fireEvent.mouseDown(container.querySelector('.ant-input-clear-icon')!);
    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    fireEvent.mouseUp(container.querySelector('.ant-input-clear-icon')!);
    fireEvent.focus(container.querySelector('.ant-input-clear-icon')!);
    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    expect(onBlur).not.toHaveBeenCalled();
    unmount();
  });

  // https://github.com/ant-design/ant-design/issues/31927
  it('should correctly when useState', () => {
    const App: React.FC = () => {
      const [query, setQuery] = useState('');
      return (
        <Input
          allowClear
          value={query}
          onChange={(e) => {
            setQuery(() => e.target.value);
          }}
        />
      );
    };

    const { container, unmount } = render(<App />);

    container.querySelector('input')?.focus();
    fireEvent.change(container.querySelector('input')!, { target: { value: '111' } });
    expect(container.querySelector('input')?.value).toBe('111');

    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    expect(container.querySelector('input')?.value).toBe('');

    unmount();
  });

  it('not crash when value is number', () => {
    const { container } = render(<Input suffix="Bamboo" value={1} />);
    expect(container).toBeTruthy();
  });

  it('should display boolean value as string', () => {
    // @ts-ignore
    const { container, rerender } = render(<Input value />);
    expect(container.querySelector('input')?.value).toBe('true');
    // @ts-ignore
    rerender(<Input value={false} />);
    expect(container.querySelector('input')?.value).toBe('false');
  });

  it('should support custom clearIcon', () => {
    const { container } = render(<Input allowClear={{ clearIcon: 'clear' }} />);
    expect(container.querySelector('.ant-input-clear-icon')?.textContent).toBe('clear');
  });

  it('semantic dom snapshot', () => {
    const { container } = render(
      <>
        <Input
          value="123"
          showCount
          prefix="prefix"
          suffix="suffix"
          className="custom-class"
          style={{ backgroundColor: 'red' }}
          classNames={{
            input: 'custom-input',
            prefix: 'custom-prefix',
            suffix: 'custom-suffix',
            count: 'custom-count',
          }}
          styles={{
            input: { color: 'red' },
            prefix: { color: 'blue' },
            suffix: { color: 'yellow' },
            count: { color: 'green' },
          }}
        />
        <Input
          value="123"
          addonAfter="addon"
          showCount
          prefix="prefix"
          suffix="suffix"
          className="custom-class"
          style={{ backgroundColor: 'red' }}
          classNames={{
            input: 'custom-input',
            prefix: 'custom-prefix',
            suffix: 'custom-suffix',
            count: 'custom-count',
          }}
          styles={{
            input: { color: 'red' },
            prefix: { color: 'blue' },
            suffix: { color: 'yellow' },
            count: { color: 'green' },
          }}
        />
        <Input
          value="123"
          className="custom-class"
          style={{ backgroundColor: 'red' }}
          classNames={{
            input: 'custom-input',
          }}
          styles={{
            input: { color: 'red' },
          }}
        />
        <Input
          value="123"
          className="custom-class"
          addonAfter="addon"
          style={{ backgroundColor: 'red' }}
          classNames={{
            input: 'custom-input',
          }}
          styles={{
            input: { color: 'red' },
          }}
        />
      </>,
    );
    expect(container).toMatchSnapshot();
  });

  it('background should not be transparent', () => {
    const { container } = render(<Input />);
    expect(container.querySelector('input')).not.toHaveStyle('background-color: transparent');

    // hover
    fireEvent.mouseEnter(container.querySelector('input')!);
    expect(container.querySelector('input')).not.toHaveStyle('background-color: transparent');

    // focus
    fireEvent.focus(container.querySelector('input')!);
    expect(container.querySelector('input')).not.toHaveStyle('background-color: transparent');
  });

  it('legacy bordered should work', () => {
    const errSpy = jest.spyOn(console, 'error');
    const { container } = render(<Input bordered={false} />);
    expect(container.querySelector('input')).toHaveClass('ant-input-borderless');
    expect(errSpy).toHaveBeenCalledWith(expect.stringContaining('`bordered` is deprecated'));
    errSpy.mockRestore();
  });

  // https://github.com/ant-design/ant-design/issues/60260
  it('borderless should not start border transitions from the default border', () => {
    const cache = createCache();
    render(
      <StyleProvider cache={cache}>
        <Input variant="borderless" />
      </StyleProvider>,
    );
    const [, rule] = extractStyle(cache, { plain: true }).match(
      /\.ant-input-borderless\{([^}]*)\}/,
    )!;
    expect(rule).toContain('border:var(--ant-line-width) none transparent;');
  });

  it('legacy addon should work', () => {
    const errSpy = jest.spyOn(console, 'error');
    render(<Input addonAfter="addonAfter" addonBefore="addonBefore" />);
    expect(errSpy).toHaveBeenCalledWith(expect.stringContaining('`addonAfter` is deprecated'));
    expect(errSpy).toHaveBeenCalledWith(expect.stringContaining('`addonBefore` is deprecated'));
    errSpy.mockRestore();
  });
});

describe('typescript types', () => {
  it('InputProps type should support data-* attributes', () => {
    const props: InputProps = {
      value: 123,

      // expect no ts error here
      'data-testid': 'test-id',
      'data-id': '12345',
    };
    const { container } = render(<Input {...props} />);
    const input = container.querySelector('input');
    expect(input?.getAttribute('data-testid')).toBe('test-id');
    expect(input?.getAttribute('data-id')).toBe('12345');
  });
});

describe('triggerFocus', () => {
  it('triggerFocus correctly run when element is null', () => {
    expect(() => {
      triggerFocus();
    }).not.toThrow();
  });
});

describe('Input allowClear a11y', () => {
  it('should name the clear button from the locale', () => {
    const { container, rerender } = render(<Input allowClear defaultValue="a" />);
    const getClearButton = () => container.querySelector('.ant-input-clear-icon')!;
    expect(getClearButton()).toHaveAttribute('aria-label', 'Clear');

    rerender(
      <ConfigProvider locale={{ locale: 'fr', global: { clear: 'Effacer' } }}>
        <Input allowClear defaultValue="a" />
      </ConfigProvider>,
    );
    expect(getClearButton()).toHaveAttribute('aria-label', 'Effacer');
  });

  it('should fall back to the English clear name when the locale has none', () => {
    const { container } = render(
      <ConfigProvider locale={{ locale: 'xx', global: { clear: undefined } }}>
        <Input allowClear defaultValue="a" />
      </ConfigProvider>,
    );
    expect(container.querySelector('.ant-input-clear-icon')).toHaveAttribute('aria-label', 'Clear');
  });

  describe('clear icon contrast (WCAG 1.4.11)', () => {
    const contrast = (color: FastColor, background: FastColor) => {
      const fg = color.onBackground(background).getLuminance();
      const bg = background.getLuminance();
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    };

    it.each([
      ['light', theme.defaultAlgorithm, undefined],
      ['dark', theme.darkAlgorithm, undefined],
      ['custom', theme.defaultAlgorithm, { colorIcon: '#234567', colorFillTertiary: '#ede7df' }],
    ])(
      'renders a clear icon with at least 3:1 contrast on a filled input (%s)',
      (_name, algorithm, token) => {
        const cache = createCache();
        const { colorBgContainer } = theme.getDesignToken({ algorithm, token });
        const { getByRole } = render(
          <StyleProvider cache={cache}>
            <ConfigProvider theme={{ algorithm, token }}>
              <Input allowClear defaultValue="a" variant="filled" />
            </ConfigProvider>
          </StyleProvider>,
        );

        const icon = getByRole('button', { name: 'Clear' });
        expect(icon).toHaveClass('ant-input-clear-icon');
        expect(icon.closest('.ant-input-affix-wrapper')).toHaveClass('ant-input-filled');

        // JSDOM does not resolve the CSS variables used by the input and its icon.
        const css = extractStyle(cache, { plain: true });
        expect(css.match(/\.ant-input-clear-icon\{[^}]*\}/)?.[0]).toContain(
          'color:var(--ant-color-icon)',
        );
        expect(css.match(/\.ant-input-filled\{[^}]*\}/)?.[0]).toContain(
          'background:var(--ant-color-fill-tertiary)',
        );
        const [, colorIcon] = css.match(/--ant-color-icon:([^;}]+)/)!;
        const [, colorFillTertiary] = css.match(/--ant-color-fill-tertiary:([^;}]+)/)!;
        if (token) {
          expect(colorIcon).toBe(token.colorIcon);
          expect(colorFillTertiary).toBe(token.colorFillTertiary);
        }
        const background = new FastColor(colorFillTertiary).onBackground(colorBgContainer);
        expect(contrast(new FastColor(colorIcon), background)).toBeGreaterThanOrEqual(3);
      },
    );
  });

  it('should keep a custom clearIcon', () => {
    const { container } = render(
      <Input allowClear={{ clearIcon: <span className="custom-clear" /> }} defaultValue="a" />,
    );
    expect(container.querySelector('.ant-input-clear-icon .custom-clear')).toBeTruthy();
  });
});
