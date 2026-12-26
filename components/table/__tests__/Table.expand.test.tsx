import React from 'react';

import type { FormInstance } from '../../form';
import Form from '../../form';
import Input from '../../input';
import type { TableProps } from '..';
import Table from '..';
import { fireEvent, render } from '../../../tests/utils';

const columns: TableProps['columns'] = [
  {
    title: 'Name',
    key: 'name',
    dataIndex: 'name',
  },
];

const John = {
  key: '1',
  firstName: 'John',
  lastName: 'Brown',
  age: 32,
};

const Jim = {
  key: '2',
  firstName: 'Jim',
  lastName: 'Green',
  age: 42,
};

const data = [
  {
    ...John,

    children: [
      {
        ...Jim,
      },
    ],
  },
];

describe('Table.expand', () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it('click to expand', () => {
    const { container, asFragment } = render(<Table columns={columns} dataSource={data} />);
    fireEvent.click(container.querySelector('.ant-table-row-expand-icon')!);
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('preserves input value and focus outside the expand column when tree data is added', () => {
    const editableColumns: TableProps<typeof John>['columns'] = [
      { dataIndex: 'firstName' },
      { key: 'edit', render: (_, record) => <input aria-label={record.firstName} /> },
    ];
    const { getByRole, rerender } = render(<Table columns={editableColumns} dataSource={[John]} />);
    const input = getByRole('textbox', { name: 'John' });
    input.focus();
    fireEvent.change(input, { target: { value: 'Edited name' } });

    rerender(<Table columns={editableColumns} dataSource={[John, { ...Jim, children: [] }]} />);

    const existingInput = getByRole('textbox', { name: 'John' });
    expect(existingInput).toHaveValue('Edited name');
    expect(existingInput).toHaveFocus();
  });

  it.each([false, true])(
    'keeps a flat expand-column input native, then seats it beside the control when nested (selection %s)',
    (withSelection) => {
      const rowSelection = withSelection ? {} : undefined;
      const editableColumns: TableProps<typeof John>['columns'] = [
        { title: 'Name', children: [{ key: 'edit', render: () => <input aria-label="Name" /> }] },
      ];
      const { getByRole, rerender } = render(
        <Table columns={editableColumns} dataSource={[John]} rowSelection={rowSelection} />,
      );
      const input = getByRole('textbox', { name: 'Name' });
      expect(input.parentElement).toBe(input.closest('td'));
      expect(input.closest('[data-table-tree-cell]')).toBeNull();
      input.focus();
      fireEvent.change(input, { target: { value: 'Edited name' } });
      expect(input).toHaveValue('Edited name');
      expect(input).toHaveFocus();

      rerender(<Table columns={editableColumns} dataSource={data} rowSelection={rowSelection} />);

      const nestedInput = getByRole('textbox', { name: 'Name' });
      const layout = nestedInput.closest('td')?.querySelector('[data-table-tree-cell]');
      expect(layout).toContainElement(getByRole('button', { name: 'Expand row' }));
      expect(nestedInput.parentElement).toBe(layout?.lastElementChild);
      expect(getByRole('button', { name: 'Expand row' }).parentElement).not.toBe(
        nestedInput.parentElement,
      );
    },
  );

  it('preserves tree row headers and cell props with a custom prefix and expand column', () => {
    const { getByRole } = render(
      <Table
        prefixCls="tree-table"
        columns={[
          { dataIndex: 'age' },
          {
            dataIndex: 'firstName',
            rowScope: 'row',
            onCell: () => ({ title: 'Full name' }),
          },
        ]}
        dataSource={data}
        expandable={{ expandIconColumnIndex: 1 }}
      />,
    );

    const cell = getByRole('rowheader', { name: /John/ });
    expect(cell).toHaveAttribute('scope', 'row');
    expect(cell).toHaveAttribute('title', 'Full name');
    expect(cell).toHaveClass('tree-table-cell-with-append');
    expect(cell.querySelector('[data-table-tree-cell]')).toContainElement(
      getByRole('button', { name: 'Expand row' }),
    );
  });

  it('preserves the title and native content of an ellipsized expand cell', () => {
    const { getByRole } = render(
      <Table columns={[{ dataIndex: 'firstName', ellipsis: true }]} dataSource={data} />,
    );

    const cell = getByRole('cell', { name: /John/ });
    expect(cell).toHaveAttribute('title', 'John');
    expect(cell).toHaveClass('ant-table-cell-ellipsis');
    expect(cell.querySelector('[data-table-tree-cell]')).toBeNull();
  });

  it('places a nested React label beside the tree expand control', () => {
    const label = 'A long tree label with enough words to wrap across multiple lines';
    const { getByRole } = render(
      <Table
        columns={[
          {
            dataIndex: 'name',
            render: (name: string) => <span className="tree-label">{name}</span>,
          },
        ]}
        dataSource={[{ key: 'parent', name: label, children: [{ key: 'child', name: 'Child' }] }]}
        pagination={false}
      />,
    );

    const cell = getByRole('cell', { name: label });
    const layout = cell.querySelector('[data-table-tree-cell]');
    const text = cell.querySelector('.tree-label');
    expect(layout).toContainElement(getByRole('button', { name: 'Expand row' }));
    expect(text?.parentElement).toBe(layout?.lastElementChild);
    expect(getByRole('button', { name: 'Expand row' }).parentElement).not.toBe(text?.parentElement);
    expect(text).toHaveTextContent(label);
  });

  it('keeps a flat editable cell on the native cell and focused while typing', () => {
    const columns: TableProps['columns'] = [
      { dataIndex: 'name', render: () => <input aria-label="Name" /> },
    ];
    const dataSource = [{ key: '1', name: 'Ada' }];
    const { getByRole, rerender } = render(
      <Table columns={columns} dataSource={dataSource} pagination={false} />,
    );
    const input = getByRole('textbox', { name: 'Name' });
    expect(input.parentElement).toBe(input.closest('td'));
    expect(input.closest('td')?.querySelector('[data-table-tree-cell]')).toBeNull();

    input.focus();
    fireEvent.change(input, { target: { value: 'Ada Lovelace' } });
    rerender(<Table columns={columns} dataSource={dataSource} pagination={false} />);

    const typed = getByRole('textbox', { name: 'Name' });
    expect(typed.parentElement).toBe(typed.closest('td'));
    expect(typed).toHaveValue('Ada Lovelace');
    expect(typed).toHaveFocus();
  });

  it('renders a custom scroll body with tree data', () => {
    const body = jest.fn((records: ReadonlyArray<(typeof data)[number]>) => (
      <div>{records[0].firstName}</div>
    ));
    const { getByText } = render(
      <Table
        columns={[{ dataIndex: 'firstName', width: 120 }]}
        components={{ body }}
        dataSource={data}
        scroll={{ y: 120 }}
      />,
    );

    expect(getByText('John')).toBeInTheDocument();
    expect(body).toHaveBeenCalledWith(
      data,
      expect.objectContaining({ onScroll: expect.any(Function) }),
    );
  });

  it('force renders expanded form fields before expansion', async () => {
    const formRef = React.createRef<FormInstance>();

    const { container } = render(
      <Form ref={formRef}>
        <Table
          columns={columns}
          dataSource={[John]}
          expandable={{
            forceRender: true,
            expandedRowRender: (record) => (
              <Form.Item
                name={['expanded', record.key]}
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input />
              </Form.Item>
            ),
          }}
        />
      </Form>,
    );

    expect(container.querySelector('.ant-table-expanded-row')).toHaveStyle({ display: 'none' });
    expect(container.querySelector('input')).toBeTruthy();
    await expect(formRef.current!.validateFields({ validateOnly: true })).rejects.toMatchObject({
      errorFields: [{ name: ['expanded', '1'], errors: ['Required'] }],
    });
  });

  it('expandRowByClick should not block click icon', () => {
    const { container } = render(
      <Table
        columns={columns}
        dataSource={[John, Jim]}
        expandable={{
          expandRowByClick: true,
          expandedRowRender: () => '',
        }}
      />,
    );
    fireEvent.click(container.querySelector('.ant-table-row-expand-icon')!);
    expect(container.querySelector('.ant-table-row-expand-icon-expanded')).toBeTruthy();

    fireEvent.click(container.querySelector('.ant-table-row-expand-icon')!);
    expect(container.querySelector('.ant-table-row-expand-icon-collapsed')).toBeTruthy();
  });

  it('show expandIcon', () => {
    const { container } = render(
      <Table
        columns={[{ dataIndex: 'key' }]}
        dataSource={[{ key: 233 }]}
        expandable={{
          expandIcon: () => <div className="expand-icon" />,
        }}
      />,
    );
    expect(container.querySelectorAll('.expand-icon')).toHaveLength(1);
    expect(warnSpy).toHaveBeenCalledWith(
      'Warning: [antd: Table] `expandable.expandIcon` is deprecated. Please use `components.ExpandIcon` instead.',
    );
  });

  describe('expand all', () => {
    const expandedRowRender = () => <div>Expanded content</div>;

    it('expands and collapses all rows on the current page', () => {
      const onExpandAll = jest.fn();
      const onExpandedRowsChange = jest.fn();
      const columnTitle = jest.fn(({ expandIcon }) => (
        <div className="expand-column-title">
          {expandIcon}
          <span>Details</span>
        </div>
      ));
      const { container } = render(
        <Table
          columns={columns}
          dataSource={[John, Jim, { ...John, key: '3' }]}
          locale={{ collapseAll: 'Collapse current page', expandAll: 'Expand current page' }}
          pagination={{ pageSize: 2 }}
          expandable={{
            columnTitle,
            expandedRowRender,
            onExpandAll,
            onExpandedRowsChange,
            showExpandAll: true,
          }}
        />,
      );

      const expandAllIcon = container.querySelector<HTMLButtonElement>(
        'thead .ant-table-row-expand-icon',
      )!;
      expect(columnTitle).toHaveBeenCalledWith({ expandIcon: expect.anything() });
      expect(container.querySelector('.expand-column-title')).toHaveTextContent('Details');
      expect(expandAllIcon).toHaveAccessibleName('Expand current page');
      expect(expandAllIcon).toHaveAttribute('aria-expanded', 'false');
      expect(expandAllIcon).toHaveClass('ant-table-row-expand-icon-collapsed');

      fireEvent.click(expandAllIcon);
      expect(expandAllIcon).toHaveAccessibleName('Collapse current page');
      expect(expandAllIcon).toHaveAttribute('aria-expanded', 'true');
      expect(expandAllIcon).toHaveClass('ant-table-row-expand-icon-expanded');
      expect(container.querySelectorAll('.ant-table-expanded-row')).toHaveLength(2);
      expect(onExpandAll).toHaveBeenLastCalledWith(true);
      expect(onExpandedRowsChange).toHaveBeenLastCalledWith(['1', '2']);

      fireEvent.click(expandAllIcon);
      expect(expandAllIcon).toHaveAttribute('aria-expanded', 'false');
      expect(onExpandAll).toHaveBeenLastCalledWith(false);
      expect(onExpandedRowsChange).toHaveBeenLastCalledWith([]);
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it.each([false, true])('uses components.ExpandIcon with legacy icon: %s', (withLegacyIcon) => {
      const { container } = render(
        <Table
          columns={columns}
          dataSource={[John, Jim]}
          pagination={false}
          components={{
            ExpandIcon: ({ type, record, expanded, expandable, onClick }) => (
              <button
                type="button"
                className={type === 'all' ? 'custom-expand-all-icon' : 'custom-expand-row-icon'}
                data-record-key={type === 'row' ? record.key : undefined}
                aria-expanded={expanded}
                disabled={!expandable}
                onClick={onClick}
              />
            ),
          }}
          expandable={{
            expandedRowRender,
            expandIcon: withLegacyIcon ? () => <span className="legacy-expand-icon" /> : undefined,
            showExpandAll: true,
          }}
        />,
      );

      expect(container.querySelector('thead .custom-expand-all-icon')).toBeTruthy();
      expect(container.querySelectorAll('tbody .custom-expand-row-icon')).toHaveLength(2);
      expect(container.querySelector('.legacy-expand-icon')).toBeFalsy();

      fireEvent.click(container.querySelector('.custom-expand-all-icon')!);
      expect(container.querySelectorAll('.ant-table-expanded-row')).toHaveLength(2);

      if (withLegacyIcon) {
        expect(warnSpy).toHaveBeenCalledWith(
          'Warning: [antd: Table] `expandable.expandIcon` is deprecated. Please use `components.ExpandIcon` instead.',
        );
      } else {
        expect(warnSpy).not.toHaveBeenCalled();
      }
    });

    it('keeps expandable.expandIcon as a row-only fallback', () => {
      const { container } = render(
        <Table
          columns={columns}
          dataSource={[John, Jim]}
          pagination={false}
          expandable={{
            expandedRowRender,
            expandIcon: ({ onExpand, record }) => (
              <button
                type="button"
                className="legacy-expand-icon"
                onClick={(event) => onExpand(record, event)}
              />
            ),
            showExpandAll: true,
          }}
        />,
      );

      expect(container.querySelector('thead .ant-table-row-expand-icon')).toBeTruthy();
      expect(container.querySelector('thead .legacy-expand-icon')).toBeFalsy();
      expect(container.querySelectorAll('tbody .legacy-expand-icon')).toHaveLength(2);

      fireEvent.click(container.querySelector('tbody .legacy-expand-icon')!);
      expect(container.querySelectorAll('.ant-table-expanded-row')).toHaveLength(1);
    });

    it('does not remount inline legacy expand icons on rerender', () => {
      const onMount = jest.fn();
      const LegacyIcon = ({
        label,
        onExpand,
        record,
      }: {
        label: string;
        onExpand: (record: typeof John, event: React.MouseEvent<HTMLElement>) => void;
        record: typeof John;
      }) => {
        React.useEffect(() => {
          onMount();
        }, []);

        return (
          <button
            type="button"
            className="stateful-legacy-icon"
            onClick={(event) => onExpand(record, event)}
          >
            {label}
          </button>
        );
      };
      const renderTable = (label: string) => (
        <Table<typeof John>
          columns={[{ dataIndex: 'firstName', title: 'Name' }]}
          dataSource={[John, Jim]}
          pagination={false}
          expandable={{
            expandedRowRender,
            expandIcon: (props) => <LegacyIcon {...props} label={label} />,
          }}
        />
      );
      const { container, rerender } = render(renderTable('First'));

      const initialMountCount = onMount.mock.calls.length;
      expect(initialMountCount).toBeGreaterThan(0);
      rerender(renderTable('Second'));
      expect(onMount).toHaveBeenCalledTimes(initialMountCount);
      expect(
        [...container.querySelectorAll('.stateful-legacy-icon')].every(
          (icon) => icon.textContent === 'Second',
        ),
      ).toBe(true);
    });

    it('renders a spaced header icon when no rows are expandable', () => {
      const { container } = render(
        <Table
          columns={columns}
          dataSource={[John]}
          expandable={{
            expandedRowRender,
            rowExpandable: () => false,
            showExpandAll: true,
          }}
        />,
      );

      expect(
        container.querySelector(
          'thead span.ant-table-row-expand-icon.ant-table-row-expand-icon-spaced',
        ),
      ).toBeTruthy();
      expect(container.querySelector('thead button.ant-table-row-expand-icon')).toBeFalsy();
    });
  });

  it('row indent padding should be 0px when indentSize defined as 0', () => {
    const { container } = render(<Table indentSize={0} columns={columns} dataSource={data} />);

    fireEvent.click(container.querySelector('.ant-table-row-expand-icon')!);

    expect(container.querySelector<HTMLElement>('.indent-level-1')).toHaveStyle({
      paddingLeft: '0px',
    });
  });

  it('has right aria-expanded state', () => {
    const { container } = render(<Table columns={columns} dataSource={data} />);
    expect(container.querySelector('[aria-expanded=false]')).toBeTruthy();
    fireEvent.click(container.querySelector('.ant-table-row-expand-icon')!);
    expect(container.querySelector('[aria-expanded=true]')).toBeTruthy();
  });

  describe('expandIconColumnIndex', () => {
    it('basic', () => {
      const { container } = render(
        <Table
          columns={[{ dataIndex: 'key' }]}
          dataSource={[{ key: 'bamboo' }]}
          expandable={{
            expandIconColumnIndex: 1,
            expandedRowRender: () => '',
          }}
        />,
      );

      // header has td element (a11y): https://github.com/react-component/table/pull/859
      const tdNodeList = container.querySelectorAll('tbody td');

      expect(tdNodeList[0].textContent).toBe('bamboo');
      expect(tdNodeList[1].querySelector('.ant-table-row-expand-icon')).toBeTruthy();
    });

    it('work with selection', () => {
      const { container } = render(
        <Table
          columns={[{ dataIndex: 'key' }]}
          dataSource={[{ key: 'bamboo' }]}
          expandable={{
            expandIconColumnIndex: 2,
            expandedRowRender: () => '',
          }}
          rowSelection={{}}
        />,
      );
      const tdNodeList = container.querySelectorAll('tbody td');
      expect(tdNodeList[0].querySelector('.ant-checkbox-input')).toBeTruthy();
      expect(tdNodeList[1].textContent).toBe('bamboo');
      expect(tdNodeList[2].querySelector('.ant-table-row-expand-icon')).toBeTruthy();
    });
  });
});
