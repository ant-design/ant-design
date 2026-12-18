import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import type { TableRef } from '..';
import Table from '..';
import { act, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

describe('Table.Virtual', () => {
  it.each([undefined, { scrollBarTrackBg: '#3355cc', scrollBarThumbBg: '#00aa77' }])(
    'keeps scrollbar colors separate from the local colorSplit when switching virtual mode (%j)',
    (colors) => {
      const cache = createCache();
      const renderTable = (virtual: boolean) => (
        <StyleProvider cache={cache}>
          <ConfigProvider
            theme={{
              token: { colorSplit: '#112233' },
              components: { Table: { stickyScrollBarBg: '#996600', ...colors } },
            }}
          >
            <Table virtual={virtual} sticky scroll={{ x: 100, y: 100 }} />
          </ConfigProvider>
        </StyleProvider>
      );
      const { container, rerender } = render(renderTable(false));
      const wrapper = container.querySelector<HTMLElement>('.ant-table-wrapper')!;
      wrapper.style.setProperty('--ant-color-split', '#ff1100');

      // jsdom versions differ in whether they resolve CSS variables.
      const native = getComputedStyle(container.querySelector('.ant-table')!).scrollbarColor;
      expect([
        'var(--ant-table-scroll-thumb-bg, var(--ant-table-sticky-scroll-bar-bg)) var(--ant-table-scroll-track-bg)',
        colors ? 'rgb(0, 170, 119) rgb(51, 85, 204)' : 'rgb(153, 102, 0) rgb(255, 17, 0)',
      ]).toContain(native);

      rerender(renderTable(true));
      const thumb = getComputedStyle(wrapper).getPropertyValue('--rc-virtual-list-scrollbar-bg');
      expect([
        'var(--ant-table-scroll-thumb-bg, var(--ant-color-split))',
        colors?.scrollBarThumbBg ?? '#ff1100',
      ]).toContain(thumb);

      const css = extractStyle(cache, { plain: true });

      expect(css).toContain('--ant-table-scroll-thumb-bg:var(--ant-table-scroll-bar-thumb-bg);');
      expect(css).toContain(
        '--ant-table-scroll-track-bg-custom:var(--ant-table-scroll-bar-track-bg);',
      );
      expect(css).toContain(
        '--ant-table-scroll-track-bg:var(--ant-table-scroll-track-bg-custom, var(--ant-color-split));',
      );
      if (colors) {
        expect(css).toContain(`--ant-table-scroll-bar-track-bg:${colors.scrollBarTrackBg};`);
        expect(css).toContain(`--ant-table-scroll-bar-thumb-bg:${colors.scrollBarThumbBg};`);
      } else {
        expect(css).not.toContain('--ant-table-scroll-bar-track-bg:');
        expect(css).not.toContain('--ant-table-scroll-bar-thumb-bg:');
      }
      expect(css).toContain('background:var(--ant-table-scroll-track-bg);');
      expect(css).toContain('background-color:var(--ant-table-scroll-bar-track-bg);');
      expect(css).toContain('box-shadow:inset 10px 0 8px -8px var(--ant-color-split);');
    },
  );

  it('support reference scrollTo', () => {
    const tblRef = React.createRef<TableRef>();
    const { container } = render(
      <Table
        ref={tblRef}
        virtual
        pagination={false}
        scroll={{ x: 100, y: 100 }}
        columns={[{ dataIndex: 'key' }]}
        dataSource={Array.from({ length: 20 }, (_, key) => ({ key }))}
      />,
    );

    expect(tblRef.current?.nativeElement).toBe(container.querySelector('.ant-table-wrapper'));

    act(() => {
      tblRef.current?.scrollTo({ top: 100 });
    });

    expect(container.querySelector('.ant-table-tbody-virtual-holder')?.scrollTop).toBe(100);
  });

  it('should work', () => {
    const { container } = render(
      <Table
        virtual
        scroll={{ x: 100, y: 100 }}
        columns={[{ dataIndex: 'key' }]}
        dataSource={[{ key: 'bamboo' }]}
      />,
    );

    expect(
      container.querySelectorAll(
        '.ant-table-wrapper .ant-table-tbody-virtual .ant-table-row:not(tr)',
      ),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll('.ant-table-tbody-virtual-holder .ant-table-cell'),
    ).toHaveLength(1);
    expect(
      container.querySelector('.ant-table-tbody-virtual-holder .ant-table-cell')?.textContent,
    ).toBe('bamboo');
  });

  // warning from `rc-component/table`
  it('warning if no scroll', () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<Table virtual />);

    expect(errSpy).toHaveBeenCalledWith('Warning: `scroll.y` in virtual table must be number.');
    errSpy.mockRestore();
  });

  it('should work with edit cell', () => {
    const EditableRow: React.FC = ({ ...props }) => <tr {...props} />;

    const EditableCell: React.FC<React.PropsWithChildren<any>> = ({ children, ...restProps }) => (
      <td {...restProps}>{children}</td>
    );

    const components = {
      body: {
        row: EditableRow,
        cell: EditableCell,
      },
    };

    const { container } = render(
      <Table
        virtual
        components={components}
        scroll={{ y: 100 }}
        columns={[{ dataIndex: 'key' }]}
        dataSource={[{ key: 'bamboo' }]}
      />,
    );

    expect(
      container.querySelectorAll('.ant-table-wrapper .ant-table-tbody-virtual .ant-table-row'),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll('.ant-table-tbody-virtual-holder .ant-table-cell'),
    ).toHaveLength(1);
    expect(
      container.querySelector('.ant-table-tbody-virtual-holder .ant-table-cell')?.textContent,
    ).toBe('bamboo');
    expect(
      container.querySelector<HTMLElement>(
        '.ant-table-wrapper .ant-table-tbody-virtual .ant-table-row',
      ),
    ).toHaveStyle({ display: 'flex' });
  });

  it('should work with sub table', () => {
    const expandedRowRender = () => {
      const columns = [
        { title: 'Date', dataIndex: 'date', key: 'date' },
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Upgrade Status', dataIndex: 'upgradeNum', key: 'upgradeNum' },
      ];
      const data: any[] = [];
      for (let i = 0; i < 3; ++i) {
        data.push({
          key: i.toString(),
          date: '2014-12-24 23:12:00',
          name: 'This is production name',
          upgradeNum: 'Upgraded: 56',
        });
      }
      return <Table columns={columns} dataSource={data} pagination={false} />;
    };
    const { container } = render(
      <Table
        columns={[{ dataIndex: 'key' }]}
        expandable={{ expandedRowRender, defaultExpandedRowKeys: ['0'] }}
        dataSource={[{ key: '0' }]}
        size="medium"
        virtual
        scroll={{ y: 200 }}
      />,
    );

    expect(
      container.querySelectorAll('.ant-table-tbody-virtual-holder-inner > div > .ant-table-row'),
    ).toHaveLength(1);

    expect(
      container.querySelectorAll(
        '.ant-table-tbody-virtual-holder-inner > div > .ant-table-row > .ant-table-cell',
      )?.[1]?.textContent,
    ).toBe('0');

    expect(
      container.querySelectorAll('.ant-table-tbody-virtual-holder .ant-table-expanded-row'),
    ).toHaveLength(1);

    expect(
      container.querySelector<HTMLElement>(
        '.ant-table-tbody-virtual-holder .ant-table-expanded-row .ant-table-row',
      ),
    ).toHaveStyle({ display: 'table-row' });
  });

  it('should support columnWidth from token', () => {
    const { container } = render(
      <ConfigProvider
        theme={{
          components: {
            Table: {
              selectionColumnWidth: 200,
            },
          },
        }}
      >
        <Table
          columns={[{ dataIndex: 'key' }]}
          dataSource={[{ key: '0' }]}
          virtual
          scroll={{ y: 0 }}
          rowSelection={{}}
        />
      </ConfigProvider>,
    );
    expect(container.querySelector('.ant-table-selection-col')).toHaveStyle({ width: '200px' });
  });

  it('should support custom columnWidth priority over token', () => {
    const { container } = render(
      <ConfigProvider
        theme={{
          components: {
            Table: {
              selectionColumnWidth: 200,
            },
          },
        }}
      >
        <Table
          columns={[{ dataIndex: 'key' }]}
          dataSource={[{ key: '0' }]}
          virtual
          scroll={{ y: 0 }}
          rowSelection={{ columnWidth: 50 }}
        />
      </ConfigProvider>,
    );
    expect(container.querySelector('.ant-table-selection-col')).toHaveStyle({ width: '50px' });
  });
});
