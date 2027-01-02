import React from 'react';

import Slider from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('Slider.Semantic', () => {
  it('should support classNames and styles as functions', () => {
    const classNamesFn = (info: { props: any }) => {
      if (info.props.disabled) {
        return { root: 'disabled-slider' };
      }
      return { root: 'enabled-slider' };
    };

    const stylesFn = (info: { props: any }) => {
      if (info.props.vertical) {
        return { root: { padding: '10px' } };
      }
      return { root: { margin: '10px' } };
    };

    const { container, rerender } = render(
      <Slider disabled defaultValue={30} classNames={classNamesFn} styles={stylesFn} />,
    );

    const rootElement1 = container.querySelector<HTMLElement>('.ant-slider');
    expect(rootElement1).toHaveClass('disabled-slider');
    expect(rootElement1).toHaveStyle({ margin: '10px' });

    rerender(<Slider vertical defaultValue={30} classNames={classNamesFn} styles={stylesFn} />);

    const rootElement2 = container.querySelector<HTMLElement>('.ant-slider');
    expect(rootElement2).toHaveClass('enabled-slider');
    expect(rootElement2).toHaveStyle({ padding: '10px' });
  });
  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        slider={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Slider
          defaultValue={30}
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-slider'));
  });

  it('passes the merged orientation to semantic functions', () => {
    const renderSlider = (direction: {
      orientation?: 'horizontal' | 'vertical';
      vertical?: boolean;
    }) => (
      <Slider
        defaultValue={30}
        {...direction}
        classNames={({ props }) => ({ root: `semantic-${props.orientation}-${props.vertical}` })}
        styles={({ props }) => ({ root: { opacity: props.orientation === 'vertical' ? 0.5 : 1 } })}
      />
    );

    const { container, rerender } = render(renderSlider({ vertical: true }));
    const root = container.querySelector('.ant-slider');
    expect(root).toHaveClass('ant-slider-vertical', 'semantic-vertical-true');
    expect(root).toHaveStyle({ opacity: 0.5 });

    rerender(renderSlider({ orientation: 'vertical' }));
    expect(root).toHaveClass('ant-slider-vertical', 'semantic-vertical-true');
    expect(root).toHaveStyle({ opacity: 0.5 });

    // `orientation` comes first
    rerender(renderSlider({ orientation: 'horizontal', vertical: true }));
    expect(root).not.toHaveClass('ant-slider-vertical');
    expect(root).toHaveClass('semantic-horizontal-false');
    expect(root).toHaveStyle({ opacity: 1 });

    rerender(renderSlider({}));
    expect(root).not.toHaveClass('ant-slider-vertical');
    expect(root).toHaveClass('semantic-horizontal-false');
  });
});
