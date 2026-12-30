import React from 'react';
import { renderToString } from 'react-dom/server';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import ConfigProvider from '..';
import { act, render } from '../../../tests/utils';
import Button from '../../button';
import Card from '../../card';
import Select from '../../select';
import theme from '../../theme';

const Colors = () => {
  const { token } = theme.useToken();
  return (
    <span>
      {token.colorBgContainer}/{token.controlHeight}
    </span>
  );
};

describe('ConfigProvider theme.colorScheme', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    jest.restoreAllMocks();
  });

  it('follows system changes until a fixed scheme takes over', () => {
    const media = Object.assign(new EventTarget(), { matches: false });
    const remove = jest.spyOn(media, 'removeEventListener');
    window.matchMedia = () => media as MediaQueryList;
    const demo = (colorScheme: 'light' | 'dark' | 'system') => (
      <ConfigProvider theme={{ colorScheme, algorithm: theme.compactAlgorithm }}>
        <Colors />
      </ConfigProvider>
    );
    const { container, rerender } = render(demo('system'));
    expect(container.textContent).toBe('#ffffff/28');
    act(() => {
      media.matches = true;
      media.dispatchEvent(new Event('change'));
    });
    expect(container.textContent).toBe('#141414/28');
    expect(theme.getDesignToken({ colorScheme: 'system' }).colorBgContainer).toBe('#141414');
    rerender(demo('light'));
    expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
    expect(container.textContent).toBe('#ffffff/28');
    rerender(demo('dark'));
    expect(container.textContent).toBe('#141414/28');
  });

  it('updates and cleans up legacy media query listeners', () => {
    const listeners = new Set<() => void>();
    const media = {
      matches: false,
      addListener: (notify: () => void) => listeners.add(notify),
      removeListener: (notify: () => void) => listeners.delete(notify),
    };
    window.matchMedia = () => media as unknown as MediaQueryList;
    const { container, unmount } = render(
      <ConfigProvider theme={{ colorScheme: 'system' }}>
        <Colors />
      </ConfigProvider>,
    );
    expect(container.textContent).toBe('#ffffff/32');
    act(() => {
      media.matches = true;
      listeners.forEach((notify) => {
        notify();
      });
    });
    expect(container.textContent).toBe('#141414/32');
    unmount();
    expect(listeners.size).toBe(0);
  });

  it('shares the scheme with nested themes and static tokens, but respects local overrides', () => {
    const { container } = render(
      <ConfigProvider theme={{ colorScheme: 'dark' }}>
        <ConfigProvider theme={{ token: { controlHeight: 40 } }}>
          <Colors />
        </ConfigProvider>
        <ConfigProvider theme={{ colorScheme: 'light' }}>
          <Colors />
        </ConfigProvider>
      </ConfigProvider>,
    );
    expect(theme.getDesignToken({ colorScheme: 'dark' }).colorBgContainer).toBe('#141414');
    expect(container.textContent).toBe('#141414/40#ffffff/32');
  });

  it('provides scoped dark variables before hydration and removes them after hydration', () => {
    const node = (
      <ConfigProvider
        theme={{ colorScheme: 'system', cssVar: { key: 'app', prefix: 'demo' } }}
        csp={{ nonce: 'nonce' }}
      >
        <Button />
      </ConfigProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(node);
    const style = container.querySelector('style')!;
    expect(style.textContent).toContain('@media (prefers-color-scheme: dark)');
    expect(style.nonce).toBe('nonce');
    const button = container.querySelector('button')!;
    expect(button.matches(style.textContent!.split('{')[0])).toBe(true);
    expect(style.textContent).toContain('--demo-color-bg-container:#141414');
    render(node, { container, hydrate: true });
    expect(container.querySelector('style')).toBeNull();
    expect(button).toHaveClass('app');
  });

  it('keeps the card background valid when extracted CSS survives hydration', () => {
    const node = (
      <ConfigProvider
        theme={{
          colorScheme: 'system',
          cssVar: { key: 'hydrated' },
          components: { Card: { algorithm: theme.defaultAlgorithm } },
        }}
      >
        <Card />
      </ConfigProvider>
    );
    const cache = createCache();
    const container = document.createElement('div');
    container.innerHTML = renderToString(<StyleProvider cache={cache}>{node}</StyleProvider>);
    const sheet = document.createElement('style');
    sheet.textContent = extractStyle(cache, { plain: true, types: 'cssVar' });
    document.body.appendChild(container);
    try {
      render(<StyleProvider cache={createCache()}>{node}</StyleProvider>, {
        container,
        hydrate: true,
      });
      // The extracted component styles can arrive after the client has mounted.
      document.head.appendChild(sheet);
      expect(container.querySelector('.ant-card')).toHaveStyle({
        '--ant-color-bg-container': '#ffffff',
      });
    } finally {
      sheet.remove();
      container.remove();
    }
  });

  it('honors explicit light defaults and numeric tokens on the dark first paint', () => {
    const cache = createCache();
    const html = renderToString(
      <StyleProvider cache={cache}>
        <ConfigProvider
          theme={{
            colorScheme: 'system',
            algorithm: (_seed, map) => ({
              ...map!,
              controlHeight: map!.colorBgContainer === '#141414' ? 50 : 30,
              zIndexPopupBase: map!.colorBgContainer === '#141414' ? 2000 : 1000,
              lineHeight: map!.colorBgContainer === '#141414' ? 1.6 : 1.5,
            }),
            components: { Card: { colorBgContainer: '#ffffff' } },
          }}
        >
          <Card />
          <Button />
          <Select />
        </ConfigProvider>
      </StyleProvider>,
    );
    expect(html).toContain('--ant-control-height:50px');
    const css = extractStyle(cache);
    expect(css).toContain('--ant-select-z-index-popup:var(--ant-light,1050) var(--ant-dark,2050)');
    expect(css).toContain(
      '--ant-select-option-line-height:var(--ant-light,1.5) var(--ant-dark,1.6)',
    );
    expect(css).toContain(
      '--ant-color-bg-container:var(--ant-light,#ffffff) var(--ant-dark,#ffffff)',
    );
  });

  it('renders both color schemes for derived component styles without replacing overrides', () => {
    const cache = createCache();
    renderToString(
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ colorScheme: 'system' }}>
          <Button />
          <ConfigProvider theme={{ components: { Button: { colorBgContainer: '#123456' } } }}>
            <Button />
          </ConfigProvider>
          <ConfigProvider
            theme={{ components: { Button: { algorithm: true, colorPrimary: '#ff9900' } } }}
          >
            <Button type="primary" />
          </ConfigProvider>
        </ConfigProvider>
      </StyleProvider>,
    );
    const css = extractStyle(cache);
    expect(css).toContain(
      '--ant-button-default-bg:var(--ant-light,#ffffff) var(--ant-dark,#141414)',
    );
    expect(css).toContain('--ant-button-default-bg:#123456');
    expect(css).toContain('--ant-color-primary:var(--ant-light,#ff9900) var(--ant-dark,#dc8503)');
  });
});
