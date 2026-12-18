import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import Listy from '..';
import type { ListyRef } from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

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

  // https://github.com/ant-design/ant-design/issues/59633
  it.each([undefined, '#00aa77'])(
    'resolves the virtual scrollbar thumb against the local colorSplit (scrollBarThumbBg: %s)',
    (scrollBarThumbBg) => {
      const cache = createCache();
      const { container } = render(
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

      const root = container.querySelector<HTMLElement>('.ant-listy')!;
      root.style.setProperty('--ant-color-split', '#ff1100');
      const thumb = getComputedStyle(root).getPropertyValue('--rc-virtual-list-scrollbar-bg');
      expect([
        'var(--ant-listy-scroll-thumb-bg, var(--ant-color-split))',
        scrollBarThumbBg ?? '#ff1100',
      ]).toContain(thumb);

      const css = extractStyle(cache, { plain: true });
      expect(css).toContain('--ant-listy-scroll-thumb-bg:var(--ant-listy-scroll-bar-thumb-bg);');
      if (scrollBarThumbBg) {
        expect(css).toContain(`--ant-listy-scroll-bar-thumb-bg:${scrollBarThumbBg};`);
      } else {
        expect(css).not.toContain('--ant-listy-scroll-bar-thumb-bg:');
      }
      expect(css).toContain(
        'border-bottom:var(--ant-line-width) var(--ant-line-type) var(--ant-color-split);',
      );
    },
  );
});
