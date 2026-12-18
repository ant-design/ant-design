import React from 'react';

import TreeSelect from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Select from '../../select';

jest.unmock('@rc-component/virtual-list');

describe('TreeSelect scrollbar', () => {
  const items = Array.from({ length: 20 }, (_, i) => ({ key: i, value: i, title: String(i) }));

  const expectThumb = (thumb: Element, color: string) => {
    // Older jsdom versions keep the CSS variable reference instead of resolving it.
    expect(['var(--rc-virtual-list-scrollbar-bg, rgba(0, 0, 0, 0.5))', color]).toContain(
      getComputedStyle(thumb).background,
    );
  };

  it.each([undefined, '#00aa77'])(
    'uses the local colorSplit unless scrollBarThumbBg is set (%s)',
    (scrollBarThumbBg) => {
      const { baseElement } = render(
        <ConfigProvider
          theme={{
            token: { colorSplit: '#112233' },
            components: scrollBarThumbBg ? { TreeSelect: { scrollBarThumbBg } } : undefined,
          }}
        >
          <TreeSelect open listHeight={100} treeData={items} />
        </ConfigProvider>,
      );
      const root = baseElement.querySelector<HTMLElement>('.ant-select-tree')!;
      root.style.setProperty('--ant-color-split', '#ff1100');
      const thumb = root.querySelector('.ant-select-tree-list-scrollbar-thumb')!;
      expectThumb(thumb, scrollBarThumbBg ? 'rgb(0, 170, 119)' : 'rgb(255, 17, 0)');
      expect(['var(--ant-color-split)', '#ff1100']).toContain(
        getComputedStyle(root).getPropertyValue('--rc-virtual-list-scrollbar-bg'),
      );
    },
  );

  it('isolates nested themes and Select popups from the parent scrollbar color', () => {
    const child = (
      <div>
        <ConfigProvider
          theme={{ inherit: false, cssVar: { key: 'inner' }, token: { colorSplit: '#ff1100' } }}
        >
          <TreeSelect
            open
            getPopupContainer={(trigger) => trigger.parentElement!}
            listHeight={100}
            treeData={items}
          />
        </ConfigProvider>
        <Select
          open
          listHeight={80}
          options={items}
          getPopupContainer={(trigger) => trigger.parentElement!}
        />
      </div>
    );
    const { baseElement } = render(
      <ConfigProvider
        theme={{
          cssVar: { key: 'outer', prefix: 'palette' },
          token: { colorSplit: '#112233' },
          components: { TreeSelect: { scrollBarThumbBg: '#00aa77' } },
        }}
      >
        <TreeSelect open treeData={[{ value: 'parent', title: child }]} />
      </ConfigProvider>,
    );

    const innerThumb = baseElement.querySelector('.inner .ant-select-tree-list-scrollbar-thumb')!;
    const selectThumb = baseElement.querySelector('.ant-select-dropdown-list-scrollbar-thumb')!;
    expectThumb(innerThumb, 'rgb(255, 17, 0)');
    expectThumb(selectThumb, 'rgb(17, 34, 51)');
  });
});
