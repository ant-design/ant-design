import React from 'react';

import Mentions from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('Mentions.Semantic', () => {
  it('support classNames and styles as functions', () => {
    const { container } = render(
      <Mentions
        placeholder="@someone"
        options={[{ value: 'test', label: 'test' }]}
        disabled={false}
        loading={false}
        classNames={(info) => ({
          root: info.props.disabled ? 'disabled-root' : 'enabled-root',
          textarea: `textarea-${info.props.loading ? 'loading' : 'normal'}`,
          popup: 'dynamic-popup',
        })}
        styles={(info) => ({
          root: {
            opacity: info.props.disabled ? 0.5 : 1,
            backgroundColor: info.props.loading ? 'gray' : 'white',
          },
          textarea: { fontSize: '14px' },
          popup: { zIndex: 1000 },
        })}
      />,
    );

    const mentionsElement = container.querySelector('.ant-mentions');
    expect(mentionsElement).toHaveClass('enabled-root');
    // 检查样式是否应用到了 style 属性中
    expect(mentionsElement).toHaveAttribute('style');
    const style = mentionsElement?.getAttribute('style');
    expect(style).toContain('opacity: 1');
    expect(style).toContain('background-color: white');
  });
  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        mentions={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Mentions
          options={[{ value: 'test', label: 'test' }]}
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-mentions'));
  });
});

describe('Mentions semantic inherited size', () => {
  it.each(['large', 'small'] as const)(
    'passes the %s size inherited from ConfigProvider to semantic functions',
    (size) => {
      const { container } = render(
        <ConfigProvider componentSize={size}>
          <Mentions
            classNames={({ props }) => ({ root: `semantic-size-${props.size}` })}
            styles={({ props }) => ({ root: { fontSize: props.size === 'large' ? 18 : 12 } })}
          />
        </ConfigProvider>,
      );

      const root = container.querySelector('.ant-mentions');
      expect(root).toHaveClass(`semantic-size-${size}`);
      expect(root).toHaveClass(size === 'large' ? 'ant-mentions-lg' : 'ant-mentions-sm');
      expect(root).toHaveStyle({ fontSize: size === 'large' ? '18px' : '12px' });
    },
  );
});

describe('Mentions semantic inherited variant', () => {
  it('passes the variant inherited from ConfigProvider to semantic functions', () => {
    const renderMentions = (variant?: 'borderless') => (
      <ConfigProvider variant="filled">
        <Mentions
          variant={variant}
          classNames={({ props }) => ({ root: `semantic-variant-${props.variant}` })}
        />
      </ConfigProvider>
    );

    const { container, rerender } = render(renderMentions());
    const root = container.querySelector('.ant-mentions');
    expect(root).toHaveClass('semantic-variant-filled', 'ant-mentions-filled');

    rerender(renderMentions('borderless'));
    expect(root).toHaveClass('semantic-variant-borderless', 'ant-mentions-borderless');
  });
});
