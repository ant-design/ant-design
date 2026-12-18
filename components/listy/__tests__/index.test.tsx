import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import Listy from '..';
import type { ListyRef } from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Select from '../../select';

// The shared mock forces virtual=false and renders every row.
jest.unmock('@rc-component/virtual-list');

interface DataItem {
  id: number;
  title: string;
}

const items = Array.from<any, DataItem>({ length: 20 }, (_, index) => ({
  id: index,
  title: `Item ${index}`,
}));

const renderListy = (props = {}) => (
  <Listy<DataItem>
    height={200}
    items={items}
    rowKey="id"
    itemRender={(item) => item.title}
    {...props}
  />
);

describe('Listy', () => {
  mountTest(() => renderListy());
  rtlTest(() => renderListy());

  it('renders the root element', () => {
    const { container } = render(renderListy());
    expect(container.querySelector('.ant-listy')).toBeTruthy();
  });

  it('scrolls the row matching the key to the top', () => {
    const ref = React.createRef<ListyRef>();
    // Reverse the rows so the key differs from the row index.
    const { getByText } = render(renderListy({ ref, items: [...items].reverse() }));
    const scrollIntoView = jest.spyOn(getByText('Item 5'), 'scrollIntoView');

    try {
      ref.current!.scrollTo({ key: 5, align: 'top' });
      expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));
    } finally {
      scrollIntoView.mockRestore();
    }
  });

  it.each([
    { provider: false, local: undefined, virtual: false },
    { provider: true, local: undefined, virtual: true },
    { provider: false, local: true, virtual: true },
    { provider: true, local: false, virtual: false },
  ])('virtual with ConfigProvider=$provider and Listy=$local', ({ provider, local, virtual }) => {
    const { container } = render(
      <ConfigProvider virtual={provider}>{renderListy({ virtual: local })}</ConfigProvider>,
    );
    const rows = container.querySelectorAll('.ant-listy-item');
    expect(rows[0]).toHaveTextContent(items[0].title);
    if (virtual) {
      expect(rows.length).toBeLessThan(items.length);
    } else {
      expect(rows).toHaveLength(items.length);
    }
  });

  it('applies semantic classNames and styles', () => {
    const { container } = render(
      renderListy({
        classNames: { root: 'custom-root', item: 'custom-item' },
        styles: { root: { backgroundColor: 'rgb(255, 0, 0)' } },
      }),
    );
    const root = container.querySelector<HTMLElement>('.ant-listy');
    expect(root).toHaveClass('custom-root');
    expect(root).toHaveStyle({ backgroundColor: 'rgb(255, 0, 0)' });
    expect(container.querySelector('.custom-item')).toBeTruthy();
  });

  const expectThumb = (thumb: Element, color: string) => {
    // Older jsdom versions keep the CSS variable reference instead of resolving it.
    expect(['var(--rc-virtual-list-scrollbar-bg, rgba(0, 0, 0, 0.5))', color]).toContain(
      getComputedStyle(thumb).background,
    );
  };

  // https://github.com/ant-design/ant-design/issues/59633
  it.each([undefined, '#00aa77'])(
    'uses the local colorSplit unless scrollBarThumbBg is set (%s)',
    (scrollBarThumbBg) => {
      const cache = createCache();
      const { baseElement } = render(
        <StyleProvider cache={cache}>
          <ConfigProvider
            theme={{
              token: { colorSplit: '#112233' },
              components: scrollBarThumbBg ? { Listy: { scrollBarThumbBg } } : undefined,
            }}
          >
            {renderListy({ virtual: true })}
          </ConfigProvider>
        </StyleProvider>,
      );
      const root = baseElement.querySelector<HTMLElement>('.ant-listy')!;
      root.style.setProperty('--ant-color-split', '#ff1100');
      const thumb = root.querySelector('.ant-listy-scrollbar-thumb')!;
      expectThumb(thumb, scrollBarThumbBg ? 'rgb(0, 170, 119)' : 'rgb(255, 17, 0)');
      expect(['var(--ant-color-split)', '#ff1100']).toContain(
        getComputedStyle(root).getPropertyValue('--rc-virtual-list-scrollbar-bg'),
      );
      expect(extractStyle(cache, { plain: true })).toContain(
        'border-bottom:var(--ant-line-width) var(--ant-line-type) var(--ant-color-split);',
      );
    },
  );

  it('isolates nested themes and Select popups from the parent scrollbar color', () => {
    const child = (
      <div>
        <ConfigProvider
          theme={{ inherit: false, cssVar: { key: 'inner' }, token: { colorSplit: '#ff1100' } }}
        >
          {renderListy({ virtual: true })}
        </ConfigProvider>
        <Select
          open
          listHeight={80}
          options={items.map(({ id, title }) => ({ value: id, label: title }))}
          getPopupContainer={(trigger) => trigger.parentElement!}
        />
      </div>
    );
    const { baseElement } = render(
      <ConfigProvider
        theme={{
          cssVar: { key: 'outer', prefix: 'palette' },
          token: { colorSplit: '#112233' },
          components: { Listy: { scrollBarThumbBg: '#00aa77' } },
        }}
      >
        <Listy items={[{ id: 1 }]} rowKey="id" itemRender={() => child} />
      </ConfigProvider>,
    );

    const innerThumb = baseElement.querySelector('.inner .ant-listy-scrollbar-thumb')!;
    const selectThumb = baseElement.querySelector('.ant-select-dropdown-list-scrollbar-thumb')!;
    expectThumb(innerThumb, 'rgb(255, 17, 0)');
    expectThumb(selectThumb, 'rgb(17, 34, 51)');
  });
});
