import * as React from 'react';

import type { ColumnProps, TableProps, TableRef } from '..';
import Table from '..';
import type { GetRef } from '../../_util/type';

const { Column, ColumnGroup } = Table;

describe('Table.typescript', () => {
  it('Column', () => {
    const table = (
      <Table>
        <Column dataIndex="test" title="test" sorter />
      </Table>
    );
    expect(table).toBeTruthy();
  });
  it('ColumnGroup', () => {
    const table = (
      <Table>
        <Column dataIndex="test" title="test" sorter />
        <ColumnGroup>
          <Column dataIndex="test" title="test" sorter />
        </ColumnGroup>
      </Table>
    );
    expect(table).toBeTruthy();
  });
  it('selections', () => {
    const table = <Table rowSelection={{ selections: [Table.SELECTION_ALL] }} />;
    expect(table).toBeTruthy();
  });

  it('generic', () => {
    interface RecordType {
      key: string;
    }
    const table = <Table<RecordType> dataSource={[{ key: 'Bamboo' }]} />;
    expect(table).toBeTruthy();
  });

  it('infers the row from dataSource with an untyped ref', () => {
    const data = [{ key: 1, age: 20 }];
    const table = (
      <Table
        ref={React.createRef<TableRef>()}
        dataSource={data}
        columns={[
          {
            // @ts-expect-error: The ref must not widen the row to any.
            render: (_, row) => row.missing,
          },
        ]}
      />
    );
    expect(table).toBeTruthy();

    const ref = React.createRef<GetRef<typeof Table>>();
    const byKey = (
      <Table
        ref={ref}
        dataSource={data}
        // @ts-expect-error: GetRef should preserve rowKey inference too.
        rowKey={(row) => row.missing}
      />
    );
    expect(byKey).toBeTruthy();
  });

  it('accepts legacy table handles in object, optional and forwarded refs', () => {
    type Row = { key: number };
    type ScrollHandle = Pick<TableRef, 'nativeElement' | 'scrollTo'>;
    type PublicHandle = { nativeElement: HTMLDivElement; scrollTo: TableRef['scrollTo'] };
    const data = [{ key: 1 }];
    const legacy = React.createRef<ScrollHandle>();
    const optional = (ref?: typeof legacy) => <Table dataSource={data} ref={ref} />;
    const byProp = (ref: React.Ref<PublicHandle>) => <Table dataSource={data} ref={ref} />;
    const Wrapped = React.forwardRef<ScrollHandle, TableProps<Row>>((props, ref) => (
      <Table<Row> {...props} ref={ref} />
    ));
    expect(optional(legacy)).toBeTruthy();
    expect(byProp(legacy)).toBeTruthy();
    expect(<Wrapped ref={legacy} dataSource={data} />).toBeTruthy();
  });

  it('keeps the full getter in callbacks and rejects incompatible or narrower row refs', () => {
    const data = [{ key: 1, age: 20 }];
    const table = (
      <Table
        dataSource={data}
        ref={(instance) => {
          const rows = instance?.getCurrentDataSource();
          // @ts-expect-error: The callback must infer the dataSource row type.
          rows?.map((row) => row.missing);
        }}
      />
    );
    expect(table).toBeTruthy();

    const ref = React.createRef<TableRef<{ name: string }>>();
    // @ts-expect-error: The getter must return records matching the data.
    expect(<Table dataSource={data} ref={ref} />).toBeTruthy();

    const narrower = React.createRef<TableRef<{ key: number; age: number; name: string }>>();
    // @ts-expect-error: Rows in dataSource do not have a name.
    expect(<Table dataSource={data} ref={narrower} />).toBeTruthy();
  });

  it('ColumnProps', () => {
    interface User {
      name: string;
    }

    const columns: ColumnProps<User>[] = [
      {
        title: 'Name',
        dataIndex: 'name',
        filterSearch: (input, record) => ((record as any).title as string).includes(input),
      },
    ];

    expect(columns).toBeTruthy();
  });

  it('table pagination position support none', () => {
    const table = <Table pagination={{ position: ['none', 'none'] }} />;
    expect(table).toBeTruthy();
  });
});
