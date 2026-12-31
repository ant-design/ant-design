import React from 'react';
import { renderToString } from 'react-dom/server';

import { Col, Row } from '..';
import { act, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

const observers = new Map<Element, (width: number) => void>();

function mockObserver(callback: ResizeObserverCallback) {
  const targets = new Set<Element>();
  const observer: ResizeObserver = {
    observe(node) {
      targets.add(node);
      observers.set(node, (width) =>
        callback([{ target: node, contentRect: { width } } as ResizeObserverEntry], observer),
      );
    },
    unobserve: jest.fn(),
    disconnect: () => {
      targets.forEach((node) => {
        observers.delete(node);
      });
    },
  };
  return observer;
}

function resize(element: Element, width: number) {
  act(() => observers.get(element)!(width));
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
        <Col xs={{ span: 24, offset: 2 }} sm={12} md={{ span: undefined, offset: 0 }} lg={0} />
      </Row>,
    );
    const row = ref.current!;
    const col = container.querySelector('.ant-col')!;
    expect(row).toHaveClass('ant-row-top', 'ant-row-start');
    expect(col).toHaveStyle({ maxWidth: '100%' });

    resize(row, 768);
    expect(row).toHaveClass('ant-row-middle', 'ant-row-end');
    expect(row).toHaveStyle({ rowGap: '24px' });
    expect(col).toHaveStyle({ maxWidth: '50%', paddingInline: '8px' });
    expect(col).toHaveClass('ant-col-xs-offset-0');

    resize(row, 992);
    expect(col).toHaveStyle({ display: 'none' });
    resize(row, 575);
    expect(col).toHaveStyle({ maxWidth: '100%', paddingInline: '4px' });
    expect(row).toHaveClass('ant-row-top', 'ant-row-start');
    expect(matchMedia).not.toHaveBeenCalled();
  });

  it('keeps fixed-width rows stable as the responsive gutter and row height change', () => {
    const commits = jest.fn();
    const { container } = render(
      <React.Profiler id="row" onRender={commits}>
        <Row responsiveMode="container" gutter={{ xs: 8, sm: 16 }} style={{ width: '100%' }}>
          <Col xs={24} sm={12}>
            A
          </Col>
          <Col xs={24} sm={12}>
            B
          </Col>
        </Row>
      </React.Profiler>,
    );
    const row = container.firstElementChild!;
    resize(container, 586);
    resize(row, 586);
    expect(row).toHaveStyle({ marginInline: '-8px' });
    commits.mockClear();
    resize(row, 586);
    resize(row, 585);
    expect(commits).not.toHaveBeenCalled();
    resize(row, 575.625);
    expect(row).toHaveStyle({ marginInline: '-4px' });
  });

  it('limits expanded rows to the parent content width regardless of the margin side', () => {
    const { container } = render(
      <Row
        responsiveMode="container"
        gutter={{ xs: 8, sm: 16 }}
        style={{ marginInlineStart: 0, marginInlineEnd: -20 }}
      >
        <Col sm={12} md={8} />
      </Row>,
    );
    const row = container.firstElementChild!;
    resize(row, 780);
    resize(container, 760);
    expect(row.firstElementChild).toHaveStyle({ maxWidth: '50%' });
    const { style } = row as HTMLElement;
    expect(Number.parseFloat(style.marginInlineStart)).toBe(0);
    expect(style.marginInlineEnd).toBe('-20px');
    resize(container, 768);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-8');
  });

  it.each([
    { xs: 16, sm: 8 },
    { xs: 8, sm: 16 },
  ])('does not let the responsive gutter determine its own breakpoint (%j)', (gutter) => {
    const { container } = render(
      <div style={{ display: 'flex' }}>
        <div style={{ width: 36 }} />
        <Row responsiveMode="container" gutter={gutter} style={{ flex: 1, width: 'auto' }}>
          <Col xs={24} sm={12} />
        </Row>
      </div>,
    );
    const row = container.querySelector('.ant-row')!;
    resize(row.parentElement!, 600);
    resize(row, 564 + gutter.xs);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-24');
    resize(row, 580 + gutter.xs);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-12');
    resize(row, 564 + gutter.sm);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-24');
    expect(row).toHaveStyle({ marginInline: `${-gutter.xs / 2}px` });
  });

  it('excludes gutter expansion only for auto-sized rows in CSS grid tracks', () => {
    const gutter = { xs: 16, sm: 8 };
    const { container } = render(
      <div style={{ display: 'grid', gridTemplateColumns: '564px 600px' }}>
        <Row responsiveMode="container" gutter={gutter} style={{ minWidth: 0, maxWidth: 'none' }}>
          <Col xs={24} sm={12} />
        </Row>
        <Row responsiveMode="container" gutter={gutter} style={{ width: 580 }}>
          <Col xs={24} sm={12} />
        </Row>
      </div>,
    );
    const [auto, fixed] = container.querySelectorAll('.ant-row');
    resize(container.firstElementChild!, 1164);
    resize(auto, 580);
    resize(fixed, 580);
    expect(auto.firstElementChild).toHaveClass('ant-col-xs-24');
    expect(fixed.firstElementChild).toHaveClass('ant-col-xs-12');
  });

  it('excludes the row padding from the space available for columns', () => {
    const { container } = render(
      <Row responsiveMode="container" gutter={{ xs: 16, sm: 8 }} style={{ padding: 8 }}>
        <Col xs={24} sm={12} />
      </Row>,
    );
    const row = container.firstElementChild!;
    resize(container, 580);
    resize(row, 580);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-24');
    resize(container, 592);
    resize(row, 584);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-12');
  });

  it('ignores display: contents both on mount and when the parent loses its box', () => {
    const { container } = render(
      <div style={{ display: 'contents', width: 700 }}>
        <Row responsiveMode="container" style={{ width: 900 }}>
          <Col xs={24} md={12} />
        </Row>
      </div>,
    );
    const parent = container.firstElementChild as HTMLElement;
    const row = parent.firstElementChild!;
    expect(row.firstElementChild).toHaveClass('ant-col-xs-12');
    parent.style.display = 'block';
    resize(parent, 700);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-24');
    parent.style.display = 'contents';
    resize(parent, 0);
    expect(row.firstElementChild).toHaveClass('ant-col-xs-12');
  });

  it('forwards callback ref cleanup just like a viewport row', () => {
    const supportsCleanup = Number.parseInt(React.version, 10) >= 19;
    const cleanup = jest.fn();
    const ref = jest.fn((node: HTMLDivElement | null) =>
      node && supportsCleanup ? cleanup : undefined,
    );
    const { unmount } = render(<Row responsiveMode="container" ref={ref} />);
    cleanup.mockClear();
    ref.mockClear();
    unmount();
    if (supportsCleanup) {
      expect(cleanup).toHaveBeenCalledTimes(1);
    } else {
      expect(ref).toHaveBeenCalledWith(null);
    }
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
      const { container } = render(
        <Row
          responsiveMode="container"
          align={{ sm: 'middle' }}
          style={{ width: 600, boxSizing: 'border-box', padding: 16 }}
        />,
      );
      const row = container.querySelector<HTMLElement>('.ant-row')!;
      expect(row).not.toHaveClass('ant-row-middle');
      row.style.width = '608px';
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
      <ConfigProvider theme={{ token: { screenMD } }}>
        <Row
          responsiveMode="container"
          style={{ width: 790 }}
          align={{ sm: 'middle', md: 'bottom' }}
        >
          <Col xs={{ flex: 1 }} sm={{ flex: 0 }} md={12} />
        </Row>
      </ConfigProvider>
    );
    const { container, rerender } = render(demo(800));
    const col = container.querySelector('.ant-col')!;
    resize(container.firstElementChild!, 790);
    expect(container.firstElementChild).toHaveClass('ant-row-middle');
    expect(col).toHaveStyle({ '--ant-col-xs-flex': '0 0 auto' });
    rerender(demo(768));
    expect(container.firstElementChild).toHaveClass('ant-row-bottom');
    expect(col).not.toHaveClass('ant-col-xs-flex');
    expect(col).toHaveStyle({ maxWidth: '50%' });
  });

  it('hydrates from the xs layout before measuring the container', () => {
    const demo = (
      <Row responsiveMode="container" gutter={{ xs: 8, sm: 16 }} style={{ width: 700 }}>
        <Col xs={24} sm={12} />
      </Row>
    );
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(demo);
    const row = container.querySelector<HTMLDivElement>('.ant-row')!;
    expect(row.style.marginInline).toBe('-4px');
    const onRecoverableError = jest.fn();
    render(demo, { container, hydrate: true, onRecoverableError });
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(row.style.marginInline).toBe('-8px');
  });
});
