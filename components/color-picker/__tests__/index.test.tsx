import React, { useEffect, useMemo, useState } from 'react';
import { spyElementPrototypes } from '@rc-component/util';
import { createEvent, fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { resetWarned } from '../../_util/warning';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { waitFakeTimer } from '../../../tests/utils';
import Button from '../../button';
import ConfigProvider from '../../config-provider';
import type { ConfigProviderProps } from '../../config-provider';
import Form from '../../form';
import type { Locale } from '../../locale';
import zhCN from '../../locale/zh_CN';
import zhTW from '../../locale/zh_TW';
import theme from '../../theme';
import { AggregationColor } from '../color';
import ColorPicker from '../ColorPicker';
import type { ColorPickerProps, ColorValueType, PresetsItem } from '../interface';
import { generateColor } from '../util';

function doMouseMove(
  container: HTMLElement,
  start: number,
  end: number,
  element: string | HTMLElement = 'ant-color-picker-handler',
  fireMouseUp = true,
) {
  const ele =
    element instanceof HTMLElement ? element : container.getElementsByClassName(element)[0];

  const mouseDown = createEvent.mouseDown(ele, {
    pageX: start,
    pageY: start,
  });
  Object.defineProperties(mouseDown, {
    pageX: { get: () => start },
    pageY: { get: () => start },
  });

  fireEvent(ele, mouseDown);

  // Drag
  if (start !== end) {
    const mouseMove: any = new Event('mousemove');
    mouseMove.pageX = end;
    mouseMove.pageY = end;

    fireEvent(document, mouseMove);
  }

  if (fireMouseUp) {
    const mouseUp = createEvent.mouseUp(document);
    fireEvent(document, mouseUp);
  }
}

describe('ColorPicker', () => {
  mountTest(ColorPicker);
  rtlTest(ColorPicker);
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  beforeEach(() => {
    resetWarned();
    jest.useFakeTimers();
  });

  afterEach(() => {
    errorSpy.mockReset();
    jest.useRealTimers();
  });

  it('Should component render correct', () => {
    const { container } = render(<ColorPicker />);
    expect(container.querySelector('.ant-color-picker-trigger')).toBeTruthy();
  });

  it('Should make the default trigger keyboard accessible', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const { container } = render(<ColorPicker />);
    const trigger = container.querySelector('.ant-color-picker-trigger')!;

    await user.tab();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('role', 'button');
    expect(trigger).toHaveAttribute('tabindex', '0');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAccessibleName('Transparent');

    fireEvent.keyDown(trigger, { key: 'Enter', repeat: true });
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toBeFalsy();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{Enter}');
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toBeTruthy();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    expect(fireEvent.keyDown(trigger, { key: ' ', repeat: true })).toBe(false);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard(' ');
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toHaveClass('ant-popover-hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('uses a localized color type name without nesting an interactive clear marker', () => {
    const { container, rerender } = render(
      <ConfigProvider locale={zhTW}>
        <ColorPicker value="#1677ff" />
      </ConfigProvider>,
    );
    const trigger = container.querySelector('.ant-color-picker-trigger')!;

    expect(trigger).toHaveAccessibleName('單色');

    rerender(
      <ConfigProvider locale={zhTW}>
        <ColorPicker value="#ff0000" />
      </ConfigProvider>,
    );
    expect(trigger).toHaveAccessibleName('單色');

    rerender(
      <ConfigProvider locale={zhTW}>
        <ColorPicker
          value={[
            { color: '#1677ff', percent: 0 },
            { color: '#ff0000', percent: 100 },
          ]}
        />
      </ConfigProvider>,
    );
    expect(trigger).toHaveAccessibleName('漸層色');

    rerender(
      <ConfigProvider locale={zhTW}>
        <ColorPicker value={null} />
      </ConfigProvider>,
    );
    expect(trigger).toHaveAccessibleName('透明');
    expect(trigger.querySelector('.ant-color-picker-clear')).not.toHaveAttribute('role');
    expect(trigger.querySelector('.ant-color-picker-clear')).not.toHaveAttribute('aria-label');
    expect(trigger.querySelector('.ant-color-picker-clear')).not.toHaveAttribute('tabindex');
  });

  it('uses the visible showText content as the trigger name', () => {
    const { getByRole, rerender } = render(<ColorPicker value="#1677ff" showText />);
    const trigger = getByRole('button');
    expect(trigger).toHaveAccessibleName('#1677FF');

    rerender(<ColorPicker value="#1677ff" showText={() => 'Accent'} />);
    expect(trigger).toHaveAccessibleName('Accent');

    rerender(<ColorPicker value="#1677ff" showText={() => <span>Brand blue</span>} />);
    expect(trigger).toHaveAccessibleName('Brand blue');

    rerender(<ColorPicker value="#1677ff" showText={() => 0} />);
    expect(trigger).toHaveAccessibleName('0');

    rerender(<ColorPicker value="#1677ff" />);
    expect(trigger).toHaveAccessibleName('Single');
    rerender(<ColorPicker value="#ff0000" />);
    expect(trigger).toHaveAccessibleName('Single');
  });

  it('uses the gradient stops as the trigger name unless showText returns empty children', () => {
    const value = [
      { color: '#1677ff', percent: 0 },
      { color: '#ff0000', percent: 100 },
    ];
    const { getByRole, rerender } = render(<ColorPicker value={value} showText />);
    const trigger = getByRole('button');
    expect(trigger).toHaveAccessibleName('rgb(22,119,255) 0% rgb(255,0,0) 100%');

    rerender(<ColorPicker value={value} showText={() => [null, false, '']} />);
    expect(trigger).toHaveAccessibleName('Gradient');
  });

  it.each([null, undefined, false, true, '', '   '])(
    'uses the localized trigger name when showText returns %p',
    (text) => {
      const { getByRole } = render(
        <ConfigProvider locale={zhTW}>
          <ColorPicker value="#1677ff" showText={() => text} />
        </ConfigProvider>,
      );
      expect(getByRole('button')).toHaveAccessibleName('單色');
    },
  );

  it.each([true, false])('prefers user labels with showText=%p', (showText) => {
    const { getByRole, rerender } = render(
      <ColorPicker value="#1677ff" showText={showText} aria-label="Background" />,
    );
    expect(getByRole('button')).toHaveAccessibleName('Background');

    rerender(
      <>
        <span id="color-label">Foreground</span>
        <ColorPicker value="#1677ff" showText={showText} aria-labelledby="color-label" />
      </>,
    );
    expect(getByRole('button')).toHaveAccessibleName('Foreground');
  });

  it('Should keep the disabled default trigger out of keyboard navigation', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onOpenChange = jest.fn();
    const { container } = render(<ColorPicker disabled onOpenChange={onOpenChange} />);
    const trigger = container.querySelector('.ant-color-picker-trigger')!;

    await user.tab();
    expect(trigger).not.toHaveFocus();
    expect(trigger).toHaveAttribute('role', 'button');
    expect(trigger).toHaveAttribute('aria-disabled', 'true');
    expect(trigger).toHaveAttribute('tabindex', '-1');

    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.keyDown(trigger, { key: ' ' });
    await waitFakeTimer();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(container.querySelector('.ant-color-picker')).toBeFalsy();
  });

  it('Should operate a hover trigger with the keyboard', async () => {
    const { container } = render(<ColorPicker trigger="hover" />);
    const trigger = container.querySelector('.ant-color-picker-trigger')!;

    fireEvent.keyDown(trigger, { key: 'Enter' });
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toBeTruthy();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(trigger, { key: ' ' });
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toHaveClass('ant-popover-hidden');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('Should component defaultValue work', () => {
    const { container } = render(<ColorPicker defaultValue="#000000" />);
    expect(
      container.querySelector('.ant-color-picker-color-block-inner')?.getAttribute('style'),
    ).toBe('background: rgb(0, 0, 0);');
  });

  it('Should component custom trigger work', async () => {
    const App: React.FC = () => {
      const [color, setColor] = useState<AggregationColor | string>('hsb(215, 91%, 100%)');
      const colorString = useMemo(
        () => (typeof color === 'string' ? color : color.toHsbString()),
        [color],
      );
      return (
        <ColorPicker value={color} onChange={setColor} format="hsb">
          <span className="custom-trigger">{colorString}</span>
        </ColorPicker>
      );
    };
    const { container } = render(<App />);
    expect(container.querySelector('.custom-trigger')).toBeTruthy();
    fireEvent.click(container.querySelector('.custom-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toBeTruthy();
    const hsbInputEls = container.querySelectorAll('.ant-color-picker-hsb-input input');
    fireEvent.change(hsbInputEls[0], {
      target: { value: 0 },
    });
    fireEvent.change(hsbInputEls[1], {
      target: { value: 78 },
    });
    fireEvent.change(hsbInputEls[2], {
      target: { value: 39 },
    });
    expect(container.querySelector('.custom-trigger')?.innerHTML).toBe('hsb(0, 78%, 39%)');
  });

  it('Should popup open work', async () => {
    const { container } = render(<ColorPicker />);
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toBeTruthy();
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-popover-hidden')).toBeTruthy();
  });

  it('Should disabled work', async () => {
    const { container } = render(<ColorPicker disabled />);
    expect(container.querySelector('.ant-color-picker-trigger-disabled')).toBeTruthy();
    const clear = container.querySelector<HTMLElement>('.ant-color-picker-clear')!;
    expect(clear).toHaveClass('ant-color-picker-clear-disabled');
    expect(clear).not.toHaveAttribute('role');
    expect(clear).not.toHaveAttribute('aria-disabled');
    expect(clear).not.toHaveAttribute('tabindex');
    expect(container).toMatchSnapshot();
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toBeFalsy();
  });

  it('Should update clear disabled state when disabled changes', () => {
    const { container, rerender } = render(<ColorPicker defaultValue={null} />);
    const trigger = container.querySelector('.ant-color-picker-trigger')!;
    const clear = container.querySelector<HTMLElement>('.ant-color-picker-clear')!;

    expect(trigger).toHaveAttribute('tabindex', '0');
    expect(clear).not.toHaveAttribute('role');
    expect(clear).not.toHaveAttribute('tabindex');
    expect(clear).not.toHaveClass('ant-color-picker-clear-disabled');

    rerender(<ColorPicker defaultValue={null} disabled />);

    expect(trigger).toHaveAttribute('tabindex', '-1');
    expect(trigger).toHaveAttribute('aria-disabled', 'true');
    expect(clear).not.toHaveAttribute('role');
    expect(clear).not.toHaveAttribute('tabindex');
    expect(clear).toHaveClass('ant-color-picker-clear-disabled');
  });

  it('Should allowClear and onClear work', async () => {
    const onClear = jest.fn();
    const { container } = render(
      <ColorPicker defaultValue="#1677ff" allowClear onClear={onClear} />,
    );
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker-clear')).toBeTruthy();
    fireEvent.click(container.querySelector('.ant-color-picker-clear')!);
    expect(onClear).toHaveBeenCalledTimes(1);

    await waitFakeTimer();
    expect(
      container.querySelector('.ant-color-picker-alpha-input input')?.getAttribute('value'),
    ).toBe('0%');
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).toBeTruthy();
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).not.toHaveAttribute('role');
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).not.toHaveAttribute('tabindex');

    fireEvent.change(container.querySelector('.ant-color-picker-hex-input input')!, {
      target: { value: '#273B57' },
    });
    expect(
      container.querySelector('.ant-color-picker-alpha-input input')?.getAttribute('value'),
    ).toBe('100%');
  });

  it('Should clear button aria-label support locale', async () => {
    const { container } = render(
      <ConfigProvider locale={zhCN}>
        <ColorPicker defaultValue="#1677ff" allowClear />
      </ConfigProvider>,
    );
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker-clear')?.getAttribute('aria-label')).toBe(
      '清除颜色',
    );
  });

  it('Should support legacy ColorPicker locale without clear field', async () => {
    const legacyLocale: Locale = {
      locale: 'en',
      ColorPicker: {
        presetEmpty: 'Empty',
        transparent: 'Transparent',
        singleColor: 'Single',
        gradientColor: 'Gradient',
      },
    };
    const configLocale: ConfigProviderProps['locale'] = legacyLocale;
    const { container } = render(
      <ConfigProvider locale={configLocale}>
        <ColorPicker defaultValue="#1677ff" allowClear />
      </ConfigProvider>,
    );
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker-clear')?.getAttribute('aria-label')).toBe(
      'Clear color',
    );
  });

  it('Should allowClear work with keyboard', async () => {
    const triggerClear = async (key: string) => {
      const onClear = jest.fn();
      const { container, unmount } = render(
        <ColorPicker defaultValue="#1677ff" allowClear onClear={onClear} />,
      );

      fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
      await waitFakeTimer();
      const clear = container.querySelector<HTMLElement>('.ant-color-picker-clear')!;
      expect(clear).toHaveAttribute('tabindex', '0');
      clear.focus();
      fireEvent.keyDown(clear, { key, repeat: true });
      expect(onClear).not.toHaveBeenCalled();

      fireEvent.keyDown(container.querySelector('.ant-color-picker-clear')!, { key });
      expect(onClear).toHaveBeenCalledTimes(1);
      expect(clear).toHaveFocus();
      expect(clear).toHaveRole('button');
      expect(clear).toHaveAccessibleName('Clear color');
      expect(clear).toHaveAttribute('tabindex', '0');

      unmount();
    };

    await triggerClear('Enter');
    await triggerClear(' ');
  });

  it('Should render trigger work', async () => {
    const { container } = render(
      <ColorPicker>
        <div className="trigger" />
      </ColorPicker>,
    );
    expect(container.querySelector('.trigger')).toBeTruthy();
    expect(container).toMatchSnapshot();
    fireEvent.click(container.querySelector('.trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker')).toBeTruthy();
    fireEvent.click(container.querySelector('.trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-popover-hidden')).toBeTruthy();
  });

  it('Should preset color work', async () => {
    const handleColorChange = jest.fn();

    const { container } = render(
      <ColorPicker
        onChange={handleColorChange}
        presets={[
          {
            key: 'Recommended',
            label: 'Recommended',
            colors: [
              '#000000',
              '#000000E0',
              '#000000A6',
              '#00000073',
              '#00000040',
              '#00000026',
              '#0000001A',
              '#00000012',
              '#0000000A',
              '#00000005',
            ],
          },
          {
            key: 'Recent',
            label: 'Recent',
            colors: [],
          },
        ]}
      />,
    );

    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    const presetsColors = container
      .querySelector('.ant-collapse-panel')
      ?.querySelectorAll('.ant-color-picker-presets-color')!;

    expect(container.querySelector('.ant-color-picker-presets')).toBeTruthy();
    expect(presetsColors.length).toBe(10);
    expect(
      container
        .querySelectorAll('.ant-collapse-panel')[1]
        .querySelector('.ant-color-picker-presets-empty'),
    ).toBeTruthy();

    fireEvent.click(presetsColors[0]);
    expect(presetsColors[0]).not.toHaveClass('ant-color-picker-presets-color-bright');
    expect(
      container.querySelector('.ant-color-picker-hex-input input')?.getAttribute('value'),
    ).toBe('000000');
    expect(container.querySelectorAll('.ant-color-picker-presets-color')[0]).toHaveClass(
      'ant-color-picker-presets-color-checked',
    );

    fireEvent.click(presetsColors[9]);
    expect(presetsColors[9]).toHaveClass('ant-color-picker-presets-color-bright');
    expect(
      container.querySelector('.ant-color-picker-hex-input input')?.getAttribute('value'),
    ).toBe('000000');
    expect(
      container.querySelector('.ant-color-picker-alpha-input input')?.getAttribute('value'),
    ).toBe('2%');
    expect(container.querySelectorAll('.ant-color-picker-presets-color')[9]).toHaveClass(
      'ant-color-picker-presets-color-checked',
    );

    expect(handleColorChange).toHaveBeenCalledTimes(2);
  });

  it.each(['{Enter}', ' '])(
    'Should select preset colors with %s without submitting a form',
    async (key) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      const onChange = jest.fn();
      const onSubmit = jest.fn((event) => event.preventDefault());
      const { container } = render(
        <form onSubmit={onSubmit}>
          <ColorPicker
            open
            defaultValue="#000000"
            getPopupContainer={(trigger) => trigger.parentElement!}
            presets={[{ label: 'Brand', colors: ['#1677ff'] }]}
            onChange={onChange}
          />
        </form>,
      );

      const preset = container.querySelector<HTMLButtonElement>('.ant-color-picker-presets-color')!;
      expect(preset.tagName).toBe('BUTTON');
      expect(preset.closest('form')).not.toBeNull();
      expect(
        container.querySelector('.ant-color-picker-trigger > .ant-color-picker-color-block')
          ?.tagName,
      ).toBe('DIV');
      preset.focus();
      await user.keyboard(key);

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][0].toHexString()).toBe('#1677ff');
      expect(onSubmit).not.toHaveBeenCalled();
    },
  );

  it('Should change and complete the picker color with arrow keys', () => {
    const onChange = jest.fn();
    const onChangeComplete = jest.fn();
    const { container } = render(
      <ColorPicker
        open
        defaultValue="hsb(215, 91%, 100%)"
        onChange={onChange}
        onChangeComplete={onChangeComplete}
      />,
    );
    const saturation = container.querySelector<HTMLInputElement>(
      'input[aria-label="Color picker"]',
    )!;

    fireEvent.keyDown(saturation, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChangeComplete).not.toHaveBeenCalled();
    fireEvent.keyUp(saturation, { key: 'ArrowRight' });

    expect(onChangeComplete).toHaveBeenCalledTimes(1);
    expect(onChangeComplete.mock.calls[0][0].toHsbString()).toBe('hsb(215, 92%, 100%)');
  });

  it('Should not mutate preset items', () => {
    const preset: PresetsItem = {
      label: 'Brand',
      colors: ['#1677ff'],
    };
    Object.freeze(preset);

    expect(() => render(<ColorPicker open presets={[preset]} />)).not.toThrow();
    expect(preset.colors).toEqual(['#1677ff']);
  });

  describe('preset collapsed', () => {
    const recommendedPreset: PresetsItem = {
      key: 'Recommended',
      label: 'Recommended',
      colors: ['#f00', '#0f0', '#00f'],
    };

    const selector = '.ant-color-picker-presets .ant-collapse-item.ant-collapse-item-active';

    it('Should default collapsed work', async () => {
      const { container } = render(<ColorPicker open presets={[recommendedPreset]} />);

      expect(container.querySelectorAll(selector)).toHaveLength(1);
    });

    it('Should collapsed work', async () => {
      const { container } = render(
        <ColorPicker
          open
          presets={[
            recommendedPreset,
            {
              key: 'Recent',
              label: 'Recent',
              colors: ['#f00d', '#0f0d', '#00fd'],
              defaultOpen: false,
            },
          ]}
        />,
      );

      expect(container.querySelectorAll(selector)).toHaveLength(1);
    });
  });

  it('Should format change work', async () => {
    const { container } = render(<ColorPicker />);
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker-hex-input')).toBeTruthy();
    fireEvent.mouseDown(container.querySelector('.ant-color-picker-format-select')!);
    await waitFakeTimer();
    fireEvent.click(container.querySelector('.ant-select-item[title="HSB"]')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker-hsb-input')).toBeTruthy();

    fireEvent.mouseDown(container.querySelector('.ant-color-picker-format-select')!);
    await waitFakeTimer();
    fireEvent.click(container.querySelector('.ant-select-item[title="RGB"]')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker-rgb-input')).toBeTruthy();
  });

  it('Should hex input work', async () => {
    const { container } = render(<ColorPicker open format="hex" />);
    fireEvent.change(container.querySelector('.ant-color-picker-hex-input input')!, {
      target: { value: 631515 },
    });
    expect(
      container.querySelector('.ant-color-picker-color-block-inner')?.getAttribute('style'),
    ).toBe('background: rgb(99, 21, 21);');
  });

  it('Should rgb input work', async () => {
    const { container } = render(<ColorPicker open format="rgb" />);
    const rgbInputEls = container.querySelectorAll('.ant-color-picker-rgb-input input');
    fireEvent.change(rgbInputEls[0], {
      target: { value: 99 },
    });
    fireEvent.change(rgbInputEls[1], {
      target: { value: 21 },
    });
    fireEvent.change(rgbInputEls[2], {
      target: { value: 21 },
    });
    expect(
      container.querySelector('.ant-color-picker-color-block-inner')?.getAttribute('style'),
    ).toBe('background: rgb(99, 21, 21);');
  });

  it('Should hsb input work', async () => {
    const { container } = render(<ColorPicker open format="hsb" />);
    const hsbInputEls = container.querySelectorAll('.ant-color-picker-hsb-input input');
    fireEvent.change(hsbInputEls[0], {
      target: { value: 0 },
    });
    fireEvent.change(hsbInputEls[1], {
      target: { value: 78 },
    });
    fireEvent.change(hsbInputEls[2], {
      target: { value: 39 },
    });
    expect(
      container.querySelector('.ant-color-picker-color-block-inner')?.getAttribute('style'),
    ).toBe('background: rgb(99, 22, 22);');
  });

  it('Should not trigger onChange when click clear after clearing', async () => {
    const onChange = jest.fn();
    const { container } = render(
      <ColorPicker defaultValue="#1677ff" allowClear onChange={onChange} />,
    );
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    fireEvent.click(container.querySelector('.ant-color-picker-clear')!);
    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(container.querySelector('.ant-popover .ant-color-picker-clear')!);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('Should fix hover boundary issues', async () => {
    const spyRect = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect: () => ({
        x: 0,
        y: 100,
        width: 100,
        height: 100,
      }),
    });
    const { container } = render(<ColorPicker trigger="hover" />);
    fireEvent.mouseEnter(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    doMouseMove(container, 0, 999);
    expect(container.querySelector('.ant-popover-hidden')).toBeFalsy();
    fireEvent.mouseLeave(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-popover-hidden')).toBeTruthy();

    spyRect.mockRestore();
  });

  it('Should work at dark mode', async () => {
    const { container } = render(
      <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
        <ColorPicker
          open
          presets={[
            {
              key: 'test',
              label: 'test',
              colors: ['#0000001A'],
            },
          ]}
        />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-color-picker-presets-color-bright')).toBeFalsy();
  });

  it('Should showText as render function work', async () => {
    const { container } = render(
      <ColorPicker defaultValue="#1677ff" showText={(color) => color.toHexString()} />,
    );
    const targetEle = container.querySelector('.ant-color-picker-trigger-text');
    expect(targetEle).toBeTruthy();
    expect(targetEle?.innerHTML).toBe('#1677ff');
  });

  it('showText with transparent', async () => {
    const { container } = render(<ColorPicker defaultValue={null} showText />);
    const targetEle = container.querySelector('.ant-color-picker-trigger-text');
    expect(targetEle?.textContent).toBe('Transparent');
  });

  it('Should showText work', async () => {
    const { container } = render(<ColorPicker defaultValue="#1677ff" open showText />);
    const targetEle = container.querySelector('.ant-color-picker-trigger-text');
    expect(targetEle).toBeTruthy();

    fireEvent.mouseDown(container.querySelector('.ant-color-picker-format-select')!);
    await waitFakeTimer();
    fireEvent.click(container.querySelector('.ant-select-item[title="HSB"]')!);
    await waitFakeTimer();
    expect(targetEle?.innerHTML).toBe('hsb(215, 91%, 100%)');

    fireEvent.mouseDown(container.querySelector('.ant-color-picker-format-select')!);
    await waitFakeTimer();
    fireEvent.click(container.querySelector('.ant-select-item[title="RGB"]')!);
    await waitFakeTimer();
    expect(targetEle?.innerHTML).toBe('rgb(22,119,255)');

    fireEvent.mouseDown(container.querySelector('.ant-color-picker-format-select')!);
    await waitFakeTimer();
    fireEvent.click(container.querySelector('.ant-select-item[title="HEX"]')!);
    await waitFakeTimer();
    expect(targetEle?.innerHTML).toBe('#1677FF');
  });

  it('Should size work', async () => {
    const { container: lg } = render(<ColorPicker size="large" />);
    expect(lg.querySelector('.ant-color-picker-lg')).toBeTruthy();
    const { container: sm } = render(<ColorPicker size="small" />);
    expect(sm.querySelector('.ant-color-picker-sm')).toBeTruthy();
  });

  it('Should panelRender work', async () => {
    const { container: panelContainer } = render(
      <ColorPicker open panelRender={(panel) => <div className="custom-panel">{panel}</div>} />,
    );
    expect(panelContainer.querySelector('.custom-panel')).toBeTruthy();
    expect(panelContainer.querySelector('.ant-color-picker-inner-content')).toBeTruthy();
    expect(panelContainer).toMatchSnapshot();

    const { container: componentContainer } = render(
      <ColorPicker
        open
        panelRender={(_, { components: { Picker, Presets } }) => (
          <div className="custom-panel">
            <Picker />
            <Presets />
          </div>
        )}
      />,
    );
    expect(componentContainer.querySelector('.custom-panel')).toBeTruthy();
    expect(componentContainer.querySelector('.ant-color-picker-inner-content')).not.toBeTruthy();
    expect(componentContainer.querySelector('.ant-color-picker-inner')).toBeTruthy();
    expect(componentContainer).toMatchSnapshot();
  });

  it('Should null work as expect', async () => {
    const spyRect = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect: () => ({
        x: 0,
        y: 100,
        width: 100,
        height: 100,
      }),
    });

    const { container } = render(<ColorPicker defaultValue={null} open />);
    expect(
      container.querySelector('.ant-color-picker-alpha-input input')?.getAttribute('value'),
    ).toBe('0%');
    expect(
      container.querySelector('.ant-color-picker-hex-input input')?.getAttribute('value'),
    ).toBe('000000');
    doMouseMove(container, 0, 999);
    expect(
      container.querySelector('.ant-color-picker-alpha-input input')?.getAttribute('value'),
    ).toBe('100%');

    spyRect.mockRestore();
  });

  it('should support valid in form', async () => {
    const Demo = () => {
      const [form] = Form.useForm();
      const submit = () => {
        form.validateFields();
      };
      return (
        <Form form={form} initialValues={{ 'color-picker': null }}>
          <Form.Item
            name="color-picker"
            label="ColorPicker"
            rules={[{ required: true, message: 'color is required!' }]}
          >
            <ColorPicker />
          </Form.Item>
          <button type="button" onClick={submit}>
            submit
          </button>
        </Form>
      );
    };
    const { container } = render(<Demo />);
    expect(container.querySelector('.ant-color-picker-status-error')).toBeFalsy();
    fireEvent.click(container.querySelector('button')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-color-picker-status-error')).toBeTruthy();
    expect(container.querySelector('.ant-form-item-explain-error')?.innerHTML).toBe(
      'color is required!',
    );
  });

  it('Should onChangeComplete work', async () => {
    const spyRect = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect: () => ({
        x: 0,
        y: 100,
        width: 100,
        height: 100,
      }),
    });

    const handleChangeComplete = jest.fn();
    const { container } = render(
      <ColorPicker open onChangeComplete={handleChangeComplete} allowClear />,
    );

    // Move
    doMouseMove(container, 0, 999);
    expect(handleChangeComplete).toHaveBeenCalledTimes(1);

    // Clear
    fireEvent.click(
      container.querySelector('.ant-color-picker-operation .ant-color-picker-clear')!,
    );
    expect(handleChangeComplete).toHaveBeenCalledTimes(2);

    // Change
    fireEvent.change(container.querySelector('.ant-color-picker-hex-input input')!, {
      target: { value: '#273B57' },
    });
    expect(handleChangeComplete).toHaveBeenCalledTimes(3);

    spyRect.mockRestore();
  });

  it('Should disabledAlpha work', async () => {
    const { container } = render(<ColorPicker open disabledAlpha />);
    expect(container.querySelector('.ant-color-picker-slider-group-disabled-alpha')).toBeTruthy();
    expect(container.querySelector('.ant-color-picker-slider-alpha')).toBeFalsy();
    expect(container.querySelector('.ant-color-picker-alpha-input')).toBeFalsy();
  });

  it('Should disabledAlpha work with value', async () => {
    const spyRect = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect: () => ({
        x: 0,
        y: 100,
        width: 100,
        height: 100,
      }),
    });
    const Demo = () => {
      const [value, setValue] = useState<ColorPickerProps['value']>('#1677ff86');
      const [changedValue, setChangedValue] = useState<ColorPickerProps['value']>('#1677ff86');
      return (
        <ColorPicker
          open
          disabledAlpha
          value={value}
          onChange={setValue}
          onChangeComplete={setChangedValue}
        >
          <div className="color-value">
            {value instanceof AggregationColor ? value.toHexString() : String(value)}
          </div>
          <div className="color-value-changed">
            {changedValue instanceof AggregationColor
              ? changedValue.toHexString()
              : String(changedValue)}
          </div>
        </ColorPicker>
      );
    };
    const { container } = render(<Demo />);
    expect(container.querySelector('.color-value')?.innerHTML).toBe('#1677ff86');
    doMouseMove(container, 0, 999);
    expect(container.querySelector('.color-value')?.innerHTML).toBe('#000000');
    expect(container.querySelector('.color-value-changed')?.innerHTML).toBe('#000000');

    spyRect.mockRestore();
  });

  it('Should warning work when set disabledAlpha true and color is alpha color', () => {
    render(<ColorPicker disabledAlpha value="#1677ff" />);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('Should not show popup when disabled', async () => {
    const Demo = () => {
      const [disabled, setDisabled] = useState(false);
      return (
        <div className="App">
          <ColorPicker disabled={disabled} />
          <div className="buttons">
            <Button
              className="disabled-btn"
              disabled={disabled}
              onClick={() => {
                setDisabled(true);
              }}
            >
              禁用
            </Button>
            <Button
              className="active-btn"
              disabled={!disabled}
              onClick={() => {
                setDisabled(false);
              }}
            >
              启用
            </Button>
          </div>
        </div>
      );
    };
    const { container } = render(<Demo />);
    fireEvent.click(container.querySelector('.disabled-btn')!);
    fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
    await waitFakeTimer();
    fireEvent.click(container.querySelector('.active-btn')!);
    expect(document.body.querySelector('.ant-popover')).toBeFalsy();
  });

  it('Should defaultFormat work', () => {
    const { container } = render(<ColorPicker open defaultFormat="hsb" />);
    expect(container.querySelector('.ant-color-picker-hsb-input')).toBeTruthy();
  });

  it('Should clear show when value not set', () => {
    const { container } = render(<ColorPicker />);
    expect(container.querySelector('.ant-color-picker-clear')).toBeTruthy();
  });

  ['', null].forEach((value) => {
    it(`When controlled and without an initial value, then changing the controlled value to valid color should be reflected correctly on the DOM. [${String(
      value,
    )}]`, async () => {
      const Demo = () => {
        const [color, setColor] = useState<ColorValueType>(value);
        useEffect(() => {
          setColor(generateColor('#FF0000'));
        }, []);
        return <ColorPicker value={color} />;
      };
      const { container } = render(<Demo />);
      await waitFakeTimer();
      expect(container.querySelector('.ant-color-picker-color-block-inner')).toHaveStyle({
        background: 'rgb(255, 0, 0)',
      });
    });

    it(`When controlled and has an initial value, then changing the controlled value to cleared color should be reflected correctly on the DOM. [${String(
      value,
    )}]`, async () => {
      const Demo = () => {
        const [color, setColor] = useState<ColorValueType>(() => generateColor('red'));
        useEffect(() => {
          setColor(value);
        }, []);
        return <ColorPicker value={color} />;
      };
      const { container } = render(<Demo />);
      await waitFakeTimer();
      expect(container.querySelector('.ant-color-picker-clear')).toBeTruthy();
    });
  });

  it('Controlled string value should work with allowClear correctly', async () => {
    const Demo: React.FC<Readonly<ColorPickerProps>> = (props) => {
      const [color, setColor] = useState<ColorValueType>(() => generateColor('#FF0000'));

      useEffect(() => {
        if (typeof props.value !== 'undefined') {
          setColor(props.value);
        }
      }, [props.value]);

      return (
        <ColorPicker
          value={color}
          onChange={(e) => {
            setColor(e.toHexString());
          }}
          open
          allowClear
        />
      );
    };
    const { container, rerender } = render(<Demo />);
    await waitFakeTimer();
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).toBeFalsy();

    // Clear
    fireEvent.click(container.querySelector('.ant-color-picker-clear')!);
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).toBeTruthy();

    rerender(<Demo value="#1677ff" />);
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).toBeFalsy();
  });

  it('Controlled value should work with allowClear correctly', async () => {
    const Demo: React.FC<Readonly<ColorPickerProps>> = (props) => {
      const [color, setColor] = useState<ColorValueType>(() => generateColor('red'));

      useEffect(() => {
        if (typeof props.value !== 'undefined') {
          setColor(props.value);
        }
      }, [props.value]);

      return <ColorPicker value={color} onChange={(e) => setColor(e)} open allowClear />;
    };
    const { container, rerender } = render(<Demo />);
    await waitFakeTimer();
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).toBeFalsy();
    fireEvent.click(container.querySelector('.ant-color-picker-clear')!);
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).toBeTruthy();
    rerender(<Demo value="#1677ff" />);
    expect(
      container.querySelector('.ant-color-picker-trigger .ant-color-picker-clear'),
    ).toBeFalsy();
  });

  describe('default clearValue should be changed', () => {
    const Demo = ({ defaultValue }: { defaultValue?: string }) => {
      const [color, setColor] = useState<string | undefined>(defaultValue);
      useEffect(() => {
        setColor('#1677ff');
      }, []);
      return <ColorPicker value={color} allowClear />;
    };

    it('normal', () => {
      const { container } = render(<Demo defaultValue="" />);

      expect(container.querySelector('.ant-color-picker-clear')).toBeFalsy();
    });

    it('strict', () => {
      const { container } = render(
        <React.StrictMode>
          <Demo defaultValue="" />
        </React.StrictMode>,
      );

      expect(container.querySelector('.ant-color-picker-clear')).toBeFalsy();
    });

    it('default undefined, normal', () => {
      const { container } = render(<Demo />);

      expect(container.querySelector('.ant-color-picker-clear')).toBeFalsy();
    });

    it('default undefined, strict', () => {
      const { container } = render(
        <React.StrictMode>
          <Demo />
        </React.StrictMode>,
      );

      expect(container.querySelector('.ant-color-picker-clear')).toBeFalsy();
    });
  });

  it('toHex', async () => {
    const { container } = render(
      <ColorPicker defaultValue="#123456" showText={(color) => color.toHex()} />,
    );
    expect(container.querySelector('.ant-color-picker-trigger-text')?.innerHTML).toBe('123456');
  });

  describe('transparent to valuable', () => {
    let spyRect: ReturnType<typeof spyElementPrototypes>;

    beforeEach(() => {
      spyRect = spyElementPrototypes(HTMLElement, {
        getBoundingClientRect: () => ({
          x: 0,
          y: 100,
          width: 100,
          height: 100,
        }),
      });
    });

    afterEach(() => {
      spyRect.mockRestore();
    });

    it('init with hue', async () => {
      const onChange = jest.fn();
      const { container } = render(<ColorPicker defaultValue={null} open onChange={onChange} />);
      doMouseMove(container, 0, 50, 'ant-color-picker-slider-handle');

      expect(onChange).toHaveBeenCalledWith(
        expect.anything(),
        // Safe to change with any value but (0/0/0/0)
        'rgb(0,255,255)',
      );
    });

    it('init with alpha', async () => {
      const onChange = jest.fn();
      const { container } = render(<ColorPicker defaultValue={null} open onChange={onChange} />);
      doMouseMove(
        container,
        0,
        50,
        container.querySelectorAll<HTMLElement>('.ant-color-picker-slider-handle')[1]!,
      );

      expect(onChange).toHaveBeenCalledWith(
        expect.anything(),
        // Safe to change with any value but (0/0/0/0)
        'rgba(255,0,0,0.5)',
      );
    });
  });

  it('onChangeComplete with default empty color should not be alpha', async () => {
    const spyRect = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect: () => ({
        x: 0,
        y: 100,
        width: 100,
        height: 100,
      }),
    });

    const handleChangeComplete = jest.fn();
    const { container } = render(<ColorPicker open onChangeComplete={handleChangeComplete} />);

    // Move
    doMouseMove(container, 50, 50);
    expect(handleChangeComplete).toHaveBeenCalledTimes(1);

    const color = handleChangeComplete.mock.calls[0][0];
    expect(color.toRgb()).toEqual({
      r: 255,
      g: 128,
      b: 128,
      a: 1,
    });

    spyRect.mockRestore();
  });

  describe('controlled with `onChangeComplete`', () => {
    let spyRect: ReturnType<typeof spyElementPrototypes>;

    beforeEach(() => {
      spyRect = spyElementPrototypes(HTMLElement, {
        getBoundingClientRect: () => ({
          x: 0,
          y: 100,
          width: 100,
          height: 100,
        }),
      });
    });

    afterEach(() => {
      spyRect.mockRestore();
    });

    it('lock value', async () => {
      const onChange = jest.fn();
      const onChangeComplete = jest.fn();
      const { container } = render(
        <ColorPicker value="#F00" open onChange={onChange} onChangeComplete={onChangeComplete} />,
      );

      doMouseMove(container, 0, 50, 'ant-color-picker-slider-handle', false);

      expect(onChange).toHaveBeenCalledWith(
        expect.anything(),
        // Safe to change with any value but (255/0/0)
        'rgb(0,255,255)',
      );
      expect(onChangeComplete).not.toHaveBeenCalled();

      // Inline Color Block (locked)
      expect(container.querySelectorAll('.ant-color-picker-color-block-inner')[0]).toHaveStyle({
        background: 'rgb(255, 0, 0)',
      });

      // Popup Color Block (follow operation)
      expect(container.querySelectorAll('.ant-color-picker-color-block-inner')[1]).toHaveStyle({
        background: 'rgb(0, 255, 255)',
      });

      // Mouse up
      fireEvent.mouseUp(document);

      // Lock color back
      expect(container.querySelectorAll('.ant-color-picker-color-block-inner')[1]).toHaveStyle({
        background: 'rgb(255, 0, 0)',
      });
    });
  });

  it('input precision', async () => {
    const onChange = jest.fn();
    const { container } = render(<ColorPicker open onChange={onChange} />);

    fireEvent.change(container.querySelector('.ant-color-picker-hex-input input')!, {
      target: { value: '2ddcb4' },
    });

    const onChangeColor = onChange.mock.calls[0][0];
    expect(onChangeColor.toHexString()).toBe('#2ddcb4');
  });

  it('test the same key', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ColorPicker
        open
        presets={[
          { label: <span>aaa</span>, colors: ['#333'], key: 'a', defaultOpen: true },
          { label: <span>bbb</span>, colors: ['#666'], key: 'b', defaultOpen: true },
          { label: <span>ccc</span>, colors: ['#999'], key: 'c', defaultOpen: true },
        ]}
      />,
    );
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  describe('should disable colorInput', () => {
    it('Should defaultValue work with disabledFormat', async () => {
      const { container } = render(<ColorPicker defaultValue="#000000" disabledFormat />);
      expect(
        container.querySelector('.ant-color-picker-color-block-inner')?.getAttribute('style'),
      ).toBe('background: rgb(0, 0, 0);');
      fireEvent.click(container.querySelector('.ant-color-picker-trigger')!);
      expect(container.querySelector('.ant-color-picker-input-container .ant-select')).toBeFalsy();
    });

    it('Should rgb input work with disabledFormat', async () => {
      const { container } = render(<ColorPicker open format="rgb" disabledFormat />);
      const rgbInputEls = container.querySelectorAll('.ant-color-picker-rgb-input input');
      fireEvent.change(rgbInputEls[0], {
        target: { value: 99 },
      });
      fireEvent.change(rgbInputEls[1], {
        target: { value: 21 },
      });
      fireEvent.change(rgbInputEls[2], {
        target: { value: 21 },
      });
      expect(
        container.querySelector('.ant-color-picker-color-block-inner')?.getAttribute('style'),
      ).toBe('background: rgb(99, 21, 21);');
      expect(container.querySelector('.ant-color-picker-input-container .ant-select')).toBeFalsy();
    });
  });

  it('default value with preset name color', () => {
    const { container } = render(<ColorPicker defaultValue="red" />);
    expect(container.querySelector('.ant-color-picker-color-block-inner')).toHaveStyle({
      background: 'rgb(255, 0, 0)',
    });
  });

  it('should only add rtl className when direction is rtl', () => {
    const { container, rerender } = render(
      <ConfigProvider direction="ltr">
        <ColorPicker open />
      </ConfigProvider>,
    );
    expect(container.querySelector('.ant-color-picker-trigger')).not.toHaveClass(
      'ant-color-picker-rtl',
    );
    expect(container.querySelector('.ant-popover')).not.toHaveClass('ant-color-picker-rtl');

    rerender(
      <ConfigProvider direction="rtl">
        <ColorPicker open />
      </ConfigProvider>,
    );
    expect(container.querySelector('.ant-color-picker-trigger')).toHaveClass(
      'ant-color-picker-rtl',
    );
    expect(container.querySelector('.ant-popover')).toHaveClass('ant-color-picker-rtl');
  });
});
