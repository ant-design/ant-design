import React, { useEffect } from 'react';

import ConfigProvider from '..';
import { Button, InputNumber, Select, Space } from '../..';
import { render, waitFakeTimer } from '../../../tests/utils';
import Modal from '../../modal';
import theme from '../../theme';
import type { GlobalToken } from '../../theme/internal';
import { useToken } from '../../theme/internal';

const { defaultAlgorithm, darkAlgorithm, compactAlgorithm } = theme;

describe('ConfigProvider.Theme', () => {
  it('ConfigProvider.config should work', async () => {
    jest.useFakeTimers();

    ConfigProvider.config({
      theme: {
        token: {
          colorPrimary: '#00B96B',
        },
      },
    });

    const Demo: React.FC = () => {
      useEffect(() => {
        Modal.confirm({ title: 'Hello World!' });
      }, []);
      return null;
    };

    render(<Demo />);

    await waitFakeTimer();

    expect(document.querySelector('.ant-modal-css-var')).toHaveStyle({
      '--ant-color-primary': '#00b96b',
    });
  });

  it('algorithm should work', () => {
    let tokenRef: Partial<GlobalToken> = {};
    const Demo = () => {
      const [, token] = useToken();
      tokenRef = token;
      return null;
    };
    render(
      <ConfigProvider theme={{ token: { colorPrimary: '#1677ff' }, algorithm: darkAlgorithm }}>
        <Demo />
      </ConfigProvider>,
    );
    expect(tokenRef?.colorPrimaryText).toBe('#1668dc');
  });

  it('compactAlgorithm should work', () => {
    let tokenRef: Partial<GlobalToken> = {};
    const Demo = () => {
      const [, token] = useToken();
      tokenRef = token;
      return null;
    };
    render(
      <ConfigProvider theme={{ algorithm: compactAlgorithm }}>
        <Demo />
      </ConfigProvider>,
    );
    expect(tokenRef).toEqual(
      expect.objectContaining({
        sizeXXL: 48,
        sizeXL: 32,
        sizeLG: 16,
        sizeMD: 16,
        sizeMS: 12,
        size: 8,
        sizeSM: 8,
        sizeXS: 4,
        sizeXXS: 4,
        controlHeight: 28,
        controlHeightSM: 21,
      }),
    );
  });

  it('should support algorithm array', () => {
    let tokenRef: Partial<GlobalToken> = {};
    const Demo = () => {
      const [, token] = useToken();
      tokenRef = token;
      return null;
    };
    render(
      <ConfigProvider
        theme={{ token: { colorPrimary: '#1677ff' }, algorithm: [defaultAlgorithm, darkAlgorithm] }}
      >
        <Demo />
      </ConfigProvider>,
    );
    expect(tokenRef?.colorPrimaryText).toBe('#1668dc');
  });

  it('overriding component token should work', () => {
    render(
      <ConfigProvider theme={{ components: { InputNumber: { handleWidth: 50.1234 } } }}>
        <InputNumber />
      </ConfigProvider>,
    );
    const dynamicStyles = Array.from(
      document.querySelectorAll<HTMLStyleElement>('style[data-css-hash]'),
    ).map((item) => item?.innerHTML ?? '');
    expect(
      dynamicStyles.some(
        (style) => style.includes('.ant-input-number') && style.includes('width:50.1234px'),
      ),
    ).toBeTruthy();
  });

  it('should support Addon component token', () => {
    const { container } = render(
      <ConfigProvider theme={{ components: { Addon: { colorText: '#0000FF', algorithm: true } } }}>
        <Space.Compact>
          <Space.Addon className="test-addon">Addon Content</Space.Addon>
        </Space.Compact>
      </ConfigProvider>,
    );

    const addon = container.querySelector('.test-addon')!;
    expect(addon).toHaveStyle({
      '--ant-color-text': '#0000FF',
    });
  });

  it('hashed should be true if not changed', () => {
    let hashId = 'hashId';

    theme.defaultConfig.hashed = true;

    const Demo = () => {
      const [, , hash] = useToken();
      hashId = hash;
      return null;
    };

    render(
      <ConfigProvider theme={{ components: { InputNumber: { handleWidth: 50.1234 } } }}>
        <Demo />
      </ConfigProvider>,
    );

    expect(hashId).not.toBe('');

    theme.defaultConfig.hashed = false;
  });

  it('The order does not affect the result', () => {
    const tokens: Record<'a' | 'b', Partial<GlobalToken>> = {
      a: {},
      b: {},
    };
    const Token: React.FC<{ type: 'a' | 'b' }> = ({ type }) => {
      const [, token] = useToken();
      tokens[type] = token;
      return null;
    };
    render(
      <>
        <ConfigProvider theme={{ algorithm: [darkAlgorithm, compactAlgorithm] }}>
          <Token type="a" />
        </ConfigProvider>
        <ConfigProvider theme={{ algorithm: [compactAlgorithm, darkAlgorithm] }}>
          <Token type="b" />
        </ConfigProvider>
      </>,
    );
    expect(tokens.a).toMatchObject(tokens.b);
  });

  it('theme separated should work', () => {
    let tokenRef: Partial<GlobalToken> = {};
    const Demo = () => {
      const [, token] = useToken();
      tokenRef = token;
      return null;
    };
    render(
      <ConfigProvider theme={{ token: { colorPrimary: '#1677ff' } }}>
        <ConfigProvider theme={{ inherit: false }}>
          <Demo />
        </ConfigProvider>
      </ConfigProvider>,
    );
    expect(tokenRef?.colorPrimaryText).toBe('#1677ff');
  });

  it('theme inherit should not affect hashed and cssVar', () => {
    let hashId = 'hashId';
    let cssVar: any;

    const Demo = () => {
      const [, , hash, , cssVarConfig] = useToken();
      hashId = hash;
      cssVar = cssVarConfig;
      return null;
    };

    render(
      <ConfigProvider theme={{ hashed: true }}>
        <ConfigProvider theme={{ inherit: false }}>
          <Demo />
        </ConfigProvider>
      </ConfigProvider>,
    );

    expect(hashId).toBeTruthy();
    expect(cssVar).toBeTruthy();
  });

  describe('cssVar', () => {
    const expectButtonCssVars = (
      button: HTMLButtonElement,
      tokenPrefix: string,
      buttonPrefix = tokenPrefix,
    ) => {
      const shadowToken = `--${tokenPrefix}-button-default-shadow`;
      const radiusToken = `--${tokenPrefix}-border-radius`;
      const shadow = '0 0 1px #123456';
      const radius = '13px';

      // Override the source tokens so resolved styles also verify the variable references.
      button.style.setProperty(shadowToken, shadow);
      button.style.setProperty(radiusToken, radius);
      const style = getComputedStyle(button);

      expect([`var(${shadowToken})`, shadow]).toContain(
        style.getPropertyValue(`--${buttonPrefix}-btn-shadow`),
      );
      expect([`var(${radiusToken})`, radius]).toContain(style.borderRadius);
    };

    it('should work', () => {
      const { container } = render(
        <ConfigProvider theme={{ cssVar: { key: 'foo' } }}>
          <Button>Button</Button>
        </ConfigProvider>,
      );

      const button = container.querySelector('button')!;

      expect(button).toHaveClass('foo');
      expect(button).toHaveStyle({ '--ant-color-text': 'rgba(0,0,0,0.88)' });
      expectButtonCssVars(button, 'ant');
    });

    it('prefix', () => {
      const { container } = render(
        <>
          <ConfigProvider theme={{ cssVar: { key: 'foo' }, hashed: true }}>
            <Button className="button-foo">Button</Button>
          </ConfigProvider>
          <ConfigProvider theme={{ cssVar: { key: 'bar', prefix: 'bar' }, hashed: true }}>
            <Button className="button-bar">Button</Button>
          </ConfigProvider>
        </>,
      );

      const fooBtn = container.querySelector<HTMLButtonElement>('.button-foo')!;
      const barBtn = container.querySelector<HTMLButtonElement>('.button-bar')!;

      expect(fooBtn).toHaveClass('foo');
      expect(fooBtn).toHaveStyle({ '--ant-color-text': 'rgba(0,0,0,0.88)' });
      expectButtonCssVars(fooBtn, 'ant');

      expect(barBtn).toHaveClass('bar');
      expect(barBtn).toHaveStyle({ '--bar-color-text': 'rgba(0,0,0,0.88)' });
      expectButtonCssVars(barBtn, 'bar', 'ant');
    });

    it('prefix follow prefixCls by default', () => {
      const { container } = render(
        <>
          <ConfigProvider prefixCls="ak">
            <Button className="button-ak">Button</Button>
          </ConfigProvider>
          <ConfigProvider prefixCls="foo" theme={{ cssVar: { key: 'foo' }, hashed: true }}>
            <Button className="button-foo">Button</Button>
          </ConfigProvider>
          <ConfigProvider prefixCls="bar">
            <ConfigProvider theme={{ cssVar: { key: 'bar' }, hashed: true }}>
              <Button className="button-bar">Button</Button>
            </ConfigProvider>
          </ConfigProvider>
          <ConfigProvider prefixCls="apple">
            <ConfigProvider prefixCls="banana" theme={{ cssVar: { key: 'banana' }, hashed: true }}>
              <Button className="button-banana">Button</Button>
            </ConfigProvider>
          </ConfigProvider>
          <ConfigProvider
            prefixCls="apple"
            theme={{ cssVar: { key: 'apple', prefix: 'cat' }, hashed: true }}
          >
            <Button className="button-cat">Button</Button>
          </ConfigProvider>
        </>,
      );

      const akBtn = container.querySelector<HTMLButtonElement>('.button-ak')!;
      expect(akBtn).toHaveClass('css-var-root');
      expectButtonCssVars(akBtn, 'ak');
      expect(
        Array.from(document.querySelectorAll('style[data-css-hash]')).some(({ innerHTML }) =>
          innerHTML.includes('--ak-color-text'),
        ),
      ).toBeTruthy();

      const fooBtn = container.querySelector<HTMLButtonElement>('.button-foo')!;
      expect(fooBtn).toHaveClass('foo');
      expect(fooBtn).toHaveStyle({ '--foo-color-text': 'rgba(0,0,0,0.88)' });
      expectButtonCssVars(fooBtn, 'foo');

      const barBtn = container.querySelector<HTMLButtonElement>('.button-bar')!;
      expect(barBtn).toHaveClass('bar');
      expect(barBtn).toHaveStyle({ '--bar-color-text': 'rgba(0,0,0,0.88)' });
      expectButtonCssVars(barBtn, 'bar');

      const bananaBtn = container.querySelector<HTMLButtonElement>('.button-banana')!;
      expect(bananaBtn).toHaveClass('banana');
      expect(bananaBtn).toHaveStyle({ '--banana-color-text': 'rgba(0,0,0,0.88)' });
      expectButtonCssVars(bananaBtn, 'banana');

      const catBtn = container.querySelector<HTMLButtonElement>('.button-cat')!;
      expect(catBtn).toHaveClass('apple');
      expect(catBtn).toHaveStyle({ '--cat-color-text': 'rgba(0,0,0,0.88)' });
      expectButtonCssVars(catBtn, 'cat', 'apple');
    });

    it('component token should work', () => {
      const { container } = render(
        <ConfigProvider
          theme={{
            cssVar: { key: 'foo' },
            hashed: true,
            components: { Select: { colorPrimary: '#1890ff', optionSelectedColor: '#000' } },
          }}
        >
          <Select className="select-foo" />
        </ConfigProvider>,
      );

      const select = container.querySelector('.select-foo')!;
      expect(select).toHaveStyle({
        '--ant-color-primary': '#1890ff',
        '--ant-select-option-selected-color': '#000',
        '--ant-select-option-selected-font-weight': '600',
        '--ant-select-z-index-popup': '1050',
      });
    });
  });

  describe('theme token validation warning', () => {
    it('warns in development when theme.token values have invalid types', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <ConfigProvider
          theme={{
            token: {
              controlHeight: '40px' as any,
              fontSize: '16px' as any,
              wireframe: 'true' as any,
            },
          }}
        >
          <Button>Button</Button>
        </ConfigProvider>,
      );

      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: ConfigProvider] Invalid type for `theme.token.controlHeight`: expected number, got string.',
      );
      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: ConfigProvider] Invalid type for `theme.token.fontSize`: expected number, got string.',
      );
      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: ConfigProvider] Invalid type for `theme.token.wireframe`: expected boolean, got string.',
      );

      errorSpy.mockRestore();
    });

    it('warns when a numeric seed token is NaN or null', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <ConfigProvider
          theme={{
            token: {
              borderRadius: Number.NaN,
              sizeUnit: null as any,
            },
          }}
        >
          <Button>Button</Button>
        </ConfigProvider>,
      );

      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: ConfigProvider] Invalid type for `theme.token.borderRadius`: expected number, got NaN.',
      );
      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: ConfigProvider] Invalid type for `theme.token.sizeUnit`: expected number, got null.',
      );

      errorSpy.mockRestore();
    });

    it('does not warn for valid seed tokens, undefined values, or custom alias keys', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <ConfigProvider
          theme={{
            token: {
              controlHeight: 40,
              colorPrimary: '#1677ff',
              wireframe: true,
              fontSize: undefined,
              customToken: 'anything',
            } as any,
          }}
        >
          <Button>Button</Button>
        </ConfigProvider>,
      );

      expect(errorSpy).not.toHaveBeenCalled();

      errorSpy.mockRestore();
    });

    it('does not warn in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      try {
        render(
          <ConfigProvider
            theme={{
              token: {
                controlHeight: '40px' as any,
              },
            }}
          >
            <Button>Button</Button>
          </ConfigProvider>,
        );

        expect(errorSpy).not.toHaveBeenCalled();
      } finally {
        process.env.NODE_ENV = originalEnv;
        errorSpy.mockRestore();
      }
    });
  });
});
