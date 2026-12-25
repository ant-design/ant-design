import React from 'react';

import type { ListGridType, ListProps } from '..';
import List from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

describe('List', () => {
  mountTest(List);
  mountTest(List.Item);

  rtlTest(List);
  rtlTest(List.Item);

  it('locale not passed to internal div', async () => {
    const locale = { emptyText: 'Custom text' };
    const renderItem: ListProps<any>['renderItem'] = (item) => <List.Item>{item}</List.Item>;
    const dataSource: ListProps<any>['dataSource'] = [];

    const { container } = render(
      <List renderItem={renderItem} dataSource={dataSource} locale={locale} />,
    );
    expect(container.querySelector('div.ant-list')?.getAttribute('locale')).toBe(null);
  });

  it('should apply the componentSize of ConfigProvider', () => {
    const { container } = render(
      <>
        <ConfigProvider componentSize="small">
          <List />,
        </ConfigProvider>
        <ConfigProvider componentSize="large">
          <List />,
        </ConfigProvider>
      </>,
    );

    expect(container.querySelector('.ant-list-sm')).toBeTruthy();
    expect(container.querySelector('.ant-list-lg')).toBeTruthy();
  });

  it('ref should be able to get List id passe to internal div', async () => {
    const renderItem: ListProps<any>['renderItem'] = (item) => <List.Item>{item}</List.Item>;
    const dataSource: ListProps<any>['dataSource'] = [];
    const ref = React.createRef<HTMLDivElement>();
    const id = 'list-1';
    render(<List ref={ref} id={id} renderItem={renderItem} dataSource={dataSource} />);

    expect(ref.current?.id).toBe(id);
  });

  it('should render numeric zero header and footer and remove them for empty values', () => {
    const { container, rerender } = render(
      <List
        header={0}
        footer={0}
        dataSource={[0]}
        renderItem={(item) => <List.Item>{item}</List.Item>}
      />,
    );

    expect(container.querySelector('.ant-list-header')?.textContent).toBe('0');
    expect(container.querySelector('.ant-list-footer')?.textContent).toBe('0');
    expect(container.querySelector('.ant-list')).toHaveClass('ant-list-something-after-last-item');

    rerender(
      <List
        header={true}
        footer={null}
        dataSource={[0]}
        renderItem={(item) => <List.Item>{item}</List.Item>}
      />,
    );

    expect(container.querySelector('.ant-list-header')).toBeTruthy();
    expect(container.querySelector('.ant-list-header')).toBeEmptyDOMElement();
    expect(container.querySelector('.ant-list-footer')).toBeNull();
    expect(container.querySelector('.ant-list')).not.toHaveClass(
      'ant-list-something-after-last-item',
    );
  });
});

describe('List responsive grid', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mockViewport = (initialWidth: number) => {
    let width = initialWidth;
    const listeners: { media: string; listener: (event: MediaQueryListEvent) => void }[] = [];
    const matches = (media: string) => {
      const min = media.match(/min-width:\s*([\d.]+)px/);
      const max = media.match(/max-width:\s*([\d.]+)px/);
      return (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]));
    };
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (media) =>
        ({
          media,
          onchange: null,
          get matches() {
            return matches(media);
          },
          addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
            listeners.push({ media, listener });
          },
          removeEventListener: jest.fn(),
          addListener: jest.fn(),
          removeListener: jest.fn(),
          dispatchEvent: jest.fn(),
        }) as MediaQueryList,
    );
    return (nextWidth: number) => {
      width = nextWidth;
      act(() => {
        listeners.forEach(({ media, listener }) => {
          listener({ media, matches: matches(media) } as MediaQueryListEvent);
        });
      });
    };
  };

  const renderGrid = (grid: ListGridType) => (
    <List
      grid={grid}
      dataSource={['a', 'b']}
      renderItem={(item) => <List.Item>{item}</List.Item>}
    />
  );
  const expectWidth = (container: HTMLElement, width: string) => {
    const items = container.querySelectorAll<HTMLElement>('.ant-row > div');
    expect(items).toHaveLength(2);
    items.forEach((item) => {
      expect(item).toHaveStyle({ width, maxWidth: width });
    });
  };

  it.each<[string, number, ListGridType, string]>([
    ['uses a configured sm breakpoint', 600, { xs: 1, sm: 2 }, '50%'],
    ['inherits sm on a larger viewport', 1000, { xs: 1, sm: 2 }, '50%'],
    ['prefers matched responsive columns to the default', 1000, { column: 4, sm: 2 }, '50%'],
    ['inherits md on an xl viewport', 1400, { xs: 1, md: 2 }, '50%'],
    ['prefers an explicitly configured larger breakpoint', 1000, { sm: 2, lg: 4 }, '25%'],
    ['keeps a static column count', 1000, { column: 4 }, '25%'],
  ])('%s', (_name, width, grid, expectedWidth) => {
    mockViewport(width);
    const { container } = render(renderGrid(grid));
    expectWidth(container, expectedWidth);
  });

  it('updates configured breakpoint keys on the same viewport', () => {
    mockViewport(1000);
    const { container, rerender } = render(renderGrid({ lg: 4 }));
    expectWidth(container, '25%');
    rerender(renderGrid({ sm: 2 }));
    expectWidth(container, '50%');
    rerender(renderGrid({ lg: 4 }));
    expectWidth(container, '25%');
  });

  it('updates columns when the matching viewport changes', () => {
    const resize = mockViewport(600);
    const { container } = render(renderGrid({ sm: 2, lg: 4 }));
    expectWidth(container, '50%');
    resize(1000);
    expectWidth(container, '25%');
    resize(600);
    expectWidth(container, '50%');
  });
});
