import React, { useState } from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { UserOutlined } from '@ant-design/icons';
import { renderToString } from 'react-dom/server';

import Layout from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Menu from '../../menu';

const { Sider, Content, Footer, Header } = Layout;

describe('Layout', () => {
  mountTest(Layout);
  mountTest(Content);
  mountTest(Sider);
  mountTest(() => (
    <Layout>
      <Sider breakpoint="xs" />
      <Content />
    </Layout>
  ));

  rtlTest(Layout);
  rtlTest(Content);
  rtlTest(Sider);

  it('detect the sider as children', () => {
    const { container, unmount } = render(
      <Layout>
        <Sider>Sider</Sider>
        <Content>Content</Content>
      </Layout>,
    );
    expect(container.querySelector('.ant-layout')?.className.includes('ant-layout-has-sider')).toBe(
      true,
    );
    unmount();
  });

  it.each([
    [0, 1],
    [1, 0],
  ])('keeps the sider layout until nested siders unmount in order %i, %i', (first, second) => {
    const App: React.FC = () => {
      const [hide1, setHide1] = useState(false);
      const [hide2, setHide2] = useState(false);
      return (
        <Layout>
          <div>
            {hide1 ? null : <Sider>Sider</Sider>}
            {hide2 ? null : <Sider>Sider</Sider>}
          </div>
          <Content>
            <button onClick={() => setHide1(true)} type="button">
              hide sider 1
            </button>
            <button onClick={() => setHide2(true)} type="button">
              hide sider 2
            </button>
          </Content>
        </Layout>
      );
    };
    const { container } = render(<App />);
    expect(container.querySelector('.ant-layout')?.className.includes('ant-layout-has-sider')).toBe(
      true,
    );
    fireEvent.click(container.querySelectorAll<HTMLButtonElement>('button')[first]);
    expect(container.querySelector('.ant-layout')?.className.includes('ant-layout-has-sider')).toBe(
      true,
    );
    fireEvent.click(container.querySelectorAll<HTMLButtonElement>('button')[second]);
    expect(container.querySelector('.ant-layout')?.className.includes('ant-layout-has-sider')).toBe(
      false,
    );
  });

  it('detect the sider inside the children', async () => {
    const { container } = render(
      <Layout>
        <div>
          <Sider>Sider</Sider>
        </div>
        <Content>Content</Content>
      </Layout>,
    );
    expect(container.querySelector('.ant-layout')?.className.includes('ant-layout-has-sider')).toBe(
      true,
    );
  });

  it('detect ant-layout-sider-has-trigger class in sider when ant-layout-sider-trigger div tag exists', async () => {
    const { container } = render(
      <Layout>
        <div>
          <Sider collapsible>Sider</Sider>
        </div>
        <Content>Content</Content>
      </Layout>,
    );
    expect(
      container
        .querySelector('.ant-layout-sider')
        ?.className.includes('ant-layout-sider-has-trigger'),
    ).toBe(true);
  });

  it('should have 50% width of sidebar', async () => {
    const { container } = render(
      <Layout>
        <div>
          <Sider width="50%">Sider</Sider>
        </div>
        <Content>Content</Content>
      </Layout>,
    );
    expect(container.querySelector<HTMLElement>('.ant-layout-sider')).toHaveStyle({
      width: '50%',
      flex: '0 0 50%',
    });
  });

  describe('zeroWidth', () => {
    it('detect ant-layout-sider-zero-width class in sider when its width is 0%', async () => {
      const { container } = render(
        <Layout>
          <div>
            <Sider width="0%">Sider</Sider>
          </div>
          <Content>Content</Content>
        </Layout>,
      );
      expect(
        container
          .querySelector('.ant-layout-sider')
          ?.className.includes('ant-layout-sider-zero-width'),
      ).toBe(true);
    });

    describe('should collapsible', () => {
      it('should toggle with keyboard interaction', () => {
        const { container } = render(
          <Layout>
            <Sider collapsible collapsedWidth="0">
              Sider
            </Sider>
            <Content>Content</Content>
          </Layout>,
        );

        const trigger = container.querySelector('.ant-layout-sider-zero-width-trigger')!;

        expect(trigger).toHaveAttribute('role', 'button');
        expect(trigger).toHaveAttribute('tabindex', '0');

        fireEvent.keyDown(trigger, { key: 'Enter' });
        expect(container.querySelector('.ant-layout-sider-collapsed')).toBeTruthy();

        fireEvent.keyDown(trigger, { key: ' ' });
        expect(container.querySelector('.ant-layout-sider-collapsed')).toBeFalsy();
      });

      it('uncontrolled', () => {
        const onCollapse = jest.fn();

        const { container } = render(
          <Layout>
            <Sider collapsible breakpoint="lg" collapsedWidth="0" onCollapse={onCollapse}>
              Sider
            </Sider>
            <Content>Content</Content>
          </Layout>,
        );

        onCollapse.mockReset();
        fireEvent.click(container.querySelector('.ant-layout-sider-zero-width-trigger')!);
        expect(onCollapse).toHaveBeenCalledTimes(1);
      });

      it('treats undefined collapsed as uncontrolled', () => {
        const onCollapse = jest.fn();
        const { container } = render(
          <Sider collapsible collapsed={undefined} onCollapse={onCollapse}>
            Sider
          </Sider>,
        );

        fireEvent.click(container.querySelector('.ant-layout-sider-trigger')!);

        expect(container.querySelector('.ant-layout-sider')).toHaveClass(
          'ant-layout-sider-collapsed',
        );
        expect(onCollapse).toHaveBeenCalledWith(true, 'clickTrigger');
      });

      it('controlled', () => {
        const Demo: React.FC = () => {
          const [collapsed, setCollapsed] = React.useState(true);

          return (
            <Layout>
              <Sider
                collapsed={collapsed}
                collapsible
                breakpoint="lg"
                collapsedWidth="0"
                onCollapse={setCollapsed}
              >
                Sider
              </Sider>
              <Content>Content</Content>
            </Layout>
          );
        };

        const { container } = render(<Demo />);
        expect(container.querySelector('.ant-layout-sider-collapsed')).toBeTruthy();
        fireEvent.click(container.querySelector('.ant-layout-sider-zero-width-trigger')!);
        expect(container.querySelector('.ant-layout-sider-collapsed')).toBeFalsy();
      });
    });
  });

  it('should toggle with keyboard interaction', () => {
    const { container } = render(
      <Layout>
        <Sider collapsible>Sider</Sider>
        <Content>Content</Content>
      </Layout>,
    );

    const trigger = container.querySelector('.ant-layout-sider-trigger')!;

    expect(trigger).toHaveAttribute('role', 'button');
    expect(trigger).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(container.querySelector('.ant-layout-sider-collapsed')).toBeTruthy();

    fireEvent.keyDown(trigger, { key: ' ' });
    expect(container.querySelector('.ant-layout-sider-collapsed')).toBeFalsy();
  });

  it('detect ant-layout-sider-dark as default theme', async () => {
    const { container } = render(<Sider>Sider</Sider>);
    expect(
      container.querySelector('.ant-layout-sider')?.className.includes('ant-layout-sider-dark'),
    ).toBe(true);
  });

  it('detect ant-layout-sider-light when set light theme', async () => {
    const { container } = render(<Sider theme="light">Sider</Sider>);
    expect(
      container.querySelector('.ant-layout-sider')?.className.includes('ant-layout-sider-light'),
    ).toBe(true);
  });

  it('renders string width correctly', () => {
    const { asFragment } = render(<Sider width="200">Sider</Sider>);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should be controlled by collapsed', () => {
    const { asFragment, rerender } = render(<Sider>Sider</Sider>);
    expect(asFragment().firstChild).toMatchSnapshot();
    rerender(<Sider collapsed>Sider</Sider>);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should customize root and body with semantic classNames and styles', () => {
    const { container } = render(
      <Sider
        classNames={{ root: 'custom-sider-root', body: 'custom-sider-body' }}
        styles={{
          root: { backgroundColor: 'rgb(1, 2, 3)' },
          body: { display: 'flex', flexDirection: 'column' },
        }}
      >
        Sider
      </Sider>,
    );
    const sider = container.querySelector<HTMLElement>('.ant-layout-sider')!;
    const body = container.querySelector<HTMLElement>('.ant-layout-sider-children')!;

    expect(sider).toHaveClass('custom-sider-root');
    expect(sider).toHaveStyle({ backgroundColor: 'rgb(1, 2, 3)' });
    expect(sider).not.toHaveClass('custom-sider-body');
    expect(body).toHaveClass('custom-sider-body');
    expect(body).toHaveStyle({
      display: 'flex',
      flexDirection: 'column',
    });
  });

  it('should pass merged state to semantic classNames and styles callbacks', () => {
    const { container } = render(
      <Sider
        collapsible
        classNames={({ props }) => ({
          body: props.collapsed ? 'body-collapsed' : 'body-expanded',
        })}
        styles={({ props }) => ({
          body: { opacity: props.collapsed ? 0.5 : 1 },
        })}
      >
        Sider
      </Sider>,
    );
    const body = container.querySelector<HTMLElement>('.ant-layout-sider-children')!;
    const trigger = container.querySelector<HTMLElement>('.ant-layout-sider-trigger')!;

    expect(body).toHaveClass('body-expanded');
    expect(body).toHaveStyle({ opacity: '1' });

    fireEvent.click(trigger);

    expect(body).toHaveClass('body-collapsed');
    expect(body).toHaveStyle({ opacity: '0.5' });
  });

  it('should not add ant-layout-has-sider when `hasSider` is `false`', () => {
    const { container } = render(
      <Layout hasSider={false}>
        <Sider>Sider</Sider>
      </Layout>,
    );
    expect(container.querySelector('.ant-layout')?.className.includes('ant-layout-has-sider')).toBe(
      false,
    );
  });

  it('render correct with Tooltip', () => {
    jest.useFakeTimers();
    const { container, rerender } = render(
      <Sider collapsible collapsed={false}>
        <Menu mode="inline">
          <Menu.Item key="1">
            <UserOutlined />
            <span>Light</span>
          </Menu.Item>
        </Menu>
      </Sider>,
    );

    fireEvent.mouseEnter(container.querySelector('.ant-menu-item')!);
    act(() => {
      jest.runAllTimers();
    });
    expect(container.querySelector('.ant-tooltip-container')).toBeFalsy();
    rerender(
      <Sider collapsible collapsed>
        <Menu mode="inline">
          <Menu.Item key="1">
            <UserOutlined />
            <span>Light</span>
          </Menu.Item>
        </Menu>
      </Sider>,
    );
    fireEvent.mouseEnter(container.querySelector('.ant-menu-item')!);
    act(() => {
      jest.runAllTimers();
    });
    expect(container.querySelector('.ant-tooltip-container')).toBeTruthy();

    jest.useRealTimers();
  });

  // https://github.com/ant-design/ant-design/issues/55603
  it('Header used standalone should apply cssVar class', () => {
    const { container } = render(
      <ConfigProvider theme={{ cssVar: { key: 'foo' } }}>
        <Header className="standalone-header">Header</Header>
      </ConfigProvider>,
    );

    const header = container.querySelector('.standalone-header')!;
    expect(header).toHaveClass('foo');
  });

  // https://github.com/ant-design/ant-design/issues/59696
  it.each([
    ['Header', Header],
    ['Content', Content],
    ['Footer', Footer],
  ] as const)('%s should apply rootClassName', (_, Component) => {
    const { container } = render(<Component rootClassName="custom-root" />);

    expect(container.firstChild).toHaveClass('custom-root');
    expect(container.firstChild).not.toHaveAttribute('rootClassName');
  });
});

