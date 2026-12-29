import React, { useRef, useState } from 'react';

import type { ColumnType, TableProps, TableRef } from '..';
import Table from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Popover from '../../popover';

const { Column, ColumnGroup } = Table;

describe('Table', () => {
  mountTest(Table);
  rtlTest(Table);

  const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterAll(() => {
    warnSpy.mockRestore();
  });

  it('renders JSX correctly', () => {
    const data = [
      {
        key: '1',
        firstName: 'John',
        lastName: 'Brown',
        age: 32,
      },
      {
        key: '2',
        firstName: 'Jim',
        lastName: 'Green',
        age: 42,
      },
    ];

    const { asFragment } = render(
      <Table dataSource={data} pagination={false}>
        <ColumnGroup title="Name">
          <Column title="First Name" dataIndex="firstName" key="firstName" />
          <Column title="Last Name" dataIndex="lastName" key="lastName" />
        </ColumnGroup>
        <Column title="Age" dataIndex="age" key="age" />
        {'invalid child'}
      </Table>,
    );

    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('updates columns when receiving props', () => {
    const columns = [
      {
        title: 'Name',
        key: 'name',
        dataIndex: 'name',
      },
    ];
    const { container, rerender } = render(<Table columns={columns} />);

    const newColumns = [
      {
        title: 'Title',
        key: 'title',
        dataIndex: 'title',
      },
    ];
    rerender(<Table columns={newColumns} />);
    expect(container.querySelector('th')?.textContent).toBe('Title');
  });

  it('loading with Spin', async () => {
    jest.useFakeTimers();
    const { container, rerender } = render(<Table loading={{ spinning: false, delay: 500 }} />);
    expect(container.querySelector('.ant-spin-section')).toBeFalsy();
    expect(container.querySelector('.ant-table-placeholder')?.textContent).not.toBe('');
    rerender(<Table loading={{ spinning: true, delay: 500 }} />);
    expect(container.querySelector('.ant-spin-section')).toBeFalsy();
    await waitFakeTimer();
    rerender(<Table loading />);
    expect(container.querySelector('.ant-spin-section')).toBeTruthy();
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  // https://github.com/ant-design/ant-design/issues/22733
  it('support loading tip', async () => {
    jest.useFakeTimers();
    const { container, rerender } = render(<Table loading={{ tip: 'loading...' }} />);
    await waitFakeTimer();
    rerender(
      <Table loading={{ tip: 'loading...', loading: true } as TableProps<any>['loading']} />,
    );
    expect(container.querySelectorAll('.ant-spin')).toHaveLength(1);
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('props#columnsPageRange and props#columnsPageSize do not warn anymore', () => {
    const data = [
      { key: '1', age: 32 },
      { key: '2', age: 42 },
    ];

    const columnsPageRange = jest.fn();
    const columnsPageSize = jest.fn();
    const props = { columnsPageRange, columnsPageSize };
    render(
      <Table dataSource={data} rowKey="key" {...props}>
        <Column title="Age" dataIndex="age" key="age" />
      </Table>,
    );

    expect(warnSpy).not.toHaveBeenCalledWith(
      '`columnsPageRange` and `columnsPageSize` are removed, please use fixed columns instead, see: https://u.ant.design/fixed-columns.',
    );

    expect(columnsPageRange).not.toHaveBeenCalled();
    expect(columnsPageSize).not.toHaveBeenCalled();
  });

  it('support onHeaderCell', () => {
    const onClick = jest.fn();
    const { container } = render(
      <Table columns={[{ title: 'title', onHeaderCell: () => ({ onClick }) }]} />,
    );
    fireEvent.click(container.querySelector('th')!);
    expect(onClick).toHaveBeenCalled();
  });

  it('should not crash when column children is empty', () => {
    render(
      <Table<{ name?: string }>
        columns={[
          {
            dataIndex: 'name',
            children: undefined,
          },
        ]}
        dataSource={[]}
      />,
    );
  });

  it('should not crash when dataSource is array with none-object items', () => {
    render(
      <Table
        columns={[{ title: 'name' }]}
        dataSource={['1', 2, undefined, {}, null, true, false, 0] as TableProps<any>['dataSource']}
      />,
    );
  });

  it('prevent touch event', () => {
    // prevent touch event, 原来的用例感觉是少了 touchmove 调用判断
    const touchmove = jest.fn();
    const { container } = render(
      <Table<{ name?: string }>
        columns={[
          {
            dataIndex: 'name',
            children: undefined,
          },
        ]}
        dataSource={[]}
      />,
    );
    fireEvent.touchMove(container.querySelector('.ant-table')!);
    expect(touchmove).not.toHaveBeenCalled();
  });

  it('renders ellipsis by showTitle option', () => {
    const data = [
      {
        id: '1',
        age: 32,
      },
      {
        id: '2',
        age: 42,
      },
    ];
    const columns = [
      { title: 'id', dataKey: 'id', ellipsis: { showTitle: false } },
      { title: 'age', dataKey: 'age', ellipsis: { showTitle: false } },
    ];
    const { container } = render(<Table columns={columns} dataSource={data} />);
    container.querySelectorAll('td').forEach((td) => {
      expect(td.className.includes('ant-table-cell-ellipsis')).toBe(true);
    });
  });

  it('not renders ellipsis origin html title', () => {
    const data = [
      {
        id: '1',
        age: 32,
      },
      {
        id: '2',
        age: 42,
      },
    ];
    const columns = [
      { title: 'id', dataKey: 'id', ellipsis: { showTitle: true } },
      { title: 'age', dataKey: 'age', ellipsis: { showTitle: true } },
    ];

    const { container } = render(<Table columns={columns} dataSource={data} />);
    container.querySelectorAll<HTMLTableCellElement>('.ant-table-thead th').forEach((td) => {
      expect((td.attributes as any).title).toBeTruthy();
    });
    container.querySelectorAll('.ant-table-tbody td').forEach((td) => {
      expect((td.attributes as any).title).toBeFalsy();
    });
  });

  // https://github.com/ant-design/ant-design/issues/37977
  it('should render title when enable ellipsis, sorter and filters', () => {
    const data = [] as any;
    const columns = [
      { title: 'id', dataKey: 'id', ellipsis: true, sorter: true, filters: [] },
      { title: 'age', dataKey: 'age', ellipsis: true, sorter: true },
      { title: 'age', dataKey: 'age', ellipsis: true, filters: [] },
    ];
    const { container } = render(<Table columns={columns} dataSource={data} />);
    container
      .querySelectorAll<HTMLTableCellElement>('.ant-table-thead th.ant-table-cell')
      .forEach((td) => {
        expect((td.attributes as any).title).toBeTruthy();
      });
  });

  it('supports column align with per-column override and special columns', () => {
    const { container } = render(
      <Table
        columns={[
          { title: 'Name', dataIndex: 'name' },
          Table.EXPAND_COLUMN,
          {
            title: 'Info',
            children: [{ title: 'Age', dataIndex: 'age', align: 'right' }],
          },
          Table.SELECTION_COLUMN,
        ]}
        dataSource={[
          {
            key: '1',
            name: 'Jack',
            age: 20,
          },
        ]}
        column={{ align: 'center' }}
        expandable={{ expandedRowRender: () => null }}
        rowSelection={{}}
        pagination={false}
      />,
    );

    const cells = container.querySelectorAll('tbody tr')[0].querySelectorAll('td');

    expect(cells).toHaveLength(4);
    expect(cells[0]).toHaveStyle({ textAlign: 'center' });
    expect(cells[0].textContent).toBe('Jack');
    expect(cells[1].querySelector('.ant-table-row-expand-icon')).toBeTruthy();
    expect(cells[2]).toHaveStyle({ textAlign: 'right' });
    expect(cells[2].textContent).toBe('20');
    expect(cells[3].querySelector('.ant-checkbox-input')).toBeTruthy();
  });

  it('warn about rowKey when using index parameter', () => {
    warnSpy.mockReset();
    const columns: TableProps<any>['columns'] = [
      {
        title: 'Name',
        key: 'name',
        dataIndex: 'name',
      },
    ];
    render(<Table columns={columns} rowKey={(record, index) => `${record.key}${index}`} />);
    expect(warnSpy).toHaveBeenCalledWith(
      'Warning: [antd: Table] `index` parameter of `rowKey` function is deprecated. There is no guarantee that it will work as expected.',
    );
  });

  it('not warn about rowKey', () => {
    warnSpy.mockReset();
    const columns: TableProps<any>['columns'] = [
      {
        title: 'Name',
        key: 'name',
        dataIndex: 'name',
      },
    ];
    render(<Table columns={columns} rowKey={(record) => record.key as string} />);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('use global rowKey config', () => {
    const { container } = render(
      <ConfigProvider table={{ rowKey: 'id' }}>
        <Table
          dataSource={[
            {
              id: 666,
              key: 'foobar',
              name: 'Foobar',
            },
          ]}
        />
      </ConfigProvider>,
    );
    expect(container.querySelector<HTMLTableRowElement>('.ant-table-row')?.dataset.rowKey).toBe(
      '666',
    );
  });

  it('prefer rowKey prop over global rowKey config', () => {
    const { container } = render(
      <ConfigProvider table={{ rowKey: 'id' }}>
        <Table
          rowKey="name"
          dataSource={[
            {
              id: 666,
              key: 'foobar',
              name: 'Foobar',
            },
          ]}
        />
      </ConfigProvider>,
    );
    expect(container.querySelector<HTMLTableRowElement>('.ant-table-row')?.dataset.rowKey).toBe(
      'Foobar',
    );
  });

  it('should support ref', () => {
    warnSpy.mockReset();
    const columns = [
      {
        title: 'Name',
        key: 'name',
        dataIndex: 'name',
      },
    ];
    const Wrapper: React.FC = () => {
      const ref = React.useRef<any>(null);
      return <Table ref={ref} columns={columns} />;
    };
    render(<Wrapper />);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  // https://github.com/ant-design/ant-design/issues/38371
  it('should render title', () => {
    const columns = [
      {
        title: (
          <div>
            <span>name</span>
            <span>Jason</span>
          </div>
        ),
        key: 'name',
        sorter: true,
      },
      {
        title: (
          <div>
            <i />
          </div>
        ),
        key: 'name',
        sorter: true,
      },
      {
        title: () => (
          <div>
            <span>age</span>
            <span>20</span>
          </div>
        ),
        key: 'name',
        sorter: true,
      },
      {
        title: () => 'color',
        key: 'name',
        sorter: true,
      },
      {
        title: 'sex',
        key: 'name',
        sorter: true,
      },
    ];
    const { container } = render(<Table columns={columns} />);
    expect(container).toMatchSnapshot();
  });

  it('title should support ReactNode', () => {
    const { container } = render(
      <Table<{ name?: string }>
        columns={[
          {
            title: (
              <div>
                <strong>Current</strong> <span>User</span>
              </div>
            ),
            dataIndex: 'name',
          },
        ]}
        dataSource={[]}
      />,
    );

    expect(container.querySelector('thead th')).toMatchSnapshot();
  });

  // https://github.com/react-component/table/pull/855
  it('support aria-* and data-*', async () => {
    const { container } = render(<Table aria-label="label" data-number="123" />);
    expect(container.querySelector('table')?.getAttribute('aria-label')).toBe('label');
    expect(container.querySelector('.ant-table')?.getAttribute('data-number')).toBe('123');
  });

  // https://github.com/ant-design/ant-design/issues/44802
  it('passes aria-* props to all tables with scroll', () => {
    const { container } = render(
      <Table
        aria-label="label"
        columns={[{ title: 'Name', dataIndex: 'name' }]}
        dataSource={[{ key: '1', name: 'Bamboo' }]}
        pagination={false}
        scroll={{ x: 400, y: 100 }}
      />,
    );

    const tables = Array.from(container.querySelectorAll('table'));
    expect(tables.length).toBeGreaterThan(1);
    tables.forEach((table) => {
      expect(table).toHaveAttribute('aria-label', 'label');
    });
  });

  it('support wireframe', () => {
    const columns = [{ title: 'Name', key: 'name', dataIndex: 'name' }];
    const { container } = render(
      <ConfigProvider theme={{ token: { wireframe: true } }}>
        <Table columns={columns} />
      </ConfigProvider>,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('support getPopupContainer inject by ConfigProvider', async () => {
    const columns = [
      {
        title: 'title',
        key: 'title',
        dataIndex: 'title',
        filters: [
          {
            text: 'filter',
            value: 'filter',
          },
        ],
      },
    ];
    const Demo = () => {
      const wrapRef = useRef(null);
      return (
        <ConfigProvider getPopupContainer={wrapRef.current!}>
          <div ref={wrapRef}>
            <Table columns={columns} />
          </div>
        </ConfigProvider>
      );
    };

    const { container } = render(<Demo />);

    fireEvent.click(container.querySelector('.ant-table-filter-trigger')!);
    await waitFakeTimer();
    expect(container.querySelector('.ant-dropdown')).toBeTruthy();
  });

  it('should not render duplicated controlled Popover in column title when scroll is enabled', async () => {
    jest.useFakeTimers();

    try {
      const Demo = () => {
        const [open, setOpen] = useState(false);

        return (
          <Table
            pagination={false}
            scroll={{ y: 200 }}
            columns={[
              {
                key: 'name',
                dataIndex: 'name',
                title: (
                  <Popover
                    open={open}
                    onOpenChange={setOpen}
                    trigger="click"
                    content={<button type="button">Popover Content</button>}
                  >
                    <button type="button">Name</button>
                  </Popover>
                ),
              },
            ]}
            dataSource={[{ key: '1', name: 'Bamboo' }]}
          />
        );
      };

      const { container } = render(<Demo />);

      fireEvent.click(container.querySelector('thead button')!);
      await waitFakeTimer();

      expect(document.body.querySelectorAll('.ant-popover')).toHaveLength(1);

      fireEvent.click(document.body.querySelector('.ant-popover button')!);
      await waitFakeTimer();

      expect(document.body.querySelectorAll('.ant-popover')).toHaveLength(1);
    } finally {
      jest.runOnlyPendingTimers();
      jest.useRealTimers();
    }
  });

  describe('reduced motion', () => {
    const originalMatchMedia = window.matchMedia;

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
      jest.clearAllTimers();
      jest.useRealTimers();
    });

    it.each([true, false])(
      'respects reduced motion preference (%s) when changing pages',
      async (reducedMotion) => {
        const mediaQuery = Object.assign(new EventTarget(), {
          media: '(prefers-reduced-motion: reduce)',
          matches: !reducedMotion,
        }) as MediaQueryList;
        window.matchMedia = jest.fn((query) =>
          query === mediaQuery.media ? mediaQuery : originalMatchMedia(query),
        );
        const { container } = render(
          <Table
            columns={[{ dataIndex: 'key' }]}
            dataSource={[{ key: 'first' }, { key: 'second' }]}
            pagination={{ pageSize: 1 }}
            scroll={{ y: 20 }}
          />,
        );
        const body = container.querySelector<HTMLDivElement>('.ant-table-body')!;
        body.scrollTop = 100;
        act(() => {
          Object.assign(mediaQuery, { matches: reducedMotion });
          mediaQuery.dispatchEvent(Object.assign(new Event('change'), { matches: reducedMotion }));
        });
        fireEvent.click(container.querySelector<HTMLButtonElement>('.ant-pagination-next button')!);
        expect(body.scrollTop).toBe(reducedMotion ? 0 : 100);
        await waitFakeTimer();
        expect(body.scrollTop).toBe(0);
      },
    );
  });

  it('support reference', () => {
    const tblRef = React.createRef<TableRef>();
    const { container } = render(<Table ref={tblRef} />);

    const wrapDom = container.querySelector('.ant-table-wrapper')!;

    expect(tblRef.current).toHaveClass('ant-table-wrapper');
    expect(tblRef.current?.nativeElement).toBe(wrapDom);
    expect(typeof tblRef.current?.scrollTo === 'function').toBeTruthy();
  });

  describe('getCurrentDataSource', () => {
    type Row = { key: number };
    const data = [{ key: 3 }, { key: 2 }, { key: 1 }];
    const column: ColumnType<Row> = {
      dataIndex: 'key',
      sorter: (a, b) => a.key - b.key,
      filters: [{ text: 'Odd', value: 1 }],
      onFilter: (value, record) => record.key % 2 === value,
    };

    it('reads filtered and sorted rows before or after pagination', () => {
      const ref = React.createRef<TableRef<Row>>();
      const { container } = render(
        <Table
          ref={ref}
          dataSource={data}
          columns={[{ ...column, defaultSortOrder: 'ascend', defaultFilteredValue: [1] }]}
          pagination={{ pageSize: 1 }}
        />,
      );

      const { getCurrentDataSource } = ref.current!;
      expect(getCurrentDataSource()).toEqual([data[2], data[0]]);
      expect(getCurrentDataSource({ currentPage: true })).toEqual([data[2]]);
      fireEvent.click(container.querySelector('.ant-pagination-next button')!);
      expect(getCurrentDataSource({ currentPage: true })).toEqual([data[0]]);
      expect(ref.current?.getCurrentDataSource()).toEqual([data[2], data[0]]);
    });

    it('reflects external updates without firing onChange or sharing the result array', () => {
      const ref = React.createRef<TableRef<Row>>();
      const onChange = jest.fn();
      const { rerender } = render(<Table ref={ref} dataSource={[]} onChange={onChange} />);
      const { getCurrentDataSource } = ref.current!;
      expect(getCurrentDataSource()).toEqual([]);
      rerender(
        <Table
          ref={ref}
          dataSource={data}
          columns={[{ ...column, sortOrder: 'ascend', filteredValue: [1] }]}
          pagination={false}
          onChange={onChange}
        />,
      );
      const rows = getCurrentDataSource();
      expect(rows).toEqual([data[2], data[0]]);
      expect(ref.current?.getCurrentDataSource()).not.toBe(rows);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  it('support reference scrollTo', () => {
    const tblRef = React.createRef<TableRef>();
    const { container } = render(
      <Table
        ref={tblRef}
        scroll={{ y: 100 }}
        columns={[{ dataIndex: 'key' }]}
        dataSource={[{ key: 'bamboo' }]}
      />,
    );
    const body = container.querySelector<HTMLDivElement>('.ant-table-body')!;
    body.scrollTo = jest.fn();

    tblRef.current?.scrollTo({ top: 100 });
    expect(body.scrollTo).toHaveBeenCalledWith({ top: 100 });

    const row = container.querySelector<HTMLElement>('[data-row-key="bamboo"]')!;
    const scrollIntoView = jest.spyOn(row, 'scrollIntoView');

    tblRef.current?.scrollTo({ key: 'bamboo' });
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
    scrollIntoView.mockRestore();
  });

  it('support hidden columns', () => {
    const columns = [
      {
        key: 1,
        title: 'title1',
      },
      {
        key: 2,
        title: 'title2',
        hidden: true,
      },
      {
        key: 3,
        title: 'title3',
      },
    ];
    const { container } = render(<Table columns={columns} />);

    expect(container.querySelectorAll('.ant-table-thead th')[1].innerHTML).toBe('title3');
    expect(container.querySelectorAll('.ant-table-thead th')).toHaveLength(2);
  });

  it('support hidden columns in Group table head', () => {
    const columns = [
      {
        key: '1',
        title: 'title1',
      },
      {
        key: '2',
        title: 'title2',
        hidden: true,
        children: [
          { key: '2-1', title: 'title2-1' },
          { key: '2-2', title: 'title2-2' },
          { key: '2-3', title: 'title2-3' },
        ],
      },
      {
        key: '3',
        title: 'title3',
        children: [
          { key: '3-1', title: 'title3-1', hidden: true },
          { key: '3-2', title: 'title3-2' },
          { key: '3-3', title: 'title3-3', hidden: true },
        ],
      },
    ];
    const { container } = render(<Table columns={columns} />);

    expect(
      container.querySelectorAll('.ant-table-thead tr')[0].querySelectorAll('th')[1].innerHTML,
    ).toBe('title3');
    expect(
      container.querySelectorAll('.ant-table-thead tr')[0].querySelectorAll('th'),
    ).toHaveLength(2);
    expect(
      container.querySelectorAll('.ant-table-thead tr')[1].querySelectorAll('th')[0].innerHTML,
    ).toBe('title3-2');
    expect(
      container.querySelectorAll('.ant-table-thead tr')[1].querySelectorAll('th'),
    ).toHaveLength(1);
  });

  it('support disable row hover', () => {
    const { container } = render(
      <Table
        columns={[
          {
            title: 'Name',
            key: 'name',
            dataIndex: 'name',
          },
        ]}
        dataSource={[
          {
            name: 'name1',
          },
        ]}
        rowHoverable={false}
      />,
    );
    const cell = container.querySelector('.ant-table-row .ant-table-cell')!;

    fireEvent.mouseEnter(cell);
    expect(container.querySelectorAll('.ant-table-cell-row-hover')).toHaveLength(0);
  });

  it('should add no-header class only when header and title are absent', () => {
    const columns = [{ title: 'Name', dataIndex: 'name' }];
    const dataSource = [{ key: 1, name: 'Jack' }];
    const { container, rerender } = render(
      <Table bordered showHeader={false} columns={columns} dataSource={dataSource} />,
    );

    expect(container.querySelector('.ant-table')).toHaveClass('ant-table-no-header');

    rerender(<Table bordered showHeader columns={columns} dataSource={dataSource} />);

    expect(container.querySelector('.ant-table')).not.toHaveClass('ant-table-no-header');

    rerender(
      <Table
        bordered
        showHeader={false}
        title={() => 'Title'}
        columns={columns}
        dataSource={dataSource}
      />,
    );

    expect(container.querySelector('.ant-table')).not.toHaveClass('ant-table-no-header');
  });

  it('rowSelection should support align', () => {
    const wrapper = render(
      <Table
        columns={[{ title: 'Name', dataIndex: 'name' }]}
        dataSource={[{ key: 1, name: 'Jack' }]}
        rowSelection={{ align: 'right' }}
      />,
    );

    expect(wrapper.container.querySelector('.ant-table-selection-column')).toHaveStyle({
      textAlign: 'right',
    });
  });
});
