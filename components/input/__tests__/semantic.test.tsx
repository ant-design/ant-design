import React from 'react';
import { render } from '@testing-library/react';

import type { InputProps } from '..';
import Input from '..';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import Space from '../../space';

const testClassNames = {
  root: 'custom-root',
  prefix: 'custom-prefix',
  input: 'custom-input',
  textarea: 'custom-textarea',
  suffix: 'custom-suffix',
  clear: 'custom-clear',
  count: 'custom-count',
  separator: 'custom-separator',
  button: {
    root: 'custom-button-root',
    icon: 'custom-button-icon',
    content: 'custom-button-content',
  },
};

const testStyles = {
  root: { color: 'rgb(255, 0, 0)' },
  input: { color: 'rgb(0, 0, 255)' },
  textarea: { color: 'rgb(0, 255, 0)' },
  prefix: { color: 'rgb(255, 255, 0)' },
  suffix: { color: 'rgb(128, 0, 128)' },
  clear: { color: 'rgb(255, 20, 147)' },
  count: { color: 'rgb(255, 165, 0)' },
  separator: { color: 'rgb(255, 192, 203)' },
  button: {
    root: { color: 'rgb(255, 0, 0)' },
    icon: { color: 'rgb(0, 0, 255)' },
    content: { color: 'rgb(0, 255, 0)' },
  },
};

