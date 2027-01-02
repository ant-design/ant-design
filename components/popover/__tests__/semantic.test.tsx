import React from 'react';

import Popover from '..';
import { render } from '../../../tests/utils';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import ConfigProvider from '../../config-provider';

describe('Popover.Semantic', () => {
  it('should support static classNames and styles', () => {
    const { container } = render(
      <Popover
        open
        title="Test"
        content="Content"
        classNames={{ root: 'custom-root', container: 'custom-container' }}
        styles={{ root: { backgroundColor: 'red' }, container: { padding: '20px' } }}
      >
        <span>Static Test</span>
      </Popover>,
    );

    const popoverElement = container.querySelector('.ant-popover');
    const contentElement = container.querySelector('.ant-popover-container');

    expect(popoverElement).toHaveClass('custom-root');
    expect(contentElement).toHaveClass('custom-container');
    expect(popoverElement).toHaveStyle({ backgroundColor: ' rgb(255, 0, 0)' });
    expect(contentElement).toHaveStyle({ padding: '20px' });
  });

  it('should support function-based classNames and styles', () => {
    const { container } = render(
      <Popover
        open
        title="Test"
        content="Content"
        placement="top"
        classNames={({ props }) => ({
          root: props.placement === 'top' ? 'top-root' : 'default-root',
          container: 'custom-container',
        })}
        styles={({ props }) => ({
          root: { backgroundColor: props.open ? 'blue' : 'transparent' },
          container: { padding: '16px' },
        })}
      >
        <span>Dynamic Test</span>
      </Popover>,
    );

    const popoverElement = container.querySelector('.ant-popover');
    const contentElement = container.querySelector('.ant-popover-container');

    expect(popoverElement).toHaveClass('top-root');
    expect(contentElement).toHaveClass('custom-container');
    expect(popoverElement).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)' });
    expect(contentElement).toHaveStyle({ padding: '16px' });
  });

  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        popover={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Popover
          open
          title="Test"
          content="Content"
          styles={semanticRootStylePriority.styles}
          overlayStyle={semanticRootStylePriority.style}
        >
          <span>Test</span>
        </Popover>
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-popover'));
  });

  it('passes the merged arrow to semantic functions', () => {
    const renderPopover = (contextArrow?: boolean, arrow?: boolean) => (
      <ConfigProvider popover={{ arrow: contextArrow }}>
        <Popover
          open
          content="Test"
          arrow={arrow}
          classNames={({ props }) => ({
            root: props.arrow ? 'semantic-arrow' : 'semantic-no-arrow',
          })}
          styles={({ props }) => ({ root: { opacity: props.arrow ? 1 : 0.5 } })}
        >
          <span>Test</span>
        </Popover>
      </ConfigProvider>
    );

    const { container, rerender } = render(renderPopover());
    const root = container.querySelector('.ant-popover');
    const expectArrow = (show: boolean) => {
      expect(root).toHaveClass(show ? 'semantic-arrow' : 'semantic-no-arrow');
      expect(root).toHaveStyle({ opacity: show ? 1 : 0.5 });
      expect(!!container.querySelector('.ant-popover-arrow')).toBe(show);
    };
    expectArrow(true);

    rerender(renderPopover(false));
    expectArrow(false);

    // The own arrow comes first
    rerender(renderPopover(false, true));
    expectArrow(true);
    rerender(renderPopover(true, false));
    expectArrow(false);
  });
});
