import React from 'react';

import Badge from '..';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

describe('Badge.Semantic', () => {
  it('should support classNames and styles', () => {
    const { container } = render(
      <Badge
        count={10}
        classNames={{
          root: 'test-root',
          indicator: 'test-indicator',
        }}
        styles={{
          root: { backgroundColor: 'yellow' },
          indicator: { backgroundColor: 'blue' },
        }}
      >
        test
      </Badge>,
    );

    const element = container.querySelector<HTMLSpanElement>('.ant-badge');

    // classNames
    expect(element).toHaveClass('test-root');
    expect(element?.querySelector<HTMLElement>('sup')).toHaveClass('test-indicator');

    // styles
    expect(element).toHaveStyle({ backgroundColor: 'rgb(255, 255, 0)' });
    expect(element?.querySelector<HTMLElement>('sup')).toHaveStyle({
      backgroundColor: 'rgb(0, 0, 255)',
    });
  });

  it('should support function-based semantic classNames and styles', () => {
    const { container } = render(
      <Badge
        count={5}
        size="small"
        classNames={({ props }) => ({
          root: `badge-${props.size}`,
          indicator: 'indicator-small',
        })}
        styles={({ props }) => ({
          root: { padding: props.size === 'small' ? '2px' : '4px' },
          indicator: { fontSize: '10px' },
        })}
      >
        test
      </Badge>,
    );

    const element = container.querySelector<HTMLSpanElement>('.ant-badge');

    // function-based classNames
    expect(element).toHaveClass('badge-small');
    expect(element?.querySelector<HTMLElement>('sup')).toHaveClass('indicator-small');

    // function-based styles
    expect(element).toHaveStyle({ padding: '2px' });
    expect(element?.querySelector<HTMLElement>('sup')).toHaveStyle({ fontSize: '10px' });
  });

  it('should apply indicator classNames and styles to a custom count node', () => {
    const { container } = render(
      <Badge
        count={<span className="custom-count" style={{ color: 'red' }} />}
        classNames={{ indicator: 'test-indicator' }}
        styles={{ indicator: { color: 'blue', opacity: 0.5 } }}
      >
        test
      </Badge>,
    );

    const count = container.querySelector<HTMLElement>('.custom-count');

    expect(count).toHaveClass('test-indicator');
    expect(count).toHaveStyle({ color: 'rgb(255, 0, 0)', opacity: '0.5' });
  });

  it('should follow indicator style priority', () => {
    const { container } = render(
      <ConfigProvider
        badge={{
          styles: { indicator: semanticRootStylePriority.contextStyles.root },
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Badge
          count={10}
          offset={[8, 8]}
          styles={{ indicator: semanticRootStylePriority.styles.root }}
          style={semanticRootStylePriority.style}
        >
          test
        </Badge>
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-badge-count'));
  });

  it('should follow status root style priority', () => {
    const { container } = render(
      <ConfigProvider
        badge={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Badge
          status="success"
          text="success"
          offset={[8, 8]}
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-badge'));
  });
});
