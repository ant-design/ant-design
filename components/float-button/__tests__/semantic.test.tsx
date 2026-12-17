import React from 'react';

import FloatButton from '..';
import type { FloatButtonGroupProps, FloatButtonProps } from '..';
import type { GetProp } from '../../_util/type';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import { render } from '../../../tests/utils';
import type { ButtonProps } from '../../button/Button';
import ConfigProvider from '../../config-provider';

describe('FloatButton.Semantic', () => {
  it('should update classNames when props change (FloatButton)', () => {
    const initialClassNames: Required<GetProp<ButtonProps, 'classNames', 'Return'>> = {
      root: 'custom-root',
      icon: 'custom-icon',
      content: 'custom-content',
    };
    const updatedClassNames: Required<GetProp<ButtonProps, 'classNames', 'Return'>> = {
      root: 'custom-root-2',
      icon: 'custom-icon-2',
      content: 'custom-content-2',
    };
    const styles: Required<GetProp<ButtonProps, 'styles', 'Return'>> = {
      root: { color: 'rgb(255, 0, 0)' },
      icon: { color: 'rgb(0, 0, 255)' },
      content: { color: 'rgb(0, 255, 0)' },
    };
    const classNamesTargets: Required<GetProp<ButtonProps, 'classNames', 'Return'>> = {
      root: 'ant-float-btn',
      icon: 'ant-float-btn-icon',
      content: 'ant-float-btn-content',
    };
    const { container, rerender } = render(
      <FloatButton icon="little" content="bamboo" classNames={initialClassNames} styles={styles} />,
    );
    Object.keys(initialClassNames).forEach((key) => {
      const className = initialClassNames[key as keyof typeof initialClassNames];
      const oriClassName = classNamesTargets[key as keyof typeof classNamesTargets];
      const element = container.querySelector<HTMLElement>(`.${className}`);
      expect(element).toBeTruthy();
      expect(element).toHaveClass(oriClassName);
    });
    rerender(
      <FloatButton icon="little" content="bamboo" classNames={updatedClassNames} styles={styles} />,
    );
    Object.keys(updatedClassNames).forEach((key) => {
      const className = updatedClassNames[key as keyof typeof updatedClassNames];
      const oriClassName = classNamesTargets[key as keyof typeof classNamesTargets];
      const element = container.querySelector<HTMLElement>(`.${className}`);
      expect(element).toBeTruthy();
      expect(element).toHaveClass(oriClassName);
    });
  });

  it('should update classNames when props change (Group)', () => {
    const initialClassNames: Required<GetProp<FloatButtonGroupProps, 'classNames'>> = {
      root: 'custom-root',
      list: 'custom-list',
      item: 'custom-item',
      itemIcon: 'custom-item-icon',
      itemContent: 'custom-item-content',
      trigger: 'custom-trigger-root',
      triggerIcon: 'custom-trigger-icon',
      triggerContent: 'custom-trigger-content',
    };
    const updatedClassNames: Required<GetProp<FloatButtonGroupProps, 'classNames'>> = {
      root: 'custom-root-2',
      list: 'custom-list-2',
      item: 'custom-item-2',
      itemIcon: 'custom-item-icon-2',
      itemContent: 'custom-item-content-2',
      trigger: 'custom-trigger-root-2',
      triggerIcon: 'custom-trigger-icon-2',
      triggerContent: 'custom-trigger-content-2',
    };
    const initialStyles: Required<GetProp<FloatButtonGroupProps, 'styles'>> = {
      root: { color: 'rgb(255, 0, 0)' },
      list: { color: 'rgb(0, 0, 255)' },
      item: { color: 'rgb(0, 255, 0)' },
      itemIcon: { color: 'rgb(255, 255, 0)' },
      itemContent: { color: 'rgb(128, 0, 128)' },
      trigger: { color: 'rgb(255, 165, 0)' },
      triggerIcon: { color: 'rgb(255, 192, 203)' },
      triggerContent: { color: 'rgb(0, 255, 255)' },
    };
    const updatedStyles: Required<GetProp<FloatButtonGroupProps, 'styles'>> = {
      root: { color: 'rgb(0, 0, 0)' },
      list: { color: 'rgb(128, 128, 128)' },
      item: { color: 'rgb(0, 255, 0)' },
      itemIcon: { color: 'rgb(255, 215, 0)' },
      itemContent: { color: 'rgb(255, 0, 255)' },
      trigger: { color: 'rgb(165, 42, 42)' },
      triggerIcon: { color: 'rgb(0, 0, 128)' },
      triggerContent: { color: 'rgb(0, 255, 255)' },
    };
    const classNamesTargets = {
      root: '.ant-float-btn-group',
      list: '.ant-float-btn-group-list',
      item: '.ant-float-btn-group-list .ant-float-btn',
      itemIcon: '.ant-float-btn-group-list .ant-float-btn-icon',
      itemContent: '.ant-float-btn-group-list .ant-float-btn-content',
      trigger: '.ant-float-btn-group-trigger',
      triggerIcon: '.ant-float-btn-group-trigger .ant-float-btn-icon',
      triggerContent: '.ant-float-btn-group-trigger .ant-float-btn-content',
    };
    const { container, rerender } = render(
      <FloatButton.Group
        open
        icon="little"
        content="bamboo"
        classNames={initialClassNames}
        styles={initialStyles}
        trigger="click"
      >
        <FloatButton icon="little" content="bamboo" />
      </FloatButton.Group>,
    );
    Object.keys(classNamesTargets).forEach((key) => {
      const cells = key.split('.');
      const classNamesObj: any =
        cells.length === 1 ? initialClassNames : (initialClassNames as any)[cells[0]];
      const stylesObj: any = cells.length === 1 ? initialStyles : (initialStyles as any)[cells[0]];
      const name = cells[cells.length - 1];
      const oriClassName = classNamesTargets[key as keyof typeof classNamesTargets];
      const className = classNamesObj[name];
      const style = stylesObj[name];
      const element = container.querySelector<HTMLElement>(oriClassName);
      expect(element).toBeTruthy();
      expect(element).toHaveClass(className);
      expect(element).toHaveStyle(style);
    });
    rerender(
      <FloatButton.Group
        open
        icon="little"
        content="bamboo"
        classNames={updatedClassNames}
        styles={updatedStyles}
        trigger="click"
      >
        <FloatButton icon="little" content="bamboo" />
      </FloatButton.Group>,
    );
    Object.keys(classNamesTargets).forEach((key) => {
      const cells = key.split('.');
      const classNamesObj: any =
        cells.length === 1 ? updatedClassNames : (updatedClassNames as any)[cells[0]];
      const stylesObj: any = cells.length === 1 ? updatedStyles : (updatedStyles as any)[cells[0]];
      const name = cells[cells.length - 1];
      const oriClassName = classNamesTargets[key as keyof typeof classNamesTargets];
      const className = classNamesObj[name];
      const style = stylesObj[name];
      const element = container.querySelector<HTMLElement>(oriClassName);
      expect(element).toBeTruthy();
      expect(element).toHaveClass(className);
      expect(element).toHaveStyle(style);
    });
  });

  it('should apply dynamic classNames and styles from props function', () => {
    const classNames: GetProp<FloatButtonProps, 'classNames'> = ({ props }) => {
      if (props.type === 'primary') {
        return { root: 'float-btn-primary' };
      }

      return { root: 'float-btn-default' };
    };
    const styles: GetProp<FloatButtonProps, 'styles'> = ({ props }) => {
      if (props.shape === 'square') {
        return { root: { background: 'red' } };
      }
      return { root: { background: 'blue' } };
    };

    const { rerender, container } = render(
      <FloatButton type="primary" classNames={classNames} styles={styles} />,
    );
    expect(container.querySelector('.float-btn-primary')).toBeTruthy();
    expect(container.querySelector('[style*="background: blue"]')).toBeTruthy();

    rerender(<FloatButton type="default" shape="square" classNames={classNames} styles={styles} />);
    expect(container.querySelector('.float-btn-default')).toBeTruthy();
    expect(container.querySelector('[style*="background: red"]')).toBeTruthy();
  });

  it('should apply object classNames and styles', () => {
    const classNames = { root: 'float-btn-custom', icon: 'float-btn-icon-custom' };
    const styles = { root: { border: '1px solid red' }, icon: { opacity: 0.5 } };

    const { container } = render(<FloatButton classNames={classNames} styles={styles} />);
    expect(container.querySelector('.float-btn-custom')).toBeTruthy();
    expect(container.querySelector('.float-btn-icon-custom')).toBeTruthy();
  });

  it('should apply className and styles from ConfigProvider', () => {
    const { container } = render(
      <ConfigProvider
        floatButton={{
          className: 'global-float',
          style: { right: 120 },
          classNames: { root: 'global-root' },
          styles: { root: { bottom: 99 } },
        }}
      >
        <FloatButton />
      </ConfigProvider>,
    );

    const floatButton = container.querySelector('.ant-float-btn');
    expect(floatButton).toHaveClass('global-float', 'global-root');
    expect(floatButton).toHaveStyle({ right: '120px', bottom: '99px' });
  });

  it('should apply ConfigProvider classNames and styles to semantic elements', () => {
    const { container } = render(
      <ConfigProvider
        floatButton={{
          classNames: { icon: 'global-icon', content: 'global-content' },
          styles: {
            icon: { color: 'rgb(255, 0, 0)', fontSize: '20px' },
            content: { color: 'rgb(0, 0, 255)' },
          },
        }}
      >
        <FloatButton
          shape="square"
          icon="little"
          content="bamboo"
          classNames={{ icon: 'custom-icon' }}
          styles={{ icon: { color: 'rgb(0, 128, 0)' } }}
        />
      </ConfigProvider>,
    );

    const icon = container.querySelector<HTMLElement>('.ant-float-btn-icon');
    expect(icon).toHaveClass('global-icon', 'custom-icon');
    expect(icon).toHaveStyle({ color: 'rgb(0, 128, 0)', fontSize: '20px' });

    const content = container.querySelector<HTMLElement>('.ant-float-btn-content');
    expect(content).toHaveClass('global-content');
    expect(content).toHaveStyle({ color: 'rgb(0, 0, 255)' });
  });

  it('should merge ConfigProvider and Group classNames and styles for items', () => {
    const { container } = render(
      <ConfigProvider
        floatButton={{
          classNames: { root: 'global-root' },
          styles: {
            root: {
              marginTop: '1px',
              paddingTop: '1px',
              paddingBottom: '1px',
            },
          },
          style: { marginTop: '2px', paddingTop: '2px' },
        }}
      >
        <FloatButton.Group
          classNames={{ item: 'group-item' }}
          styles={{ item: { paddingTop: '3px' } }}
        >
          <FloatButton
            shape="square"
            icon="little"
            content="bamboo"
            style={{ paddingBottom: '4px' }}
          />
        </FloatButton.Group>
      </ConfigProvider>,
    );

    const item = container.querySelector<HTMLElement>('.ant-float-btn-group-list .ant-float-btn');
    expect(item).toHaveClass('global-root', 'group-item');
    expect(item).toHaveStyle({
      marginTop: '2px',
      paddingTop: '3px',
      paddingBottom: '4px',
    });
  });

  it('should keep hover group buttons aligned when standalone buttons have global offsets', () => {
    const { container } = render(
      <ConfigProvider
        floatButton={{
          style: { position: 'fixed', right: 120 },
          styles: () => ({ root: { bottom: 99, insetInlineEnd: 20 } }),
        }}
      >
        <FloatButton.Group trigger="hover" open style={{ right: 48 }}>
          <FloatButton />
          <FloatButton style={{ right: 8 }} />
        </FloatButton.Group>
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-float-btn-group')).toHaveStyle({ right: '48px' });
    const trigger = container.querySelector<HTMLElement>('.ant-float-btn-group-trigger')!;
    const items = container.querySelectorAll<HTMLElement>(
      '.ant-float-btn-group-list .ant-float-btn',
    );
    [trigger, items[0]].forEach(({ style }) => {
      expect(style.position).toBe('');
      expect(style.right).toBe('');
      expect(style.bottom).toBe('');
      expect(style.insetInlineEnd).toBe('');
    });
    expect(items[1]).toHaveStyle({ right: '8px' });
  });

  it('should apply className and styles from ConfigProvider to BackTop', () => {
    const { container } = render(
      <ConfigProvider
        floatButton={{
          className: 'global-float',
          classNames: { root: 'global-root' },
          style: { right: 120, zIndex: 2001 },
          styles: { root: { bottom: 99 } },
        }}
      >
        <FloatButton.BackTop visibilityHeight={0} />
      </ConfigProvider>,
    );

    const backTop = container.querySelector('.ant-float-btn');
    expect(backTop).toHaveClass('global-float', 'global-root');
    expect(backTop).toHaveStyle({ right: '120px', bottom: '99px', zIndex: 2001 });
  });

  it('FloatButton should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        floatButton={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <FloatButton
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-float-btn'));
  });

  it('FloatButton.Group should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        floatButtonGroup={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <FloatButton.Group
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        >
          <FloatButton />
        </FloatButton.Group>
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-float-btn-group'));
  });
});
