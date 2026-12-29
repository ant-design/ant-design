import * as React from 'react';
import type { Reference } from '@rc-component/table';

import type { ColumnProps, TableRef } from '..';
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

  it('accepts legacy object refs while rejecting incompatible typed refs', () => {
    const data = [{ key: 1, age: 20 }];
    const legacy = React.createRef<Reference>();
    expect(<Table dataSource={data} ref={legacy} />).toBeTruthy();

    const ref = React.createRef<TableRef<{ name: string }>>();
    // @ts-expect-error: The getter must return records matching the data.
    expect(<Table dataSource={data} ref={ref} />).toBeTruthy();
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
