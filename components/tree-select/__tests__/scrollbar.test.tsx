import React from 'react';

import TreeSelect from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Select from '../../select';

jest.unmock('@rc-component/virtual-list');

describe('TreeSelect scrollbar', () => {
  const items = Array.from({ length: 20 }, (_, i) => ({ key: i, value: i, title: String(i) }));
  const styleOf = (selector: string) => getComputedStyle(document.querySelector(selector)!);
  const scrollbarBg = '--rc-virtual-list-scrollbar-bg';
  const expectThumb = (selector: string, color: string) => {
    expect([`var(${scrollbarBg}, rgba(0, 0, 0, 0.5))`, color]).toContain(
      styleOf(selector).background,
    );
  };

  it.each([
    { prefixCls: 'ant', cssPrefix: 'ant', scrollBarThumbBg: undefined },
    { prefixCls: 'ant', cssPrefix: 'ant', scrollBarThumbBg: '#00aa77' },
    { prefixCls: 'myBrand', cssPrefix: 'my-brand', scrollBarThumbBg: undefined },
    { prefixCls: 'myBrand', cssPrefix: 'my-brand', scrollBarThumbBg: '#00aa77' },
    {
      prefixCls: 'ant',
      cssVar: { prefix: 'myBrand' },
      cssPrefix: 'my-brand',
      scrollBarThumbBg: '#00aa77',
    },
  ])(
    'uses local colorSplit unless scrollBarThumbBg is set ($prefixCls, $cssPrefix, $scrollBarThumbBg)',
    ({ prefixCls, cssVar, cssPrefix, scrollBarThumbBg }) => {
      const { baseElement } = render(
        <ConfigProvider
          prefixCls={prefixCls}
          theme={{
            hashed: true,
            cssVar,
            token: { colorSplit: '#112233' },
            components: scrollBarThumbBg ? { TreeSelect: { scrollBarThumbBg } } : undefined,
          }}
        >
          <TreeSelect open listHeight={100} treeData={items} />
        </ConfigProvider>,
      );
      const treeCls = `.${prefixCls}-select-tree`;
      const tree = baseElement.querySelector<HTMLElement>(treeCls)!;
      const split = `--${cssPrefix}-color-split`;
      tree.style.setProperty(split, '#ff1100');

      // Older jsdom returns CSS variable references instead of resolved colors.
      const treeStyle = getComputedStyle(tree);
      const expected = scrollBarThumbBg ?? '#ff1100';
      const thumbBg = `--${cssPrefix}-tree-select-scroll-bar-thumb-bg`;
      const treeScrollbarBg = `--${cssPrefix}-tree-select-scrollbar-bg`;
      expect([`var(${split})`, '#ff1100']).toContain(treeStyle.getPropertyValue(scrollbarBg));
      expect([`var(${thumbBg}, var(${scrollbarBg}))`, expected]).toContain(
        treeStyle.getPropertyValue(treeScrollbarBg),
      );
      expect([`var(${treeScrollbarBg})`, expected]).toContain(
        styleOf(`${treeCls}-list-scrollbar`).getPropertyValue(scrollbarBg),
      );
      if (scrollBarThumbBg) {
        expect(styleOf(`.${prefixCls}-tree-select-dropdown`).getPropertyValue(thumbBg)).toBe(
          scrollBarThumbBg,
        );
      }
      expectThumb(
        `${treeCls}-list-scrollbar-thumb`,
        scrollBarThumbBg ? 'rgb(0, 170, 119)' : 'rgb(255, 17, 0)',
      );
    },
  );

  it('isolates nested themes and Select popups from the parent scrollbar color', () => {
    const child = (
      <ConfigProvider getPopupContainer={(trigger) => trigger!.parentElement!}>
        <ConfigProvider
          theme={{
            inherit: false,
            cssVar: { key: 'inner' },
            token: { colorSplit: '#ff1100' },
            components: { TreeSelect: { scrollBarThumbBg: undefined } },
          }}
        >
          <TreeSelect open listHeight={100} treeData={items} />
        </ConfigProvider>
        <Select open listHeight={80} options={items} />
      </ConfigProvider>
    );
    render(
      <ConfigProvider
        theme={{
          cssVar: { key: 'outer' },
          token: { colorSplit: '#112233' },
          components: { TreeSelect: { scrollBarThumbBg: '#00aa77' } },
        }}
      >
        <TreeSelect open treeData={[{ value: 'parent', title: child }]} />
      </ConfigProvider>,
    );

    const inner = styleOf('.inner.ant-tree-select-dropdown');
    const innerThumb = styleOf('.inner .ant-select-tree-list-scrollbar-thumb');
    expect(['initial', 'rgb(255, 17, 0)']).toContain(
      inner.getPropertyValue('--ant-tree-select-scroll-bar-thumb-bg') || innerThumb.background,
    );
    expect(['var(--ant-color-split)', '#112233']).toContain(
      styleOf('.outer .ant-select-tree').getPropertyValue(scrollbarBg),
    );
    expectThumb('.ant-select-dropdown-list-scrollbar-thumb', 'rgb(17, 34, 51)');
  });
});
