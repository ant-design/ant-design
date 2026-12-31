import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import Layout from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Menu from '../../menu';

const { Header } = Layout;

describe('Layout.Token', () => {
  it('legacy theme should work', () => {
    const { container } = render(
      <ConfigProvider
        theme={{
          components: {
            Layout: {
              colorBgHeader: '#FF0000',
            },
            Menu: {
              // keep this deprecated one
              colorItemBg: '#00FF00',
            },
          },
        }}
      >
        <Layout>
          <Header>
            <Menu
              mode="horizontal"
              defaultSelectedKeys={['2']}
              items={Array.from({ length: 15 }).map((_, index) => {
                const key = index + 1;
                return {
                  key,
                  label: `nav ${key}`,
                };
              })}
            />
          </Header>
        </Layout>
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-layout')).toHaveStyle({
      '--ant-layout-header-bg': '#FF0000',
    });
    expect(container.querySelector('.ant-menu')).toHaveStyle({
      '--ant-menu-item-bg': '#00FF00',
    });
  });

  it('theme should work', () => {
    const { container } = render(
      <ConfigProvider
        theme={{
          components: {
            Layout: {
              headerBg: '#FF0000',
            },
            Menu: {
              itemBg: '#00FF00',
            },
          },
        }}
      >
        <Layout>
          <Header>
            <Menu
              mode="horizontal"
              defaultSelectedKeys={['2']}
              items={Array.from({ length: 15 }).map((_, index) => {
                const key = index + 1;
                return {
                  key,
                  label: `nav ${key}`,
                };
              })}
            />
          </Header>
        </Layout>
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-layout')).toHaveStyle({
      '--ant-layout-header-bg': '#FF0000',
    });
    expect(container.querySelector('.ant-menu')).toHaveStyle({
      '--ant-menu-item-bg': '#00FF00',
    });
  });

  it('lightHeaderBg should work', () => {
    const { container } = render(
      <ConfigProvider theme={{ components: { Layout: { lightHeaderBg: '#FF0000' } } }}>
        <Layout>
          <Header theme="light">Header</Header>
        </Layout>
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-layout')).toHaveStyle({
      '--ant-layout-light-header-bg': '#FF0000',
    });
  });

  it('light Header should use lightHeaderBg as background', () => {
    const cache = createCache();
    render(
      <StyleProvider cache={cache}>
        <Header theme="light">Header</Header>
      </StyleProvider>,
    );

    const styleText = extractStyle(cache, { plain: true });
    expect(styleText).toContain(
      '.ant-layout-header-light{background:var(--ant-layout-light-header-bg);}',
    );
  });
});
