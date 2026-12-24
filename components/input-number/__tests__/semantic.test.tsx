import React from 'react';

import InputNumber from '..';
import type { InputNumberProps } from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('semantic', () => {
  it('should support classNames and styles', () => {
    const testClassNames = {
      root: 'test-root',
      prefix: 'test-prefix',
      input: 'test-input',
      suffix: 'test-suffix',
      actions: 'test-actions',
      action: 'test-action',
    };
    const testStyles = {
      root: { color: 'rgb(255, 0, 0)' },
      prefix: { color: 'rgb(58, 32, 32)' },
      input: { backgroundColor: 'rgb(0, 0, 255)' },
      suffix: { color: 'rgb(0, 255, 0)' },
      actions: { color: 'rgb(255, 255, 0)' },
      action: { color: 'rgb(255, 0, 255)' },
    };
    const { container } = render(
      <InputNumber
        prefix="prefix"
        className="my-class-name"
        suffix={<i>antd</i>}
        styles={testStyles}
        classNames={testClassNames}
      />,
    );
    const root = container.querySelector('.my-class-name')!;
    const input = container.querySelector('.ant-input-number-input')!;
    const prefix = container.querySelector('.ant-input-number-prefix')!;
    const suffix = container.querySelector('.ant-input-number-suffix')!;
    const actions = container.querySelector('.ant-input-number-actions')!;
    const action = container.querySelector('.ant-input-number-action')!;
    expect(root.className).toContain(testClassNames.root);
    expect(input.className).toContain(testClassNames.input);
    expect(prefix.className).toContain(testClassNames.prefix);
    expect(suffix.className).toContain(testClassNames.suffix);
    expect(actions.className).toContain(testClassNames.actions);
    expect(action.className).toContain(testClassNames.action);
    expect(root).toHaveStyle(testStyles.root);
    expect(prefix).toHaveStyle(testStyles.prefix);
    expect(input).toHaveStyle(testStyles.input);
    expect(suffix).toHaveStyle(testStyles.suffix);
    expect(actions).toHaveStyle(testStyles.actions);
    expect(action).toHaveStyle(testStyles.action);
  });
  describe('inherited variant and status', () => {
    const semanticProps: Pick<InputNumberProps, 'classNames' | 'styles'> = {
      classNames: ({ props: { variant, status } }) => ({
        root: `semantic-${variant}-${status}`,
      }),
      styles: ({ props: { variant, status } }) => ({
        root: { '--semantic': `${variant}-${status}` } as React.CSSProperties,
      }),
    };

    const expectEffectiveProps = (container: HTMLElement, variant: string, status?: string) => {
      const root = container.querySelector<HTMLElement>('.ant-input-number')!;
      expect(root).toHaveClass(`semantic-${variant}-${status}`, `ant-input-number-${variant}`);
      expect(root.style.getPropertyValue('--semantic')).toBe(`${variant}-${status}`);
      expect(root.className.includes('ant-input-number-status-')).toBe(!!status);
      if (status) {
        expect(root).toHaveClass(`ant-input-number-status-${status}`);
      }
    };

    it('should pass the inherited variant and status to semantic functions', () => {
      const { container, rerender } = render(
        <ConfigProvider variant="filled">
          <Form.Item validateStatus="error">
            <InputNumber {...semanticProps} />
          </Form.Item>
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'filled', 'error');

      rerender(
        <ConfigProvider variant="filled">
          <Form.Item validateStatus="error">
            <InputNumber {...semanticProps} variant="borderless" status="warning" />
          </Form.Item>
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'borderless', 'warning');
    });

    it('should follow the variant precedence', () => {
      const { container, rerender } = render(
        <ConfigProvider variant="filled">
          <InputNumber {...semanticProps} />
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'filled');

      rerender(
        <ConfigProvider variant="filled" inputNumber={{ variant: 'underlined' }}>
          <InputNumber {...semanticProps} />
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'underlined');

      rerender(
        <ConfigProvider variant="filled" inputNumber={{ variant: 'underlined' }}>
          <Form variant="borderless">
            <InputNumber {...semanticProps} />
          </Form>
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'borderless');

      rerender(
        <ConfigProvider variant="filled" inputNumber={{ variant: 'underlined' }}>
          <Form variant="borderless">
            <InputNumber {...semanticProps} variant="outlined" />
          </Form>
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'outlined');
    });

    it('should resolve `bordered={false}` over the inherited variant', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      try {
        const { container } = render(
          <ConfigProvider variant="filled">
            <InputNumber {...semanticProps} bordered={false} />
          </ConfigProvider>,
        );
        expectEffectiveProps(container, 'borderless');
      } finally {
        errorSpy.mockRestore();
      }
    });
  });

  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        inputNumber={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <InputNumber
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-input-number'));
  });
});
