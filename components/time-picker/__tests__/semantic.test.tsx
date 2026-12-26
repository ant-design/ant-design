import React from 'react';
import dayjs from 'dayjs';

import type { TimePickerProps } from '..';
import TimePicker from '..';
import type { GetProp } from '../../_util/type';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Space from '../../space';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('TimePicker.Semantic', () => {
  it('should support semantic classNames and styles with useMergeSemantic', () => {
    const semanticClassNames: Required<GetProp<TimePickerProps, 'classNames', 'Return'>> = {
      root: 'semantic-root',
      prefix: 'semantic-prefix',
      input: 'semantic-input',
      suffix: 'semantic-suffix',
      popup: 'semantic-popup-root',
    };

    const semanticStyles = {
      root: { backgroundColor: 'rgb(240, 240, 240)' },
      prefix: { fontSize: '16px' },
      input: { fontWeight: 700 },
      suffix: { opacity: 0.8 },
      popup: {
        root: { borderRadius: '8px' },
      },
    };

    const { container } = render(
      <TimePicker
        open
        classNames={semanticClassNames}
        styles={semanticStyles}
        prefix={<span>Test</span>}
        defaultValue={dayjs('12:30:45', 'HH:mm:ss')}
      />,
    );

    const rootElement = container.querySelector('.ant-picker');
    expect(rootElement).toHaveClass('semantic-root');
    expect(rootElement).toHaveStyle('background-color: rgb(240, 240, 240)');

    const prefixElement = container.querySelector('.ant-picker-prefix');
    expect(prefixElement).toHaveClass('semantic-prefix');
    expect(prefixElement).toHaveStyle('font-size: 16px');

    const inputElement = container.querySelector('.ant-picker-input input');
    expect(inputElement).toHaveClass('semantic-input');
    expect(inputElement).toHaveStyle('font-weight: 700');

    const popupRoot = container.querySelector('.ant-picker-dropdown');
    expect(popupRoot).toHaveClass('semantic-popup-root');
    expect(popupRoot).toHaveStyle('border-radius: 8px');
  });

  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        timePicker={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <TimePicker
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-picker'));
  });

  it('should pass resolved size and disabled to semantic functions', () => {
    const renderPicker = (props?: TimePickerProps, compactSize?: 'small') => {
      const picker = (
        <TimePicker
          classNames={(info) => ({
            root: `semantic-${info.props.size}-${info.props.disabled ? 'disabled' : 'enabled'}`,
          })}
          styles={(info) => ({
            root: {
              width: info.props.size === 'small' ? 100 : 200,
              opacity: info.props.disabled ? 0.5 : 1,
            },
          })}
          {...props}
        />
      );

      return (
        <ConfigProvider componentSize="large" componentDisabled>
          {compactSize ? <Space.Compact size={compactSize}>{picker}</Space.Compact> : picker}
        </ConfigProvider>
      );
    };

    const { container, rerender } = render(renderPicker());

    const expectPicker = (size: string, disabled: boolean, style: Record<string, string>) => {
      const root = container.querySelector('.ant-picker');
      expect(root).toHaveClass(
        `ant-picker-${size}`,
        `semantic-${size}-${disabled ? 'disabled' : 'enabled'}`,
      );
      expect(root).toHaveStyle(style);
      expect(container.querySelector('input')).toHaveProperty('disabled', disabled);
    };

    // Inherited from ConfigProvider
    expectPicker('large', true, { width: '200px', opacity: '0.5' });

    // Compact size wins over ConfigProvider
    rerender(renderPicker(undefined, 'small'));
    expectPicker('small', true, { width: '100px', opacity: '0.5' });

    // Explicit props win over both
    rerender(renderPicker({ size: 'large', disabled: false }, 'small'));
    expectPicker('large', false, { width: '200px', opacity: '1' });
  });
});
