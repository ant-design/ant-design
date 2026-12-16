import React from 'react';
import { spyElementPrototypes } from '@rc-component/util';
import { render } from '@testing-library/react';

import { resetWarned } from '../../_util/warning';
import { createEvent, fireEvent } from '../../../tests/utils';
import { AggregationColor } from '../color';
import ColorPicker from '../ColorPicker';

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
    const color = new AggregationColor([
      {
        color: '#FF0000',
        percent: 0,
      },
    ]);

    const newColor = new AggregationColor(color);
    expect(newColor.toCssString()).toBe('linear-gradient(90deg, rgb(255,0,0) 0%)');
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

  describe.each(['keyboard', 'pointer'] as const)('clear and edit via %s', (selection) => {
    it.each([
      [0, 1],
      [1, 0],
    ])('restores opacity when editing stop %s followed by stop %s', (first, second) => {
      const onChange = jest.fn();
      const onChangeComplete = jest.fn();
      const { container } = render(
        <ColorPicker
          mode="gradient"
          format="hsb"
          allowClear
          open
          defaultValue={[
            { color: '#ff0000', percent: 0 },
            { color: '#0000ff', percent: 100 },
          ]}
          onChange={onChange}
          onChangeComplete={onChangeComplete}
        />,
      );

      fireEvent.click(container.querySelector('.ant-color-picker-clear')!);
      expect(onChange.mock.lastCall![0].cleared).toBe(true);

      const editStop = (index: number, brightness: number) => {
        const handle = container.querySelectorAll<HTMLElement>(
          '.ant-color-picker-gradient-slider [role="slider"]',
        )[index];
        if (selection === 'pointer') {
          doDrag(container, index * 100, index * 100, handle, true);
        } else {
          fireEvent.focus(handle);
        }

        fireEvent.change(container.querySelectorAll('.ant-color-picker-hsb-input input')[2], {
          target: { value: String(brightness) },
        });
        expect(onChange.mock.lastCall![0].getColors()[index].color.toRgb().a).toBe(1);
        expect(onChangeComplete.mock.lastCall![0].getColors()[index].color.toRgb().a).toBe(1);
      };

      editStop(first, 85);
      editStop(second, 65);
      const result = onChange.mock.lastCall![0] as AggregationColor;
      expect(result.getColors().map(({ color }) => color.toRgb().a)).toEqual([1, 1]);
    });
  });

  it.each([0, 0.4])('preserves an explicitly selected opacity of %s', (alpha) => {
    const onChange = jest.fn();
    const color = `rgba(255,0,0,${alpha})`;
    const { container } = render(
      <ColorPicker
        mode="gradient"
        format="hsb"
        open
        defaultValue={[
          { color, percent: 0 },
          { color, percent: 100 },
        ]}
        onChange={onChange}
      />,
    );

    doDrag(
      container,
      0,
      0,
      container.querySelector<HTMLElement>('.ant-color-picker-gradient-slider [role="slider"]')!,
      true,
    );
    const dragColor = onChange.mock.lastCall![0] as AggregationColor;
    expect(dragColor.getColors().map(({ color }) => color.toRgb().a)).toEqual([alpha, alpha]);

    fireEvent.change(container.querySelectorAll('.ant-color-picker-hsb-input input')[2], {
      target: { value: '85' },
    });
    const result = onChange.mock.lastCall![0] as AggregationColor;
    expect(result.getColors().map(({ color }) => color.toRgb().a)).toEqual([alpha, alpha]);
  });

  describe('controlled completion', () => {
    const controlledStops = [
      { color: 'rgba(255,0,0,0)', percent: 0 },
      { color: 'rgba(0,255,0,0.4)', percent: 50 },
      { color: 'rgb(0,0,255)', percent: 100 },
    ];

    function renderCompleteControlled(
      initialValue: React.ComponentProps<typeof ColorPicker>['value'] = controlledStops,
      externalValue?: React.ComponentProps<typeof ColorPicker>['value'],
    ) {
      const onChange = jest.fn();
      const onChangeComplete = jest.fn();
      const Picker = () => {
        const [color, setColor] =
          React.useState<React.ComponentProps<typeof ColorPicker>['value']>(initialValue);
        return (
          <>
            <ColorPicker
              mode="gradient"
              open
              allowClear
              value={color}
              onChange={onChange}
              onChangeComplete={(nextColor) => {
                onChangeComplete(nextColor);
                setColor(nextColor);
              }}
            />
            <button type="button" onClick={() => setColor(externalValue)}>
              Set external gradient
            </button>
          </>
        );
      };
      return { ...render(<Picker />), onChange, onChangeComplete };
    }

    it.each([0, 1])('restores cleared opacity on stop %s press and release', (index) => {
      const { container, onChange, onChangeComplete } = renderCompleteControlled();
      fireEvent.click(container.querySelector('.ant-color-picker-clear')!);
      expect(onChangeComplete.mock.lastCall![0].cleared).toBe(true);
      onChange.mockClear();
      onChangeComplete.mockClear();

      const handle = container.querySelectorAll<HTMLElement>(
        '.ant-color-picker-gradient-slider [role="slider"]',
      )[index];
      doMouseDown(container, index * 100, handle, true);
      const changed = onChange.mock.lastCall![0] as AggregationColor;
      expect(changed.getColors().map(({ color }) => color.toRgb().a)).toEqual([1, 1]);
      expect(onChangeComplete).not.toHaveBeenCalled();

      fireEvent.mouseUp(handle);
      const completed = onChangeComplete.mock.lastCall![0] as AggregationColor;
      expect(completed.toCssString()).toBe(changed.toCssString());
      expect(completed.getColors().map(({ color }) => color.toRgb().a)).toEqual([1, 1]);
    });

    it('completes the latest controlled position and preserves selected opacity', () => {
      const { container, onChange, onChangeComplete } = renderCompleteControlled();
      const handle = container.querySelectorAll<HTMLElement>(
        '.ant-color-picker-gradient-slider [role="slider"]',
      )[1];
      doMouseDown(container, 50, handle, true);
      doMouseMove(80);
      const changed = onChange.mock.lastCall![0] as AggregationColor;
      expect(changed.getColors().map(({ percent }) => percent)).toEqual([0, 80, 100]);
      expect(onChangeComplete).not.toHaveBeenCalled();

      fireEvent.mouseUp(handle);
      const completed = onChangeComplete.mock.lastCall![0] as AggregationColor;
      expect(completed.toCssString()).toBe(changed.toCssString());
      expect(completed.getColors().map(({ percent }) => percent)).toEqual([0, 80, 100]);
      expect(completed.getColors().map(({ color }) => color.toRgb().a)).toEqual([0, 0.4, 1]);
    });

    it('completes controlled drag deletion and keeps an existing stop active', () => {
      const { container, onChange, onChangeComplete } = renderCompleteControlled();
      const selector = '.ant-color-picker-gradient-slider [role="slider"]';
      const handle = container.querySelectorAll<HTMLElement>(selector)[2];
      doMouseDown(container, 100, handle, true);
      doMouseMove(1000);
      const changed = onChange.mock.lastCall![0] as AggregationColor;
      expect(changed.getColors().map(({ percent }) => percent)).toEqual([0, 50]);

      fireEvent.mouseUp(handle);
      const completed = onChangeComplete.mock.lastCall![0] as AggregationColor;
      expect(completed.toCssString()).toBe(changed.toCssString());
      expect(completed.getColors().map(({ percent }) => percent)).toEqual([0, 50]);
      expect(completed.getColors().map(({ color }) => color.toRgb().a)).toEqual([0, 0.4]);
      const remainingHandles = container.querySelectorAll(selector);
      expect(remainingHandles).toHaveLength(2);
      expect(remainingHandles[1]).toHaveClass('ant-color-picker-slider-handle-active');
    });

    it('can restore a temporarily deleted controlled stop before completion', () => {
      const { container, onChange, onChangeComplete } = renderCompleteControlled();
      const handle = container.querySelectorAll<HTMLElement>(
        '.ant-color-picker-gradient-slider [role="slider"]',
      )[1];
      doMouseDown(container, 50, handle, true);
      doMouseMove(1000);
      expect(onChange.mock.lastCall![0].getColors()).toHaveLength(2);
      doMouseMove(80);
      const changed = onChange.mock.lastCall![0] as AggregationColor;
      expect(changed.getColors().map(({ percent }) => percent)).toEqual([0, 80, 100]);

      fireEvent.mouseUp(handle);
      const completed = onChangeComplete.mock.lastCall![0] as AggregationColor;
      expect(completed.toCssString()).toBe(changed.toCssString());
      expect(completed.getColors().map(({ color }) => color.toRgb().a)).toEqual([0, 0.4, 1]);
    });

    it('uses externally updated colors for a later keyboard completion', () => {
      const external = [
        { color: 'rgba(255,255,0,0.2)', percent: 10 },
        { color: 'rgba(0,255,255,0.9)', percent: 90 },
      ];
      const { container, onChangeComplete, getByRole } = renderCompleteControlled(
        controlledStops,
        external,
      );
      const selector = '.ant-color-picker-gradient-slider [role="slider"]';
      const handle = container.querySelector<HTMLElement>(selector)!;
      doMouseDown(container, 0, handle, true);
      fireEvent.mouseUp(handle);
      onChangeComplete.mockClear();
      fireEvent.click(getByRole('button', { name: 'Set external gradient' }));
      fireEvent.keyUp(container.querySelector(selector)!, { key: 'ArrowRight', keyCode: 39 });
      const completed = onChangeComplete.mock.lastCall![0] as AggregationColor;
      expect(completed.toCssString()).toBe(new AggregationColor(external).toCssString());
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
});

const handleSelector = '.ant-color-picker-gradient-slider [role="slider"]';
const colors = [
  { color: '#ff0000', percent: 0 },
  { color: '#0000ff', percent: 100 },
];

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
