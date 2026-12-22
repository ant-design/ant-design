import React from 'react';
import dayjs from 'dayjs';

import type { TimePickerProps } from '..';
import TimePicker from '..';
import type { GetProp } from '../../_util/type';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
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

  it.each(['large', 'small'] as const)(
    'should pass inherited %s size to semantic functions',
    (size) => {
      const { container } = render(
        <ConfigProvider componentSize={size}>
          <TimePicker classNames={({ props }) => ({ root: `semantic-size-${props.size}` })} />
        </ConfigProvider>,
      );

      const root = container.querySelector('.ant-picker');
      expect(root).toHaveClass(`ant-picker-${size}`);
      expect(root).toHaveClass(`semantic-size-${size}`);
      expect(root).not.toHaveClass('semantic-size-undefined');
    },
  );

  it('should pass inherited disabled to semantic functions', () => {
    const { container } = render(
      <ConfigProvider componentDisabled>
        <TimePicker
          classNames={({ props }) => ({
            root: props.disabled ? 'semantic-disabled' : 'semantic-enabled',
          })}
        />
      </ConfigProvider>,
    );

    expect(container.querySelector('input')).toBeDisabled();
    expect(container.querySelector('.ant-picker')).toHaveClass('semantic-disabled');
    expect(container.querySelector('.ant-picker')).not.toHaveClass('semantic-enabled');
  });
});
