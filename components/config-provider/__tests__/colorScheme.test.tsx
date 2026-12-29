import React from 'react';
import { renderToString } from 'react-dom/server';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import ConfigProvider from '..';
import { act, render } from '../../../tests/utils';
import Button from '../../button';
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
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('follows system changes until a fixed scheme takes over', () => {
    const media = Object.assign(new EventTarget(), { matches: false });
    const remove = jest.spyOn(media, 'removeEventListener');
    jest.spyOn(window, 'matchMedia').mockReturnValue(media as MediaQueryList);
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
        <Colors />
      </ConfigProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(node);
    const style = container.querySelector('style')!;
    expect(style.textContent).toContain('@media (prefers-color-scheme: dark)');
    expect(style.nonce).toBe('nonce');
    expect(style.textContent).toContain('.app{');
    expect(style.textContent).toContain('--demo-color-bg-container:#141414');
    render(node, { container, hydrate: true });
    expect(container.querySelector('style')).toBeNull();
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
