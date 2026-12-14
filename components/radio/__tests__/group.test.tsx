import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { renderToString } from 'react-dom/server';

import type { RadioGroupProps } from '..';
import Radio from '..';
import { fireEvent, render, screen } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Form from '../../form';

describe('Radio Group', () => {
  const RadioGroupComponent: React.FC<RadioGroupProps> = (props) => (
    <Radio.Group {...props}>
      <Radio value="A">A</Radio>
      <Radio value="B">B</Radio>
      <Radio value="C">C</Radio>
    </Radio.Group>
  );

  const RadioGroupByOptions = React.forwardRef<HTMLDivElement, RadioGroupProps>((props, ref) => {
    const options = [
      { label: 'A', value: 'A' },
      { label: 'B', value: 'B' },
      { label: 'C', value: 'C' },
    ];
    return <Radio.Group {...props} options={options} ref={ref} />;
  });

  it('responses hover events', () => {
    const onMouseEnter = jest.fn();
    const onMouseLeave = jest.fn();

    const { container } = render(
      <Radio.Group onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
        <Radio />
      </Radio.Group>,
    );

    fireEvent.mouseEnter(container.querySelector('div')!);
    expect(onMouseEnter).toHaveBeenCalled();

    fireEvent.mouseLeave(container.querySelector('div')!);
    expect(onMouseLeave).toHaveBeenCalled();
  });

  it('fire change events when value changes', () => {
    const onChange = jest.fn();

    const { container, rerender } = render(<RadioGroupComponent onChange={onChange} />);
    const radios = container.querySelectorAll('input');

    // controlled component
    rerender(<RadioGroupComponent value="A" onChange={onChange} />);
    fireEvent.click(radios[1]);
    expect(onChange.mock.calls.length).toBe(1);
  });

  it('both of radio and radioGroup will trigger onchange event when they exists', () => {
    const onChange = jest.fn();
    const onChangeRadioGroup = jest.fn();

    const RadioGroup: React.FC<
      RadioGroupProps & { onChangeRadioGroup: RadioGroupProps['onChange'] }
    > = (props) => (
      <Radio.Group onChange={props.onChangeRadioGroup}>
        <Radio value="A" onChange={props.onChange}>
          A
        </Radio>
        <Radio value="B" onChange={props.onChange}>
          B
        </Radio>
        <Radio value="C" onChange={props.onChange}>
          C
        </Radio>
      </Radio.Group>
    );

    const { container, rerender } = render(
      <RadioGroup onChangeRadioGroup={onChangeRadioGroup} onChange={onChange} />,
    );
    const radios = container.querySelectorAll('input');

    // controlled component
    rerender(<RadioGroup value="A" onChangeRadioGroup={onChangeRadioGroup} onChange={onChange} />);
    fireEvent.click(radios[1]);
    expect(onChange.mock.calls.length).toBe(1);
    expect(onChangeRadioGroup.mock.calls.length).toBe(1);
  });

  it('Trigger onChange when both of radioButton and radioGroup exists', () => {
    const onChange = jest.fn();

    const RadioGroup: React.FC<RadioGroupProps> = (props) => (
      <Radio.Group {...props}>
        <Radio.Button value="A">A</Radio.Button>
        <Radio.Button value="B">B</Radio.Button>
        <Radio.Button value="C">C</Radio.Button>
      </Radio.Group>
    );

    const { container, rerender } = render(<RadioGroup onChange={onChange} />);
    const radios = container.querySelectorAll('input');

    // controlled component
    rerender(<RadioGroup value="A" onChange={onChange} />);
    fireEvent.click(radios[1]);
    expect(onChange.mock.calls.length).toBe(1);
  });

  it('should only trigger once when in group with options', () => {
    const onChange = jest.fn();
    const options = [{ label: 'Bamboo', value: 'Bamboo' }];
    const { container } = render(<Radio.Group options={options} onChange={onChange} />);

    fireEvent.click(container.querySelector('input')!);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("won't fire change events when value not changes", () => {
    const onChange = jest.fn();

    const { container, rerender } = render(<RadioGroupComponent onChange={onChange} />);
    const radios = container.querySelectorAll('input');

    // controlled component
    rerender(<RadioGroupComponent value="A" onChange={onChange} />);
    fireEvent.click(radios[0]);
    expect(onChange.mock.calls.length).toBe(0);
  });

  it('optional should correct render', () => {
    const { container } = render(<RadioGroupByOptions />);
    const radios = container.querySelectorAll('input');

    expect(radios.length).toBe(3);
  });

  it('should support size for default radio groups', () => {
    const getRadioGroupStyle = (wireframe: boolean) => {
      const cache = createCache();
      renderToString(
        <ConfigProvider theme={wireframe ? { token: { wireframe } } : undefined}>
          <StyleProvider cache={cache}>
            <Radio.Group size="large" options={['A']} />
            <Radio.Group size="small" options={['B']} />
          </StyleProvider>
        </ConfigProvider>,
      );
      return extractStyle(cache);
    };
    const getSizeVar = (style: string, size: 'large' | 'small', name: string) =>
      style.match(
        new RegExp(`\\.ant-radio-group-${size}\\{[^}]*--ant-cmp-radio-${name}:([^;]+);`),
      )?.[1];

    [false, true].forEach((wireframe) => {
      const style = getRadioGroupStyle(wireframe);

      expect(style).not.toContain('NaN');
      [
        'size',
        'dot-size',
        'font-size',
        'line-height',
        'button-height',
        'button-font-size',
        'button-line-height',
        'button-border-radius',
        'button-padding-inline',
      ].forEach((name) => {
        expect(getSizeVar(style, 'large', name)).toBeDefined();
        expect(getSizeVar(style, 'small', name)).toBeDefined();
        expect(getSizeVar(style, 'large', name)).not.toEqual(getSizeVar(style, 'small', name));
      });

      expect(style).not.toMatch(/\.ant-radio-group-(?:large|small) [^{]+\{/);
      expect(style).toContain('font-size:var(--ant-cmp-radio-font-size');
      expect(style).toContain('line-height:var(--ant-cmp-radio-line-height');
      expect(style).toContain('height:var(--ant-cmp-radio-button-height');
      expect(style).toContain('font-size:var(--ant-cmp-radio-button-font-size');
      expect(style).toContain('line-height:var(--ant-cmp-radio-button-line-height');
      expect(style).toContain('border-start-start-radius:var(--ant-cmp-radio-button-border-radius');
    });
  });

  it('should scale large/small sizes from customized radioSize and dotSize', () => {
    const cache = createCache();
    renderToString(
      <ConfigProvider theme={{ components: { Radio: { radioSize: 24, dotSize: 12 } } }}>
        <StyleProvider cache={cache}>
          <Radio.Group size="large" options={['A']} />
          <Radio.Group size="small" options={['B']} />
        </StyleProvider>
      </ConfigProvider>,
    );
    const style = extractStyle(cache);

    expect(style).toContain('--ant-radio-radio-size:24');
    expect(style).toContain('--ant-radio-dot-size:12');

    expect(style).toContain('width:var(--ant-cmp-radio-size');
    expect(style).toContain('width:var(--ant-cmp-radio-dot-size');

    // large/small should scale from the component tokens instead of global font tokens
    ['.ant-radio-group-large', '.ant-radio-group-small'].forEach((groupCls) => {
      expect(style).toMatch(
        new RegExp(
          `${groupCls}\\{[^}]*--ant-cmp-radio-size:[^}]*var\\(--ant-radio-radio-size\\)`,
        ),
      );
      expect(style).toMatch(
        new RegExp(
          `${groupCls}\\{[^}]*--ant-cmp-radio-dot-size:[^}]*var\\(--ant-radio-dot-size\\)`,
        ),
      );
    });
  });

  it('all children should have a name property', () => {
    const GROUP_NAME = 'GROUP_NAME';
    const { container } = render(<RadioGroupComponent name={GROUP_NAME} />);

    container.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((el) => {
      expect(el.name).toBe(GROUP_NAME);
    });
  });

  it('passes prefixCls down to radio', () => {
    const options = [
      { label: 'Apple', value: 'Apple' },
      { label: 'Orange', value: 'Orange', style: { fontSize: 12 } },
    ];
    const { container } = render(<Radio.Group prefixCls="my-radio" options={options} />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should forward ref', () => {
    let radioGroupRef: HTMLDivElement;
    const { container } = render(
      <RadioGroupByOptions
        ref={(ref: HTMLDivElement) => {
          radioGroupRef = ref;
        }}
      />,
    );

    expect(radioGroupRef!).toBe(container.querySelector<HTMLDivElement>('.ant-radio-group'));
  });

  it('should support data-* or aria-* props', () => {
    const { container } = render(
      <RadioGroupComponent data-radio-group-id="radio-group-id" aria-label="radio-group" />,
    );
    expect(container.firstChild).toHaveAttribute('data-radio-group-id', 'radio-group-id');
    expect(container.firstChild).toHaveAttribute('aria-label', 'radio-group');
  });

  it('Radio type should not be override', () => {
    const onChange = jest.fn();
    const { container } = render(
      <Radio.Group onChange={onChange}>
        <Radio value={1} type="1">
          A
        </Radio>
        <Radio value={2} type="2">
          B
        </Radio>
        <Radio value={3} type="3">
          C
        </Radio>
        <Radio value={4} type="4">
          D
        </Radio>
      </Radio.Group>,
    );
    const radios = container.querySelectorAll('input');
    fireEvent.click(radios[0]);
    expect(onChange).toHaveBeenCalled();
    expect(radios[1].type).toBe('radio');
  });

  describe('value is null or undefined', () => {
    it('use `defaultValue` when `value` is undefined', () => {
      const options = [{ label: 'Bamboo', value: 'bamboo' }];
      const { container } = render(
        <Radio.Group defaultValue="bamboo" value={undefined} options={options} />,
      );
      expect(container.querySelectorAll('.ant-radio-wrapper-checked').length).toBe(1);
    });

    it('should update value when `value` is undefined', () => {
      const onChange = jest.fn();
      const { container } = render(
        <Radio.Group defaultValue="A" value={undefined} onChange={onChange}>
          <Radio value="A">A</Radio>
          <Radio value="B">B</Radio>
        </Radio.Group>,
      );
      const radios = container.querySelectorAll('input');

      expect(radios[0]).toBeChecked();
      fireEvent.click(radios[1]);
      expect(radios[0]).not.toBeChecked();
      expect(radios[1]).toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][0].target.value).toBe('B');
    });

    it('should remain controlled when `value` is null', () => {
      const onChange = jest.fn();
      const { container } = render(
        <Radio.Group value={null} onChange={onChange}>
          <Radio value="A">A</Radio>
          <Radio value="B">B</Radio>
        </Radio.Group>,
      );
      const radios = container.querySelectorAll('input');

      fireEvent.click(radios[1]);
      expect(radios[0]).not.toBeChecked();
      expect(radios[1]).not.toBeChecked();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][0].target.value).toBe('B');
    });

    [undefined, null].forEach((newValue) => {
      it(`should set value back when value change back to ${newValue}`, () => {
        const options = [{ label: 'Bamboo', value: 'bamboo' }];
        const { container, rerender } = render(<Radio.Group value="bamboo" options={options} />);
        expect(container.querySelectorAll('.ant-radio-wrapper-checked').length).toBe(1);
        rerender(<Radio.Group value={newValue} options={options} />);
        expect(container.querySelectorAll('.ant-radio-wrapper-checked').length).toBe(0);
      });
    });
  });

  it('onBlur & onFocus should work', () => {
    const handleBlur = jest.fn();
    const handleFocus = jest.fn();
    const { container } = render(
      <Radio.Group options={['1', '2', '3']} onBlur={handleBlur} onFocus={handleFocus} />,
    );
    fireEvent.focus(container.firstChild!);
    expect(handleFocus).toHaveBeenCalledTimes(1);
    fireEvent.blur(container.firstChild!);
    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it('options support id', () => {
    const { container } = render(
      <Radio.Group options={[{ label: 'bamboo', id: 'bamboo', value: 'bamboo' }]} />,
    );
    expect(container.querySelector('#bamboo')).toBeTruthy();
  });

  it('options support title', () => {
    const { container } = render(
      <Radio.Group options={[{ label: 'bamboo', title: 'bamboo', value: 'bamboo' }]} />,
    );

    const select = container.querySelector('.ant-radio-group label > span');
    expect(select).toBeTruthy();
    // https://github.com/ant-design/ant-design/issues/46739
    expect(select!.getAttribute('title')).toBeFalsy();
    // fix 46739 solution
    expect(container.querySelector('.ant-radio-group label')).toHaveAttribute('title', 'bamboo');
  });

  it('options support onChange', () => {
    const onChange = jest.fn();
    const options = [
      { label: 'A', value: 'A', onChange },
      { label: 'B', value: 'B' },
    ];
    const { container } = render(<Radio.Group options={options} />);

    fireEvent.click(container.querySelectorAll('input')[0]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should use FormItem name', () => {
    const RadioForm: React.FC = () => (
      <Form name="preference-form">
        <Form.Item name="preference" initialValue="option2">
          <Radio.Group>
            <Radio value="option1">Option 1</Radio>
            <Radio value="option2">Option 2</Radio>
            <Radio value="option3">Option 3</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    );

    render(<RadioForm />);

    const radioInputs = screen.getAllByRole('radio');
    radioInputs.forEach((input) => {
      expect(input).toHaveAttribute('name', 'preference');
    });

    const preferenceOption2 = screen.getByRole('radio', { name: 'Option 2' });
    expect(preferenceOption2).toBeChecked();
  });

  it('should prioritize FormItem name over RadioGroup name prop', () => {
    const RadioForm: React.FC = () => (
      <Form>
        <Form.Item name="form-item-name">
          <Radio.Group name="radio-group-name">
            <Radio value="A">A</Radio>
            <Radio value="B">B</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    );

    render(<RadioForm />);
    const radioInputs = screen.getAllByRole('radio');

    // when both FormItem name and RadioGroup name are provided, the RadioGroup name should be used
    radioInputs.forEach((input) => {
      expect(input).toHaveAttribute('name', 'radio-group-name');
    });
  });

  describe('FormItem complex NamePath conversion', () => {
    it('should convert array NamePath to valid HTML name attribute', () => {
      const RadioForm: React.FC = () => (
        <Form>
          <Form.Item name={['user', 'profile', 'preference']}>
            <Radio.Group>
              <Radio value="A">A</Radio>
              <Radio value="B">B</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      );

      render(<RadioForm />);
      const radioInputs = screen.getAllByRole('radio');

      radioInputs.forEach((input) => {
        expect(input).toHaveAttribute('name', 'user_profile_preference');
      });
    });

    it('should convert number NamePath to valid HTML name attribute', () => {
      const RadioForm: React.FC = () => (
        <Form>
          <Form.Item name={0}>
            <Radio.Group>
              <Radio value="option1">Option 1</Radio>
              <Radio value="option2">Option 2</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      );

      const { container } = render(<RadioForm />);
      const radioInputs = container.querySelectorAll('input');

      radioInputs.forEach((input) => {
        expect(input).toHaveAttribute('name', '0');
      });
    });

    it('should work with Form.List dynamic fields', () => {
      const DynamicForm: React.FC = () => {
        const [form] = Form.useForm();

        return (
          <Form form={form} initialValues={{ users: [{ preferences: 'A' }] }}>
            <Form.List name="users">
              {(fields) => (
                <>
                  {fields.map((field) => (
                    <Form.Item key={field.key} name={[field.name, 'preferences']}>
                      <Radio.Group>
                        <Radio value="A">Preference A</Radio>
                        <Radio value="B">Preference B</Radio>
                      </Radio.Group>
                    </Form.Item>
                  ))}
                </>
              )}
            </Form.List>
          </Form>
        );
      };

      render(<DynamicForm />);
      const radioInputs = screen.getAllByRole('radio');

      radioInputs.forEach((input) => {
        expect(input).toHaveAttribute('name', '0_preferences');
      });
    });
  });

  describe('orientation attribute and vertical', () => {
    it('vertical=true orientation=horizontal, result orientation=horizontal', () => {
      const { container } = render(
        <Radio.Group vertical orientation="horizontal">
          <Radio value="A">Preference A</Radio>
          <Radio value="B">Preference B</Radio>
        </Radio.Group>,
      );
      expect(container.querySelector<HTMLDivElement>('.ant-radio-group')).toBeTruthy();
      expect(container.querySelector<HTMLDivElement>('.ant-radio-group-vertical')).toBeNull();
    });

    it('vertical=true, result orientation=vertical', () => {
      const { container } = render(
        <Radio.Group vertical>
          <Radio value="A">Preference A</Radio>
          <Radio value="B">Preference B</Radio>
        </Radio.Group>,
      );
      expect(container.querySelector<HTMLDivElement>('.ant-radio-group-vertical')).toBeTruthy();
    });
  });

  describe('role prop', () => {
    it('should set default role', () => {
      const { container } = render(
        <Radio.Group vertical orientation="horizontal">
          <Radio value="A">Preference A</Radio>
          <Radio value="B">Preference B</Radio>
        </Radio.Group>,
      );
      expect(container.firstChild).toHaveAttribute('role', 'radiogroup');
    });

    it('should set passed role', () => {
      const { container } = render(
        <Radio.Group vertical orientation="horizontal" role="radio">
          <Radio value="A">Preference A</Radio>
          <Radio value="B">Preference B</Radio>
        </Radio.Group>,
      );
      expect(container.firstChild).toHaveAttribute('role', 'radio');
    });
  });

  it('should remove options whose number and string values share the same text', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onChange = jest.fn();

    const { container, rerender } = render(
      <Radio.Group
        options={[
          { label: 'Number 1', value: 1 },
          { label: 'String 1', value: '1' },
        ]}
        onChange={onChange}
      />,
    );

    rerender(<Radio.Group options={[{ label: 'Two', value: 2 }]} onChange={onChange} />);

    expect(
      Array.from(container.querySelectorAll('.ant-radio-label')).map((node) => node.textContent),
    ).toEqual(['Two']);

    fireEvent.click(container.querySelector('input')!);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].target.value).toBe(2);

    rerender(<Radio.Group options={[1, '1']} onChange={onChange} />);
    rerender(<Radio.Group options={[2]} onChange={onChange} />);

    expect(
      Array.from(container.querySelectorAll('.ant-radio-label')).map((node) => node.textContent),
    ).toEqual(['2']);

    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