describe('Input.Semantic', () => {
  it('input should support classNames and styles', () => {
    const { container } = render(
      <Input
        value="123"
        allowClear
        showCount
        prefix="prefix"
        suffix="suffix"
        classNames={testClassNames}
        styles={testStyles}
      />,
    );

    const root = container.querySelector('.ant-input-affix-wrapper');
    const input = container.querySelector('.ant-input');
    const prefix = container.querySelector('.ant-input-prefix');
    const suffix = container.querySelector('.ant-input-suffix');
    const clear = container.querySelector('.custom-clear');
    const count = container.querySelector('.ant-input-show-count-suffix');

    expect(root).toHaveClass(testClassNames.root);
    expect(root).toHaveStyle(testStyles.root);
    expect(input).toHaveClass(testClassNames.input);
    expect(input).toHaveStyle(testStyles.input);
    expect(prefix).toHaveClass(testClassNames.prefix);
    expect(prefix).toHaveStyle(testStyles.prefix);
    expect(suffix).toHaveClass(testClassNames.suffix);
    expect(suffix).toHaveStyle(testStyles.suffix);
    expect(clear).toHaveClass(testClassNames.clear);
    expect(clear).toHaveStyle(testStyles.clear);
    expect(count).toHaveClass(testClassNames.count);
    expect(count).toHaveStyle(testStyles.count);
  });

  it('textarea should support classNames and styles', () => {
    const { container } = render(
      <Input.TextArea allowClear classNames={testClassNames} styles={testStyles} showCount />,
    );

    const root = container.querySelector('.ant-input-textarea-affix-wrapper');
    const textarea = container.querySelector('textarea');
    const clear = container.querySelector('.custom-clear');
    const count = container.querySelector('.ant-input-data-count');

    expect(root).toHaveClass(testClassNames.root);
    expect(root).toHaveStyle(testStyles.root);
    expect(textarea).toHaveClass(testClassNames.textarea);
    expect(textarea).toHaveStyle(testStyles.textarea);
    expect(clear).toHaveClass(testClassNames.clear);
    expect(clear).toHaveStyle(testStyles.clear);
    expect(count).toHaveClass(testClassNames.count);
    expect(count).toHaveStyle(testStyles.count);
  });

  it('search should support classNames and styles', () => {
    const { container, getByText } = render(
      <Input.Search
        loading
        allowClear
        enterButton="button text"
        classNames={testClassNames}
        styles={testStyles}
        showCount
        prefix="prefix"
        suffix="suffix"
      />,
    );

    const root = container.querySelector('.ant-input-search');
    const input = container.querySelector('.ant-input');
    const prefix = container.querySelector('.ant-input-prefix');
    const suffix = container.querySelector('.ant-input-suffix');
    const clear = container.querySelector('.custom-clear');
    const button = container.querySelector('.ant-btn');
    const buttonIcon = container.querySelector('.ant-btn-icon');
    const buttonContent = getByText('button text');
    const count = container.querySelector('.ant-input-show-count-suffix');

    expect(root).toHaveClass(testClassNames.root);
    expect(root).toHaveStyle(testStyles.root);
    expect(input).toHaveClass(testClassNames.input);
    expect(input).toHaveStyle(testStyles.input);
    expect(prefix).toHaveClass(testClassNames.prefix);
    expect(prefix).toHaveStyle(testStyles.prefix);
    expect(suffix).toHaveClass(testClassNames.suffix);
    expect(suffix).toHaveStyle(testStyles.suffix);
    expect(clear).toHaveClass(testClassNames.clear);
    expect(clear).toHaveStyle(testStyles.clear);
    expect(button).toHaveClass(testClassNames.button.root);
    expect(button).toHaveStyle(testStyles.button.root);
    expect(buttonIcon).toHaveClass(testClassNames.button.icon);
    expect(buttonIcon).toHaveStyle(testStyles.button.icon);
    expect(buttonContent).toHaveClass(testClassNames.button.content);
    expect(buttonContent).toHaveStyle(testStyles.button.content);
    expect(count).toHaveClass(testClassNames.count);
    expect(count).toHaveStyle(testStyles.count);
  });

  it('search should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        inputSearch={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Input.Search
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-input-search'));
  });

  it('password should support classNames and styles', () => {
    const { container } = render(
      <Input.Password
        allowClear
        classNames={testClassNames}
        styles={testStyles}
        showCount
        prefix="prefix"
        suffix="suffix"
      />,
    );
    const root = container.querySelector('.ant-input-affix-wrapper');
    const input = container.querySelector('.ant-input');
    const prefix = container.querySelector('.ant-input-prefix');
    const suffix = container.querySelector('.ant-input-suffix');
    const clear = container.querySelector('.custom-clear');
    const count = container.querySelector('.ant-input-show-count-suffix');

    expect(root).toHaveClass(testClassNames.root);
    expect(root).toHaveStyle(testStyles.root);
    expect(input).toHaveClass(testClassNames.input);
    expect(input).toHaveStyle(testStyles.input);
    expect(prefix).toHaveClass(testClassNames.prefix);
    expect(prefix).toHaveStyle(testStyles.prefix);
    expect(suffix).toHaveClass(testClassNames.suffix);
    expect(suffix).toHaveStyle(testStyles.suffix);
    expect(clear).toHaveClass(testClassNames.clear);
    expect(clear).toHaveStyle(testStyles.clear);
    expect(count).toHaveClass(testClassNames.count);
    expect(count).toHaveStyle(testStyles.count);
  });

  it('password should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        inputPassword={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Input.Password
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-input-affix-wrapper'));
  });

  it('otp should support classNames and styles', () => {
    const { container } = render(
      <Input.OTP separator="-" classNames={testClassNames} styles={testStyles} />,
    );
    const root = container.querySelector('.ant-otp');
    const input = container.querySelector('.ant-input');
    const separator = container.querySelector('.ant-otp-separator');
    expect(root).toHaveClass(testClassNames.root);
    expect(root).toHaveStyle(testStyles.root);
    expect(input).toHaveClass(testClassNames.input);
    expect(input).toHaveStyle(testStyles.input);
    expect(separator).toHaveClass(testClassNames.separator);
    expect(separator).toHaveStyle(testStyles.separator);
  });

  it('should apply dynamic classNames and styles from props function', () => {
    const classNames: InputProps['classNames'] = (info) => {
      if (info.props.disabled) {
        return { root: 'input-disabled' };
      }
      return { root: 'input-enabled' };
    };
    const styles: InputProps['styles'] = (info) => {
      if (info.props.size === 'large') {
        return { root: { backgroundColor: 'rgb(255, 0, 0)' } };
      }
      return { root: { backgroundColor: 'rgb(0, 0, 255)' } };
    };

    const { rerender, container } = render(
      <Input size="large" classNames={classNames} styles={styles} />,
    );
    expect(container.querySelector('.ant-input')).toHaveClass('input-enabled');
    expect(container.querySelector('.ant-input')).toHaveStyle({
      backgroundColor: 'rgb(255, 0, 0)',
    });

    rerender(<Input disabled classNames={classNames} styles={styles} />);
    expect(container.querySelector('.ant-input')).toHaveClass('input-disabled');
    expect(container.querySelector('.ant-input')).toHaveStyle({
      backgroundColor: 'rgb(0, 0, 255)',
    });
  });
  describe('inherited variant and status', () => {
    const semanticProps: Pick<InputProps, 'classNames' | 'styles'> = {
      classNames: ({ props: { variant, status } }) => ({
        root: `semantic-${variant}-${status}`,
      }),
      styles: ({ props: { variant, status } }) => ({
        root: { '--semantic': `${variant}-${status}` } as React.CSSProperties,
      }),
    };

    const expectEffectiveProps = (container: HTMLElement, variant: string, status?: string) => {
      const root = container.querySelector<HTMLElement>('.ant-input')!;
      expect(root).toHaveClass(`semantic-${variant}-${status}`, `ant-input-${variant}`);
      expect(root.style.getPropertyValue('--semantic')).toBe(`${variant}-${status}`);
      expect(root.className.includes('ant-input-status-')).toBe(!!status);
      if (status) {
        expect(root).toHaveClass(`ant-input-status-${status}`);
      }
    };

    it('should pass the inherited variant and status to semantic functions', () => {
      const { container, rerender } = render(
        <ConfigProvider variant="filled">
          <Form.Item validateStatus="error">
            <Input {...semanticProps} />
          </Form.Item>
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'filled', 'error');

      rerender(
        <ConfigProvider variant="filled">
          <Form.Item validateStatus="error">
            <Input {...semanticProps} variant="borderless" status="warning" />
          </Form.Item>
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'borderless', 'warning');
    });

    it('should follow the variant precedence', () => {
      const { container, rerender } = render(
        <ConfigProvider variant="filled">
          <Input {...semanticProps} />
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'filled');

      rerender(
        <ConfigProvider variant="filled" input={{ variant: 'underlined' }}>
          <Input {...semanticProps} />
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'underlined');

      rerender(
        <ConfigProvider variant="filled" input={{ variant: 'underlined' }}>
          <Form variant="borderless">
            <Input {...semanticProps} />
          </Form>
        </ConfigProvider>,
      );
      expectEffectiveProps(container, 'borderless');

      rerender(
        <ConfigProvider variant="filled" input={{ variant: 'underlined' }}>
          <Form variant="borderless">
            <Input {...semanticProps} variant="outlined" />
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
            <Input {...semanticProps} bordered={false} />
          </ConfigProvider>,
        );
        expectEffectiveProps(container, 'borderless');
      } finally {
        errorSpy.mockRestore();
      }
    });
  });

  it('input should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        input={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Input
          prefix="prefix"
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-input-affix-wrapper'));
  });

  it('textarea should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        textArea={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Input.TextArea
          allowClear
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-input-textarea-affix-wrapper'));
  });

  it('otp should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        otp={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Input.OTP
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-otp'));
  });
});

