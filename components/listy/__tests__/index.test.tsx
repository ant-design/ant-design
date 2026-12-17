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
  it('uses colorSplit for the virtual scrollbar background', () => {
    const cache = createCache();
    render(
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ token: { colorSplit: '#345678' } }}>
          {renderListy({ virtual: true })}
        </ConfigProvider>
      </StyleProvider>,
    );

    const styleText = extractStyle(cache, { plain: true });

    expect(styleText).toContain('--ant-listy-listy-scroll-bg:#345678;');
    expect(styleText).toContain('--rc-virtual-list-scrollbar-bg:var(--ant-listy-listy-scroll-bg);');
  });

  it('customizes the virtual scrollbar background with listyScrollBg', () => {
    const cache = createCache();
    render(
      <StyleProvider cache={cache}>
        <ConfigProvider
          theme={{
            token: { colorSplit: '#345678' },
            components: { Listy: { listyScrollBg: '#e6f4ff' } },
          }}
        >
          {renderListy({ virtual: true })}
        </ConfigProvider>
      </StyleProvider>,
    );

    const styleText = extractStyle(cache, { plain: true });

    expect(styleText).toContain('--ant-listy-listy-scroll-bg:#e6f4ff;');
  });
});
