import React from 'react';
import { spyElementPrototypes } from '@rc-component/util';
import { render } from '@testing-library/react';

import { resetWarned } from '../../_util/warning';
import { createEvent, fireEvent } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import zhCN from '../../locale/zh_CN';
import zhTW from '../../locale/zh_TW';
import { AggregationColor } from '../color';
import ColorPicker from '../ColorPicker';

const handleSelector = '.ant-color-picker-gradient-slider [role="slider"]';

const colors = [
  { color: '#ff0000', percent: 0 },
  { color: '#0000ff', percent: 100 },
];

describe('ColorPicker.gradient', () => {
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  beforeAll(() => {
    spyElementPrototypes(HTMLElement, {
      getBoundingClientRect: () => ({
        width: 100,
        height: 100,
        left: 0,
        top: 0,
        bottom: 100,
        right: 100,
      }),
    });
  });

  beforeEach(() => {
    resetWarned();
    jest.useFakeTimers();
  });

  afterEach(() => {
    errorSpy.mockReset();
    jest.useRealTimers();
  });

  function doMouseDown(
    container: HTMLElement,
    start: number,
    query: string | HTMLElement = '.ant-slider-handle',
    skipEventCheck = false,
  ) {
    const ele = typeof query === 'object' ? query : container.querySelector(query)!;
    const mouseDown = createEvent.mouseDown(ele);
    Object.defineProperty(mouseDown, 'pageX', { value: start });
    Object.defineProperty(mouseDown, 'pageY', { value: start });

    const preventDefault = jest.fn();

    Object.defineProperties(mouseDown, {
      clientX: { get: () => start },
      clientY: { get: () => start },
      preventDefault: { value: preventDefault },
    });

    fireEvent.mouseEnter(ele);
    fireEvent(ele, mouseDown);

    // Should not prevent default since focus will not change
    if (!skipEventCheck) {
      expect(preventDefault).not.toHaveBeenCalled();
    }

    fireEvent.focus(ele);
  }

  function doMouseMove(end: number) {
    const mouseMove = createEvent.mouseMove(document);
    Object.defineProperty(mouseMove, 'pageX', { value: end });
    Object.defineProperty(mouseMove, 'pageY', { value: end });
    fireEvent(document, mouseMove);
  }

  function doDrag(
    container: HTMLElement,
    start: number,
    end: number,
    query: string | HTMLElement = '.ant-slider-handle',
    skipEventCheck = false,
  ) {
    doMouseDown(container, start, query, skipEventCheck);

    // Drag
    doMouseMove(end);

    // Up
    fireEvent.mouseUp(typeof query === 'object' ? query : container.querySelector(query)!);
  }

  it('switch', async () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker mode={['single', 'gradient']} defaultValue="#123456" open onChange={onChange} />,
    );

    // Switch to gradient
    fireEvent.click(container.querySelectorAll(`.ant-segmented-item-input`)[1]);

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(18,52,86) 0%, rgb(18,52,86) 100%)',
    );
  });

  it('supports custom gradient angle', () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker
        mode="gradient"
        showGradientAngle
        defaultValue={{
          angle: 180,
          colors: [
            {
              color: '#FF0000',
              percent: 0,
            },
            {
              color: '#0000FF',
              percent: 100,
            },
          ],
        }}
        open
        onChange={onChange}
      />,
    );

    const angleInput = container.querySelector('.ant-color-picker-gradient-angle-input input')!;
    const angleRow = container.querySelector('.ant-color-picker-gradient-angle')!;
    const gradientSlider = container.querySelector('.ant-color-picker-gradient-slider')!;

    expect(angleInput).toHaveValue('180°');
    expect(
      angleRow.compareDocumentPosition(gradientSlider) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    fireEvent.change(angleInput, {
      target: { value: 270 },
    });

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ getAngle: expect.any(Function) }),
      'linear-gradient(270deg, rgb(255,0,0) 0%, rgb(0,0,255) 100%)',
    );
    expect(onChange.mock.lastCall[0].getAngle()).toBe(270);
  });

  it('keeps both default stops when changing the angle before editing the second stop', () => {
    const onChange = jest.fn();
    const { container, getByRole } = render(
      <ColorPicker mode="gradient" showGradientAngle open onChange={onChange} />,
    );

    fireEvent.change(getByRole('spinbutton', { name: 'Gradient angle' }), {
      target: { value: 180 },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.anything(),
      'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 100%)',
    );

    const handles = container.querySelectorAll(handleSelector);
    expect(handles).toHaveLength(2);
    fireEvent.focus(handles[1]);
    fireEvent.change(container.querySelector('.ant-color-picker-hex-input input')!, {
      target: { value: 'ff0000' },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.anything(),
      'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgb(255,0,0) 100%)',
    );
  });

  it.each([
    {
      name: 'empty',
      defaultValue: undefined,
      expected: 'linear-gradient(180deg, rgb(0,0,0) 0%, rgb(0,0,0) 100%)',
    },
    {
      name: 'partially transparent',
      defaultValue: [
        { color: '#ff0000', percent: 0 },
        { color: 'hsba(240, 0%, 50%, 0.5)', percent: 35 },
        { color: 'rgba(0,0,255,0)', percent: 100 },
      ],
      expected: 'linear-gradient(180deg, rgb(255,0,0) 0%, rgb(128,128,128) 35%, rgb(0,0,255) 100%)',
    },
  ])(
    'keeps all stops and makes them opaque when editing the angle with disabledAlpha ($name)',
    ({ defaultValue, expected }) => {
      const onChange = jest.fn();
      const onChangeComplete = jest.fn();
      const { getByRole } = render(
        <ColorPicker
          mode="gradient"
          showGradientAngle
          disabledAlpha
          open
          defaultValue={defaultValue}
          onChange={onChange}
          onChangeComplete={onChangeComplete}
        />,
      );

      fireEvent.change(getByRole('spinbutton', { name: 'Gradient angle' }), {
        target: { value: 180 },
      });

      expect(onChange).toHaveBeenLastCalledWith(expect.anything(), expected);
      for (const callback of [onChange, onChangeComplete]) {
        const gradient: AggregationColor = callback.mock.lastCall[0];
        expect(gradient.toCssString()).toBe(expected);
        if (defaultValue) {
          expect(gradient.getColors()[1].color.toHsb().h).toBe(240);
        }
      }
    },
  );

  it('keeps the gradient angle and opaque stops when editing a stop first with disabledAlpha', () => {
    const onChange = jest.fn();
    const onChangeComplete = jest.fn();
    const { container } = render(
      <ColorPicker
        mode="gradient"
        showGradientAngle
        disabledAlpha
        open
        defaultValue={{
          angle: 135,
          colors: [
            { color: 'rgba(255,0,0,0.4)', percent: 0 },
            { color: '#0000ff', percent: 100 },
          ],
        }}
        onChange={onChange}
        onChangeComplete={onChangeComplete}
      />,
    );

    fireEvent.focus(container.querySelectorAll(handleSelector)[1]);
    fireEvent.change(container.querySelector('.ant-color-picker-hex-input input')!, {
      target: { value: '00ff00' },
    });

    const expected = 'linear-gradient(135deg, rgb(255,0,0) 0%, rgb(0,255,0) 100%)';
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), expected);
    expect(onChangeComplete.mock.lastCall[0].toCssString()).toBe(expected);
  });

  it.each([
    [-1, 0],
    [361, 360],
    [45.5, 45.5],
    [NaN, 90],
    [Infinity, 90],
    [-Infinity, 90],
  ])('normalizes controlled angle %s to %s degrees', (angle, expected) => {
    const { getByRole, getByText } = render(
      <ColorPicker
        mode="gradient"
        showGradientAngle
        open
        value={{ angle, colors }}
        showText={(color) => color.toCssString()}
      />,
    );

    expect(getByRole('spinbutton', { name: 'Gradient angle' })).toHaveValue(`${expected}°`);
    expect(
      getByText(`linear-gradient(${expected}deg, rgb(255,0,0) 0%, rgb(0,0,255) 100%)`),
    ).toBeInTheDocument();
  });

  it.each([
    { locale: zhCN, name: '渐变角度' },
    { locale: zhTW, name: '漸層角度' },
  ])('localizes the gradient angle input as $name', ({ locale, name }) => {
    const { getByRole } = render(
      <ConfigProvider locale={locale}>
        <ColorPicker mode="gradient" showGradientAngle open />
      </ConfigProvider>,
    );

    expect(getByRole('spinbutton', { name })).toHaveValue('90°');
  });

  it('hides gradient angle input by default', () => {
    const { container } = render(
      <ColorPicker
        mode="gradient"
        defaultValue={{
          angle: 180,
          colors: [
            {
              color: '#FF0000',
              percent: 0,
            },
          ],
        }}
        open
      />,
    );

    expect(container.querySelector('.ant-color-picker-gradient-angle-input')).toBeFalsy();
    expect(container.querySelector('.ant-color-picker-gradient-slider')).toBeTruthy();
  });

  it('preserves gradient angle when changing color stops', () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker
        mode="gradient"
        defaultValue={{
          angle: 180,
          colors: [
            {
              color: '#FF0000',
              percent: 0,
            },
            {
              color: '#0000FF',
              percent: 100,
            },
          ],
        }}
        open
        onChange={onChange}
      />,
    );

    doDrag(container, 0, 80);

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ getAngle: expect.any(Function) }),
      'linear-gradient(180deg, rgb(255,0,0) 80%, rgb(0,0,255) 100%)',
    );
    expect(onChange.mock.lastCall[0].getAngle()).toBe(180);
  });

  it('change color position', async () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker
        mode={['single', 'gradient']}
        defaultValue={[
          {
            color: '#FF0000',
            percent: 0,
          },
          {
            color: '#0000FF',
            percent: 100,
          },
        ]}
        open
        onChange={onChange}
      />,
    );

    // Move
    doDrag(container, 0, 80);

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(255,0,0) 80%, rgb(0,0,255) 100%)',
    );
  });

  it('change color hex', async () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker
        mode={['single', 'gradient']}
        defaultValue={[
          {
            color: '#FF0000',
            percent: 0,
          },
          {
            color: '#0000FF',
            percent: 100,
          },
        ]}
        open
        onChange={onChange}
      />,
    );

    // Move
    doDrag(
      container,
      0,
      80,
      container.querySelector<HTMLElement>(
        '.ant-color-picker-slider-container .ant-slider-handle',
      )!,
      true,
    );

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(200,0,255) 0%, rgb(0,0,255) 100%)',
    );
  });

  it('new color', async () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker
        mode={['single', 'gradient']}
        defaultValue={[
          {
            color: '#FF0000',
            percent: 0,
          },
          {
            color: '#0000FF',
            percent: 100,
          },
        ]}
        open
        onChange={onChange}
      />,
    );

    // Move
    doDrag(container, 20, 30, '.ant-slider', true);

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(255,0,0) 0%, rgb(204,0,51) 20%, rgb(0,0,255) 100%)',
    );
    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(255,0,0) 0%, rgb(204,0,51) 30%, rgb(0,0,255) 100%)',
    );
  });

  it('remove color', async () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker
        mode={['single', 'gradient']}
        defaultValue={[
          {
            color: '#FF0000',
            percent: 0,
          },
          {
            color: '#00FF00',
            percent: 50,
          },
          {
            color: '#000FF0',
            percent: 80,
          },
          {
            color: '#0000FF',
            percent: 100,
          },
        ]}
        open
        onChange={onChange}
      />,
    );

    // Delete remove first
    fireEvent.keyDown(container.querySelector<HTMLElement>('.ant-slider-handle-1')!, {
      key: 'Delete',
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(0,255,0) 50%, rgb(0,15,240) 80%, rgb(0,0,255) 100%)',
    );

    // Drag remove last
    onChange.mockReset();
    doDrag(
      container,
      0,
      9999999,
      container.querySelector<HTMLElement>('.ant-slider-handle-3')!,
      true,
    );

    expect(onChange).toHaveBeenCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(0,255,0) 50%, rgb(0,15,240) 80%)',
    );
  });

  it('should show the clear button only with allowClear', () => {
    const { container, rerender } = render(
      <ColorPicker mode={['single', 'gradient']} defaultValue="#123456" open />,
    );
    expect(container.querySelector('.ant-segmented')).toBeTruthy();
    expect(container.querySelector('.ant-color-picker-clear')).toBeFalsy();

    rerender(<ColorPicker mode={['single', 'gradient']} defaultValue="#123456" open allowClear />);
    expect(container.querySelector('.ant-color-picker-clear')).toBeTruthy();
  });

  it('invalid not crash', async () => {
    render(<ColorPicker mode={['single', 'gradient']} defaultValue={[]} open />);
  });

  it('change to single', async () => {
    const onChange = jest.fn();

    const { container } = render(
      <ColorPicker
        mode={['single', 'gradient']}
        defaultValue={[
          {
            color: '#FF0000',
            percent: 0,
          },
          {
            color: '#0000FF',
            percent: 100,
          },
        ]}
        open
        onChange={onChange}
      />,
    );

    // Switch to gradient
    fireEvent.click(container.querySelector(`.ant-segmented-item-input`)!);

    expect(onChange).toHaveBeenCalledWith(expect.anything(), 'rgb(255,0,0)');
  });

  it('not crash when pass gradient color', async () => {
    const color = new AggregationColor({
      angle: 180,
      colors: [
        {
          color: '#FF0000',
          percent: 0,
        },
      ],
    });

    const newColor = new AggregationColor(color);
    expect(newColor.getAngle()).toBe(180);
    expect(newColor.toCssString()).toBe('linear-gradient(180deg, rgb(255,0,0) 0%)');
    expect(
      newColor.equals(
        new AggregationColor({
          angle: 90,
          colors: [
            {
              color: '#FF0000',
              percent: 0,
            },
          ],
        }),
      ),
    ).toBeFalsy();
  });

  it('mode fallback', () => {
    const { container } = render(<ColorPicker mode={['gradient']} defaultValue="#F00" open />);

    expect(container.querySelector('.ant-color-picker-gradient-slider')).toBeTruthy();
  });

  // This test case may easily break by jsdom update
  // https://github.com/ant-design/ant-design/issues/51159
  it('change color 2 should not be color 1', () => {
    const { container } = render(
      <ColorPicker
        mode={['gradient']}
        open
        defaultValue={[
          {
            color: '#FF0000',
            percent: 0,
          },
          {
            color: '#0000FF',
            percent: 100,
          },
        ]}
      />,
    );

    // Select second one
    const handle2 = container.querySelector<HTMLElement>('.ant-slider-handle-2')!;
    doDrag(container, 0, 0, handle2, true);

    // Drag in the color panel
    const panelHandle = container.querySelector('.ant-color-picker-saturation')!;
    const mouseDown = createEvent.mouseDown(panelHandle);
    fireEvent(panelHandle, mouseDown);

    expect(handle2).not.toHaveStyle({
      backgroundColor: 'rgb(255,0,0)',
    });
  });

  it('preset color', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker
        mode={['gradient']}
        open
        presets={[
          {
            label: 'Liner',
            colors: [
              [
                {
                  color: '#FF0000',
                  percent: 0,
                },
                {
                  color: '#0000FF',
                  percent: 100,
                },
              ],
            ],
          },
        ]}
        onChange={onChange}
      />,
    );

    expect(document.querySelector('.ant-color-picker-presets-color-checked')).toBeFalsy();

    // Select preset
    fireEvent.click(
      document.querySelector('.ant-color-picker-presets .ant-color-picker-color-block-inner')!,
    );
    const color = onChange.mock.calls[0][0];
    expect(color.toCssString()).toBe('linear-gradient(90deg, rgb(255,0,0) 0%, rgb(0,0,255) 100%)');
    expect(document.querySelector('.ant-color-picker-presets-color-checked')).toBeTruthy();
  });

  it('supports gradient angle in presets', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker
        mode="gradient"
        open
        presets={[
          {
            label: 'Linear',
            colors: [
              {
                angle: 180,
                colors: [
                  {
                    color: '#FF0000',
                    percent: 0,
                  },
                  {
                    color: '#0000FF',
                    percent: 100,
                  },
                ],
              },
            ],
          },
        ]}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      document.querySelector('.ant-color-picker-presets .ant-color-picker-color-block-inner')!,
    );

    expect(onChange.mock.lastCall[0].getAngle()).toBe(180);
    expect(onChange.mock.lastCall[1]).toBe(
      'linear-gradient(180deg, rgb(255,0,0) 0%, rgb(0,0,255) 100%)',
    );
  });
});