describe('Input semantic inherited props', () => {
  const semanticProps = {
    classNames: ({ props }: { props: { size?: string; disabled?: boolean } }) => ({
      root: `semantic-${props.size}-${props.disabled}`,
    }),
    styles: ({ props }: { props: { size?: string; disabled?: boolean } }) => ({
      root: { '--semantic': `${props.size}-${props.disabled}` } as React.CSSProperties,
    }),
  };

  const expectEffectiveProps = (
    container: HTMLElement,
    size: 'small' | 'medium' | 'large',
    disabled: boolean,
  ) => {
    const root = container.querySelector<HTMLElement>(`.semantic-${size}-${disabled}`)!;
    expect(root).toBeTruthy();
    expect(root.style.getPropertyValue('--semantic')).toBe(`${size}-${disabled}`);

    const controls = Array.from(
      container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'),
    );
    expect(controls.length).toBeGreaterThan(0);
    controls.forEach((control) => {
      expect(control.disabled).toBe(disabled);
    });
    expect(!!container.querySelector('.ant-input-sm')).toBe(size === 'small');
    expect(!!container.querySelector('.ant-input-lg')).toBe(size === 'large');
  };

  it.each([
    ['Input.TextArea', Input.TextArea],
    ['Input.Search', Input.Search],
    ['Input.OTP', Input.OTP],
  ] as [string, React.ComponentType<any>][])(
    '%s inherits size and disabled from ConfigProvider unless they are set explicitly',
    (_, Component) => {
      const renderNode = (props?: { size: 'small'; disabled: boolean }) => (
        <ConfigProvider componentSize="large" componentDisabled>
          <Component {...semanticProps} {...props} />
        </ConfigProvider>
      );

      const { container, rerender } = render(renderNode());
      expectEffectiveProps(container, 'large', true);

      rerender(renderNode({ size: 'small', disabled: false }));
      expectEffectiveProps(container, 'small', false);
    },
  );

  it.each([
    ['Input.TextArea', <Input.TextArea key="textarea" {...semanticProps} />],
    ['Input.Search', <Input.Search key="search" {...semanticProps} />],
  ])('%s size of Space.Compact overrides ConfigProvider', (_, node) => {
    const { container } = render(
      <ConfigProvider componentSize="large" componentDisabled>
        <Space.Compact size="small">{node}</Space.Compact>
      </ConfigProvider>,
    );

    expectEffectiveProps(container, 'small', true);
  });
});
