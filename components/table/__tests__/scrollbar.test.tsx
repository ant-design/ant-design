import React from 'react';

import Table from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Select from '../../select';

jest.unmock('@rc-component/virtual-list');

describe('Table scrollbar', () => {
  const items = Array.from({ length: 20 }, (_, i) => ({ key: i, value: i, title: String(i) }));

  const expectThumb = (thumb: Element, color: string) => {
    // Older jsdom versions keep the CSS variable reference instead of resolving it.
    expect(['var(--rc-virtual-list-scrollbar-bg, rgba(0, 0, 0, 0.5))', color]).toContain(
      getComputedStyle(thumb).background,
    );
  };

  it.each([
    {},
    { scrollBarTrackBg: '#3355cc' },
    { scrollBarThumbBg: '#00aa77' },
    { scrollBarTrackBg: '#3355cc', scrollBarThumbBg: '#00aa77' },
  ])('keeps scrollbar tracks and thumbs independent when toggling virtual mode (%j)', (colors) => {
    const renderTable = (virtual: boolean) => (
      <ConfigProvider
        theme={{
          token: { colorSplit: '#112233' },
          components: { Table: { stickyScrollBarBg: '#996600', ...colors } },
        }}
      >
        <Table
          virtual={virtual}
          sticky
          columns={[{ dataIndex: 'title' }]}
          dataSource={items}
          scroll={{ x: 400, y: 100 }}
          pagination={false}
        />
      </ConfigProvider>
    );
    const { container, rerender } = render(renderTable(false));
    const wrapper = container.querySelector<HTMLElement>('.ant-table-wrapper')!;
    wrapper.style.setProperty('--ant-color-split', '#ff1100');
    const table = wrapper.querySelector<HTMLElement>('.ant-table')!;
    const customThumb = 'scrollBarThumbBg' in colors;
    const customTrack = 'scrollBarTrackBg' in colors;
    const nativeThumb = customThumb ? 'rgb(0, 170, 119)' : 'rgb(153, 102, 0)';
    const expectNativeTrack = (color: string) => {
      expect([
        'var(--ant-table-scroll-bar-thumb-bg, var(--ant-table-sticky-scroll-bar-bg)) var(--ant-table-scroll-bar-track-bg, var(--ant-color-split))',
        `${nativeThumb} ${customTrack ? 'rgb(51, 85, 204)' : color}`,
      ]).toContain(getComputedStyle(table).scrollbarColor);
    };
    expectNativeTrack('rgb(255, 17, 0)');
    table.style.setProperty('--ant-color-split', '#883300');
    expectNativeTrack('rgb(136, 51, 0)');

    rerender(renderTable(true));
    const track = wrapper.querySelector('.ant-table-tbody-virtual-scrollbar')!;
    expect([
      'var(--ant-table-scroll-bar-track-bg)',
      customTrack ? 'rgb(51, 85, 204)' : 'rgba(0, 0, 0, 0)',
    ]).toContain(getComputedStyle(track).backgroundColor);
    expectThumb(
      track.querySelector('.ant-table-tbody-virtual-scrollbar-thumb')!,
      customThumb ? 'rgb(0, 170, 119)' : 'rgb(255, 17, 0)',
    );
  });

  it('isolates nested themes and Select popups from the parent scrollbar color', () => {
    const child = (
      <div>
        <ConfigProvider
          theme={{ inherit: false, cssVar: { key: 'inner' }, token: { colorSplit: '#ff1100' } }}
        >
          <Table
            virtual
            columns={[{ dataIndex: 'title' }]}
            dataSource={items}
            scroll={{ x: 400, y: 100 }}
            pagination={false}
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
          components: { Table: { scrollBarThumbBg: '#00aa77', scrollBarTrackBg: '#3355cc' } },
        }}
      >
        <Table pagination={false} columns={[{ render: () => child }]} dataSource={[{ key: 1 }]} />
      </ConfigProvider>,
    );

    const innerThumb = baseElement.querySelector(
      '.inner .ant-table-tbody-virtual-scrollbar-thumb',
    )!;
    const selectThumb = baseElement.querySelector('.ant-select-dropdown-list-scrollbar-thumb')!;
    expectThumb(innerThumb, 'rgb(255, 17, 0)');
    expect(['var(--palette-table-scroll-bar-track-bg)', 'rgba(0, 0, 0, 0)']).toContain(
      getComputedStyle(innerThumb.parentElement!).backgroundColor,
    );
    expectThumb(selectThumb, 'rgb(17, 34, 51)');
  });
});
