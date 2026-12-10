import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import Listy from '..';
import type { ListyRef } from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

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

  it('exposes scrollTo via ref', () => {
    const ref = React.createRef<ListyRef>();
    render(renderListy({ ref }));
    expect(typeof ref.current?.scrollTo).toBe('function');
    expect(() => ref.current?.scrollTo({ key: 5, align: 'top' })).not.toThrow();
  });

  it('disables virtual scrolling when ConfigProvider virtual is false', () => {
    const { container } = render(<ConfigProvider virtual={false}>{renderListy()}</ConfigProvider>);
    expect(container.querySelector('.ant-listy-holder')).toBeFalsy();
    expect(container.querySelectorAll('.ant-listy-item')).toHaveLength(items.length);
  });

  it('lets component virtual override ConfigProvider virtual', () => {
    const { container } = render(
      <ConfigProvider virtual={false}>{renderListy({ virtual: true })}</ConfigProvider>,
    );
    expect(container.querySelector('.ant-listy-holder')).toBeTruthy();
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
  it('reserves virtual scrollbar width in item padding', () => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>{renderListy({ virtual: true })}</StyleProvider>,
    );

    expect(container.querySelector('.ant-listy-holder-inner')).toBeTruthy();

    const styleText = extractStyle(cache, { plain: true });

    expect(styleText).toContain('padding-inline-end:calc(');
    expect(styleText).toContain('+ 8px)');
    expect(styleText).toContain('padding-inline-end:8px');
  });

  it('does not reserve scrollbar width for non-virtual Listy', () => {
    const { container } = render(renderListy({ virtual: false }));

    expect(container.querySelector('.ant-listy-holder-inner')).toBeFalsy();
  });
});
