import React from 'react';

import Tooltip from '..';
import type { TooltipProps } from '..';
import { render } from '../../../tests/utils';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import ConfigProvider from '../../config-provider';

describe('Tooltip.Semantic', () => {
  it('should support static classNames and styles', () => {
    const classNames: TooltipProps['classNames'] = {
      root: 'custom-root',
      container: 'custom-container',
    };

    const styles: TooltipProps['styles'] = {
      root: { backgroundColor: 'red' },
      container: { color: 'blue' },
    };

    const { container } = render(
      <Tooltip title="Test tooltip" classNames={classNames} styles={styles} open>
        Test
      </Tooltip>,
    );

    const tooltipElement = container.querySelector('.ant-tooltip');
    const tooltipInner = container.querySelector('.ant-tooltip-container');

    expect(tooltipElement).toHaveClass(classNames.root!);
    expect(tooltipInner).toHaveClass(classNames.container!);
    expect(tooltipElement).toHaveStyle('background-color: rgb(255, 0, 0)');
    expect(tooltipInner).toHaveStyle('color: rgb(0, 0, 255)');
  });

  it('should support function-based classNames and styles', () => {
    const classNames: TooltipProps['classNames'] = (info) => {
      if (info.props.color === 'blue') {
        return { root: 'blue-tooltip' };
      }
      return { root: 'default-tooltip' };
    };

    const styles: TooltipProps['styles'] = (info) => {
      if (info.props.placement === 'top') {
        return { container: { fontSize: '16px' } };
      }
      return { container: { fontSize: '14px' } };
    };

    const { container } = render(
      <Tooltip
        title="Test tooltip"
        color="blue"
        placement="top"
        classNames={classNames}
        styles={styles}
        open
      >
        Test
      </Tooltip>,
    );

    const tooltipElement = container.querySelector('.ant-tooltip');
    const tooltipContainer = container.querySelector('.ant-tooltip-container');

    expect(tooltipElement).toHaveClass('blue-tooltip');
    expect(tooltipContainer).toHaveStyle('font-size: 16px');
  });

  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        tooltip={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Tooltip
          title="Test tooltip"
          open
          styles={semanticRootStylePriority.styles}
          overlayStyle={semanticRootStylePriority.style}
        >
          Test
        </Tooltip>
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-tooltip'));
  });

  it('passes the merged arrow to semantic functions', () => {
    const renderTooltip = (contextArrow?: boolean, arrow?: boolean) => (
      <ConfigProvider tooltip={{ arrow: contextArrow }}>
        <Tooltip
          open
          title="Test"
          arrow={arrow}
          classNames={({ props }) => ({
            root: props.arrow ? 'semantic-arrow' : 'semantic-no-arrow',
          })}
          styles={({ props }) => ({ root: { opacity: props.arrow ? 1 : 0.5 } })}
        >
          <span>Test</span>
        </Tooltip>
      </ConfigProvider>
    );

    const { container, rerender } = render(renderTooltip());
    const root = container.querySelector('.ant-tooltip');
    const expectArrow = (show: boolean) => {
      expect(root).toHaveClass(show ? 'semantic-arrow' : 'semantic-no-arrow');
      expect(root).toHaveStyle({ opacity: show ? 1 : 0.5 });
      expect(!!container.querySelector('.ant-tooltip-arrow')).toBe(show);
    };
    expectArrow(true);

    rerender(renderTooltip(false));
    expectArrow(false);

    // The own arrow comes first
    rerender(renderTooltip(false, true));
    expectArrow(true);
    rerender(renderTooltip(true, false));
    expectArrow(false);
  });

  it('only passes an arrow object to semantic functions for pointAtCenter', () => {
    const renderTooltip = (arrow: TooltipProps['arrow']) => (
      <Tooltip
        open
        title="Test"
        arrow={arrow}
        classNames={({ props }) => ({
          root: props.arrow === true ? 'semantic-arrow-true' : 'semantic-arrow-object',
        })}
      >
        <span>Test</span>
      </Tooltip>
    );

    const { container, rerender } = render(renderTooltip(true));
    const root = container.querySelector('.ant-tooltip');
    expect(root).toHaveClass('semantic-arrow-true');

    rerender(renderTooltip({ pointAtCenter: true }));
    expect(root).toHaveClass('semantic-arrow-object');
  });
});
