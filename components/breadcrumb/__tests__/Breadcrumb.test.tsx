import React from 'react';

import Breadcrumb from '..';
import type { GetProp } from '../../_util/type';
import { accessibilityTest } from '../../../tests/shared/accessibilityTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render, screen } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import zhCN from '../../locale/zh_CN';
import type { BreadcrumbProps, ItemType } from '../Breadcrumb';

describe('Breadcrumb', () => {
  mountTest(Breadcrumb);
  rtlTest(Breadcrumb);
  accessibilityTest(Breadcrumb);

  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterEach(() => {
    errorSpy.mockReset();
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  it('should support nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Breadcrumb>>();
    const { container } = render(<Breadcrumb ref={ref} items={[{ title: 'Home' }]} />);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-breadcrumb'));
  });

  it('warns on non-Breadcrumb.Item and non-Breadcrumb.Separator children', () => {
    const MyCom: React.FC = () => <div>foo</div>;
    render(
      <Breadcrumb>
        <MyCom />
      </Breadcrumb>,
    );
    expect(errorSpy).toHaveBeenCalledWith(
      "Warning: [antd: Breadcrumb] Only accepts Breadcrumb.Item and Breadcrumb.Separator as it's children",
    );
  });

  it('warns on routes', () => {
    render(
      <Breadcrumb
        routes={[
          {
            breadcrumbName: 'yyy',
          } as any,
        ]}
      />,
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Breadcrumb] `routes` is deprecated. Please use `items` instead.',
    );
  });

  it('should render correct', () => {
    const { asFragment } = render(
      <Breadcrumb
        items={[
          {
            path: '',
            title: <span>xxx</span>,
          },
          {
            title: 'yyy',
          },
        ]}
      />,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('Breadcrumb.Item deprecation warning', () => {
    render(
      <Breadcrumb>
        <Breadcrumb.Item>Location</Breadcrumb.Item>
      </Breadcrumb>,
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Breadcrumb] `Breadcrumb.Item and Breadcrumb.Separator` is deprecated. Please use `items` instead.',
    );
  });

  it('Breadcrumb.separator deprecation warning', () => {
    render(
      <Breadcrumb>
        <Breadcrumb.Separator>:</Breadcrumb.Separator>
      </Breadcrumb>,
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Breadcrumb] `Breadcrumb.Item and Breadcrumb.Separator` is deprecated. Please use `items` instead.',
    );
  });

  // https://github.com/ant-design/ant-design/issues/5015
  it('should allow Breadcrumb.Item is null or undefined', () => {
    const { asFragment } = render(
      <Breadcrumb>
        {null}
        <Breadcrumb.Item>Home</Breadcrumb.Item>
        {undefined}
      </Breadcrumb>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  // https://github.com/ant-design/ant-design/issues/5542
  it('should not display Breadcrumb Item when its children is falsy', () => {
    const { asFragment } = render(
      <Breadcrumb
        items={[
          {} as any,
          {
            title: 'xxx',
          },
          {
            title: 'yyy',
          },
        ]}
      />,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  // https://github.com/ant-design/ant-design/issues/18260
  it('filter React.Fragment', () => {
    const { asFragment } = render(
      <Breadcrumb separator="">
        <Breadcrumb.Item>Location</Breadcrumb.Item>
        <Breadcrumb.Separator>:</Breadcrumb.Separator>
        <>
          <Breadcrumb.Item href="">Application Center</Breadcrumb.Item>
          <Breadcrumb.Separator />
        </>
      </Breadcrumb>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should render a menu', () => {
    const items: ItemType[] = [
      {
        path: 'index',
        title: 'home',
      },
      {
        path: 'first',
        title: 'first',
        menu: {
          items: [
            {
              path: '/general',
              title: 'General',
            },
            {
              path: '/layout',
              title: 'Layout',
            },
            {
              path: '/navigation',
              title: 'Navigation',
            },
          ],
        },
      },
      {
        path: 'second',
        title: 'second',
      },
      {
        path: 'third',
        title: '',
      },
    ];
    const { asFragment } = render(<Breadcrumb items={items} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it.each([
    { item: {}, expectedHref: '/child' },
    { item: { href: '/parent' }, expectedHref: '/parent/child' },
    { item: { path: 'parent' }, expectedHref: '#/parent/child' },
  ])('should render menu path as $expectedHref', ({ item, expectedHref }) => {
    render(
      <Breadcrumb
        items={[
          {
            ...item,
            title: 'Parent',
            menu: { items: [{ path: '/child', title: 'Child' }] },
            dropdownProps: { open: true },
          },
        ]}
      />,
    );

    expect(screen.getByRole('link', { name: 'Child' })).toHaveAttribute('href', expectedHref);
  });

  it('should accept undefined items', () => {
    const { asFragment } = render(<Breadcrumb items={undefined!} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should support custom attribute', () => {
    const { asFragment } = render(
      (
        <Breadcrumb
          items={[
            {
              title: 'xxx',
              'data-custom': 'custom-item',
            },
            {
              title: 'yyy',
            },
          ]}
          data-custom="custom"
        />
      ) as React.ReactElement<any, string | React.JSXElementConstructor<any>>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should support React.Fragment and falsy children', () => {
    const { asFragment } = render(
      <Breadcrumb>
        <>
          <Breadcrumb.Item>yyy</Breadcrumb.Item>
          <Breadcrumb.Item>yyy</Breadcrumb.Item>
        </>
        <Breadcrumb.Item>yyy</Breadcrumb.Item>
        {0}
        {null}
        {undefined}
      </Breadcrumb>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  // https://github.com/ant-design/ant-design/issues/25975
  it('should support Breadcrumb.Item default separator', () => {
    const MockComponent: React.FC = () => (
      <span>
        <Breadcrumb.Item>Mock Node</Breadcrumb.Item>
      </span>
    );
    const { asFragment } = render(
      <Breadcrumb>
        <Breadcrumb.Item>Location</Breadcrumb.Item>
        <MockComponent />
        <Breadcrumb.Item>Application Center</Breadcrumb.Item>
      </Breadcrumb>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should support Breadcrumb.Item customized menu items key', () => {
    const key = 'test-key';
    const { container } = render(
      <Breadcrumb>
        <Breadcrumb.Item dropdownProps={{ open: true }} menu={{ items: [{ key }] }}>
          test-item
        </Breadcrumb.Item>
      </Breadcrumb>,
    );

    const item = container.querySelector<HTMLElement>('.ant-dropdown-menu-item');

    expect(item?.getAttribute('data-menu-id')?.endsWith(key)).toBeTruthy();
  });

  it('should support string `0` and number `0`', () => {
    const { container } = render(
      <Breadcrumb
        items={[
          {
            title: 0,
          },
          {
            title: '0',
          },
        ]}
      />,
    );
    expect(container.querySelectorAll('.ant-breadcrumb-link')[0].textContent).toBe('0');
    expect(container.querySelectorAll('.ant-breadcrumb-link')[1].textContent).toBe('0');
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should not console Error when `overlay` not in props', () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<Breadcrumb items={[{ path: '/', title: 'Test' }]} />);
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('should use `onClick`', async () => {
    const onClick = jest.fn();
    const wrapper = render(<Breadcrumb items={[{ title: 'test', onClick }]} />);
    const item = await wrapper.findByText('test');
    item.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it('should use `className`', async () => {
    const testClassName = 'testClassName';
    const wrapper = render(<Breadcrumb items={[{ title: 'test', className: testClassName }]} />);
    const item = await wrapper.findByText('test');
    expect(item).toHaveClass(testClassName);
  });

  it('should apply `style` to the item link', () => {
    render(
      <>
        <Breadcrumb
          items={[
            { title: 'Text', style: { color: 'rgb(255, 0, 0)' } },
            { title: 'Link', href: '/link', style: { color: 'rgb(0, 255, 0)' } },
          ]}
        />
        <Breadcrumb>
          <Breadcrumb.Item style={{ color: 'rgb(0, 0, 255)' }}>Child</Breadcrumb.Item>
        </Breadcrumb>
      </>,
    );
    expect(screen.getByText('Text')).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    expect(screen.getByRole('link', { name: 'Link' })).toHaveStyle({ color: 'rgb(0, 255, 0)' });
    expect(screen.getByText('Child')).toHaveStyle({ color: 'rgb(0, 0, 255)' });
  });

  it('Breadcrumb.Item menu type', () => {
    expect(<Breadcrumb.Item menu={{ selectable: true }} />).toBeTruthy();
  });

  it('dropdownProps in items should be worked', () => {
    render(
      <Breadcrumb
        items={[
          {
            title: 'test',
            menu: {
              items: [
                {
                  key: '1',
                  label: 'label',
                },
              ],
            },
            dropdownProps: { open: true },
          },
        ]}
      />,
    );
    expect(document.querySelector('.ant-dropdown')).toBeTruthy();
  });

  it('should support custom dropdownIcon', () => {
    render(
      <Breadcrumb
        items={[
          {
            title: 'test',
            menu: {
              items: [
                {
                  key: '1',
                  label: 'label',
                },
              ],
            },
          },
        ]}
        dropdownIcon={<span>foobar</span>}
      />,
    );
    expect(screen.getByText('foobar')).toBeTruthy();
  });

  it('should support custom dropdownIcon in ConfigProvider', () => {
    render(
      <ConfigProvider breadcrumb={{ dropdownIcon: <span>foobar</span> }}>
        <Breadcrumb
          items={[
            {
              title: 'test',
              menu: {
                items: [
                  {
                    key: '1',
                    label: 'label',
                  },
                ],
              },
            },
          ]}
        />
      </ConfigProvider>,
    );
    expect(screen.getByText('foobar')).toBeTruthy();
  });

  it('should prefer custom dropdownIcon prop than ConfigProvider', () => {
    render(
      <ConfigProvider breadcrumb={{ dropdownIcon: <span>foobar</span> }}>
        <Breadcrumb
          items={[
            {
              title: 'test',
              menu: {
                items: [
                  {
                    key: '1',
                    label: 'label',
                  },
                ],
              },
            },
          ]}
          dropdownIcon={<span>bamboo</span>}
        />
      </ConfigProvider>,
    );
    expect(screen.getByText('bamboo')).toBeTruthy();
  });

  it('Breadcrumb params type test', () => {
    interface Params {
      key1?: number;
      key2?: string;
    }
    expect(<Breadcrumb<Params> params={{ key1: 1, key2: 'test' }} />).toBeTruthy();
  });

  it('support classNames and styles', async () => {
    const customClassNames: Required<GetProp<BreadcrumbProps, 'classNames', 'Return'>> = {
      root: 'custom-root',
      item: 'custom-item',
      separator: 'custom-separator',
    };
    const customStyles: Required<GetProp<BreadcrumbProps, 'styles', 'Return'>> = {
      root: { color: 'rgb(255, 0, 0)' },
      item: { color: 'rgb(0, 128, 0)' },
      separator: { color: 'rgb(0, 0, 255)' },
    };
    const { container } = render(
      <Breadcrumb
        styles={customStyles}
        classNames={customClassNames}
        items={[
          {
            href: '',
            title: 'Home',
          },
          {
            href: '',
            title: (
              <>
                <span>Application List</span>
              </>
            ),
          },
          {
            title: 'Application',
          },
        ]}
      />,
    );

    const root = container.querySelector<HTMLElement>('.ant-breadcrumb');
    const item = container.querySelector<HTMLElement>('.custom-item');
    const separator = container.querySelector<HTMLElement>('.ant-breadcrumb-separator');

    expect(root).toHaveClass(customClassNames.root);
    expect(item).toHaveClass(customClassNames.item);
    expect(separator).toHaveClass(customClassNames.separator);

    expect(root).toHaveStyle({ color: customStyles.root.color });
    expect(item).toHaveStyle({ color: customStyles.item.color });
    expect(separator).toHaveStyle({ color: customStyles.separator.color });
  });

  it('supports ConfigProvider separator', () => {
    const { getByText } = render(
      <ConfigProvider breadcrumb={{ separator: '666' }}>
        <Breadcrumb items={[{ title: 'foo' }, { title: 'bar' }]} />
      </ConfigProvider>,
    );
    getByText('666');
  });

  it('supports numeric 0 separator', () => {
    const { container } = render(
      <Breadcrumb separator={0} items={[{ title: 'foo' }, { title: 'bar' }]} />,
    );
    expect(container.querySelector('.ant-breadcrumb-separator')?.textContent).toBe('0');
  });

  it('should label the navigation landmark', () => {
    render(<Breadcrumb items={[{ title: 'foo' }]} />);
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy();
  });

  it('should label the navigation landmark from ConfigProvider locale', () => {
    render(
      <ConfigProvider locale={zhCN}>
        <Breadcrumb items={[{ title: 'foo' }]} />
      </ConfigProvider>,
    );
    expect(screen.getByRole('navigation', { name: '面包屑导航' })).toBeTruthy();
  });

  it('should prefer user aria-label and aria-labelledby on the navigation landmark', () => {
    render(
      <>
        <Breadcrumb aria-label="Custom" items={[{ title: 'foo' }]} />
        <span id="trail">Trail</span>
        <Breadcrumb aria-labelledby="trail" items={[{ title: 'bar' }]} />
      </>,
    );
    expect(screen.getByRole('navigation', { name: 'Custom' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Trail' })).toBeTruthy();
  });

  it('should mark the last item as the current page', () => {
    const { unmount } = render(
      <Breadcrumb
        items={[
          { title: 'Home', href: '/' },
          { title: 'List', href: '/list' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('List');
    expect(screen.getByRole('link', { current: false })).toHaveTextContent('Home');
    unmount();

    render(<Breadcrumb items={[{ title: 'Home' }, { title: 'List' }]} />);
    expect(screen.getByText('Home')).not.toHaveAttribute('aria-current');
    expect(screen.getByText('List')).toHaveAttribute('aria-current', 'page');
  });

  it('should prefer item aria-current over the default', () => {
    render(
      <Breadcrumb
        items={[
          { title: 'Home', 'aria-current': 'location' },
          { title: 'List', 'aria-current': false },
        ]}
      />,
    );
    expect(screen.getByText('Home')).toHaveAttribute('aria-current', 'location');
    expect(screen.getByText('List')).toHaveAttribute('aria-current', 'false');
  });

  it('should not mark the last item when another item is already current', () => {
    const { rerender } = render(
      <Breadcrumb items={[{ title: 'Home', 'aria-current': 'page' }, { title: 'List' }]} />,
    );
    expect(screen.getByText('Home')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('List')).not.toHaveAttribute('aria-current');

    // `'false'` is not a current item, so the default still applies
    rerender(
      <Breadcrumb items={[{ title: 'Home', 'aria-current': 'false' }, { title: 'List' }]} />,
    );
    expect(screen.getByText('List')).toHaveAttribute('aria-current', 'page');
  });

  it('should not change the route passed to itemRender', () => {
    const items = [{ title: 'Home' }, { title: 'List' }];
    const itemRender = jest.fn((route: ItemType) => <span>{route.title}</span>);
    render(<Breadcrumb items={items} itemRender={itemRender} />);
    itemRender.mock.calls.forEach(([route]) => {
      expect(items).toContain(route);
    });
    expect(screen.getByText('List')).not.toHaveAttribute('aria-current');
  });
});