describe('ColorPicker gradient keyboard deletion', () => {
  it.each(['Delete', 'Backspace'])('keeps at least two gradient stops on %s', (key) => {
    const onChange = jest.fn();
    const onChangeComplete = jest.fn();
    const { container } = render(
      <ColorPicker
        open
        mode="gradient"
        defaultValue={colors}
        onChange={onChange}
        onChangeComplete={onChangeComplete}
      />,
    );

    container.querySelectorAll(handleSelector).forEach((handle) => {
      fireEvent.keyDown(handle, { key });
    });

    expect(container.querySelectorAll(handleSelector)).toHaveLength(2);
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeComplete).not.toHaveBeenCalled();
  });

  it('does not emit an invalid controlled gradient', () => {
    const onChange = jest.fn();
    const onChangeComplete = jest.fn();
    const { container } = render(
      <ColorPicker
        open
        mode="gradient"
        value={colors}
        onChange={onChange}
        onChangeComplete={onChangeComplete}
      />,
    );

    fireEvent.keyDown(container.querySelector(handleSelector)!, { key: 'Delete' });

    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeComplete).not.toHaveBeenCalled();
  });

  it('can delete a third stop and continue editing the remaining gradient', () => {
    const onChange = jest.fn();
    const onChangeComplete = jest.fn();
    const { container } = render(
      <ColorPicker
        open
        mode="gradient"
        defaultValue={[colors[0], { color: '#00ff00', percent: 50 }, colors[1]]}
        onChange={onChange}
        onChangeComplete={onChangeComplete}
      />,
    );

    const lastHandle = container.querySelectorAll(handleSelector)[2];
    fireEvent.focus(lastHandle);
    fireEvent.keyDown(lastHandle, { key: 'Delete' });

    expect(container.querySelectorAll(handleSelector)).toHaveLength(2);
    expect(onChange).toHaveBeenLastCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(255,0,0) 0%, rgb(0,255,0) 50%)',
    );
    expect(
      onChangeComplete.mock.calls[onChangeComplete.mock.calls.length - 1][0].getColors(),
    ).toHaveLength(2);

    fireEvent.change(container.querySelector('.ant-color-picker-hex-input input')!, {
      target: { value: 'ffffff' },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.anything(),
      'linear-gradient(90deg, rgb(255,0,0) 0%, rgb(255,255,255) 50%)',
    );
  });
});
