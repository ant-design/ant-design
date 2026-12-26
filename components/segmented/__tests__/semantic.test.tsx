import React from 'react';
import { AppstoreOutlined } from '@ant-design/icons';

import Segmented from '..';
import type { SegmentedProps, SegmentedValue } from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('Segmented.Semantic', () => {
  it('support function classNames and styles', () => {
    const fnClassNames = (info: { props: SegmentedProps }) => {
      const { value, options: currentOptions = [] } = info.props;
      const [firstOption] = currentOptions as { value: SegmentedValue }[];
      const isFirst = firstOption.value === value;

      return {
        root: isFirst ? 'test-segmented-root-first' : 'test-segmented-root',
        item: 'test-segmented-item',
        label: 'test-segmented-label',
        icon: 'test-segmented-icon',
      };
    };

    const fnStyles = (info: { props: SegmentedProps }) => {
      const { value } = info.props;
      const isGrowth = value === 'growth';

      return {
        root: {
          backgroundColor: isGrowth ? 'rgb(246, 255, 237)' : 'rgb(230, 247, 255)',
        },
        item: {
          paddingInline: 24,
        },
        label: {
          fontWeight: 600,
        },
        icon: {
          color: isGrowth ? 'rgb(82, 196, 26)' : 'rgb(24, 144, 255)',
        },
      };
    };

    const options: NonNullable<SegmentedProps['options']> = [
      { label: 'Growth', value: 'growth', icon: <span className="growth-icon" /> },
      { label: 'Stable', value: 'stable', icon: <span className="stable-icon" /> },
    ];

    const { container, rerender } = render(
      <Segmented options={options} value="growth" classNames={fnClassNames} styles={fnStyles} />,
    );

    const root = container.querySelector('.ant-segmented');
    let items = Array.from(container.querySelectorAll('.ant-segmented-item'));
    let labels = Array.from(container.querySelectorAll('.ant-segmented-item-label'));

    expect(root).toHaveClass('test-segmented-root-first');
    items.forEach((item) => {
      expect(item).toHaveClass('test-segmented-item');
      expect(item).toHaveStyle('padding-inline: 24px');
    });
    labels.forEach((label) => {
      expect(label).toHaveClass('test-segmented-label');
      expect(label).toHaveStyle('font-weight: 600');
    });
    expect(root).toHaveStyle('background-color: rgb(246, 255, 237)');
    let icon = container.querySelector('.ant-segmented-item-icon');
    expect(icon).toHaveClass('test-segmented-icon');
    expect(icon).toHaveStyle('color: rgb(82, 196, 26)');

    const objectClassNames: SegmentedProps['classNames'] = {
      root: 'test-segmented-root-object',
      item: 'test-segmented-item-object',
      label: 'test-segmented-label-object',
      icon: 'test-segmented-icon-object',
    };

    const objectStylesRecord: SegmentedProps['styles'] = {
      root: { backgroundColor: 'rgb(255, 241, 240)' },
      item: { paddingInline: 16 },
      label: { fontSize: 18 },
      icon: { color: 'rgb(250, 84, 28)' },
    };

    rerender(
      <Segmented
        options={options}
        value="stable"
        classNames={objectClassNames}
        styles={objectStylesRecord as SegmentedProps['styles']}
      />,
    );

    expect(root).toHaveClass('test-segmented-root-object');
    items = Array.from(container.querySelectorAll('.ant-segmented-item'));
    labels = Array.from(container.querySelectorAll('.ant-segmented-item-label'));
    icon = container.querySelector('.ant-segmented-item-icon');

    items.forEach((item) => {
      expect(item).toHaveClass('test-segmented-item-object');
      expect(item).toHaveStyle('padding-inline: 16px');
    });
    labels.forEach((label) => {
      expect(label).toHaveClass('test-segmented-label-object');
      expect(label).toHaveStyle('font-size: 18px');
    });
    expect(root).toHaveStyle('background-color: rgb(255, 241, 240)');
    expect(icon).toHaveClass('test-segmented-icon-object');
    expect(icon).toHaveStyle('color: rgb(250, 84, 28)');
  });

  it('should apply custom styles to segmented', () => {
    const customClassNames = {
      root: 'custom-root',
      icon: 'custom-icon',
      item: 'custom-item',
      label: 'custom-label',
    };

    const customStyles = {
      root: { color: 'rgb(255, 0, 0)' },
      icon: { backgroundColor: 'rgb(0, 0, 255)' },
      item: { color: 'rgb(255, 255, 0)' },
      label: { backgroundColor: 'rgb(0, 0, 0)' },
    };

    const { container } = render(
      <Segmented
        options={[{ label: 'Kanban', value: 'Kanban', icon: <AppstoreOutlined /> }]}
        classNames={customClassNames}
        styles={customStyles}
      />,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-segmented');
    const iconElement = container.querySelector<HTMLElement>('.ant-segmented-item-icon');
    const itemElement = container.querySelector<HTMLElement>('.ant-segmented-item');
    const labelElement = container.querySelector<HTMLElement>('.ant-segmented-item-label');

    // check classNames
    expect(rootElement).toHaveClass('custom-root');
    expect(iconElement).toHaveClass('custom-icon');
    expect(itemElement).toHaveClass('custom-item');
    expect(labelElement).toHaveClass('custom-label');

    // check styles
    expect(rootElement).toHaveStyle({ color: customStyles.root.color });
    expect(iconElement).toHaveStyle({ backgroundColor: customStyles.icon.backgroundColor });
    expect(itemElement).toHaveStyle({ color: customStyles.item.color });
    expect(labelElement).toHaveStyle({ backgroundColor: customStyles.label.backgroundColor });
  });
  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        segmented={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Segmented
          options={['Daily', 'Weekly']}
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-segmented'));
  });

  it('passes the merged orientation to semantic functions', () => {
    const renderSegmented = (direction: Pick<SegmentedProps, 'orientation' | 'vertical'>) => (
      <Segmented
        options={['a', 'b']}
        {...direction}
        classNames={({ props }) => ({ root: `semantic-${props.orientation}-${props.vertical}` })}
        styles={({ props }) => ({ root: { opacity: props.orientation === 'vertical' ? 0.5 : 1 } })}
      />
    );

    const { container, rerender } = render(renderSegmented({ vertical: true }));
    const root = container.querySelector('.ant-segmented');
    expect(root).toHaveClass('ant-segmented-vertical', 'semantic-vertical-true');
    expect(root).toHaveStyle({ opacity: 0.5 });

    rerender(renderSegmented({ orientation: 'vertical' }));
    expect(root).toHaveClass('ant-segmented-vertical', 'semantic-vertical-true');
    expect(root).toHaveStyle({ opacity: 0.5 });

    // `orientation` comes first
    rerender(renderSegmented({ orientation: 'horizontal', vertical: true }));
    expect(root).not.toHaveClass('ant-segmented-vertical');
    expect(root).toHaveClass('semantic-horizontal-false');
    expect(root).toHaveStyle({ opacity: 1 });

    rerender(renderSegmented({}));
    expect(root).not.toHaveClass('ant-segmented-vertical');
    expect(root).toHaveClass('semantic-horizontal-false');
  });
});

