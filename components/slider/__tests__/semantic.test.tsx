import React from 'react';

import Slider from '..';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

describe('Slider.Semantic', () => {
  it('applies class names and styles to the marks container and each label', () => {
    const { container } = render(
      <Slider
        marks={{ 0: 'Low', 100: 'High' }}
        classNames={{ marks: 'custom-marks', mark: 'custom-mark' }}
        styles={{ marks: { marginTop: 8 }, mark: { fontSize: 14 } }}
      />,
    );

    const marks = container.querySelector('.ant-slider-mark');
    expect(marks).toHaveClass('custom-marks');
    expect(marks).toHaveStyle({ marginTop: '8px' });

    const labels = container.querySelectorAll('.ant-slider-mark-text');
    expect(labels).toHaveLength(2);
    labels.forEach((label) => {
      expect(label).toHaveClass('custom-mark');
      expect(label).toHaveStyle({ fontSize: '14px' });
    });
  });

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
});
