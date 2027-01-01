import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { spyElementPrototypes } from '@rc-component/util';

import Listy from '..';
import type { ListyRef } from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, render, triggerResize } from '../../../tests/utils';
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
    render(<StyleProvider cache={cache}>{renderListy({ virtual: true })}</StyleProvider>);

    const styleText = extractStyle(cache, { plain: true });

    expect(styleText).toContain('--rc-virtual-list-scrollbar-bg:var(--ant-color-split);');
  });

  // https://github.com/ant-design/ant-design/issues/59641
  it.each(['ltr', 'rtl'] as const)(
    'only reserves virtual scrollbar width when overflowing in %s',
    async (direction) => {
      // jsdom has no layout: `offsetHeight` is 0 and `offsetParent` is null,
      // so virtual-list would collect 0-height rows and drop the scrollbar
      // even for an overflowing list. Report the default row height instead
      // (fontHeight 22 + itemPaddingBlock 12 * 2), like a real browser.
      const domSpy = spyElementPrototypes(HTMLElement, {
        offsetHeight: {
          get() {
            return (this as unknown as HTMLElement).classList.contains('ant-listy-holder') ? 180 : 46;
          },
        },
        offsetWidth: {
          get: () => 430,
        },
        clientHeight: {
          get() {
            return (this as unknown as HTMLElement).classList.contains('ant-listy-holder') ? 180 : 46;
          },
        },
        getBoundingClientRect() {
          const height = (this as unknown as HTMLElement).classList.contains('ant-listy-holder') ? 180 : 46;
          return {
            top: 0,
            bottom: height,
            left: 0,
            right: 430,
            width: 430,
            height,
            x: 0,
            y: 0,
            toJSON: () => {},
          };
        },
        offsetParent: {
          get: () => document.body,
        },
      });

      try {
        const renderVirtualListy = (count: number) => (
          <ConfigProvider direction={direction}>
            <Listy<DataItem, string>
              virtual
              sticky
              height={180}
              style={{ width: 430 }}
              items={Array.from({ length: count }, (_, index) => ({
                id: index,
                title: `Item ${index}`,
              }))}
              rowKey="id"
              group={{ key: () => 'Group', title: (groupKey) => groupKey }}
              itemRender={(item) => item.title}
            />
          </ConfigProvider>
        );

        const expectMarginInlineEnd = (element: Element | null, value: string) => {
          expect(element).toBeTruthy();
          const style = window.getComputedStyle(element!);
          // Jest's jsdom reports an unset margin-inline-end as '' instead of
          // '0px' and does not resolve its physical side, so normalize both.
          const marginInlineEnd = Number.parseFloat(style.marginInlineEnd) || 0;
          expect(marginInlineEnd).toBe(Number.parseFloat(value));
          expect([value, '']).toContain(direction === 'rtl' ? style.marginLeft : style.marginRight);
          expect(['0px', '']).toContain(direction === 'rtl' ? style.marginRight : style.marginLeft);
          return marginInlineEnd;
        };

        // A short list has no scrollbar, so the item keeps the full 430px.
        // Rerender so the sticky header portal can mount into the root element.
        const short = render(renderVirtualListy(1));
        short.rerender(renderVirtualListy(1));
        triggerResize(short.container.querySelector('.ant-listy-holder')!);
        await act(async () => {
          await Promise.resolve();
        });
        expect(short.container.querySelector('.ant-listy-scrollbar-vertical')).toBeFalsy();
        const shortItemMargin = expectMarginInlineEnd(
          short.container.querySelector('.ant-listy-item'),
          '0px',
        );
        expect(430 - shortItemMargin).toBe(430);
        expectMarginInlineEnd(short.container.querySelector('.ant-listy-group-header'), '0px');
        short.unmount();

        // An overflowing list renders the 8px scrollbar, so the item and the
        // sticky group header reserve that width on the inline-end side.
        const overflowing = render(renderVirtualListy(40));
        overflowing.rerender(renderVirtualListy(40));
        triggerResize(overflowing.container.querySelector('.ant-listy-holder')!);
        await act(async () => {
          await Promise.resolve();
        });
        expect(overflowing.container.querySelector('.ant-listy-scrollbar-vertical')).toBeTruthy();
        const overflowingItemMargin = expectMarginInlineEnd(
          overflowing.container.querySelector('.ant-listy-item'),
          '8px',
        );
        expect(430 - overflowingItemMargin).toBe(422);
        expectMarginInlineEnd(
          overflowing.container.querySelector('.ant-listy-group-header'),
          '8px',
        );
        expectMarginInlineEnd(
          overflowing.container.querySelector('.ant-listy-group-header-holder'),
          '8px',
        );
        overflowing.unmount();

        // A short Listy nested inside an overflowing one has no scrollbar of
        // its own, so the outer reserve must not shrink its rows or header.
        const renderNestedListy = () => (
          <ConfigProvider direction={direction}>
            <Listy<DataItem, string>
              virtual
              sticky
              height={180}
              style={{ width: 430 }}
              items={Array.from({ length: 40 }, (_, index) => ({
                id: index,
                title: `Item ${index}`,
              }))}
              rowKey="id"
              group={{ key: () => 'Group', title: (groupKey) => groupKey }}
              itemRender={(item, index) =>
                index === 0 ? (
                  <Listy<DataItem, string>
                    virtual
                    sticky
                    height={100}
                    style={{ width: 240 }}
                    items={[{ id: 0, title: 'Nested item' }]}
                    rowKey="id"
                    group={{ key: () => 'Nested group', title: (groupKey) => groupKey }}
                    itemRender={(nestedItem) => nestedItem.title}
                  />
                ) : (
                  item.title
                )
              }
            />
          </ConfigProvider>
        );
        const nested = render(renderNestedListy());
        nested.rerender(renderNestedListy());
        triggerResize(nested.container.querySelector('.ant-listy-holder')!);
        await act(async () => {
          await Promise.resolve();
        });
        // Rerender so the nested sticky header portal can mount too.
        triggerResize(nested.container.querySelector('.ant-listy-item .ant-listy-holder')!);
        nested.rerender(renderNestedListy());
        await act(async () => {
          await Promise.resolve();
        });
        const outerRoot = nested.container.querySelector('.ant-listy')!;
        const nestedRoot = outerRoot.querySelector('.ant-listy-item .ant-listy')!;
        expect(outerRoot.querySelector(':scope > .ant-listy-scrollbar-vertical')).toBeTruthy();
        expect(nestedRoot.querySelector('.ant-listy-scrollbar-vertical')).toBeFalsy();
        expectMarginInlineEnd(outerRoot.querySelector('.ant-listy-item'), '8px');
        expectMarginInlineEnd(nestedRoot.querySelector('.ant-listy-item'), '0px');
        expectMarginInlineEnd(nestedRoot.querySelector('.ant-listy-group-header'), '0px');
        nested.unmount();
      } finally {
        domSpy.mockRestore();
      }
    },
  );

  it('does not reserve scrollbar width for non-virtual Listy', () => {
    const { container } = render(renderListy({ virtual: false }));

    expect(container.querySelector('.ant-listy-holder-inner')).toBeFalsy();
    expect(container.querySelector('.ant-listy-scrollbar-vertical')).toBeFalsy();
  });
});