describe('Segmented semantic inherited size', () => {
  type TestSize = 'large' | 'small';
  type SemanticSource = 'component' | 'provider';

  const semanticProps: Pick<SegmentedProps, 'classNames' | 'styles'> = {
    classNames: ({ props }) => ({ root: `semantic-size-${props.size}` }),
    styles: ({ props }) => ({ root: { fontSize: props.size === 'large' ? 18 : 12 } }),
  };

  const createSegmented = (
    origin: SemanticSource,
    providerSize: TestSize,
    childSize?: TestSize,
  ) => (
    <ConfigProvider
      componentSize={providerSize}
      segmented={origin === 'provider' ? semanticProps : undefined}
    >
      <Segmented
        options={['Daily', 'Weekly']}
        size={childSize}
        {...(origin === 'component' ? semanticProps : {})}
      />
    </ConfigProvider>
  );

  const expectSize = (container: HTMLElement, size: TestSize) => {
    const root = container.querySelector('.ant-segmented');
    expect(root).toHaveClass(`semantic-size-${size}`);
    expect(root).toHaveClass(size === 'large' ? 'ant-segmented-lg' : 'ant-segmented-sm');
    expect(root).not.toHaveClass(size === 'large' ? 'ant-segmented-sm' : 'ant-segmented-lg');
    expect(root).toHaveStyle({ fontSize: size === 'large' ? '18px' : '12px' });
  };

  it.each([
    ['large', 'component'],
    ['small', 'component'],
    ['large', 'provider'],
    ['small', 'provider'],
  ] as const)('uses inherited %s size for %s semantic functions', (size, origin) => {
    const { container } = render(createSegmented(origin, size));
    expectSize(container, size);
  });

  it.each(['component', 'provider'] as const)(
    'updates %s semantic functions when the provider size changes',
    (origin) => {
      const { container, rerender } = render(createSegmented(origin, 'large'));
      expectSize(container, 'large');

      rerender(createSegmented(origin, 'small'));
      expectSize(container, 'small');
    },
  );

  it.each(['component', 'provider'] as const)(
    'keeps an explicit size for %s semantic functions when the provider changes',
    (origin) => {
      const { container, rerender } = render(createSegmented(origin, 'large', 'small'));
      expectSize(container, 'small');

      rerender(createSegmented(origin, 'small', 'small'));
      expectSize(container, 'small');
    },
  );
});
