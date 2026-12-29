import React from 'react';
import { renderToString } from 'react-dom/server';

import { Col, Row } from '..';
import { act, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

const observers = new Map<Element, () => void>();

function mockObserver(callback: ResizeObserverCallback) {
  let target: Element;
  const observer: ResizeObserver = {
    observe(node) {
      target = node;
      observers.set(node, () => callback([], observer));
    },
    unobserve: jest.fn(),
    disconnect: () => observers.delete(target),
  };
  return observer;
}

function resize(element: Element, width: number) {
  Object.defineProperty(element, 'offsetWidth', { configurable: true, value: width });
  act(() => observers.get(element)!());
}

describe('Grid container breakpoints', () => {
  beforeEach(() => {
    jest.spyOn(window, 'ResizeObserver').mockImplementation(mockObserver);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    observers.clear();
  });

  it('updates the row and columns together without subscribing to viewport changes', () => {
    const matchMedia = jest.spyOn(window, 'matchMedia');
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <Row
        ref={ref}
        responsiveMode="container"
        gutter={[
          { xs: 8, sm: 16 },
          { xs: 12, md: 24 },
        ]}
        align={{ xs: 'top', sm: 'middle' }}
        justify={{ xs: 'start', md: 'end' }}
      >
        <Col xs={{ span: 24, offset: 2 }} sm={12} md={{ offset: 0 }} lg={0} />
      </Row>,
    );
    const row = ref.current!;
    const col = container.querySelector('.ant-col')!;
    expect(row).toHaveClass('ant-row-top', 'ant-row-start');
    expect(col).toHaveStyle({ maxWidth: '100%' });

    resize(row, 768 + 8);
    expect(row).toHaveClass('ant-row-middle', 'ant-row-end');
    expect(row).toHaveStyle({ rowGap: '24px' });
    expect(col).toHaveStyle({ maxWidth: '50%', paddingInline: '8px' });
    expect(col).toHaveClass('ant-col-xs-offset-0');

    resize(row, 992 + 16);
    expect(col).toHaveStyle({ display: 'none' });
    resize(row, 575 + 16);
    expect(col).toHaveStyle({ maxWidth: '100%', paddingInline: '4px' });
    expect(row).toHaveClass('ant-row-top', 'ant-row-start');
    expect(matchMedia).not.toHaveBeenCalled();
  });

  it('observes only while container mode is enabled', () => {
    const { container, rerender } = render(<Row responsiveMode="container" />);
    const row = container.firstElementChild!;
    expect(observers.has(row)).toBe(true);
    rerender(<Row responsiveMode="screen" />);
    expect(observers.has(row)).toBe(false);
  });

  it('falls back to window resize when ResizeObserver is unavailable', () => {
    const original = window.ResizeObserver;
    Reflect.deleteProperty(window, 'ResizeObserver');
    try {
      const { container } = render(<Row responsiveMode="container" align={{ sm: 'middle' }} />);
      const row = container.firstElementChild!;
      Object.defineProperty(row, 'offsetWidth', { value: 600 });
      act(() => {
        window.dispatchEvent(new Event('resize'));
      });
      expect(row).toHaveClass('ant-row-middle');
    } finally {
      window.ResizeObserver = original;
    }
  });

  it('isolates nested rows and keeps viewport classes on default rows', () => {
    const { container } = render(
      <Row responsiveMode="container">
        <Col xs={24} sm={12}>
          <Row responsiveMode="container">
            <Col xs={24} sm={6} />
          </Row>
          <Row>
            <Col xs={24} sm={8} />
          </Row>
        </Col>
      </Row>,
    );
    const [outer, inner] = container.querySelectorAll('.ant-row');
    const [parent, child, viewport] = container.querySelectorAll('.ant-col');
    resize(outer, 900);
    resize(inner, 450);
    expect(parent).toHaveStyle({ maxWidth: '50%' });
    expect(child).toHaveStyle({ maxWidth: '100%' });
    expect(viewport).toHaveClass('ant-col-xs-24', 'ant-col-sm-8');
    resize(inner, 576);
    expect(child).toHaveStyle({ maxWidth: '25%' });
  });

  it('updates responsive flex and span precedence when theme breakpoints change', () => {
    const demo = (screenMD: number) => (
      <ConfigProvider theme={{ token: { screenMD, screenMDMin: screenMD } }}>
        <Row responsiveMode="container">
          <Col xs={{ flex: 1 }} sm={{ flex: 0 }} md={12} />
        </Row>
      </ConfigProvider>
    );
    const { container, rerender } = render(demo(800));
    const col = container.querySelector('.ant-col')!;
    resize(container.firstElementChild!, 790);
    expect(col).toHaveStyle({ '--ant-col-xs-flex': '0 0 auto' });
    rerender(demo(768));
    expect(col).not.toHaveClass('ant-col-xs-flex');
    expect(col).toHaveStyle({ maxWidth: '50%' });
  });

  it('hydrates from the xs layout before measuring the container', () => {
    const demo = (
      <Row responsiveMode="container" gutter={{ xs: 8, sm: 16 }}>
        <Col xs={24} sm={12} />
      </Row>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(demo);
    const row = container.querySelector<HTMLDivElement>('.ant-row')!;
    expect(row.style.marginInline).toBe('-4px');
    Object.defineProperty(row, 'offsetWidth', { value: 700 });
    const onRecoverableError = jest.fn();
    render(demo, { container, hydrate: true, onRecoverableError });
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(row.style.marginInline).toBe('-8px');
  });
});
