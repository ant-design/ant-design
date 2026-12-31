import React from 'react';
import userEvent from '@testing-library/user-event';

import type { TableProps } from '..';
import Table from '..';
import { resetWarned } from '../../_util/warning';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import type { Locale } from '../../locale';
import enUS from '../../locale/en_US';
import frFR from '../../locale/fr_FR';
import zhTW from '../../locale/zh_TW';
import type { TableRowSelection } from '../interface';

describe('Table.rowSelection', () => {
  window.requestAnimationFrame = (callback) => window.setTimeout(callback, 16);
  window.cancelAnimationFrame = window.clearTimeout;

  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterEach(() => {
    errorSpy.mockReset();
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  const columns: TableProps['columns'] = [
    {
      title: 'Name',
      dataIndex: 'name',
    },
  ];

  const data = [
    { key: 0, name: 'Jack' },
    { key: 1, name: 'Lucy' },
    { key: 2, name: 'Tom' },
    { key: 3, name: 'Jerry' },
  ];

  function createTable(props: TableProps<any> = {}) {
    return <Table columns={columns} dataSource={data} rowSelection={{}} {...props} />;
  }

  function renderedNames(container: ReturnType<typeof render>['container']) {
    const namesList: Node['textContent'][] = [];
    container
      ?.querySelector('.ant-table-tbody')
      ?.querySelectorAll<HTMLTableRowElement>('tr')
      ?.forEach((tr) => {
        namesList.push(tr?.querySelectorAll<HTMLTableCellElement>('td')?.[1]?.textContent);
      });
    return namesList;
  }

  const getSelections = (container: HTMLElement) => {
    const keys: React.Key[] = [];
    container.querySelectorAll<HTMLTableRowElement>('.ant-table-tbody tr').forEach((row) => {
      const key = row.getAttribute('data-row-key');
      if (key && row.querySelector<HTMLInputElement>('input')?.checked) {
        if (Number.isNaN(Number(key))) {
          // rowKey
          keys.push(key);
        } else {
          keys.push(Number(key));
        }
      }
    });
    return keys;
  };

  const getIndeterminateSelection = (container: HTMLElement) => {
    const keys: React.Key[] = [];
    container.querySelectorAll<HTMLTableRowElement>('.ant-table-tbody tr').forEach((row) => {
      const key = row.getAttribute('data-row-key');
      if (key && row.querySelector<HTMLElement>('.ant-checkbox-indeterminate')) {
        if (Number.isNaN(Number(key))) {
          // rowKey
          keys.push(key);
        } else {
          keys.push(Number(key));
        }
      }
    });
    return keys;
  };

  it('select default row', () => {
    const { container } = render(createTable({ rowSelection: { defaultSelectedRowKeys: [0] } }));
    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(getSelections(container)).toEqual([0]);

    fireEvent.click(checkboxes[1]);
    expect(getSelections(container)).toEqual([]);

    fireEvent.click(checkboxes[0]);
    expect(getSelections(container)).toEqual([0, 1, 2, 3]);

    fireEvent.click(checkboxes[0]);
    expect(getSelections(container)).toEqual([]);
  });

  it('select by checkbox', () => {
    const { container } = render(createTable());
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');

    fireEvent.click(checkboxes[0]);
    expect(getSelections(container)).toEqual([0, 1, 2, 3]);

    fireEvent.click(checkboxes[1]);
    expect(getSelections(container)).toEqual([1, 2, 3]);

    fireEvent.click(checkboxes[1]);
    expect(getSelections(container)).toEqual([0, 1, 2, 3]);
  });

  it('select by radio', () => {
    const { container } = render(createTable({ rowSelection: { type: 'radio' } }));
    const radios = container.querySelectorAll('input[type="radio"]');

    expect(radios.length).toBe(4);
    fireEvent.click(radios[0]);
    expect(getSelections(container)).toEqual([0]);

    fireEvent.click(radios[radios.length - 1]);
    expect(getSelections(container)).toEqual([3]);
  });

  it('pass getCheckboxProps to checkbox', () => {
    const rowSelection = {
      getCheckboxProps: (record: any) => ({
        disabled: record.name === 'Lucy',
        indeterminate: record.name === 'Tom',
        name: record.name,
      }),
    };

    const { container } = render(createTable({ rowSelection }));
    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');

    expect(checkboxes[1].disabled).toBe(false);
    expect(checkboxes[1].name).toBe(data[0].name);
    expect(checkboxes[2].disabled).toBe(true);
    expect(checkboxes[2].name).toBe(data[1].name);

    expect(getIndeterminateSelection(container)).toEqual([2]);
  });

  it('should have default aria-label', () => {
    const { container } = render(createTable({ rowSelection: {} }));
    // Skip the header checkbox, start from body checkboxes
    const checkboxes = container.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]');

    expect(checkboxes[0].getAttribute('aria-label')).toBe('Select row');
    expect(checkboxes[1].getAttribute('aria-label')).toBe('Select row');
    expect(checkboxes[2].getAttribute('aria-label')).toBe('Select row');
  });

  it('should support custom aria-label from getCheckboxProps', () => {
    const rowSelection = {
      getCheckboxProps: (record: any) => ({
        'aria-label': `Select ${record.name}`,
      }),
    };
    const { container } = render(createTable({ rowSelection }));
    const checkboxes = container.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]');

    expect(checkboxes[0].getAttribute('aria-label')).toBe('Select Jack');
    expect(checkboxes[1].getAttribute('aria-label')).toBe('Select Lucy');
  });

  it('should have default aria-label for radio type', () => {
    const { container } = render(createTable({ rowSelection: { type: 'radio' } }));
    const radios = container.querySelectorAll<HTMLInputElement>('tbody input[type="radio"]');

    expect(radios[0].getAttribute('aria-label')).toBe('Select row');
    expect(radios[1].getAttribute('aria-label')).toBe('Select row');
    expect(radios[2].getAttribute('aria-label')).toBe('Select row');
  });

  it('should have selected aria-label when row is selected', () => {
    const { container } = render(createTable({ rowSelection: { defaultSelectedRowKeys: [0, 1] } }));
    const checkboxes = container.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]');

    expect(checkboxes[0].getAttribute('aria-label')).toBe('Row selected');
    expect(checkboxes[1].getAttribute('aria-label')).toBe('Row selected');
    expect(checkboxes[2].getAttribute('aria-label')).toBe('Select row');
  });

  it('should localize row selection accessible names', () => {
    const { container, rerender } = render(
      <ConfigProvider locale={zhTW}>
        {createTable({ rowSelection: { defaultSelectedRowKeys: [0] } })}
      </ConfigProvider>,
    );
    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');

    expect(checkboxes[0]).toHaveAttribute('aria-label', '選取目前頁面');
    expect(checkboxes[1]).toHaveAttribute('aria-label', '列已選取');
    expect(checkboxes[2]).toHaveAttribute('aria-label', '選取列');

    rerender(
      <ConfigProvider locale={zhTW}>
        {createTable({ rowSelection: { type: 'radio' } })}
      </ConfigProvider>,
    );
    const radios = container.querySelectorAll<HTMLInputElement>('input[type="radio"]');

    expect(radios[0]).toHaveAttribute('aria-label', '選取列');
    expect(radios[1]).toHaveAttribute('aria-label', '選取列');
  });

  it('should update row selection accessible names when locale changes', () => {
    const rowSelection = { selections: true };
    const customLocale = {
      ...enUS,
      locale: 'custom',
      Table: {
        ...enUS.Table,
        selectAll: 'Choose all rows',
        selectRow: 'Choose row',
        selectedRow: 'Row chosen',
        selectionMenu: 'Choose rows menu',
      },
    };
    const renderTable = (locale: Locale) => (
      <ConfigProvider locale={locale}>
        <Table columns={columns} dataSource={data} pagination={false} rowSelection={rowSelection} />
      </ConfigProvider>
    );
    const { container, rerender } = render(renderTable(customLocale));

    expect(container.querySelector('thead input')).toHaveAttribute('aria-label', 'Choose all rows');
    expect(container.querySelector('tbody input')).toHaveAttribute('aria-label', 'Choose row');
    expect(container.querySelector('.ant-table-selection-extra [role="button"]')).toHaveAttribute(
      'aria-label',
      'Choose rows menu',
    );

    rerender(renderTable(zhTW));

    expect(container.querySelector('thead input')).toHaveAttribute('aria-label', '選取目前頁面');
    expect(container.querySelector('tbody input')).toHaveAttribute('aria-label', '選取列');
    expect(container.querySelector('.ant-table-selection-extra [role="button"]')).toHaveAttribute(
      'aria-label',
      '選取選單',
    );
  });

  it('should localize row selection accessible names in French', () => {
    const { container } = render(
      <ConfigProvider locale={frFR}>
        {createTable({ rowSelection: { defaultSelectedRowKeys: [0], selections: true } })}
      </ConfigProvider>,
    );
    const checkboxes = container.querySelectorAll<HTMLInputElement>('tbody input');

    expect(checkboxes[0]).toHaveAttribute('aria-label', 'Ligne sélectionnée');
    expect(checkboxes[1]).toHaveAttribute('aria-label', 'Sélectionner la ligne');
    expect(container.querySelector('.ant-table-selection-extra [role="button"]')).toHaveAttribute(
      'aria-label',
      'Menu de sélection',
    );
  });

  it.each([
    ['missing', undefined],
    ['undefined', { selectRow: undefined, selectedRow: undefined, selectionMenu: undefined }],
  ] as const)(
    'should fall back to English accessible names when custom locale labels are %s',
    (_, tableLocale) => {
      const { container } = render(
        <ConfigProvider locale={{ locale: 'custom', Table: tableLocale }}>
          {createTable({ rowSelection: { defaultSelectedRowKeys: [0], selections: true } })}
        </ConfigProvider>,
      );
      const checkboxes = container.querySelectorAll<HTMLInputElement>('tbody input');

      expect(checkboxes[0]).toHaveAttribute('aria-label', 'Row selected');
      expect(checkboxes[1]).toHaveAttribute('aria-label', 'Select row');
      expect(container.querySelector('.ant-table-selection-extra [role="button"]')).toHaveAttribute(
        'aria-label',
        'Selection menu',
      );
    },
  );

  it('should fall back when selectAll is not a string', () => {
    const locale = {
      ...enUS,
      Table: {
        ...enUS.Table,
        selectAll: <span>Select all rows</span>,
      },
    };
    const { container } = render(
      <ConfigProvider locale={locale}>{createTable({ rowSelection: {} })}</ConfigProvider>,
    );

    expect(container.querySelector('thead input')).toHaveAttribute('aria-label', 'Select all');
  });

  it('should make the selection menu keyboard accessible', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ConfigProvider locale={zhTW}>
        {createTable({ pagination: false, rowSelection: { selections: true } })}
      </ConfigProvider>,
    );
    const headerCheckbox = container.querySelector<HTMLInputElement>('thead input')!;
    const menuTrigger = container.querySelector<HTMLElement>(
      '.ant-table-selection-extra [role="button"]',
    )!;

    expect(menuTrigger.tagName).toBe('SPAN');
    expect(headerCheckbox).toHaveAttribute('aria-label', '選取目前頁面');
    expect(menuTrigger).toHaveAttribute('aria-label', '選取選單');
    expect(menuTrigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(menuTrigger).toHaveAttribute('aria-expanded', 'false');

    await user.tab();
    expect(headerCheckbox).toHaveFocus();
    await user.tab();
    expect(menuTrigger).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(menuTrigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(menuTrigger);
    expect(menuTrigger).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard(' ');
    expect(menuTrigger).toHaveAttribute('aria-expanded', 'true');
  });

  it("make getCheckboxProps's `indeterminate` override selectedRowKeys' effect", () => {
    const rowSelection: TableProps<any>['rowSelection'] = {
      getCheckboxProps: (record) => ({
        disabled: record.name === 'Lucy',
        indeterminate: record.name === 'Tom',
        name: record.name,
      }),
      selectedRowKeys: [2],
    };

    const { container } = render(createTable({ rowSelection }));
    expect(getIndeterminateSelection(container)).toEqual([2]);
  });

  it('selects only the current page and restores its selection when navigating back', () => {
    const { container } = render(createTable({ pagination: { pageSize: 2 } }));
    const getSelectAll = () => container.querySelector('thead input[type="checkbox"]')!;

    fireEvent.click(getSelectAll());
    expect(getSelectAll()).toMatchObject({ checked: true, indeterminate: false });
    expect(getSelections(container)).toEqual([0, 1]);

    fireEvent.click(container.querySelector('.ant-pagination-item-2 > :is(a, button)')!);
    expect(renderedNames(container)).toEqual(['Tom', 'Jerry']);
    expect(getSelectAll()).toMatchObject({ checked: false, indeterminate: false });
    expect(getSelections(container)).toEqual([]);

    fireEvent.click(container.querySelector('.ant-pagination-item-1 > :is(a, button)')!);
    expect(getSelectAll()).toMatchObject({ checked: true, indeterminate: false });
    expect(getSelections(container)).toEqual([0, 1]);
  });

  // https://github.com/ant-design/ant-design/issues/4020
  it('handles defaultChecked', () => {
    resetWarned();
    const rowSelection = {
      getCheckboxProps: (record) => ({
        defaultChecked: record.key === 0,
      }),
    } as TableRowSelection<any>;

    render(createTable({ rowSelection }));

    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Table] Do not set `checked` or `defaultChecked` in `getCheckboxProps`. Please use `selectedRowKeys` instead.',
    );
  });

  it('can be controlled', () => {
    const { container, rerender } = render(createTable({ rowSelection: { selectedRowKeys: [0] } }));

    expect(getSelections(container)).toEqual([0]);

    rerender(createTable({ rowSelection: { selectedRowKeys: [1] } }));

    expect(getSelections(container)).toEqual([1]);
  });

  it('fires change & select events', () => {
    const order: string[] = [];
    const handleChange = jest.fn().mockImplementation(() => {
      order.push('onChange');
    });
    const handleSelect = jest.fn().mockImplementation(() => {
      order.push('onSelect');
    });
    const rowSelection = {
      onChange: handleChange,
      onSelect: handleSelect,
    };
    const { container } = render(createTable({ rowSelection }));

    fireEvent.click(container.querySelectorAll('input[type="checkbox"]')[4]);

    expect(handleChange).toHaveBeenCalledWith([3], [{ key: 3, name: 'Jerry' }], {
      type: 'single',
    });
    expect(handleSelect.mock.calls.length).toBe(1);
    expect(handleSelect.mock.calls[0][0]).toEqual({ key: 3, name: 'Jerry' });
    expect(handleSelect.mock.calls[0][1]).toBe(true);
    expect(handleSelect.mock.calls[0][2]).toEqual([{ key: 3, name: 'Jerry' }]);
    expect(handleSelect.mock.calls[0][3].type).toBe('click');
    expect(order).toEqual(['onSelect', 'onChange']);
  });

  it('reports a partially selected range as selected when its endpoint was already checked', () => {
    const onSelectMultiple = jest.fn();
    const { container } = render(
      createTable({ rowSelection: { defaultSelectedRowKeys: [2], onSelectMultiple } }),
    );
    const inputs = container.querySelectorAll('tbody input[type="checkbox"]');
    fireEvent.click(inputs[0]);
    fireEvent.click(inputs[2], { shiftKey: true });

    expect(getSelections(container)).toEqual([0, 1, 2]);
    expect(onSelectMultiple).toHaveBeenCalledWith(
      true,
      expect.arrayContaining([data[0], data[1], data[2]]),
      [data[1]],
    );
  });

  it('fires selectMulti event', () => {
    const order: string[] = [];
    const handleSelectMulti = jest.fn().mockImplementation(() => {
      order.push('onSelectMultiple');
    });
    const handleSelect = jest.fn().mockImplementation(() => {
      order.push('onSelect');
    });
    const handleChange = jest.fn().mockImplementation(() => {
      order.push('onChange');
    });
    const rowSelection = {
      onChange: handleChange,
      onSelect: handleSelect,
      onSelectMultiple: handleSelectMulti,
    };
    const { container } = render(createTable({ rowSelection }));
    fireEvent.click(container.querySelectorAll('tbody input[type="checkbox"]')[0], {
      shiftKey: true,
    });

    expect(handleSelect).toHaveBeenCalled();
    expect(handleChange).toHaveBeenLastCalledWith([0], [{ key: 0, name: 'Jack' }], {
      type: 'single',
    });

    fireEvent.click(container.querySelectorAll('tbody input[type="checkbox"]')[2], {
      shiftKey: true,
    });

    expect(handleSelectMulti).toHaveBeenCalledWith(
      true,
      [data[0], data[1], data[2]],
      [data[1], data[2]],
    );
    expect(handleChange).toHaveBeenLastCalledWith(
      [0, 1, 2],
      [
        { key: 0, name: 'Jack' },
        { key: 1, name: 'Lucy' },
        { key: 2, name: 'Tom' },
      ],
      { type: 'multiple' },
    );

    fireEvent.click(container.querySelectorAll('tbody input[type="checkbox"]')[0], {
      shiftKey: true,
    });
    expect(handleSelectMulti).toHaveBeenCalledWith(false, [], [data[0], data[1], data[2]]);
    expect(handleChange).toHaveBeenLastCalledWith([], [], { type: 'multiple' });

    expect(order).toEqual([
      'onSelect',
      'onChange',
      'onSelectMultiple',
      'onChange',
      'onSelectMultiple',
      'onChange',
    ]);
  });

  it('reset last select key after deselect', async () => {
    jest.useFakeTimers();
    const onChange = jest.fn();

    const { container } = render(
      createTable({
        checkbox: true,
        rowSelection: {
          selections: [Table.SELECTION_NONE],
          onChange: (keys) => onChange(keys),
        },
      } as TableProps<any>),
    );

    const last = () => {
      const elements = container.querySelectorAll('td input');
      return elements[elements.length - 1];
    };

    const first = () => {
      const elements = container.querySelectorAll('td input');
      return elements[0];
    };

    fireEvent.click(first());
    expect(onChange).toHaveBeenLastCalledWith([0]);
    fireEvent.click(last());
    expect(onChange).toHaveBeenLastCalledWith([0, 3]);
    fireEvent.click(last());
    expect(onChange).toHaveBeenLastCalledWith([0]);
    fireEvent.click(last(), {
      shiftKey: true,
    });
    expect(onChange).toHaveBeenLastCalledWith([0, 3]);

    jest.useRealTimers();
  });

  it('reset last select key after bulk operations', async () => {
    jest.useFakeTimers();
    const onChange = jest.fn();

    const { container, baseElement } = render(
      createTable({
        checkbox: true,
        rowSelection: {
          selections: [Table.SELECTION_NONE],
          onChange: (keys) => onChange(keys),
        },
      } as TableProps<any>),
    );

    const last = () => {
      const elements = container.querySelectorAll('td input');
      return elements[elements.length - 1];
    };

    const first = () => {
      const elements = container.querySelectorAll('td input');
      return elements[0];
    };

    const allElement = () => container.querySelector('th input');

    // Multiple select normal
    fireEvent.click(last());
    expect(onChange).toHaveBeenLastCalledWith([3]);
    fireEvent.click(first(), {
      shiftKey: true,
    });
    expect(onChange).toHaveBeenLastCalledWith([3, 0, 1, 2]);
    fireEvent.click(allElement()!);
    expect(onChange).toHaveBeenLastCalledWith([]);

    // Reset last select key when select all
    fireEvent.click(last());
    expect(onChange).toHaveBeenLastCalledWith([3]);
    fireEvent.click(allElement()!);
    fireEvent.click(allElement()!);
    expect(onChange).toHaveBeenLastCalledWith([]);
    fireEvent.click(first(), {
      shiftKey: true,
    });
    expect(onChange).toHaveBeenLastCalledWith([0]);

    // Reset last select key when bulk operations
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });
    fireEvent.click(baseElement.querySelector('li.ant-dropdown-menu-item')!);
    expect(onChange).toHaveBeenLastCalledWith([]);
    fireEvent.click(first(), {
      shiftKey: true,
    });
    expect(onChange).toHaveBeenLastCalledWith([0]);

    jest.useRealTimers();
  });

  it('fires selectAll event', () => {
    const order: string[] = [];
    const handleSelectAll = jest.fn().mockImplementation(() => {
      order.push('onSelectAll');
    });
    const handleChange = jest.fn().mockImplementation(() => {
      order.push('onChange');
    });
    const rowSelection = {
      onChange: handleChange,
      onSelectAll: handleSelectAll,
    };
    const { container } = render(createTable({ rowSelection }));

    const checkAll = container.querySelector('input[type="checkbox"]');

    fireEvent.click(checkAll!);
    expect(handleSelectAll).toHaveBeenCalledWith(true, data, data);

    expect(order).toEqual(['onSelectAll', 'onChange']);

    fireEvent.click(checkAll!);
    expect(handleSelectAll).toHaveBeenCalledWith(false, [], data);
  });

  it('works with selectAll option inside selection menu', () => {
    jest.useFakeTimers();
    const handleChange = jest.fn();
    const rowSelection = {
      onChange: handleChange,
      selections: true,
    };
    const { container } = render(createTable({ rowSelection }));

    // Open
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });

    fireEvent.click(container.querySelectorAll('.ant-dropdown-menu-item')[0]);

    expect(handleChange.mock.calls[0][0]).toEqual([0, 1, 2, 3]);
  });

  it('render with default selection correctly', () => {
    jest.useFakeTimers();
    const rowSelection = {
      selections: true,
    };
    const { container } = render(createTable({ rowSelection }));
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });

    expect(container.querySelector('.ant-dropdown')).toMatchSnapshot();
  });

  it('fires selectInvert event', () => {
    jest.useFakeTimers();

    const order: string[] = [];
    const handleSelectInvert = jest.fn().mockImplementation(() => {
      order.push('onSelectInvert');
    });
    const handleChange = jest.fn().mockImplementation(() => {
      order.push('onChange');
    });
    const rowSelection = {
      onChange: handleChange,
      onSelectInvert: handleSelectInvert,
      selections: true,
    };
    const { container } = render(createTable({ rowSelection }));

    fireEvent.click(container.querySelectorAll('.ant-checkbox')[1]);
    // Open
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);

    act(() => {
      jest.runAllTimers();
    });

    fireEvent.click(container.querySelectorAll('li.ant-dropdown-menu-item')[1]);

    expect(handleSelectInvert).toHaveBeenCalledWith([1, 2, 3]);
    expect(order).toEqual(['onChange', 'onSelectInvert', 'onChange']);

    jest.useRealTimers();
  });

  it('fires selectNone event', () => {
    jest.useFakeTimers();
    const order: string[] = [];
    const handleChange = jest.fn().mockImplementation(() => {
      order.push('onChange');
    });
    const handleSelectNone = jest.fn().mockImplementation(() => {
      order.push('onSelectNone');
    });
    const rowSelection = {
      onChange: handleChange,
      onSelectNone: handleSelectNone,
      selections: true,
    };
    const { container } = render(createTable({ rowSelection }));

    fireEvent.click(container.querySelectorAll('.ant-checkbox')[1]);
    // Open
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });
    const dropdownMenuItems = container.querySelectorAll('.ant-dropdown-menu-item');
    fireEvent.click(dropdownMenuItems[dropdownMenuItems.length - 1]);

    expect(handleSelectNone).toHaveBeenCalled();
    expect(order).toEqual(['onChange', 'onSelectNone', 'onChange']);
  });

  it('fires selection event', () => {
    jest.useFakeTimers();
    const handleSelectOdd = jest.fn();
    const handleSelectEven = jest.fn();
    const rowSelection = {
      selections: [
        Table.SELECTION_ALL,
        Table.SELECTION_INVERT,
        {
          key: 'odd',
          text: '奇数项',
          onSelect: handleSelectOdd,
        },
        {
          key: 'even',
          text: '偶数项',
          onSelect: handleSelectEven,
        },
      ],
    };
    const { container } = render(createTable({ rowSelection }));

    // Open
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });

    const dropdownMenuItems = container.querySelectorAll('.ant-dropdown-menu-item');

    expect(dropdownMenuItems.length).toBe(4);

    fireEvent.click(dropdownMenuItems[2]);
    expect(handleSelectOdd).toHaveBeenCalledWith([0, 1, 2, 3]);

    fireEvent.click(dropdownMenuItems[3]);
    expect(handleSelectEven).toHaveBeenCalledWith([0, 1, 2, 3]);
  });

  describe('preset selection options', () => {
    const presetData = [
      { key: 0, name: 'Jack' },
      { key: 1, name: 'Lucy', disabled: true },
      { key: 2, name: 'Tom' },
    ];

    const getCheckboxProps = (record: any) => record;

    it('SELECTION_ALL', () => {
      jest.useFakeTimers();
      const onChange = jest.fn();
      const { container } = render(
        createTable({
          dataSource: presetData,
          rowSelection: {
            onChange,
            defaultSelectedRowKeys: [2],
            getCheckboxProps,
            selections: [Table.SELECTION_ALL],
          },
        }),
      );

      fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);

      act(() => {
        jest.runAllTimers();
      });

      fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);
      expect(onChange).toHaveBeenCalledWith([0, 2], expect.anything(), { type: 'all' });
    });

    it.each(['children', 'nodes'])(
      'SELECTION_ALL should select tree descendants across pages with %s',
      (childrenColumnName) => {
        jest.useFakeTimers();
        const onChange = jest.fn();
        const grandchild = { key: 'grandchild', name: 'Grandchild' };
        const child = { key: 'child', name: 'Child', [childrenColumnName]: [grandchild] };
        const parent = { key: 'parent', name: 'Parent', [childrenColumnName]: [child] };
        const disabledChild = { key: 'disabled', name: 'Disabled', disabled: true };
        const selectedChild = { key: 'selected', name: 'Selected', disabled: true };
        const otherChild = { key: 'other-child', name: 'Other child' };
        const otherParent = {
          key: 'other-parent',
          name: 'Other parent',
          [childrenColumnName]: [disabledChild, selectedChild, otherChild],
        };
        const { container } = render(
          createTable({
            dataSource: [parent, otherParent],
            pagination: { pageSize: 1 },
            expandable: { childrenColumnName, defaultExpandAllRows: true },
            rowSelection: {
              onChange,
              defaultSelectedRowKeys: ['selected'],
              getCheckboxProps: (record) => ({ disabled: record.disabled }),
              selections: [Table.SELECTION_ALL],
            },
          }),
        );

        fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
        act(() => {
          jest.runAllTimers();
        });
        fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);

        expect(onChange).toHaveBeenCalledWith(
          ['parent', 'child', 'grandchild', 'other-parent', 'selected', 'other-child'],
          [parent, child, grandchild, otherParent, selectedChild, otherChild],
          { type: 'all' },
        );
        expect(getSelections(container)).toEqual(['parent', 'child', 'grandchild']);
        expect(
          container.querySelector<HTMLInputElement>('thead input[type="checkbox"]')?.checked,
        ).toBe(true);
        expect(container.querySelector('thead .ant-checkbox-indeterminate')).toBeNull();

        fireEvent.click(container.querySelector('.ant-pagination-item-2 > :is(a, button)')!);
        fireEvent.click(container.querySelector('.ant-table-row-expand-icon')!);
        expect(getSelections(container)).toEqual(['other-parent', 'selected', 'other-child']);
      },
    );

    // https://github.com/ant-design/ant-design/issues/58842
    it('SELECTION_ALL should skip disabled rows on other pages', () => {
      jest.useFakeTimers();
      const onChange = jest.fn();
      const { container } = render(
        createTable({
          pagination: { pageSize: 2 },
          rowSelection: {
            onChange,
            getCheckboxProps: (record) => ({ disabled: record.key === 3 }),
            selections: [Table.SELECTION_ALL],
          },
        }),
      );

      fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);

      act(() => {
        jest.runAllTimers();
      });

      fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);
      expect(onChange).toHaveBeenCalledWith([0, 1, 2], expect.anything(), { type: 'all' });

      fireEvent.click(container.querySelector('.ant-pagination-item-2 > :is(a, button)')!);
      expect(
        container.querySelector<HTMLInputElement>(
          'tbody tr[data-row-key="3"] input[type="checkbox"]',
        )?.checked,
      ).toBe(false);
    });

    it('preserves unloaded keys on invert but drops them on explicit clear', () => {
      jest.useFakeTimers();
      const onChange = jest.fn();
      const onSelectInvert = jest.fn();
      const rowSelection = {
        selectedRowKeys: [0],
        preserveSelectedRowKeys: true,
        checkStrictly: false,
        selections: [Table.SELECTION_INVERT, Table.SELECTION_NONE],
        onSelectInvert,
        onChange,
      };
      const { container } = render(createTable({ dataSource: [data[1]], rowSelection }));
      const select = (index: number) => {
        fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
        act(() => {
          jest.runAllTimers();
        });
        fireEvent.click(container.querySelectorAll('li.ant-dropdown-menu-item')[index]);
      };

      select(0);
      expect(onSelectInvert).toHaveBeenCalledWith([0, 1]);
      expect(onChange).toHaveBeenLastCalledWith([0, 1], [data[1]], { type: 'invert' });
      select(1);
      expect(onChange).toHaveBeenLastCalledWith([], [], { type: 'none' });
      jest.useRealTimers();
    });

    it('SELECTION_INVERT', () => {
      jest.useFakeTimers();
      const onChange = jest.fn();
      const { container } = render(
        createTable({
          dataSource: presetData,
          rowSelection: {
            onChange,
            defaultSelectedRowKeys: [2],
            getCheckboxProps,
            selections: [Table.SELECTION_INVERT],
          },
        }),
      );

      fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);

      act(() => {
        jest.runAllTimers();
      });

      fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);

      expect(onChange).toHaveBeenCalledWith([0], expect.anything(), { type: 'invert' });
    });

    it.each(['children', 'nodes'])(
      'SELECTION_INVERT should invert current-page descendants with %s',
      (childrenColumnName) => {
        jest.useFakeTimers();
        const onChange = jest.fn();
        const grandchild = { key: 'grandchild', name: 'Grandchild' };
        const child = { key: 'child', name: 'Child', [childrenColumnName]: [grandchild] };
        const disabledChild = { key: 'disabled', name: 'Disabled', disabled: true };
        const selectedChild = { key: 'selected', name: 'Selected', disabled: true };
        const parent = {
          key: 'parent',
          name: 'Parent',
          [childrenColumnName]: [child, disabledChild, selectedChild],
        };
        const otherParent = { key: 'other-parent', name: 'Other parent' };
        const { container } = render(
          createTable({
            dataSource: [parent, otherParent],
            pagination: { pageSize: 1 },
            expandable: { childrenColumnName, defaultExpandAllRows: true },
            rowSelection: {
              onChange,
              defaultSelectedRowKeys: ['child', 'selected', 'other-parent'],
              getCheckboxProps: (record) => ({ disabled: record.disabled }),
              selections: [Table.SELECTION_INVERT],
            },
          }),
        );

        fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
        act(() => {
          jest.runAllTimers();
        });
        fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);

        expect(onChange).toHaveBeenLastCalledWith(
          ['selected', 'other-parent', 'parent', 'grandchild'],
          [selectedChild, otherParent, parent, grandchild],
          { type: 'invert' },
        );
        expect(getSelections(container)).toEqual(['parent', 'grandchild', 'selected']);

        fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
        act(() => {
          jest.runAllTimers();
        });
        fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);

        expect(onChange).toHaveBeenLastCalledWith(
          ['selected', 'other-parent', 'child'],
          [selectedChild, otherParent, child],
          { type: 'invert' },
        );
        expect(getSelections(container)).toEqual(['child', 'selected']);
      },
    );

    it('SELECTION_NONE', () => {
      jest.useFakeTimers();
      const onChange = jest.fn();
      const { container } = render(
        createTable({
          dataSource: presetData,
          rowSelection: {
            onChange,
            defaultSelectedRowKeys: [1, 2],
            getCheckboxProps,
            selections: [Table.SELECTION_NONE],
          },
        }),
      );

      fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);

      act(() => {
        jest.runAllTimers();
      });

      fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);

      expect(onChange).toHaveBeenCalledWith([1], expect.anything(), { type: 'none' });
    });

    it.each([1, 2])('SELECTION_NONE should preserve disabled rows from page %s', (current) => {
      jest.useFakeTimers();
      const onChange = jest.fn();
      const { container } = render(
        createTable({
          dataSource: presetData,
          pagination: { defaultCurrent: current, pageSize: 1 },
          rowSelection: {
            onChange,
            defaultSelectedRowKeys: [0, 1, 2],
            getCheckboxProps: (record) => ({ disabled: record.disabled }),
            selections: [Table.SELECTION_NONE],
          },
        }),
      );

      fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
      act(() => {
        jest.runAllTimers();
      });
      fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);

      expect(onChange).toHaveBeenCalledWith([1], [presetData[1]], { type: 'none' });
      fireEvent.click(container.querySelector('.ant-pagination-item-2 > :is(a, button)')!);
      expect(getSelections(container)).toEqual([1]);
    });

    it('SELECTION_NONE should use preserved records and ignore missing records', () => {
      jest.useFakeTimers();
      const onChange = jest.fn();
      const rowSelection = {
        onChange,
        defaultSelectedRowKeys: [1, 2, 'missing'],
        preserveSelectedRowKeys: true,
        getCheckboxProps: (record: (typeof presetData)[number]) => ({ disabled: record.disabled }),
        selections: [Table.SELECTION_NONE],
      };
      const { container, rerender } = render(createTable({ dataSource: presetData, rowSelection }));

      rerender(createTable({ dataSource: [presetData[0]], rowSelection }));
      fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
      act(() => {
        jest.runAllTimers();
      });
      fireEvent.click(container.querySelector('li.ant-dropdown-menu-item')!);

      expect(onChange).toHaveBeenCalledWith([1], [presetData[1]], { type: 'none' });
    });
  });

  it('could hide selectAll checkbox and custom selection', () => {
    const rowSelection = {
      hideSelectAll: true,
    };
    const { container } = render(createTable({ rowSelection }));
    expect(container.querySelector('.ant-selection')).toBeFalsy();
  });

  it('handle custom selection onSelect correctly when hide default selection options', () => {
    jest.useFakeTimers();
    const handleSelectOdd = jest.fn();
    const handleSelectEven = jest.fn();
    const rowSelection = {
      selections: [
        {
          key: 'odd',
          text: '奇数项',
          onSelect: handleSelectOdd,
        },
        {
          key: 'even',
          text: '偶数项',
          onSelect: handleSelectEven,
        },
      ],
    };
    const { container } = render(createTable({ rowSelection }));

    // Open
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });

    const dropdownMenuItems = container.querySelectorAll('li.ant-dropdown-menu-item');
    expect(dropdownMenuItems.length).toBe(2);

    fireEvent.click(dropdownMenuItems[0]);
    expect(handleSelectOdd).toHaveBeenCalledWith([0, 1, 2, 3]);

    fireEvent.click(dropdownMenuItems[1]);
    expect(handleSelectEven).toHaveBeenCalledWith([0, 1, 2, 3]);
  });

  // https://github.com/ant-design/ant-design/issues/4245
  it('handles disabled checkbox correctly when dataSource changes', () => {
    const rowSelection: TableProps<any>['rowSelection'] = {
      getCheckboxProps: (record) => ({ disabled: record.disabled }),
    };
    const { container, rerender } = render(createTable({ rowSelection }));
    const newData = [
      { key: 0, name: 'Jack', disabled: true },
      { key: 1, name: 'Lucy', disabled: true },
    ];

    rerender(createTable({ rowSelection, dataSource: newData }));
    container.querySelectorAll('input').forEach((checkbox) => {
      expect(checkbox.disabled).toBe(true);
    });
  });

  // https://github.com/ant-design/ant-design/issues/4245
  it('should allow dynamic getCheckboxProps', () => {
    const { container, rerender } = render(
      <Table
        columns={columns}
        dataSource={data}
        rowSelection={{
          getCheckboxProps: (record) => ({ disabled: record.name === 'Jack' }),
        }}
      />,
    );

    let checkboxList = container.querySelectorAll('input');
    expect(checkboxList[1]).toHaveAttribute('disabled');
    expect(checkboxList[2]).not.toHaveAttribute('disabled');

    rerender(
      <Table
        columns={columns}
        dataSource={data}
        rowSelection={{
          getCheckboxProps: (record) => ({ disabled: record.name === 'Lucy' }),
        }}
      />,
    );
    checkboxList = container.querySelectorAll('input');
    expect(checkboxList[1]).not.toHaveAttribute('disabled');
    expect(checkboxList[2]).toHaveAttribute('disabled');
  });

  // https://github.com/ant-design/ant-design/issues/4779
  it('should not switch pagination when select record', () => {
    const newData: Record<'key' | 'name', string>[] = [];
    for (let i = 0; i < 20; i += 1) {
      newData.push({
        key: i.toString(),
        name: i.toString(),
      });
    }
    const { container } = render(
      createTable({
        rowSelection: {},
        dataSource: newData,
      }),
    );
    fireEvent.click(container.querySelectorAll('.ant-pagination-item > a')[1]); // switch to second page
    fireEvent.click(container.querySelector('.ant-checkbox')!);

    expect(renderedNames(container)).toEqual([
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
    ]);
  });

  it('highlight selected row', () => {
    const { container } = render(createTable());

    fireEvent.click(container.querySelectorAll('input')[1]);
    expect(
      container.querySelectorAll('tbody tr')[0].className.includes('ant-table-row-selected'),
    ).toBe(true);
  });

  it('fix selection column on the start', () => {
    const { container } = render(
      createTable({
        rowSelection: { fixed: true },
        scroll: { x: 903 },
      }),
    );

    expect(container.querySelector('.ant-table-selection-column')).toHaveClass(
      'ant-table-cell-fix-start',
    );
  });

  it('fix expand on th start when selection column fixed on the start', () => {
    const { container } = render(
      createTable({
        expandable: {
          expandedRowRender() {
            return <div />;
          },
        },
        rowSelection: { fixed: true },
        scroll: { x: 903 },
      }),
    );

    expect(container.querySelector('.ant-table-selection-column')).toHaveClass(
      'ant-table-cell-fix-start',
    );
  });

  it('fix selection column on the start when any other column is fixed', () => {
    const { container } = render(
      createTable({
        rowSelection: {},
        columns: [
          {
            title: 'Name',
            dataIndex: 'name',
            fixed: 'start',
          },
          {
            title: 'Age',
            dataIndex: 'age',
          },
        ],
        scroll: { x: 903 },
      }),
    );

    expect(container.querySelector('.ant-table-selection-column')).toHaveClass(
      'ant-table-cell-fix-start',
    );
  });

  it('use column as selection column when key is `selection-column`', () => {
    const { asFragment } = render(
      createTable({
        rowSelection: {},
        columns: [
          {
            title: 'Name',
            dataIndex: 'name',
            key: 'selection-column',
          },
        ],
      }),
    );

    expect(asFragment().firstChild).toMatchSnapshot();
  });

  // https://github.com/ant-design/ant-design/issues/10629
  it('should keep all checked state when remove item from dataSource', () => {
    const { container, rerender } = render(
      <Table
        rowSelection={{
          selectedRowKeys: [0, 1, 2, 3],
        }}
        columns={columns}
        dataSource={data}
      />,
    );
    const checkboxes = container.querySelectorAll('.ant-checkbox');
    expect(checkboxes.length).toBe(5);
    checkboxes.forEach((checkbox) => {
      expect(checkbox.querySelector('input')?.checked).toBe(true);
      expect(checkbox.className.includes('ant-checkbox-indeterminate')).toBe(false);
    });

    rerender(
      <Table
        rowSelection={{
          selectedRowKeys: [1, 2, 3],
        }}
        columns={columns}
        dataSource={data.slice(1)}
      />,
    );

    expect(container.querySelectorAll('.ant-checkbox').length).toBe(4);
    container.querySelectorAll('.ant-checkbox').forEach((checkbox) => {
      expect(checkbox.querySelector('input')?.checked).toBe(true);
      expect(checkbox.className.includes('ant-checkbox-indeterminate')).toBe(false);
    });
  });

  // https://github.com/ant-design/ant-design/issues/11042
  it('add columnTitle for rowSelection', () => {
    const { container, rerender } = render(
      <Table columns={columns} dataSource={data} rowSelection={{ columnTitle: '多选' }} />,
    );
    expect(container.querySelector('thead tr th')?.textContent).toBe('多选');
    rerender(
      <Table
        columns={columns}
        dataSource={data}
        rowSelection={{
          type: 'radio',
          columnTitle: '单选',
        }}
      />,
    );
    expect(container.querySelector('thead tr th')?.textContent).toBe('单选');
  });

  it('columnTitle for rowSelection to be renderProps', () => {
    const { container } = render(
      <Table
        columns={columns}
        dataSource={data}
        rowSelection={{
          columnTitle: (originalNode) =>
            React.cloneElement(originalNode as any, {
              'data-testid': 'selection-checkbox',
              children: '多选',
            }),
        }}
      />,
    );

    expect(container.querySelector('thead tr th')?.textContent).toBe('多选');
    expect(container.querySelector('thead tr th input')?.getAttribute('data-testid')).toBe(
      'selection-checkbox',
    );

    fireEvent.click(container.querySelector('thead tr th input')!);
    container.querySelectorAll('.ant-checkbox').forEach((checkbox) => {
      expect(checkbox.querySelector('input')?.checked).toBe(true);
      expect(checkbox.className.includes('ant-checkbox-indeterminate')).toBe(false);
    });
  });

  // https://github.com/ant-design/ant-design/issues/11384
  it('should keep item even if in filter', () => {
    const filterColumns: TableProps['columns'] = [
      {
        title: 'Name',
        dataIndex: 'name',
        filters: [
          {
            text: 'Jack',
            value: 'Jack',
          },
          {
            text: 'Lucy',
            value: 'Lucy',
          },
        ],
        filterDropdownOpen: true,
        onFilter: (value: any, record: any) => record.name.indexOf(value) === 0,
      },
    ];

    const onChange = jest.fn();
    const rowSelection = {
      onChange,
    };

    const { container } = render(
      <Table columns={filterColumns} dataSource={data} rowSelection={rowSelection} />,
    );

    function clickFilter(indexList: number[]) {
      indexList.forEach((index) => {
        fireEvent.click(
          container.querySelectorAll('.ant-dropdown-menu-item .ant-checkbox-wrapper')[index],
        );
      });
      // wrapper.find('.ant-table-filter-dropdown-btns .ant-btn-color-primary.ant-btn-variant-solid').simulate('click');
      fireEvent.click(
        container.querySelector(
          '.ant-table-filter-dropdown-btns .ant-btn-color-primary.ant-btn-variant-solid',
        )!,
      );
    }

    function clickItem() {
      fireEvent.click(
        container.querySelectorAll('tbody .ant-table-selection-column .ant-checkbox-input')[0],
      );
    }

    // Check Jack
    clickFilter([0]);
    expect(container.querySelectorAll('tbody tr').length).toBe(1);
    clickItem();
    expect(onChange.mock.calls[0][0].length).toBe(1);
    expect(onChange.mock.calls[0][1].length).toBe(1);

    // Check Lucy
    clickFilter([0, 1]);
    expect(container.querySelectorAll('tbody tr').length).toBe(1);
    clickItem();
    expect(onChange.mock.calls[1][0].length).toBe(2);
    expect(onChange.mock.calls[1][1].length).toBe(2);
  });

  it('render correctly when set childrenColumnName', () => {
    const newData = [
      {
        key: 1,
        name: 'Jack',
        children: [
          {
            key: 11,
            name: 'John Brown',
          },
        ],
      },
      {
        key: 2,
        name: 'Lucy',
        children: [
          {
            key: 21,
            name: 'Lucy Brown',
          },
        ],
      },
    ];
    const { container } = render(
      <Table columns={columns} dataSource={newData} childrenColumnName="test" rowSelection={{}} />,
    );
    const getSelectAll = () => container.querySelector('thead input[type="checkbox"]')!;
    const rows = container.querySelectorAll('tbody input[type="checkbox"]');
    expect(rows).toHaveLength(2);

    fireEvent.click(rows[0]);
    expect(getSelectAll()).toMatchObject({ checked: false, indeterminate: true });
    expect(getSelections(container)).toEqual([1]);

    fireEvent.click(rows[1]);
    expect(getSelectAll()).toMatchObject({ checked: true, indeterminate: false });
    expect(getSelections(container)).toEqual([1, 2]);
  });

  // https://github.com/ant-design/ant-design/issues/16614
  it('should get selectedRows correctly when set childrenColumnName', () => {
    const onChange = jest.fn();
    const newData = [
      {
        key: 1,
        name: 'Jack',
        list: [
          {
            key: 11,
            name: 'John Brown',
          },
        ],
      },
    ];
    const { container } = render(
      <Table
        columns={columns}
        dataSource={newData}
        childrenColumnName="list"
        rowSelection={{ onChange }}
        expandedRowKeys={[1]}
      />,
    );
    const checkboxes = container.querySelectorAll('input');

    fireEvent.click(checkboxes[2]);

    expect(onChange).toHaveBeenLastCalledWith([11], [newData[0].list[0]], { type: 'single' });
    onChange.mockReset();

    fireEvent.click(checkboxes[1]);
    const item0 = newData[0];
    expect(onChange).toHaveBeenLastCalledWith([11, 1], [newData[0].list[0], item0], {
      type: 'single',
    });
  });

  it('selects all rows when rowSelection is enabled without changing the data', () => {
    const { container, rerender } = render(createTable({ rowSelection: undefined }));

    rerender(createTable());
    fireEvent.click(container.querySelector('thead input')!);

    expect(getSelections(container)).toEqual([0, 1, 2, 3]);
  });

  it('clear selection className when remove `rowSelection`', () => {
    const dataSource = [
      { id: 1, name: 'Hello', age: 10 },
      { id: 2, name: 'World', age: 30 },
    ];

    const { container, rerender } = render(
      <Table
        columns={columns}
        dataSource={dataSource}
        rowSelection={{}}
        expandedRowRender={() => null}
        rowKey="id"
      />,
    );
    const checkboxes = container.querySelectorAll('input');
    fireEvent.click(checkboxes[1]);

    expect(container.querySelectorAll('tr.ant-table-row-selected').length).toBe(1);

    rerender(
      <Table
        columns={columns}
        dataSource={dataSource}
        rowSelection={null as unknown as TableRowSelection<any>}
        expandedRowRender={() => null}
        rowKey="id"
      />,
    );

    expect(container.querySelectorAll('tr.ant-table-row-selected').length).toBe(0);
  });

  it('select by checkbox to trigger stopPropagation', () => {
    const { container } = render(createTable());
    expect(() => {
      fireEvent.click(container.querySelectorAll('.ant-checkbox')[4]);
    }).not.toThrow();
  });

  it('all disabled should not make select all checked', () => {
    const { container } = render(
      createTable({
        rowSelection: {
          getCheckboxProps: () => ({ disabled: true }),
        },
      }),
    );

    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.disabled,
    ).toBeTruthy();
    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.checked,
    ).toBeFalsy();
  });

  it('should make select all checked when each item is checked and disabled', () => {
    const { container } = render(
      createTable({
        rowSelection: {
          selectedRowKeys: [0, 1, 2, 3],
          getCheckboxProps: () => ({
            disabled: true,
          }),
        },
      }),
    );

    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.disabled,
    ).toBeTruthy();
    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.checked,
    ).toBeTruthy();
  });

  it('should make select all indeterminate when each item is disabled and some item is checked', () => {
    const { container } = render(
      createTable({
        rowSelection: {
          selectedRowKeys: [0],
          getCheckboxProps: () => ({
            disabled: true,
          }),
        },
      }),
    );

    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.disabled,
    ).toBeTruthy();
    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.checked,
    ).toBeFalsy();
    expect(
      container.querySelector('thead .ant-checkbox-indeterminate.ant-checkbox-disabled'),
    ).toBeTruthy();
  });

  it('should make select all checked when each item is checked and some item is disabled', () => {
    const { container } = render(
      createTable({
        rowSelection: {
          selectedRowKeys: [0, 1, 2, 3],
          getCheckboxProps: (record) => ({
            disabled: record.key === 0,
          }),
        },
      }),
    );

    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.disabled,
    ).toBeFalsy();
    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.checked,
    ).toBeTruthy();
  });

  it('should not make select all checked when some item is checked and disabled', () => {
    const { container } = render(
      createTable({
        rowSelection: {
          selectedRowKeys: [1],
          getCheckboxProps: (record) => ({
            disabled: record.key === 0,
          }),
        },
      }),
    );

    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.disabled,
    ).toBeFalsy();
    expect(
      container.querySelector<HTMLInputElement>('thead .ant-checkbox-input')?.checked,
    ).toBeFalsy();
    expect(container.querySelector('thead .ant-checkbox-indeterminate')).toBeTruthy();
  });

  it('should onRowClick not called when checkbox clicked', () => {
    const onRowClick = jest.fn();

    const { container } = render(
      createTable({
        onRow: () => ({
          onClick: onRowClick,
        }),
      }),
    );
    const checkboxes = container.querySelectorAll('input');
    fireEvent.click(checkboxes[checkboxes.length - 1]);

    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('should support getPopupContainer', () => {
    const rowSelection = {
      selections: true,
    };
    const getPopupContainer = jest.fn((node) => node);
    const { container } = render(
      createTable({
        rowSelection,
        getPopupContainer,
      }),
    );
    jest.useFakeTimers();
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });
    expect(container.firstChild).toMatchSnapshot();
    expect(getPopupContainer).toHaveBeenCalled();
  });

  it('should support getPopupContainer from ConfigProvider', () => {
    const rowSelection = {
      selections: true,
    };
    const { container } = render(
      <ConfigProvider getPopupContainer={(node) => node?.parentNode as HTMLElement}>
        {createTable({ rowSelection })}
      </ConfigProvider>,
    );
    jest.useFakeTimers();
    fireEvent.mouseEnter(container.querySelector('.ant-dropdown-trigger')!);
    act(() => {
      jest.runAllTimers();
    });
    expect(container.firstChild).toMatchSnapshot();
  });

  it('Table selection should check', () => {
    const onChange = jest.fn();
    const { container } = render(
      <Table
        dataSource={[{ name: 'light', sub: [{ name: 'bamboo' }] }]}
        expandable={{ expandedRowKeys: ['light'], childrenColumnName: 'sub' }}
        rowSelection={{ onChange }}
        rowKey="name"
      />,
    );

    const checkboxes = container.querySelectorAll<HTMLElement>('input');
    fireEvent.click(checkboxes[checkboxes.length - 1]);

    expect(onChange.mock.calls[0][1]).toEqual([expect.objectContaining({ name: 'bamboo' })]);
  });

  it('support onCell', () => {
    const onCell = jest.fn().mockReturnValue({ rowSpan: 4 });
    const { container } = render(
      createTable({
        rowSelection: {
          onCell,
        },
      }),
    );
    expect(onCell).toHaveBeenCalledTimes(8);
    expect(container.querySelectorAll("td[rowspan='4']").length).toBe(4);
  });

  describe('supports children', () => {
    const dataWithChildren = [
      { key: 0, name: 'Jack' },
      { key: 1, name: 'Lucy' },
      { key: 2, name: 'Tom' },
      {
        key: 3,
        name: 'Jerry',
        children: [
          {
            key: 4,
            name: 'Jerry Jack',
          },
          {
            key: 5,
            name: 'Jerry Lucy',
          },
          {
            key: 6,
            name: 'Jerry Tom',
            children: [
              {
                key: 7,
                name: 'Jerry Tom Jack',
              },
              {
                key: 8,
                name: 'Jerry Tom Lucy',
              },
              {
                key: 9,
                name: 'Jerry Tom Tom',
              },
            ],
          },
        ],
      },
    ];
    describe('supports checkStrictly', () => {
      it('use data entity key', () => {
        const onChange = jest.fn();

        const table = createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            onChange,
          },
        });
        const { container } = render(table);
        const checkboxes = container.querySelectorAll('input');

        fireEvent.click(checkboxes[4]);

        expect(getSelections(container)).toEqual([3, 4, 5, 6, 7, 8, 9]);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(onChange.mock.calls[0][0]).toEqual([3, 4, 5, 6, 7, 8, 9]);

        fireEvent.click(checkboxes[7]);

        expect(getSelections(container)).toEqual([4, 5]);
        expect(getIndeterminateSelection(container)).toEqual([3]);
        expect(onChange.mock.calls[1][0]).toEqual([4, 5]);
      });
      it('use function rowkey', () => {
        const onChange = jest.fn();
        const table = createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            onChange,
          },
          rowKey: (entity) => entity.name,
        });
        const { container } = render(table);
        const checkboxes = container.querySelectorAll('input');

        fireEvent.click(checkboxes[4]);
        expect(getSelections(container)).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom',
          'Jerry Tom Jack',
          'Jerry Tom Lucy',
          'Jerry Tom Tom',
        ]);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(onChange.mock.calls[0][0]).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom',
          'Jerry Tom Jack',
          'Jerry Tom Lucy',
          'Jerry Tom Tom',
        ]);

        fireEvent.click(checkboxes[7]);
        expect(getSelections(container)).toEqual(['Jerry Jack', 'Jerry Lucy']);
        expect(getIndeterminateSelection(container)).toEqual(['Jerry']);
        expect(onChange.mock.calls[1][0]).toEqual(['Jerry Jack', 'Jerry Lucy']);
      });
      it('use string rowkey', () => {
        const onChange = jest.fn();
        const table = createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            onChange,
          },
          rowKey: 'name',
        });
        const { container } = render(table);
        const checkboxes = container.querySelectorAll('input');

        fireEvent.click(checkboxes[4]);
        expect(getSelections(container)).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom',
          'Jerry Tom Jack',
          'Jerry Tom Lucy',
          'Jerry Tom Tom',
        ]);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(onChange.mock.calls[0][0]).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom',
          'Jerry Tom Jack',
          'Jerry Tom Lucy',
          'Jerry Tom Tom',
        ]);

        fireEvent.click(checkboxes[7]);
        expect(getSelections(container)).toEqual(['Jerry Jack', 'Jerry Lucy']);
        expect(getIndeterminateSelection(container)).toEqual(['Jerry']);
        expect(onChange.mock.calls[1][0]).toEqual(['Jerry Jack', 'Jerry Lucy']);
      });
      it('initialized correctly', () => {
        const table = createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            selectedRowKeys: [7, 8, 9],
          },
          rowKey: 'key',
        });
        const { container } = render(table);
        expect(getSelections(container)).toEqual([6, 7, 8, 9]);
        expect(getIndeterminateSelection(container)).toEqual([3]);
      });
      it('works with disabled checkbox', () => {
        const onChange = jest.fn();

        const table = createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            onChange,
            getCheckboxProps(record) {
              return {
                disabled: record.name === 'Jerry Tom',
              };
            },
          },
        });
        const { container } = render(table);

        const checkboxes = container.querySelectorAll('input');

        fireEvent.click(checkboxes[10]);
        fireEvent.click(checkboxes[4]);

        expect(getSelections(container).sort()).toEqual([3, 4, 5, 9]);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(Array.from(onChange.mock.calls[1][0]).sort()).toEqual([3, 4, 5, 9]);

        fireEvent.click(checkboxes[4]);
        expect(getSelections(container)).toEqual([9]);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(onChange.mock.calls[2][0]).toEqual([9]);
      });
      it('works with disabled checkbox and function rowkey', () => {
        const onChange = jest.fn();

        const table = createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            onChange,
            getCheckboxProps(record) {
              return {
                disabled: record.name === 'Jerry Tom',
              };
            },
          },
          rowKey: (entity) => entity.name,
        });
        const { container } = render(table);
        const checkboxes = container.querySelectorAll('input');

        fireEvent.click(checkboxes[10]);
        fireEvent.click(checkboxes[4]);
        expect(getSelections(container)).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom Tom',
        ]);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(Array.from(onChange.mock.calls[1][0]).sort()).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom Tom',
        ]);

        fireEvent.click(checkboxes[4]);
        expect(getSelections(container)).toEqual(['Jerry Tom Tom']);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(onChange.mock.calls[2][0]).toEqual(['Jerry Tom Tom']);
      });
      it('works with disabled checkbox and string rowkey', () => {
        const onChange = jest.fn();

        const table = createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            onChange,
            getCheckboxProps(record) {
              return {
                disabled: record.name === 'Jerry Tom',
              };
            },
          },
          rowKey: 'name',
        });
        const { container } = render(table);
        const checkboxes = container.querySelectorAll('input');

        fireEvent.click(checkboxes[10]);
        fireEvent.click(checkboxes[4]);
        expect(getSelections(container)).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom Tom',
        ]);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(Array.from(onChange.mock.calls[1][0]).sort()).toEqual([
          'Jerry',
          'Jerry Jack',
          'Jerry Lucy',
          'Jerry Tom Tom',
        ]);

        fireEvent.click(checkboxes[4]);
        expect(getSelections(container)).toEqual(['Jerry Tom Tom']);
        expect(getIndeterminateSelection(container)).toEqual([]);
        expect(onChange.mock.calls[2][0]).toEqual(['Jerry Tom Tom']);
      });

      it('should support `childrenColumnName`', () => {
        const onChange = jest.fn();

        const table = createTable({
          dataSource: [
            {
              key: 0,
              name: 'Jack',
              childList: [
                { key: 1, name: 'Light' },
                { key: 2, name: 'Bamboo' },
              ],
            },
          ],
          expandable: {
            childrenColumnName: 'childList',
            defaultExpandAllRows: true,
          },
          rowSelection: {
            checkStrictly: false,
            onChange,
          },
        });
        const { container } = render(table);
        const checkboxes = container.querySelectorAll('input');
        expect(checkboxes).toHaveLength(1 + 3);

        fireEvent.click(checkboxes[1]);
        expect(getSelections(container)).toEqual([0, 1, 2]);
      });
    });
    it('warns when set `indeterminate` using `rowSelection.getCheckboxProps` is not allowed with tree structured data.', () => {
      resetWarned();
      render(
        createTable({
          dataSource: dataWithChildren,
          defaultExpandAllRows: true,
          rowSelection: {
            checkStrictly: false,
            getCheckboxProps() {
              return {
                indeterminate: true,
              };
            },
          },
        }),
      );
      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: Table] set `indeterminate` using `rowSelection.getCheckboxProps` is not allowed with tree structured dataSource.',
      );
    });
  });

  describe('cache with selected keys', () => {
    it('default not cache', () => {
      const onChange = jest.fn();
      const { container, rerender } = render(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={{ onChange }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['light'], [{ name: 'light' }], { type: 'single' });
      rerender(
        <Table dataSource={[{ name: 'bamboo' }]} rowSelection={{ onChange }} rowKey="name" />,
      );
      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['bamboo'], [{ name: 'bamboo' }], { type: 'single' });
    });

    it('cache with preserveSelectedRowKeys', () => {
      const onChange = jest.fn();
      const { container, rerender } = render(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={{ onChange, preserveSelectedRowKeys: true }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['light'], [{ name: 'light' }], { type: 'single' });

      rerender(
        <Table
          dataSource={[{ name: 'bamboo' }]}
          rowSelection={{ onChange, preserveSelectedRowKeys: true }}
          rowKey="name"
        />,
      );
      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(
        ['light', 'bamboo'],
        [{ name: 'light' }, { name: 'bamboo' }],
        { type: 'single' },
      );
    });

    it('cache with preserveSelectedRowKeys in select events', () => {
      const onSelect = jest.fn();
      const onSelectMultiple = jest.fn();
      const onSelectAll = jest.fn();
      const rowSelection = {
        onSelect,
        onSelectMultiple,
        onSelectAll,
        preserveSelectedRowKeys: true,
      };
      const { container, rerender } = render(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);

      rerender(
        <Table
          dataSource={[{ name: 'bamboo' }, { name: 'moon' }]}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );
      fireEvent.click(container.querySelectorAll('tbody input')[0]);
      expect(onSelect).toHaveBeenLastCalledWith(
        { name: 'bamboo' },
        true,
        [{ name: 'light' }, { name: 'bamboo' }],
        expect.anything(),
      );

      fireEvent.click(container.querySelectorAll('tbody input')[1], { shiftKey: true });
      expect(onSelectMultiple).toHaveBeenCalledWith(
        true,
        [{ name: 'light' }, { name: 'bamboo' }, { name: 'moon' }],
        [{ name: 'moon' }],
      );

      fireEvent.click(container.querySelector('th input')!);
      expect(onSelectAll).toHaveBeenCalledWith(
        false,
        [{ name: 'light' }],
        [{ name: 'bamboo' }, { name: 'moon' }],
      );
    });

    it.each(['selectedRowKeys', 'defaultSelectedRowKeys'] as const)(
      'does not add unloaded %s records to the selection tree',
      (selectionProp) => {
        const onChange = jest.fn();
        const rowSelection = {
          [selectionProp]: ['unloaded'],
          preserveSelectedRowKeys: true,
          checkStrictly: false,
          onChange,
        };
        const { container, rerender } = render(
          <Table dataSource={[]} rowSelection={rowSelection} />,
        );

        rerender(<Table dataSource={[{ key: 'loaded' }]} rowSelection={rowSelection} />);
        expect(container.querySelector('tbody input')).not.toBeChecked();

        rerender(
          <Table
            dataSource={[{ key: 'loaded' }, { key: 'unloaded' }]}
            rowSelection={rowSelection}
          />,
        );
        expect(container.querySelector('[data-row-key="unloaded"] input')).toBeChecked();
        expect(onChange).not.toHaveBeenCalled();
      },
    );

    it('keeps unloaded keys when selecting a row without emitting missing records', () => {
      const onChange = jest.fn();
      const rowSelection = {
        defaultSelectedRowKeys: [0],
        preserveSelectedRowKeys: true,
        checkStrictly: false,
        onChange,
      };
      const { container, rerender } = render(createTable({ dataSource: [], rowSelection }));
      rerender(createTable({ dataSource: [data[1]], rowSelection }));
      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenLastCalledWith([0, 1], [data[1]], { type: 'single' });

      rerender(createTable({ rowSelection }));
      expect(getSelections(container)).toEqual([0, 1]);
      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenLastCalledWith([1], [data[1]], { type: 'single' });
    });

    it.each(['single', 'all'] as const)(
      'includes filtered records but skips unloaded records on %s selection',
      (type) => {
        const onChange = jest.fn();
        const onSelect = jest.fn();
        const onSelectAll = jest.fn();
        const { container } = render(
          createTable({
            columns: [
              {
                dataIndex: 'name',
                defaultFilteredValue: ['Lucy'],
                onFilter: (value, record) => record.name === value,
              },
            ],
            rowSelection: {
              defaultSelectedRowKeys: [0, 99],
              preserveSelectedRowKeys: true,
              checkStrictly: false,
              onChange,
              onSelect,
              onSelectAll,
            },
          }),
        );

        fireEvent.click(container.querySelector(type === 'single' ? 'tbody input' : 'th input')!);
        const rows = [data[0], data[1]];
        expect(onChange).toHaveBeenCalledWith([0, 99, 1], rows, { type });
        if (type === 'single') {
          expect(onSelect).toHaveBeenCalledWith(data[1], true, rows, expect.anything());
        } else {
          expect(onSelectAll).toHaveBeenCalledWith(true, rows, [data[1]]);
        }
      },
    );

    it('cache with preserveSelectedRowKeys and checkStrictly false', () => {
      const onChange = jest.fn();
      const { container, rerender } = render(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={{ onChange, preserveSelectedRowKeys: true, checkStrictly: false }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['light'], [{ name: 'light' }], { type: 'single' });

      rerender(
        <Table
          dataSource={[{ name: 'bamboo' }]}
          rowSelection={{ onChange, preserveSelectedRowKeys: true, checkStrictly: false }}
          rowKey="name"
        />,
      );
      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(
        ['light', 'bamboo'],
        [{ name: 'light' }, { name: 'bamboo' }],
        { type: 'single' },
      );
    });

    it('treeData cache with preserveSelectedRowKeys and checkStrictly false', () => {
      const onChange = jest.fn();
      const treeDataColumns = [
        {
          title: 'Name',
          dataIndex: 'name',
          key: 'name',
        },
      ];
      const { container, rerender } = render(
        <Table
          expandable={{
            defaultExpandAllRows: true,
          }}
          columns={treeDataColumns}
          dataSource={[
            {
              key: 1,
              name: 'a',
              children: [
                {
                  key: 11,
                  name: 'b',
                },
                {
                  key: 12,
                  name: 'c',
                  children: [
                    {
                      key: 121,
                      name: 'd',
                    },
                  ],
                },
              ],
            },
            {
              key: 2,
              name: 'e',
            },
          ]}
          rowSelection={{ onChange, preserveSelectedRowKeys: true, checkStrictly: false }}
        />,
      );

      fireEvent.click(container.querySelector('th input')!);
      expect(onChange).toHaveBeenCalledWith(
        [1, 11, 12, 121, 2],
        [
          {
            key: 1,
            name: 'a',
            children: [
              {
                key: 11,
                name: 'b',
              },
              {
                key: 12,
                name: 'c',
                children: [
                  {
                    key: 121,
                    name: 'd',
                  },
                ],
              },
            ],
          },
          { key: 11, name: 'b' },
          { key: 12, name: 'c', children: [{ key: 121, name: 'd' }] },
          { key: 121, name: 'd' },
          { key: 2, name: 'e' },
        ],
        { type: 'all' },
      );

      rerender(
        <Table
          expandable={{
            defaultExpandAllRows: true,
          }}
          columns={treeDataColumns}
          dataSource={[
            {
              key: 1,
              name: 'a',
              children: [
                {
                  key: 11,
                  name: 'b',
                },
                {
                  key: 12,
                  name: 'c',
                  children: [
                    {
                      key: 121,
                      name: 'd',
                    },
                  ],
                },
              ],
            },
          ]}
          rowSelection={{ onChange, preserveSelectedRowKeys: true, checkStrictly: false }}
        />,
      );
      fireEvent.click(container.querySelectorAll('tbody input[type="checkbox"]')[1]);
      expect(onChange).toHaveBeenCalledWith(
        [12, 121, 2],
        [
          { key: 12, name: 'c', children: [{ key: 121, name: 'd' }] },
          { key: 121, name: 'd' },
          { key: 2, name: 'e' },
        ],
        { type: 'single' },
      );
      expect(getIndeterminateSelection(container)).toEqual([1]);
    });

    it('works with receive selectedRowKeys from [] to undefined', () => {
      const onChange = jest.fn();
      const dataSource = [{ name: 'Jack' }];
      const { container, rerender } = render(
        <Table
          dataSource={dataSource}
          rowSelection={{ onChange, selectedRowKeys: [0] }}
          rowKey="name"
        />,
      );

      rerender(
        <Table
          dataSource={dataSource}
          rowSelection={{ onChange, selectedRowKeys: undefined }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['Jack'], [{ name: 'Jack' }], { type: 'single' });
    });

    it('works with preserveSelectedRowKeys after receive selectedRowKeys from [] to undefined', () => {
      const onChange = jest.fn();
      const dataSource = [{ name: 'Jack' }];
      const { container, rerender } = render(
        <Table
          dataSource={dataSource}
          rowSelection={{ onChange, selectedRowKeys: ['Jack'] }}
          rowKey="name"
        />,
      );

      rerender(
        <Table
          dataSource={dataSource}
          rowSelection={{ onChange, selectedRowKeys: [] }}
          rowKey="name"
        />,
      );

      rerender(
        <Table
          dataSource={dataSource}
          rowSelection={{ onChange, preserveSelectedRowKeys: true }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['Jack'], [{ name: 'Jack' }], { type: 'single' });
    });

    it('works with selectionType radio receive selectedRowKeys from [] to undefined', () => {
      const onChange = jest.fn();
      const dataSource = [{ name: 'Jack' }];
      const { container, rerender } = render(
        <Table
          dataSource={dataSource}
          rowSelection={{ onChange, selectedRowKeys: [0], type: 'radio' }}
          rowKey="name"
        />,
      );
      rerender(
        <Table
          dataSource={dataSource}
          rowSelection={{ onChange, selectedRowKeys: undefined, type: 'radio' }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['Jack'], [{ name: 'Jack' }], { type: 'single' });
    });

    it('selectedRows ant selectedKeys should keep sync in initial state', () => {
      const dataSource = [{ name: 'Jack' }, { name: 'Tom' }, { name: 'Lucy' }, { name: 'John' }];
      const onChange = jest.fn();
      const rowSelection = {
        preserveSelectedRowKeys: true,
        onChange,
        selectedRowKeys: ['Jack'],
      };
      const { container, rerender } = render(
        <Table
          dataSource={dataSource.slice(0, 2)}
          rowSelection={rowSelection}
          rowKey="name"
          columns={[
            {
              title: 'Name',
              dataIndex: 'name',
              key: 'name',
            },
          ]}
        />,
      );

      rerender(
        <Table
          dataSource={dataSource.slice(2, 4)}
          rowSelection={rowSelection}
          rowKey="name"
          columns={[{ title: 'Name', dataIndex: 'name', key: 'name' }]}
        />,
      );
      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(
        ['Jack', 'Lucy'],
        [{ name: 'Jack' }, { name: 'Lucy' }],
        { type: 'single' },
      );
    });

    it('should prune selected keys when dataSource changed', () => {
      const onChange = jest.fn();
      const { container, rerender } = render(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={{ onChange }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['light'], [{ name: 'light' }], { type: 'single' });

      // Simulate async pagination which replaces the whole dataSource
      rerender(<Table dataSource={[{ name: 'moon' }]} rowSelection={{ onChange }} rowKey="name" />);

      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenLastCalledWith([], [], { type: 'none' });

      // Switch back, the row should not be selected anymore
      rerender(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={{ onChange }}
          rowKey="name"
        />,
      );

      expect(onChange).toHaveBeenCalledTimes(2);
      expect(container.querySelector<HTMLInputElement>('tbody input')!).not.toBeChecked();
    });

    it('should not prune selected keys when preserveSelectedRowKeys is true', () => {
      const onChange = jest.fn();
      const rowSelection = { onChange, preserveSelectedRowKeys: true };
      const { container, rerender } = render(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['light'], [{ name: 'light' }], { type: 'single' });

      rerender(<Table dataSource={[{ name: 'moon' }]} rowSelection={rowSelection} rowKey="name" />);

      // No extra callback to clear the selection
      expect(onChange).toHaveBeenCalledTimes(1);

      rerender(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(container.querySelector<HTMLInputElement>('tbody input')!).toBeChecked();
    });

    it('should notify pruned keys in controlled mode when dataSource changed', () => {
      const onChange = jest.fn();
      const rowSelection = { onChange, selectedRowKeys: ['light', 'bamboo'] };
      const { rerender } = render(
        <Table
          dataSource={[{ name: 'light' }, { name: 'bamboo' }]}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      rerender(
        <Table
          dataSource={[{ name: 'bamboo' }, { name: 'moon' }]}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(['bamboo'], [{ name: 'bamboo' }], { type: 'none' });
    });

    it('should not trigger onChange repeatedly when the controlled selectedRowKeys is not updated', () => {
      const onChange = jest.fn();
      // Which keeps the stale keys since the parent ignores `onChange`
      const selectedRowKeys = ['light'];
      const { rerender } = render(
        <Table
          dataSource={[{ name: 'light' }]}
          rowSelection={{ onChange, selectedRowKeys }}
          rowKey="name"
        />,
      );

      for (let index = 0; index < 3; index += 1) {
        rerender(
          <Table
            dataSource={[{ name: `page-${index}` }]}
            rowSelection={{ onChange, selectedRowKeys }}
            rowKey="name"
          />,
        );
      }

      // Only the first `data` change should be notified, otherwise it will be a render loop
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith([], [], { type: 'none' });
    });

    it('should clear selection when async pagination dataSource changed (#32861)', () => {
      const onChange = jest.fn();
      const rowSelection = { onChange };
      const pagination = { pageSize: 1, total: 2 };
      const { container, rerender } = render(
        <Table
          dataSource={[{ name: 'light' }]}
          pagination={pagination}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['light'], [{ name: 'light' }], { type: 'single' });

      // Switch to page 2, the async dataSource is still the page 1 one here
      fireEvent.click(container.querySelector('.ant-pagination-item-2')!);
      expect(onChange).toHaveBeenCalledTimes(1);

      // Page 2 data arrives
      rerender(
        <Table
          dataSource={[{ name: 'moon' }]}
          pagination={pagination}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenLastCalledWith([], [], { type: 'none' });

      // Switch back to page 1, the row should not be selected anymore
      fireEvent.click(container.querySelector('.ant-pagination-item-1')!);
      rerender(
        <Table
          dataSource={[{ name: 'light' }]}
          pagination={pagination}
          rowSelection={rowSelection}
          rowKey="name"
        />,
      );

      expect(container.querySelector<HTMLInputElement>('tbody input')!).not.toBeChecked();
    });

    it('should not prune selected keys when data changed by pagination, sorter or filter', () => {
      const onChange = jest.fn();
      const columns: TableProps['columns'] = [
        { title: 'Name', dataIndex: 'name' },
        {
          title: 'Age',
          dataIndex: 'age',
          sorter: (a, b) => a.age - b.age,
          filters: [{ text: '2', value: 2 }],
          onFilter: (value, record) => record.age === value,
        },
      ];
      const dataSource = [
        { name: 'light', age: 1 },
        { name: 'bamboo', age: 2 },
      ];
      const { container } = render(
        <Table
          columns={columns}
          dataSource={dataSource}
          pagination={{ pageSize: 1 }}
          rowSelection={{ onChange }}
          rowKey="name"
        />,
      );

      fireEvent.click(container.querySelector('tbody input')!);
      expect(onChange).toHaveBeenCalledWith(['light'], [{ name: 'light', age: 1 }], {
        type: 'single',
      });

      // Client side pagination: the selected row is not in the current page
      fireEvent.click(container.querySelector('.ant-pagination-item-2')!);
      fireEvent.click(container.querySelector('.ant-pagination-item-1')!);

      // Sorter
      fireEvent.click(container.querySelector('.ant-table-column-sorters')!);

      // Filter which removes the selected row from `data`
      fireEvent.click(container.querySelector('.ant-table-filter-trigger')!);
      fireEvent.click(container.querySelectorAll('.ant-dropdown-menu-item')[0]);
      fireEvent.click(
        container.querySelector(
          '.ant-table-filter-dropdown-btns .ant-btn-color-primary.ant-btn-variant-solid',
        )!,
      );

      // The row is still in the `dataSource`, so the selection should be kept
      expect(onChange).toHaveBeenCalledTimes(1);

      // Reset the filter, the row should still be selected
      fireEvent.click(container.querySelector('.ant-table-filter-trigger')!);
      fireEvent.click(container.querySelector('.ant-table-filter-dropdown-btns .ant-btn-link')!);
      fireEvent.click(
        container.querySelector(
          '.ant-table-filter-dropdown-btns .ant-btn-color-primary.ant-btn-variant-solid',
        )!,
      );

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(container.querySelector<HTMLInputElement>('tbody input')!).toBeChecked();
    });
  });

  it('should trigger both custom and internal checkbox events', () => {
    const onClickMock = jest.fn();
    const onChangeMock = jest.fn();

    const getCheckboxProps = () => ({
      onClick: onClickMock,
      onChange: onChangeMock,
    });

    const { container } = render(
      <Table
        rowSelection={{
          type: 'checkbox',
          getCheckboxProps,
        }}
        columns={columns}
        dataSource={data}
      />,
    );

    const firstRowCheckbox = container.querySelector('tbody tr:first-child input[type="checkbox"]');
    expect(firstRowCheckbox).toBeTruthy();

    fireEvent.click(firstRowCheckbox!);

    expect(onClickMock).toHaveBeenCalled();
    expect(onClickMock.mock.calls.length).toBe(1);

    expect(onChangeMock).toHaveBeenCalled();
    expect(onChangeMock.mock.calls.length).toBe(1);

    const changeEvent = onChangeMock.mock.calls[0][0];
    expect(changeEvent).toHaveProperty('target');
    expect(changeEvent.target).toHaveProperty('checked');
  });

  it('should trigger both custom and internal radio events', () => {
    const onClickMock = jest.fn();
    const onChangeMock = jest.fn();

    const getCheckboxProps = () => ({
      onClick: onClickMock,
      onChange: onChangeMock,
    });

    const { container } = render(
      <Table
        rowSelection={{
          type: 'radio',
          getCheckboxProps,
        }}
        columns={columns}
        dataSource={data}
      />,
    );

    const firstRowRadio = container.querySelector('tbody tr:first-child input[type="radio"]');
    expect(firstRowRadio).toBeTruthy();

    fireEvent.click(firstRowRadio!);

    expect(onClickMock).toHaveBeenCalled();
    expect(onClickMock.mock.calls.length).toBe(1);

    expect(onChangeMock).toHaveBeenCalled();
    expect(onChangeMock.mock.calls.length).toBe(1);

    const changeEvent = onChangeMock.mock.calls[0][0];
    expect(changeEvent).toHaveProperty('target');
    expect(changeEvent.target).toHaveProperty('checked');
  });

  it('work with pagination and checkStrictly false', async () => {
    const treeDataColumns = [
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'Age',
        dataIndex: 'age',
        key: 'age',
      },
      {
        title: 'Address',
        dataIndex: 'address',
        key: 'address',
      },
    ];
    const treeData = [
      {
        key: 1,
        name: 'John Brown sr.',
        age: 60,
        children: [
          {
            key: 12,
            name: 'John Brown jr.',
            age: 9,
          },
          {
            key: 121,
            name: 'Jimmy Brown',
            age: 16,
          },
        ],
      },
      {
        key: 2,
        name: 'Joe Black',
        age: 32,
      },
      {
        key: 11,
        name: 'John Brown',
        age: 42,
        children: [
          {
            key: 1311,
            name: 'Jim Green jr.',
            age: 25,
          },
          {
            key: 1312,
            name: 'Jimmy Green sr.',
            age: 18,
          },
        ],
      },
      {
        key: 13,
        name: 'Jim Green sr.',
        age: 72,
        children: [
          {
            key: 131,
            name: 'Jim Green',
            age: 42,
          },
        ],
      },
    ];
    const rowSelection = {
      getCheckboxProps: (record: { age: number }) => {
        return 'children' in record
          ? {
              disabled: false,
            }
          : {
              disabled: record.age <= 10,
            };
      },
      checkStrictly: false,
    };
    const { container } = render(
      <Table
        rowSelection={rowSelection}
        columns={treeDataColumns}
        dataSource={treeData}
        pagination={{ pageSize: 2 }}
      />,
    );

    let firstRowCheckbox = container.querySelector('tbody tr:first-child input.ant-checkbox-input');
    let secondRowCheckbox = container.querySelector(
      'tbody tr:nth-child(2) input.ant-checkbox-input',
    );
    const nextPageBtn = container.querySelector('.ant-pagination-next .ant-pagination-item-link');
    const prevPageBtn = container.querySelector('.ant-pagination-prev .ant-pagination-item-link');
    // Check the first row and the second row, then click the next page.
    fireEvent.click(firstRowCheckbox!);
    fireEvent.click(secondRowCheckbox!);
    fireEvent.click(nextPageBtn!);
    // update row checkbox element.
    firstRowCheckbox = container.querySelector('tbody tr:first-child input.ant-checkbox-input');
    secondRowCheckbox = container.querySelector('tbody tr:nth-child(2) input.ant-checkbox-input');
    // Check the first row and the second row again, then click the previous page.
    fireEvent.click(firstRowCheckbox!);
    fireEvent.click(secondRowCheckbox!);
    fireEvent.click(prevPageBtn!);

    const firstRowExpandBtn = container?.querySelector(
      'tbody tr:first-child .ant-table-cell-with-append .ant-table-row-expand-icon',
    );
    fireEvent.click(firstRowExpandBtn!);
    await waitFakeTimer();
    const checkboxOfRowWithKey12 = container.querySelector(
      'tbody tr[data-row-key="12"] input.ant-checkbox-input',
    ) as HTMLInputElement;

    expect(checkboxOfRowWithKey12).toBeTruthy();
    expect(checkboxOfRowWithKey12!.checked).toBeFalsy();
  });

  it('Table Header Checkbox', () => {
    const { container } = render(
      <Table
        dataSource={[
          { key: '1', name: 'Item 1' },
          { key: '2', name: 'Item 2' },
        ]}
        columns={[{ title: 'Name', dataIndex: 'name', key: 'name' }]}
        rowSelection={{
          getTitleCheckboxProps: () => ({ disabled: true, 'aria-label': 'Custom label' }),
        }}
      />,
    );
    const checkbox = container.querySelector('.ant-checkbox-input');
    expect(checkbox).toBeDisabled();
    expect(checkbox).toHaveAttribute('aria-label', 'Custom label');
  });
});
