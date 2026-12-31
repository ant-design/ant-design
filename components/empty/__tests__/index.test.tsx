import React from 'react';

import Empty from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import theme from '../../theme';

describe('Empty', () => {
  mountTest(Empty);
  rtlTest(Empty);

  it('hides built-in illustrations when the description provides the accessible text', () => {
    const { container, rerender } = render(<Empty description="Nothing here" />);

    expect(container.querySelector('.ant-empty-image')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ant-empty-description')).toHaveTextContent('Nothing here');

    rerender(<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Still empty" />);
    expect(container.querySelector('.ant-empty-image')).toHaveAttribute('aria-hidden', 'true');

    rerender(<Empty />);
    expect(container.querySelector('.ant-empty-image')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ant-empty-description')).toHaveTextContent('No data');

    rerender(<Empty description={42} />);
    expect(container.querySelector('.ant-empty-image')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ant-empty-description')).toHaveTextContent('42');

    rerender(<Empty image={<svg data-testid="custom-image" />} description="Custom empty" />);
    expect(container.querySelector('.ant-empty-image')).not.toHaveAttribute('aria-hidden');

    rerender(<Empty description={false} />);
    expect(container.querySelector('.ant-empty-image')).not.toHaveAttribute('aria-hidden');
    expect(container.querySelector('.ant-empty-image title')).toHaveTextContent('No data');

    rerender(<Empty description={true} />);
    expect(container.querySelector('.ant-empty-image')).not.toHaveAttribute('aria-hidden');
    expect(container.querySelector('.ant-empty-description')).not.toBeInTheDocument();
  });

  it.each([null, ''])('keeps the built-in image accessible for description=%p', (description) => {
    const { container } = render(<Empty description={description} />);

    expect(container.querySelector('.ant-empty-description')).not.toBeInTheDocument();
    expect(container.querySelector('.ant-empty-image')).not.toHaveAttribute('aria-hidden');
  });

  it.each([
    { name: 'whitespace', description: ' \t ' },
    { name: 'an empty fragment', description: <React.Fragment /> },
    { name: 'a React element', description: <span>Nothing here</span> },
  ])('keeps the built-in image accessible alongside $name', ({ description }) => {
    const { container } = render(<Empty description={description} />);

    expect(container.querySelector('.ant-empty-description')).toBeInTheDocument();
    expect(container.querySelector('.ant-empty-image')).not.toHaveAttribute('aria-hidden');
    expect(container.querySelector('.ant-empty-image title')).toHaveTextContent('No data');
  });

  it('should support nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Empty>>();
    const { container } = render(<Empty ref={ref} />);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-empty'));
  });

  it('image size should change', () => {
    const { container } = render(<Empty styles={{ image: { height: 20 } }} />);
    expect(container.querySelector<HTMLDivElement>('.ant-empty-image')).toHaveStyle({
      height: '20px',
    });
  });

  it('description can be false', () => {
    const { container } = render(<Empty description={false} />);
    expect(container.querySelector('.ant-empty-description')).toBeFalsy();
  });

  it('dark mode compatible', () => {
    const { asFragment } = render(
      <ConfigProvider
        theme={{
          algorithm: theme.darkAlgorithm,
        }}
      >
        <Empty />
      </ConfigProvider>,
    );

    expect(asFragment().firstChild).toMatchSnapshot();
    expect(asFragment().firstChild).not.toHaveStyle({ opacity: 0.65 });
  });

  it('CSS variables compatible', () => {
    const { container, rerender } = render(
      <ConfigProvider
        theme={{
          token: {
            colorFillSecondary: 'var(--test-color)' as any,
          },
        }}
      >
        <Empty />
      </ConfigProvider>,
    );

    expect(container.querySelector('ellipse')?.getAttribute('fill')).toBe('var(--test-color)');

    // background is a CSS variable
    rerender(
      <ConfigProvider
        theme={{
          token: {
            colorBgContainer: 'var(--bg-color)' as any,
            colorFillSecondary: '#f0f0f0',
          },
        }}
      >
        <Empty />
      </ConfigProvider>,
    );
    expect(container.querySelector('ellipse')?.getAttribute('fill')).toBe('#f0f0f0');
  });

  it('PRESENTED_IMAGE_SIMPLE CSS variables compatible', () => {
    const { container, rerender } = render(
      <ConfigProvider
        theme={{
          token: {
            colorFillTertiary: 'var(--test-color)' as any,
          },
        }}
      >
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </ConfigProvider>,
    );

    expect(container.querySelector('ellipse')?.getAttribute('fill')).toBe('var(--test-color)');

    // background is a CSS variable
    rerender(
      <ConfigProvider
        theme={{
          token: {
            colorBgContainer: 'var(--bg-color)' as any,
            colorFill: '#f0f0f0',
          },
        }}
      >
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </ConfigProvider>,
    );
    expect(container.querySelector('g[stroke]')?.getAttribute('stroke')).toBe('#f0f0f0');
  });

  it('PRESENTED_IMAGE_SIMPLE should render default description when locale description is empty', () => {
    const { container } = render(
      <ConfigProvider locale={{ locale: 'en', Empty: { description: '' } } as any}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </ConfigProvider>,
    );
    expect(container.querySelector('title')?.textContent).toBe('Empty');
    expect(container.querySelector('.ant-empty-image')).not.toHaveAttribute('aria-hidden');
  });

  it('PRESENTED_IMAGE_SIMPLE should render default description when locale is missing', () => {
    const { container } = render(
      <ConfigProvider locale={{ Empty: { description: undefined } } as any}>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </ConfigProvider>,
    );
    expect(container.querySelector('title')?.textContent).toBe('Empty');
  });

  it('Default image should render default description when locale description is empty', () => {
    const { container } = render(
      <ConfigProvider locale={{ locale: 'en', Empty: { description: '' } } as any}>
        <Empty />
      </ConfigProvider>,
    );
    expect(container.querySelector('title')?.textContent).toBe('Empty');
  });

  it('should apply custom styles to Empty', () => {
    const customClassNames = {
      root: 'custom-root',
      description: 'custom-description',
      footer: 'custom-footer',
      image: 'custom-image',
    };

    const customStyles = {
      root: { padding: 10 },
      description: { padding: 20 },
      footer: { padding: 30 },
      image: { padding: 40 },
    };

    const { container } = render(
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        classNames={customClassNames}
        styles={customStyles}
        description={'Description'}
      >
        <div>Create Now</div>
      </Empty>,
    );

    const emptyElement = container.querySelector<HTMLElement>('.ant-empty');
    const emptyFooterElement = container.querySelector<HTMLElement>('.ant-empty-footer');
    const emptyDescriptionElement = container.querySelector<HTMLElement>('.ant-empty-description');
    const emptyImageElement = container.querySelector<HTMLElement>('.ant-empty-image');

    // check classNames
    expect(emptyElement).toHaveClass('custom-root');
    expect(emptyFooterElement).toHaveClass('custom-footer');
    expect(emptyDescriptionElement).toHaveClass('custom-description');
    expect(emptyImageElement).toHaveClass('custom-image');

    // check styles
    expect(emptyElement).toHaveStyle({ padding: '10px' });
    expect(emptyDescriptionElement).toHaveStyle({ padding: '20px' });
    expect(emptyFooterElement).toHaveStyle({ padding: '30px' });
    expect(emptyImageElement).toHaveStyle({ padding: '40px' });
  });

  it('support ConfigProvider image', () => {
    const { container } = render(
      <ConfigProvider empty={{ image: 'https://example.com/foobar.jpg' }}>
        <Empty />
      </ConfigProvider>,
    );
    expect(container.querySelector<HTMLImageElement>('img')).toHaveAttribute(
      'src',
      'https://example.com/foobar.jpg',
    );
    expect(container.querySelector('.ant-empty-image')).not.toHaveAttribute('aria-hidden');
  });

  it('should render numeric 0 for description and children', () => {
    const { container } = render(<Empty description={0}>{0}</Empty>);
    expect(container.querySelector('.ant-empty-description')?.textContent).toBe('0');
    expect(container.querySelector('.ant-empty-image')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ant-empty-footer')?.textContent).toBe('0');
  });
});