describe('Sider', () => {
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterEach(() => {
    errorSpy.mockReset();
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  it('should trigger onBreakpoint', async () => {
    const onBreakpoint = jest.fn();

    render(
      <Sider breakpoint="md" onBreakpoint={onBreakpoint}>
        Sider
      </Sider>,
    );
    expect(onBreakpoint).toHaveBeenCalledWith(true);
  });

  it('should controlled collapse work when using with Layout.Sider', () => {
    const Demo = () => {
      const [collapsed, setCollapsed] = useState(false);

      const toggleCollapsed = () => {
        setCollapsed(!collapsed);
      };

      return (
        <Layout style={{ minHeight: '100vh' }}>
          <Layout.Sider collapsed={collapsed}>
            <button type="button" onClick={toggleCollapsed}>
              "trigger"
            </button>
            <Menu
              theme="dark"
              inlineCollapsed={collapsed}
              defaultSelectedKeys={['1']}
              mode="inline"
            >
              <Menu.SubMenu key="sub1" icon={<UserOutlined />} title="User">
                <Menu.Item key="3">Tom</Menu.Item>
                <Menu.Item key="4">Bill</Menu.Item>
                <Menu.Item key="5">Alex</Menu.Item>
              </Menu.SubMenu>
            </Menu>
          </Layout.Sider>
        </Layout>
      );
    };

    const { getByRole, queryByRole } = render(<Demo />);

    const menu = queryByRole('menu');
    expect(menu).toHaveClass('ant-menu-inline');

    const button = getByRole('button');
    fireEvent.click(button);

    act(() => {
      jest.runAllTimers();
    });

    expect(menu).toHaveClass('ant-menu-inline-collapsed');

    fireEvent.click(button);

    expect(menu).not.toHaveClass('ant-menu-inline-collapsed');
  });

  it('zeroWidthTriggerStyle should work', () => {
    const { container } = render(
      <Sider collapsedWidth={0} collapsible zeroWidthTriggerStyle={{ background: '#F96' }}>
        <Menu theme="dark" mode="inline" defaultSelectedKeys={['1']}>
          <Menu.Item key="1">
            <UserOutlined />
            <span>nav 1</span>
          </Menu.Item>
        </Menu>
      </Sider>,
    );
    expect(
      container.querySelector<HTMLDivElement>('.ant-layout-sider-zero-width-trigger')?.style
        .background,
    ).toBe('rgb(255, 153, 102)');
  });

  it('zero width trigger should round and outline the side away from the sider', () => {
    const cache = createCache();
    render(
      <StyleProvider cache={cache}>
        <Sider collapsedWidth={0} collapsible reverseArrow theme="light" />
      </StyleProvider>,
    );
    const css = extractStyle(cache, { plain: true });
    const getRule = (selector: string) => css.split(`${selector}{`)[1].split('}')[0];

    const trigger = getRule('.ant-layout-sider .ant-layout-sider-zero-width-trigger');
    expect(trigger).toContain('border-start-end-radius:');
    expect(trigger).toContain('border-end-end-radius:');

    const rightTrigger = getRule('.ant-layout-sider .ant-layout-sider-zero-width-trigger-right');
    expect(rightTrigger).toContain('border-start-start-radius:');
    expect(rightTrigger).toContain('border-end-start-radius:');

    const lightRightTrigger = getRule(
      '.ant-layout-sider-light .ant-layout-sider-zero-width-trigger-right',
    );
    expect(lightRightTrigger).toContain('border-inline-end:0');
  });

  it('should be able to customize zero width trigger by trigger prop', () => {
    const { container } = render(
      <Sider collapsedWidth={0} collapsible trigger={<span className="my-trigger" />}>
        <Menu theme="dark" mode="inline" defaultSelectedKeys={['1']}>
          <Menu.Item key="1">
            <UserOutlined />
            <span>nav 1</span>
          </Menu.Item>
        </Menu>
      </Sider>,
    );
    expect(
      container.querySelector('.ant-layout-sider-zero-width-trigger')?.querySelector('.my-trigger'),
    ).toBeTruthy();
  });

  (['Layout', 'Header', 'Footer', 'Sider'] as const).forEach((tag) => {
    const ComponentMap = { Layout, Header, Footer, Sider };

    it(`should get ${tag} element from ref`, () => {
      const ref = React.createRef<HTMLDivElement>();
      const onSelect = jest.fn();
      const Component = ComponentMap[tag];
      render(
        <Component onSelect={onSelect} ref={ref}>
          {tag}
        </Component>,
      );
      expect(ref.current instanceof HTMLElement).toBe(true);
    });
  });

  it('auto check hasSider', () => {
    const htmlContent = renderToString(
      <Layout>
        <div />
        <Sider />
        <div />
      </Layout>,
    );

    expect(htmlContent).toContain('ant-layout-has-sider');
  });
});
