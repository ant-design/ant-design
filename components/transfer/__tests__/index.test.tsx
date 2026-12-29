import React, { useEffect, useState } from 'react';
import type { DefaultRecordType } from '@rc-component/table';
import { fireEvent, render, waitFor } from '@testing-library/react';

import type { SelectAllLabel, TransferProps } from '..';
import Transfer from '..';
import type { GetProp } from '../../_util/type';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { waitFakeTimer } from '../../../tests/utils';
import Button from '../../button';
import Checkbox from '../../checkbox';
import ConfigProvider from '../../config-provider';
import Form from '../../form';

const listCommonProps: {
  dataSource: { key: string; title: string; disabled?: boolean }[];
  selectedKeys?: string[];
  targetKeys?: string[];
} = {
  dataSource: [
    { key: 'a', title: 'a' },
    { key: 'b', title: 'b' },
    { key: 'c', title: 'c', disabled: true },
  ],
  selectedKeys: ['a'],
  targetKeys: ['b'],
};

const listDisabledProps = {
  dataSource: [
    { key: 'a', title: 'a', disabled: true },
    { key: 'b', title: 'b' },
  ],
  selectedKeys: ['a', 'b'],
  targetKeys: [],
};

const searchTransferProps = {
  dataSource: [
    {
      key: '0',
      title: 'content1',
      description: 'description of content1',
      chosen: false,
    },
    {
      key: '1',
      title: 'content2',
      description: 'description of content2',
      chosen: false,
    },
    {
      key: '2',
      title: 'content3',
      description: 'description of content3',
      chosen: false,
    },
    {
      key: '3',
      title: 'content4',
      description: 'description of content4',
      chosen: false,
    },
    {
      key: '4',
      title: 'content5',
      description: 'description of content5',
      chosen: false,
    },
    {
      key: '5',
      title: 'content6',
      description: 'description of content6',
      chosen: false,
    },
  ],
  selectedKeys: [],
  targetKeys: ['3', '4'],
};

const generateData = (n = 20) => {
  const data: TransferProps<DefaultRecordType>['dataSource'] = [];
  for (let i = 0; i < n; i++) {
    data.push({
      key: `${i}`,
      title: `content${i}`,
      description: `description of content${i}`,
      chosen: false,
    });
  }
  return data;
};

const ButtonRender = ({ onClick }: { onClick: () => void }) => (
  <Button type="link" onClick={onClick}>
    Custom Button
  </Button>
);

describe('Transfer', () => {
  mountTest(Transfer);
  rtlTest(Transfer);

  it('should support nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Transfer>>();
    const { container } = render(<Transfer ref={ref} dataSource={[]} targetKeys={[]} />);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-transfer'));
  });

  it('should render correctly', () => {
    const wrapper = render(<Transfer {...listCommonProps} />);
    expect(wrapper.container.firstChild).toMatchSnapshot();
  });

  it('should pass direction to footer with rest parameters', () => {
    const footer = (...args: Parameters<NonNullable<TransferProps['footer']>>) =>
      args[1]?.direction ?? 'missing';
    const { container } = render(<Transfer dataSource={[]} footer={footer} />);
    const footers = container.querySelectorAll('.ant-transfer-list-footer');

    expect(footers[0]).toHaveTextContent('left');
    expect(footers[1]).toHaveTextContent('right');
  });

  it('should describe the source list as left and the target list as right in RTL', () => {
    const { container } = render(
      <ConfigProvider direction="rtl">
        <Transfer
          dataSource={[{ key: 'a' }, { key: 'b' }]}
          targetKeys={['b']}
          footer={(_, info) => info?.direction}
        >
          {({ direction, filteredItems }) => `${direction}: ${filteredItems[0].key}`}
        </Transfer>
      </ConfigProvider>,
    );
    const [source, target] = container.querySelectorAll('.ant-transfer-section');

    expect(source).toHaveTextContent('left: a');
    expect(source.querySelector('.ant-transfer-list-footer')).toHaveTextContent('left');
    expect(target).toHaveTextContent('right: b');
    expect(target.querySelector('.ant-transfer-list-footer')).toHaveTextContent('right');
  });

  it('should keep the order of notFoundContent in RTL', () => {
    const { container } = render(
      <ConfigProvider direction="rtl">
        <Transfer dataSource={[]} locale={{ notFoundContent: ['No source', 'No target'] }} />
      </ConfigProvider>,
    );
    const [source, target] = container.querySelectorAll('.ant-transfer-section');

    expect(source).toHaveTextContent('No source');
    expect(target).toHaveTextContent('No target');
  });

  it('should only forward data and aria attributes to root element', () => {
    const { container } = render(
      <Transfer
        {...listCommonProps}
        data-testid="transfer-testid"
        aria-label="transfer-label"
        id="transfer-id"
        title="transfer-title"
      />,
    );
    const rootNode = container.querySelector('.ant-transfer');
    expect(rootNode).toHaveAttribute('data-testid', 'transfer-testid');
    expect(rootNode).toHaveAttribute('aria-label', 'transfer-label');
    expect(rootNode).not.toHaveAttribute('id');
    expect(rootNode).not.toHaveAttribute('title');
  });

  it('should move selected keys to corresponding list', () => {
    const handleChange = jest.fn();
    const { container } = render(<Transfer {...listCommonProps} onChange={handleChange} />);
    fireEvent.click(container.querySelector('.ant-transfer-actions')?.querySelector('button')!); // move selected keys to right list
    expect(handleChange).toHaveBeenCalledWith(['a', 'b'], 'right', ['a']);
  });

  it('should move selected keys to left list', () => {
    const handleChange = jest.fn();
    const { container } = render(
      <Transfer
        {...listCommonProps}
        selectedKeys={['a']}
        targetKeys={['a']}
        onChange={handleChange}
      />,
    );
    fireEvent.click(
      container.querySelector('.ant-transfer-actions')?.querySelectorAll('button')?.[1]!,
    ); // move selected keys to left list
    expect(handleChange).toHaveBeenCalledWith([], 'left', ['a']);
  });

  it('should move selected keys expect disabled to corresponding list', () => {
    const handleChange = jest.fn();
    const { container } = render(<Transfer {...listDisabledProps} onChange={handleChange} />);
    fireEvent.click(container.querySelector('.ant-transfer-actions')?.querySelector('button')!); // move selected keys to right list
    expect(handleChange).toHaveBeenCalledWith(['b'], 'right', ['b']);
  });

  it('should uncheck checkbox when click on checked item', () => {
    const handleSelectChange = jest.fn();
    const { getByTitle } = render(
      <Transfer
        {...listCommonProps}
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );
    getByTitle('a').click();
    expect(handleSelectChange).toHaveBeenLastCalledWith([], []);
  });

  it('should check checkbox when click on unchecked item', () => {
    const handleSelectChange = jest.fn();
    const { getByText } = render(
      <Transfer
        {...listCommonProps}
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );
    getByText('b').click();
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a'], ['b']);
  });

  it.each(['a', 'b'])('should use the latest onSelectChange when selecting %s', (key) => {
    const previousOnSelectChange = jest.fn();
    const onSelectChange = jest.fn();
    const props = {
      dataSource: listCommonProps.dataSource,
      targetKeys: listCommonProps.targetKeys,
      render: (item: { title: string }) => item.title,
    };
    const { getByText, rerender } = render(
      <Transfer {...props} onSelectChange={previousOnSelectChange} />,
    );

    rerender(<Transfer {...props} onSelectChange={onSelectChange} />);
    fireEvent.click(getByText(key));

    expect(previousOnSelectChange).not.toHaveBeenCalled();
    expect(onSelectChange).toHaveBeenCalledTimes(1);
    expect(onSelectChange).toHaveBeenCalledWith(key === 'a' ? ['a'] : [], key === 'b' ? ['b'] : []);
  });

  it('should stop calling onSelectChange after it is removed', () => {
    const onSelectChange = jest.fn();
    const props = {
      dataSource: listCommonProps.dataSource,
      targetKeys: listCommonProps.targetKeys,
      render: (item: { title: string }) => item.title,
    };
    const { getByText, rerender } = render(<Transfer {...props} onSelectChange={onSelectChange} />);

    rerender(<Transfer {...props} />);
    fireEvent.click(getByText('b'));

    expect(onSelectChange).not.toHaveBeenCalled();
  });

  it('should update both lists when render changes', () => {
    const props = {
      dataSource: listCommonProps.dataSource,
      targetKeys: listCommonProps.targetKeys,
    };
    const { getByText, queryByText, rerender } = render(
      <Transfer {...props} render={(item) => item.title} />,
    );

    expect(getByText('a')).toBeInTheDocument();
    expect(getByText('b')).toBeInTheDocument();

    rerender(<Transfer {...props} render={(item) => `updated-${item.title}`} />);

    expect(getByText('updated-a')).toBeInTheDocument();
    expect(getByText('updated-b')).toBeInTheDocument();
    expect(queryByText('a')).not.toBeInTheDocument();
    expect(queryByText('b')).not.toBeInTheDocument();
  });

  it('multiple select/deselect by hold down the shift key', () => {
    const handleSelectChange = jest.fn();
    const { getByText } = render(
      <Transfer
        dataSource={[
          { key: 'a', title: 'a' },
          { key: 'b', title: 'b' },
          { key: 'c', title: 'c' },
        ]}
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );

    fireEvent.click(getByText('a'));
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a'], []);

    fireEvent.click(getByText('c'), {
      shiftKey: true,
    });
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a', 'b', 'c'], []);

    fireEvent.click(getByText('b'), {
      shiftKey: true,
    });
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a'], []);
  });

  it('should start a new shift selection range after changing pages', () => {
    const onSelectChange = jest.fn();
    const onChange = jest.fn();
    const { container, getByText } = render(
      <Transfer
        dataSource={['A', 'B', 'C', 'D', 'E', 'F'].map((key) => ({ key }))}
        pagination={{ pageSize: 3 }}
        render={(item) => item.key}
        onSelectChange={onSelectChange}
        onChange={onChange}
      />,
    );

    fireEvent.click(getByText('A'));
    fireEvent.click(container.querySelector('.ant-pagination-next .ant-pagination-item-link')!);
    fireEvent.click(getByText('D'), { shiftKey: true });
    expect(onSelectChange).toHaveBeenLastCalledWith(['A', 'D'], []);

    fireEvent.click(getByText('F'), { shiftKey: true });
    fireEvent.click(container.querySelector('.ant-transfer-actions button')!);
    expect(onChange).toHaveBeenLastCalledWith(['A', 'D', 'E', 'F'], 'right', ['A', 'D', 'E', 'F']);
  });

  it('multiple select targetKeys by hold down the shift key', () => {
    const handleSelectChange = jest.fn();
    const { getByText } = render(
      <Transfer
        dataSource={[
          { key: 'a', title: 'a' },
          { key: 'b', title: 'b' },
          { key: 'c', title: 'c' },
        ]}
        targetKeys={['a', 'b', 'c']}
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );

    fireEvent.click(getByText('a'));
    expect(handleSelectChange).toHaveBeenLastCalledWith([], ['a']);

    fireEvent.click(getByText('c'), {
      shiftKey: true,
    });
    expect(handleSelectChange).toHaveBeenLastCalledWith([], ['a', 'b', 'c']);

    fireEvent.click(getByText('b'), {
      shiftKey: true,
    });
    expect(handleSelectChange).toHaveBeenLastCalledWith([], ['a']);
  });

  it.each(['left', 'right'] as const)(
    'should only shift select and transfer matching items in the %s list',
    (direction) => {
      const onSelectChange = jest.fn();
      const onChange = jest.fn();
      const isLeft = direction === 'left';
      const dataSource = [
        { key: 'a', title: 'Apple 1' },
        { key: 'b', title: 'Banana' },
        { key: 'c', title: 'Apple 2', disabled: true },
        { key: 'd', title: 'Apple 3' },
      ];
      const { container, getByText, queryByText } = render(
        <Transfer
          showSearch
          dataSource={dataSource}
          targetKeys={isLeft ? [] : dataSource.map((item) => item.key)}
          render={(item) => item.title}
          onSelectChange={onSelectChange}
          onChange={onChange}
        />,
      );
      const search = container.querySelectorAll('.ant-transfer-list-search input')[isLeft ? 0 : 1];

      fireEvent.change(search, { target: { value: 'Apple' } });
      expect(queryByText('Banana')).not.toBeInTheDocument();
      fireEvent.click(getByText('Apple 1'));
      fireEvent.click(getByText('Apple 3'), { shiftKey: true });

      expect(onSelectChange).toHaveBeenLastCalledWith(
        isLeft ? ['a', 'd'] : [],
        isLeft ? [] : ['a', 'd'],
      );

      fireEvent.change(search, { target: { value: '' } });
      expect(
        getByText('Banana').closest('li')?.querySelector('input[type="checkbox"]'),
      ).not.toBeChecked();
      fireEvent.click(container.querySelectorAll('.ant-transfer-actions button')[isLeft ? 0 : 1]);
      expect(onChange).toHaveBeenLastCalledWith(
        isLeft ? ['a', 'd'] : ['b', 'c'],
        isLeft ? 'right' : 'left',
        ['a', 'd'],
      );
    },
  );

  it.each(['left', 'right'] as const)(
    'should reset the shift selection range when searching and clearing the %s list',
    (direction) => {
      const onSelectChange = jest.fn();
      const isLeft = direction === 'left';
      const dataSource = [
        { key: 'a', title: 'Banana' },
        { key: 'b', title: 'Apple 1' },
        { key: 'c', title: 'Apple 2' },
        { key: 'd', title: 'Apple 3' },
      ];
      const { container, getByText } = render(
        <Transfer
          showSearch
          dataSource={dataSource}
          targetKeys={isLeft ? [] : dataSource.map((item) => item.key)}
          render={(item) => item.title}
          onSelectChange={onSelectChange}
        />,
      );
      const section = container.querySelectorAll('.ant-transfer-section')[isLeft ? 0 : 1];

      fireEvent.click(getByText('Banana'));
      fireEvent.change(section.querySelector('.ant-transfer-list-search input')!, {
        target: { value: 'Apple' },
      });
      fireEvent.click(getByText('Apple 3'), { shiftKey: true });
      expect(onSelectChange).toHaveBeenLastCalledWith(
        isLeft ? ['a', 'd'] : [],
        isLeft ? [] : ['a', 'd'],
      );

      fireEvent.click(section.querySelector('.ant-input-clear-icon')!);
      fireEvent.click(getByText('Apple 1'), { shiftKey: true });
      expect(onSelectChange).toHaveBeenLastCalledWith(
        isLeft ? ['a', 'd', 'b'] : [],
        isLeft ? [] : ['a', 'd', 'b'],
      );
    },
  );

  describe.each(['left', 'right'] as const)('shift selection in the %s list', (direction) => {
    it.each(['filterOption', 'dataSource'] as const)(
      'should reset the range when %s changes the matching items',
      (prop) => {
        const onSelectChange = jest.fn();
        const isLeft = direction === 'left';
        const dataSource = ['a', 'b', 'c', 'd'].map((key) => ({
          key,
          title: key,
          description: key === 'b' ? 'other' : 'match',
        }));
        const props: TransferProps<(typeof dataSource)[number]> = {
          dataSource,
          showSearch: { defaultValue: 'match' },
          targetKeys: isLeft ? [] : dataSource.map((item) => item.key),
          filterOption: (value, item) => item.description === value,
          render: (item) => item.title,
          onSelectChange,
        };
        const { getByText, queryByText, rerender } = render(<Transfer {...props} />);

        expect(queryByText('b')).not.toBeInTheDocument();
        fireEvent.click(getByText('c'));
        rerender(
          <Transfer
            {...props}
            {...(prop === 'filterOption'
              ? { filterOption: () => true }
              : { dataSource: dataSource.map((item) => ({ ...item, description: 'match' })) })}
          />,
        );
        expect(getByText('b')).toBeInTheDocument();
        fireEvent.click(getByText('d'), { shiftKey: true });

        expect(onSelectChange).toHaveBeenLastCalledWith(
          isLeft ? ['c', 'd'] : [],
          isLeft ? [] : ['c', 'd'],
        );
      },
    );
  });

  it('should shift deselect only matching items with a custom filter and default search', () => {
    const onSelectChange = jest.fn();
    const Demo = () => {
      const [selectedKeys, setSelectedKeys] = useState(['b']);
      return (
        <Transfer
          showSearch={{ defaultValue: 'match' }}
          dataSource={[
            { key: 'a', title: 'First', description: 'match' },
            { key: 'b', title: 'Hidden', description: 'other' },
            { key: 'c', title: 'Last', description: 'match' },
          ]}
          selectedKeys={selectedKeys}
          filterOption={(value, item) => item.description === value}
          render={(item) => item.title}
          onSelectChange={(sourceKeys, targetKeys) => {
            setSelectedKeys(sourceKeys as string[]);
            onSelectChange(sourceKeys, targetKeys);
          }}
        />
      );
    };
    const { getByText, queryByText } = render(<Demo />);

    expect(queryByText('Hidden')).not.toBeInTheDocument();
    fireEvent.click(getByText('First'));
    fireEvent.click(getByText('Last'), { shiftKey: true });
    expect(onSelectChange).toHaveBeenLastCalledWith(['b', 'a', 'c'], []);
    fireEvent.click(getByText('First'), { shiftKey: true });
    expect(onSelectChange).toHaveBeenLastCalledWith(['b'], []);
  });

  it('reset last select key after deselect', () => {
    const handleSelectChange = jest.fn();
    const { getByText } = render(
      <Transfer
        dataSource={[
          { key: 'a', title: 'a' },
          { key: 'b', title: 'b' },
          { key: 'c', title: 'c' },
          { key: 'd', title: 'd' },
        ]}
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );

    fireEvent.click(getByText('a'));
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a'], []);
    fireEvent.click(getByText('c'), {
      shiftKey: true,
    });
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a', 'b', 'c'], []);
    fireEvent.click(getByText('c'));
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a', 'b'], []);
    fireEvent.click(getByText('d'), {
      shiftKey: true,
    });
    expect(handleSelectChange).toHaveBeenLastCalledWith(['a', 'b', 'd'], []);
  });

  it('should not check checkbox when component disabled', () => {
    const handleSelectChange = jest.fn();
    const { getByText } = render(
      <Transfer
        {...listCommonProps}
        disabled
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );
    getByText('a').click();
    expect(handleSelectChange).not.toHaveBeenCalled();
  });

  it('should not check checkbox when click on disabled item', () => {
    const handleSelectChange = jest.fn();
    const { getByText } = render(
      <Transfer
        {...listCommonProps}
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );

    getByText('c').click();
    expect(handleSelectChange).not.toHaveBeenCalled();
  });

  it('should check all item when click on check all', () => {
    const handleSelectChange = jest.fn();
    const { container } = render(
      <Transfer {...listCommonProps} onSelectChange={handleSelectChange} />,
    );

    fireEvent.click(
      container
        ?.querySelectorAll('.ant-transfer-list-header')
        ?.item(1)
        ?.querySelector('input[type="checkbox"]')!,
    );

    expect(handleSelectChange).toHaveBeenCalledWith(['a'], ['b']);
  });

  it('should uncheck all item when click on uncheck all', () => {
    const handleSelectChange = jest.fn();
    const { container } = render(
      <Transfer {...listCommonProps} onSelectChange={handleSelectChange} />,
    );

    fireEvent.click(
      container
        ?.querySelectorAll('.ant-transfer-list-header')
        ?.item(0)
        ?.querySelector('input[type="checkbox"]')!,
    );

    expect(handleSelectChange).toHaveBeenCalledWith([], []);
  });

  it('should call `filterOption` when use input in search box', () => {
    const filterOption: TransferProps<any>['filterOption'] = (inputValue, option) =>
      inputValue === option.title;
    const { container } = render(
      <Transfer
        {...listCommonProps}
        showSearch
        filterOption={filterOption}
        render={(item) => item.title}
      />,
    );

    fireEvent.change(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(0)
        ?.querySelector('input[type="text"]')!,
      { target: { value: 'a' } },
    );

    expect(
      container
        .querySelectorAll('.ant-transfer-section')
        .item(0)
        .querySelectorAll('.ant-transfer-list-content input[type="checkbox"]'),
    ).toHaveLength(1);
  });

  it('should display the correct count of items when filter by input', () => {
    const filterOption: TransferProps<any>['filterOption'] = (inputValue, option) =>
      option.description.includes(inputValue);
    const renderFunc: TransferProps<any>['render'] = (item) => item.title;
    const { container, getByText } = render(
      <Transfer
        {...searchTransferProps}
        showSearch
        filterOption={filterOption}
        render={renderFunc}
      />,
    );
    fireEvent.change(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(0)
        ?.querySelector('input[type="text"]')!,
      { target: { value: 'content2' } },
    );

    expect(getByText('1 item')).toBeTruthy();
  });

  it('should display the correct locale', () => {
    const emptyProps = { dataSource: [], selectedKeys: [], targetKeys: [] };
    const locale = { itemUnit: 'Person', notFoundContent: 'Nothing', searchPlaceholder: 'Search' };
    const { getAllByText, getAllByPlaceholderText } = render(
      <Transfer {...listCommonProps} {...emptyProps} showSearch locale={locale} />,
    );

    expect(getAllByText('0 Person')).toHaveLength(2);

    expect(getAllByPlaceholderText('Search')).toHaveLength(2);

    expect(getAllByText('Nothing')).toHaveLength(2);
  });

  it('should display the correct locale and ignore old API', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const emptyProps = { dataSource: [], selectedKeys: [], targetKeys: [] };
    const locale = { notFoundContent: 'old1', searchPlaceholder: 'old2' };
    const newLocalProp = { notFoundContent: 'new1', searchPlaceholder: 'new2' };
    const { getAllByPlaceholderText, getAllByText } = render(
      <Transfer
        {...listCommonProps}
        {...emptyProps}
        {...locale}
        locale={newLocalProp}
        showSearch
      />,
    );

    expect(getAllByPlaceholderText('new2')).toHaveLength(2);

    expect(getAllByText('new1')).toHaveLength(2);

    expect(consoleErrorSpy).not.toHaveBeenCalledWith(
      'Warning: [antd: Transfer] `notFoundContent` and `searchPlaceholder` will be removed, please use `locale` instead.',
    );
    consoleErrorSpy.mockRestore();
  });

  it('should display the correct items unit', () => {
    const { getByText } = render(
      <Transfer {...listCommonProps} locale={{ itemsUnit: 'People' }} />,
    );

    expect(getByText('1/2 People')).toBeTruthy();
  });

  it('should display the correct notFoundContent', () => {
    const { getByText } = render(
      <Transfer dataSource={[]} locale={{ notFoundContent: ['No Source', 'No Target'] }} />,
    );

    expect(getByText('No Source')).toBeTruthy();
    expect(getByText('No Target')).toBeTruthy();
  });

  it('should just check the filtered item when click on check all after search by input', () => {
    const filterOption: TransferProps<any>['filterOption'] = (inputValue, option) =>
      option.description.includes(inputValue);
    const renderFunc: TransferProps<any>['render'] = (item) => item.title;
    const handleSelectChange = jest.fn();
    const { container, getByTitle } = render(
      <Transfer
        {...searchTransferProps}
        showSearch
        filterOption={filterOption}
        render={renderFunc}
        onSelectChange={handleSelectChange}
      />,
    );
    fireEvent.change(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(0)
        ?.querySelector('input[type="text"]')!,
      { target: { value: 'content2' } },
    );
    getByTitle('content2').click();
    expect(handleSelectChange).toHaveBeenCalledWith(['1'], []);
  });

  it('should disable check all when filtered items are all disabled', () => {
    const { container } = render(
      <Transfer
        dataSource={[
          { key: 'enabled', title: 'Enabled item' },
          { key: 'disabled', title: 'Only disabled item', disabled: true },
        ]}
        showSearch
        render={(item) => item.title}
      />,
    );

    const sourceSection = container.querySelectorAll('.ant-transfer-section').item(0);

    fireEvent.change(sourceSection.querySelector('input[type="text"]')!, {
      target: { value: 'Only disabled item' },
    });

    expect(
      sourceSection.querySelector('.ant-transfer-list-header input[type="checkbox"]'),
    ).toBeDisabled();
  });

  it('should transfer just the filtered item after search by input', () => {
    const filterOption: TransferProps<any>['filterOption'] = (inputValue, option) =>
      option.description.includes(inputValue);
    const renderFunc: TransferProps<any>['render'] = (item) => item.title;
    const handleChange = jest.fn();
    const TransferDemo = () => {
      const [selectedKeys, setSelectedKeys] = useState<React.Key[]>(
        searchTransferProps.selectedKeys,
      );
      const handleSelectChange: TransferProps<any>['onSelectChange'] = (
        sourceSelectedKeys,
        targetSelectedKeys,
      ) => {
        setSelectedKeys([...sourceSelectedKeys, ...targetSelectedKeys]);
      };

      return (
        <Transfer
          {...searchTransferProps}
          showSearch
          filterOption={filterOption}
          render={renderFunc}
          onSelectChange={handleSelectChange}
          onChange={handleChange}
          selectedKeys={selectedKeys}
        />
      );
    };
    const { container } = render(<TransferDemo />);
    fireEvent.change(
      container.querySelector('.ant-transfer-list-search')?.querySelector('input')!,
      { target: { value: 'content2' } },
    );
    fireEvent.click(
      container
        ?.querySelector('.ant-transfer-section')
        ?.querySelector('.ant-transfer-list-header input[type="checkbox"]')!,
    );
    fireEvent.click(container.querySelector('.ant-transfer-actions')?.querySelector('button')!);
    expect(handleChange).toHaveBeenCalledWith(['1', '3', '4'], 'right', ['1']);
  });

  it('should check correctly when there is a search text', () => {
    const newProps = { ...listCommonProps };
    delete newProps.targetKeys;
    delete newProps.selectedKeys;
    const handleSelectChange = jest.fn();
    const { container, getByText } = render(
      <Transfer
        {...newProps}
        showSearch
        onSelectChange={handleSelectChange}
        render={(item) => item.title}
      />,
    );

    getByText('b').click();
    expect(handleSelectChange).toHaveBeenLastCalledWith(['b'], []);

    fireEvent.change(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(0)
        ?.querySelector('input[type="text"]')!,
      { target: { value: 'a' } },
    );
    fireEvent.click(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(0)
        ?.querySelector('.ant-transfer-list-header input[type="checkbox"]')!,
    );

    expect(handleSelectChange).toHaveBeenLastCalledWith(['b', 'a'], []);

    fireEvent.click(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(0)
        ?.querySelector('.ant-transfer-list-header input[type="checkbox"]')!,
    );

    expect(handleSelectChange).toHaveBeenLastCalledWith(['b'], []);
  });

  it('reuses item labels on selection changes and refreshes them when data changes', () => {
    const renderItem = jest.fn((item: { key: string; title: string }) => item.title);
    const props = { ...listCommonProps, render: renderItem };
    const { getByText, rerender } = render(<Transfer {...props} />);

    renderItem.mockClear();
    rerender(<Transfer {...props} selectedKeys={['b']} />);
    expect(getByText('b').closest('li')?.querySelector('input')).toBeChecked();
    expect(renderItem).not.toHaveBeenCalled();

    rerender(<Transfer {...props} dataSource={[{ key: 'b', title: 'Updated' }]} />);
    expect(getByText('Updated')).toBeInTheDocument();
  });

  it('should show sorted targetKey', () => {
    const sortedTargetKeyProps = {
      dataSource: [
        {
          key: 'a',
          title: 'a',
        },
        {
          key: 'b',
          title: 'b',
        },
        {
          key: 'c',
          title: 'c',
        },
      ],
      targetKeys: ['c', 'b'],
      lazy: false,
    };
    const { container } = render(
      <Transfer {...sortedTargetKeyProps} render={(item) => item.title} />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should apply custom styles when their props are provided', () => {
    const style: React.CSSProperties = {
      padding: 10,
    };
    const leftStyle: React.CSSProperties = {
      padding: 20,
    };
    const rightStyle: React.CSSProperties = {
      padding: 30,
    };
    const operationStyle: React.CSSProperties = {
      padding: 40,
    };

    const { container } = render(
      <Transfer
        {...listCommonProps}
        style={style}
        listStyle={({ direction }) => (direction === 'left' ? leftStyle : rightStyle)}
        operationStyle={operationStyle}
      />,
    );

    const wrapper = container.querySelector<HTMLDivElement>('.ant-transfer');
    const listSource = container.querySelectorAll<HTMLDivElement>('.ant-transfer-section').item(0);
    const listTarget = container.querySelectorAll<HTMLDivElement>('.ant-transfer-section').item(1);
    const operation = container.querySelectorAll<HTMLDivElement>('.ant-transfer-actions').item(0);

    expect(wrapper).toHaveStyle({ padding: '10px' });
    expect(listSource).toHaveStyle({ padding: '20px' });
    expect(listTarget).toHaveStyle({ padding: '30px' });
    expect(operation).toHaveStyle({ padding: '40px' });
  });

  it('should apply custom classNames and styles to Transfer', () => {
    const customClassNames: Required<GetProp<TransferProps, 'classNames', 'Return'>> = {
      root: 'custom-transfer-root',
      section: 'custom-transfer-section',
      header: 'custom-transfer-header',
      actions: 'custom-transfer-actions',
    } as Required<GetProp<TransferProps, 'classNames', 'Return'>> & {};

    const customStyles: Required<GetProp<TransferProps, 'styles', 'Return'>> = {
      root: { color: 'rgb(255, 0, 0)' },
      section: { color: 'rgb(0, 0, 255)' },
      header: { color: 'rgb(255, 255, 0)' },
      actions: { color: 'rgb(0, 128, 0)' },
    } as Required<GetProp<TransferProps, 'styles', 'Return'>> & {};

    const { container } = render(
      <Transfer
        {...listCommonProps}
        classNames={customClassNames}
        styles={customStyles}
        render={(item) => item.title}
      />,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-transfer');
    const sectionElements = container.querySelectorAll<HTMLElement>('.ant-transfer-section');
    const headerElements = container.querySelectorAll<HTMLElement>('.ant-transfer-list-header');
    const actionsElement = container.querySelector<HTMLElement>('.ant-transfer-actions');

    // check classNames
    expect(rootElement).toHaveClass(customClassNames.root);
    expect(sectionElements[0]).toHaveClass(customClassNames.section);
    expect(sectionElements[1]).toHaveClass(customClassNames.section);
    expect(headerElements[0]).toHaveClass(customClassNames.header);
    expect(headerElements[1]).toHaveClass(customClassNames.header);
    expect(actionsElement).toHaveClass(customClassNames.actions);

    // check styles
    expect(rootElement).toHaveStyle({ color: customStyles.root.color });
    expect(sectionElements[0]).toHaveStyle({ color: customStyles.section.color });
    expect(sectionElements[1]).toHaveStyle({ color: customStyles.section.color });
    expect(headerElements[0]).toHaveStyle({ color: customStyles.header.color });
    expect(headerElements[1]).toHaveStyle({ color: customStyles.header.color });
    expect(actionsElement).toHaveStyle({ color: customStyles.actions.color });
  });

  it('should support classNames and styles as functions', () => {
    const classNamesFn: TransferProps['classNames'] = (info) => {
      if (info.props.disabled) {
        return { root: 'disabled-transfer' };
      }
      return { root: 'enabled-transfer' };
    };

    const stylesFn: TransferProps['styles'] = (info) => {
      if (info.props.showSearch) {
        return { root: { padding: '10px' } };
      }
      return { root: { margin: '10px' } };
    };

    const { container, rerender } = render(
      <Transfer
        {...listCommonProps}
        disabled
        classNames={classNamesFn}
        styles={stylesFn}
        render={(item) => item.title}
      />,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-transfer');
    expect(rootElement).toHaveClass('disabled-transfer');
    expect(rootElement).toHaveStyle({ margin: '10px' });

    rerender(
      <Transfer
        {...listCommonProps}
        showSearch
        classNames={classNamesFn}
        styles={stylesFn}
        render={(item) => item.title}
      />,
    );

    expect(rootElement).toHaveClass('enabled-transfer');
    expect(rootElement).toHaveStyle({ padding: '10px' });
  });

  it('should support onScroll', () => {
    const onScroll = jest.fn();
    const { container } = render(<Transfer {...listCommonProps} onScroll={onScroll} />);

    fireEvent.scroll(
      container
        .querySelectorAll('.ant-transfer-section')
        .item(0)
        .querySelectorAll('.ant-transfer-list-content')
        .item(0),
    );
    expect(onScroll).toHaveBeenLastCalledWith('left', expect.anything());

    fireEvent.scroll(
      container
        .querySelectorAll('.ant-transfer-section')
        .item(1)
        .querySelectorAll('.ant-transfer-list-content')
        .item(0),
    );
    expect(onScroll).toHaveBeenLastCalledWith('right', expect.anything());
  });

  it('support rowKey', () => {
    const onSelectChange = jest.fn();

    const Demo = () => {
      const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);

      return (
        <Transfer
          {...listCommonProps}
          selectedKeys={selectedKeys}
          rowKey={(record) => `key_${record.key}`}
          onSelectChange={(keys) => {
            onSelectChange(keys);
            setSelectedKeys(keys);
          }}
        />
      );
    };

    const { container } = render(<Demo />);

    fireEvent.click(container.querySelector('.ant-transfer-list-content input')!);
    expect(onSelectChange).toHaveBeenCalledWith(['key_a']);
    expect(
      container.querySelector<HTMLInputElement>('.ant-transfer-list-content input')!.checked,
    ).toBeTruthy();
  });

  it('should support render value and label in item', () => {
    const { container } = render(
      <Transfer
        dataSource={[{ key: 'a', title: 'title' }]}
        render={(record) => ({
          value: `${record.title} value`,
          label: 'label' as unknown as React.ReactElement,
        })}
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should render correct checkbox label when checkboxLabel is defined', () => {
    const selectAllLabels = ['Checkbox Label'];
    const { getByText } = render(
      <Transfer {...listCommonProps} selectAllLabels={selectAllLabels} />,
    );
    expect(getByText('Checkbox Label')).toBeTruthy();
  });

  it('keeps Transfer selection independent of an enclosing Checkbox.Group', () => {
    const onChange = jest.fn();
    const { container, getByLabelText } = render(
      <Checkbox.Group onChange={onChange}>
        <Checkbox value="alerts">Alerts</Checkbox>
        <Transfer dataSource={[{ key: 'a' }, { key: 'b' }]} render={(item) => item.key} />
      </Checkbox.Group>,
    );
    const items = container.querySelectorAll('.ant-transfer-list-content input');
    fireEvent.click(items[0]);
    expect(items[0]).toBeChecked();
    expect(items[1]).not.toBeChecked();
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(container.querySelector('.ant-transfer-list-header input')!);
    expect(items[1]).toBeChecked();
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(getByLabelText('Alerts'));
    expect(onChange).toHaveBeenCalledWith(['alerts']);
  });

  it('should render correct checkbox label when checkboxLabel is a function', () => {
    const selectAllLabels: SelectAllLabel[] = [
      ({ selectedCount, totalCount }) => (
        <span>
          {selectedCount} of {totalCount}
        </span>
      ),
    ];
    const { getByText } = render(
      <Transfer {...listCommonProps} selectAllLabels={selectAllLabels} />,
    );

    expect(getByText('1 of 2')).toBeTruthy();
  });

  it.each<[string, SelectAllLabel, string[]]>([
    ['numeric zero', 0, ['0', '0']],
    ['string zero', '0', ['0', '0']],
    ['callback returning zero', () => 0, ['0', '0']],
    ['undefined', undefined, ['1 item', '0 item']],
    ['null', null, ['1 item', '0 item']],
    ['false', false, ['1 item', '0 item']],
    ['empty string', '', ['1 item', '0 item']],
  ])('should render selectAllLabels with %s', (_, label, expected) => {
    const { container } = render(
      <Transfer
        dataSource={[{ key: 'a', title: 'a' }]}
        selectAllLabels={[label, label]}
        render={(item) => item.title}
      />,
    );

    expect(
      Array.from(
        container.querySelectorAll('.ant-transfer-list-header-selected'),
        (element) => element.textContent,
      ),
    ).toEqual(expected);
  });

  it('should disable transfer operation button when some items are set to selected but also disabled', () => {
    const dataSource = listDisabledProps.dataSource.map((d) => ({
      ...d,
      disabled: true,
    }));
    const { container } = render(<Transfer {...listDisabledProps} dataSource={dataSource} />);
    expect(
      container.querySelectorAll<HTMLDivElement>('.ant-transfer-actions button').item(0),
    ).toBeDisabled();
  });

  describe('pagination', () => {
    it('boolean', async () => {
      const { getByTitle } = render(<Transfer {...listDisabledProps} pagination />);
      await waitFor(() => getByTitle('1/1'));
    });

    it('object', async () => {
      const { container, getByTitle } = render(
        <Transfer {...listDisabledProps} pagination={{ pageSize: 1 }} />,
      );
      expect(
        container
          .querySelectorAll('.ant-transfer-section')
          .item(0)
          .querySelectorAll('.ant-transfer-list-content-item'),
      ).toHaveLength(1);
      await waitFor(() => getByTitle('1/2'));
    });

    it('not exceed max size', async () => {
      const { container, getByTitle, getAllByTitle, rerender } = render(
        <Transfer {...listDisabledProps} pagination={{ pageSize: 1 }} />,
      );
      fireEvent.click(container.querySelector('.ant-pagination-next .ant-pagination-item-link')!);

      await waitFor(() => getByTitle('2/2'));

      rerender(
        <Transfer<DefaultRecordType>
          {...{ ...listDisabledProps, targetKeys: ['b', 'c'] }}
          pagination={{ pageSize: 1 }}
        />,
      );
      await waitFor(() => expect(getAllByTitle('1/1')).toHaveLength(2));
    });

    it('should support change pageSize', () => {
      const dataSource = generateData();
      const { container } = render(
        <Transfer<DefaultRecordType>
          dataSource={dataSource}
          pagination={{ showSizeChanger: true, simple: false }}
        />,
      );

      fireEvent.mouseDown(container.querySelector('.ant-select')!);
      fireEvent.click(container.querySelectorAll('.ant-select-item-option')[1]);
      expect(container.querySelectorAll('.ant-transfer-list-content-item').length).toBe(20);
    });

    it('should be used first when pagination has pagesize', () => {
      const dataSource = generateData(30);

      const { container } = render(
        <Transfer
          dataSource={dataSource}
          pagination={{ showSizeChanger: true, simple: false, pageSize: 20 }}
        />,
      );

      fireEvent.mouseDown(container.querySelector('.ant-select')!);
      fireEvent.click(container.querySelectorAll('.ant-select-item-option')[2]);
      expect(container.querySelectorAll('.ant-transfer-list-content-item').length).toBe(20);
    });
  });

  it('should use the component locale for one-way item removal', () => {
    const onChange = jest.fn();
    const onSelectChange = jest.fn();
    const { getByRole } = render(
      <Transfer
        {...listCommonProps}
        locale={{ remove: 'Remove target item' }}
        onChange={onChange}
        onSelectChange={onSelectChange}
        oneWay
      />,
    );

    fireEvent.click(getByRole('button', { name: 'Remove target item' }));
    expect(onChange).toHaveBeenCalledWith([], 'left', ['b']);
    expect(onSelectChange).not.toHaveBeenCalled();
  });

  it('should clear controlled target selection when removing a one-way item', () => {
    const onChange = jest.fn();
    const onSelectChange = jest.fn();

    const App = () => {
      const [targetKeys, setTargetKeys] = useState<React.Key[]>(['b']);
      const [selectedKeys, setSelectedKeys] = useState<React.Key[]>(['a', 'b']);

      return (
        <Transfer
          dataSource={[
            { key: 'a', title: 'a' },
            { key: 'b', title: 'b' },
          ]}
          targetKeys={targetKeys}
          selectedKeys={selectedKeys}
          oneWay
          locale={{ remove: 'Remove target item' }}
          render={(item) => item.title}
          onChange={(nextTargetKeys, direction, moveKeys) => {
            onChange(nextTargetKeys, direction, moveKeys);
            setTargetKeys(nextTargetKeys);
          }}
          onSelectChange={(sourceSelectedKeys, targetSelectedKeys) => {
            onSelectChange(sourceSelectedKeys, targetSelectedKeys);
            setSelectedKeys([...sourceSelectedKeys, ...targetSelectedKeys]);
          }}
        />
      );
    };

    const { getByRole, getByText } = render(<App />);
    fireEvent.click(getByRole('button', { name: 'Remove target item' }));

    expect(onChange).toHaveBeenCalledWith([], 'left', ['b']);
    expect(onSelectChange).toHaveBeenCalledWith(['a'], []);
    expect(onSelectChange).toHaveBeenCalledTimes(1);
    expect(
      getByText('b').closest('.ant-transfer-list-content-item')?.querySelector('input'),
    ).not.toBeChecked();
  });

  it('control mode select all should not throw warning', () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const App: React.FC = () => {
      const [selectedKeys, setSelectedKeys] = useState<TransferProps['selectedKeys']>([]);

      const onSelectChange: TransferProps['onSelectChange'] = (
        sourceSelectedKeys,
        targetSelectedKeys,
      ) => {
        setSelectedKeys([...sourceSelectedKeys, ...targetSelectedKeys]);
      };

      return (
        <Transfer
          dataSource={[
            {
              key: 'a',
              title: 'a',
            },
          ]}
          selectedKeys={selectedKeys}
          onSelectChange={onSelectChange}
        />
      );
    };

    const { container } = render(<App />);

    fireEvent.click(container.querySelector('.ant-transfer-list-header input[type="checkbox"]')!);

    expect(errSpy).not.toHaveBeenCalled();

    errSpy.mockRestore();
  });
  it('it checks correctly after changing the dataSource', async () => {
    const mockData = Array.from({ length: 10 }).map((_, i) => ({
      key: i.toString(),
      title: `content${i + 1}`,
      description: `description of content${i + 1}`,
    }));

    const initialTargetKeys = mockData
      .filter((item) => Number(item.key) > 4)
      .map((item) => item.key);

    const defaultCheckedKeys = ['1', '2'];
    const handleSelectChange = jest.fn();
    const App: React.FC = () => {
      const [targetKeys, setTargetKeys] = useState<TransferProps['targetKeys']>(initialTargetKeys);
      const [selectedKeys, setSelectedKeys] = useState<TransferProps['targetKeys']>([]);

      const [dataSource, setDataSource] = useState(mockData);

      const onChange: TransferProps['onChange'] = (nextTargetKeys) => {
        setTargetKeys(nextTargetKeys);
      };

      return (
        <>
          <Button
            className="update-btn"
            onClick={() => {
              setSelectedKeys(defaultCheckedKeys);
              setDataSource([]);
              setDataSource([...mockData]);
              // setTimeout(() => {
              //   setDataSource([...mockData]);
              // });
            }}
          >
            update
          </Button>
          <Transfer
            dataSource={dataSource}
            titles={['Source', 'Target']}
            targetKeys={targetKeys}
            selectedKeys={selectedKeys}
            onChange={onChange}
            onSelectChange={handleSelectChange}
            render={(item) => item.title}
          />
        </>
      );
    };
    const { container } = render(<App />);

    fireEvent.click(container.querySelector('.update-btn')!);
    await waitFakeTimer();

    defaultCheckedKeys.forEach((item) => {
      expect(
        container
          ?.querySelectorAll('.ant-transfer-list-content-item')
          ?.item(Number(item))
          ?.querySelector('input[type="checkbox"]')!,
      ).toBeChecked();
    });
  });

  it('should clear stale selection when dataSource key type changes', () => {
    const App: React.FC = () => {
      const [stringKey, setStringKey] = useState(false);

      return (
        <>
          <Button onClick={() => setStringKey((prev) => !prev)}>Toggle key type</Button>
          <Transfer
            dataSource={[{ key: stringKey ? '1' : 1, title: 'item' }]}
            render={(item) => item.title}
          />
        </>
      );
    };

    const { container, getByRole } = render(<App />);
    const getItemCheckbox = () =>
      container.querySelector<HTMLInputElement>('.ant-transfer-list-content input');

    fireEvent.click(getItemCheckbox()!);
    expect(getItemCheckbox()).toBeChecked();

    fireEvent.click(getByRole('button', { name: 'Toggle key type' }));
    expect(getItemCheckbox()).not.toBeChecked();

    fireEvent.click(getByRole('button', { name: 'Toggle key type' }));
    expect(getItemCheckbox()).not.toBeChecked();
  });

  it('showSearch with single object', () => {
    const emptyProps = { dataSource: [], selectedKeys: [], targetKeys: [] };
    const locale = { itemUnit: 'Person', notFoundContent: 'Nothing' };
    const { container } = render(
      <Transfer
        {...listCommonProps}
        {...emptyProps}
        showSearch={{ placeholder: 'Search placeholder', defaultValue: 'values' }}
        locale={locale}
      />,
    );
    const searchInputs = container.querySelectorAll('.ant-transfer-list-search input');
    expect(searchInputs).toHaveLength(2);
    searchInputs.forEach((input) => {
      expect(input.getAttribute('placeholder')).toBe('Search placeholder');
      expect(input).toHaveValue('values');
    });
  });

  it('should be no class name for the selected state,when transfer is disabled', () => {
    const { container } = render(<Transfer {...listCommonProps} disabled />);
    expect(container.querySelectorAll('.ant-transfer-list-content-item-checked')).toHaveLength(0);
  });

  describe('form disabled', () => {
    it('should support Form disabled', () => {
      const { container } = render(
        <Form disabled>
          <Form.Item name="transfer1" label="禁用">
            <Transfer {...listCommonProps} />
          </Form.Item>
        </Form>,
      );

      expect(container.querySelector('.ant-transfer.ant-transfer-disabled')).toBeTruthy();
    });

    it('set Transfer enabled when ConfigProvider componentDisabled is false', () => {
      const { container } = render(
        <Form disabled>
          <ConfigProvider componentDisabled={false}>
            <Form.Item name="transfer1" label="启用">
              <Transfer {...listCommonProps} />
            </Form.Item>
          </ConfigProvider>
          <Form.Item name="transfer2" label="禁用">
            <Transfer {...listCommonProps} />
          </Form.Item>
        </Form>,
      );

      const transfers = container.querySelectorAll('.ant-transfer');
      expect(transfers[0]).not.toHaveClass('ant-transfer-disabled');
      expect(transfers[1]).toHaveClass('ant-transfer-disabled');
    });

    it('prioritize using the disabled property of the Transfer component', () => {
      const App: React.FC = () => {
        const mockData = Array.from({ length: 20 }).map((_, i) => ({
          key: i.toString(),
          title: `content${i + 1}`,
          description: `description of content${i + 1}`,
          disabled: i <= 5,
        }));
        const initialTargetKeys = mockData
          .filter((item) => Number(item.key) > 10)
          .map((item) => item.key);
        const [componentDisabled, setComponentDisabled] = useState<boolean>(true);
        const [transferDisabled, setTransferDisabled] = useState<boolean>(true);
        const [targetKeys] = useState<TransferProps['targetKeys']>(initialTargetKeys);
        const [selectedKeys] = useState<TransferProps['targetKeys']>([]);
        return (
          <>
            <Checkbox
              checked={componentDisabled}
              onChange={(e) => setComponentDisabled(e.target.checked)}
            >
              Form disabled
            </Checkbox>
            <Checkbox
              checked={transferDisabled}
              onChange={(e) => setTransferDisabled(e.target.checked)}
            >
              Transfer disabled
            </Checkbox>
            <Form
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 14 }}
              layout="horizontal"
              disabled={componentDisabled}
              style={{ maxWidth: 600 }}
            >
              <Form.Item label="Transfer">
                <Transfer
                  dataSource={mockData}
                  titles={['Source', 'Target']}
                  targetKeys={targetKeys}
                  selectedKeys={selectedKeys}
                  disabled={transferDisabled}
                  render={(item) => item.title}
                />
              </Form.Item>
            </Form>
          </>
        );
      };
      const { container } = render(<App />);
      const transfer = container.querySelector('.ant-transfer');
      const checkboxes = container.querySelectorAll('.ant-checkbox-input');
      const formCheck: HTMLInputElement = checkboxes[0] as HTMLInputElement;
      const transferCheck: HTMLInputElement = checkboxes[1] as HTMLInputElement;

      expect(formCheck.checked).toBe(true);
      expect(transferCheck.checked).toBe(true);
      expect(transfer).toHaveClass('ant-transfer-disabled');

      fireEvent.click(transferCheck);
      expect(formCheck.checked).toBe(true);
      expect(transferCheck.checked).toBe(false);
      expect(container.querySelectorAll('.ant-transfer-list-content-item-disabled')).toHaveLength(
        6,
      );

      fireEvent.click(formCheck);
      expect(formCheck.checked).toBe(false);
      expect(transferCheck.checked).toBe(false);
      expect(container.querySelectorAll('.ant-transfer-list-content-item-disabled')).toHaveLength(
        6,
      );

      fireEvent.click(transferCheck);
      expect(formCheck.checked).toBe(false);
      expect(transferCheck.checked).toBe(true);
      expect(transfer).toHaveClass('ant-transfer-disabled');
    });
  });
});

describe('immutable data', () => {
  // https://github.com/ant-design/ant-design/issues/28662
  it('dataSource is frozen', () => {
    const mockData = [Object.freeze({ id: '0', title: `title`, description: `description` })];
    const { container } = render(<Transfer rowKey={(item) => item.id} dataSource={mockData} />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('prevent error when reset data in some cases', () => {
    const App: React.FC = () => {
      const [mockData, setMockData] = useState<DefaultRecordType[]>([]);
      const [targetKeys, setTargetKeys] = useState<TransferProps['targetKeys']>([]);

      const getMock = () => {
        const tempTargetKeys: React.Key[] = [];
        const tempMockData: DefaultRecordType[] = [];
        for (let i = 0; i < 2; i++) {
          const data = {
            key: i.toString(),
            title: `content${i + 1}`,
            description: `description of content${i + 1}`,
            chosen: i % 2 === 0,
          };
          if (data.chosen) {
            tempTargetKeys.push(data.key);
          }
          tempMockData.push(data);
        }
        setMockData(tempMockData);
        setTargetKeys(tempTargetKeys);
      };

      useEffect(() => {
        getMock();
      }, []);

      const handleChange: TransferProps['onChange'] = (newTargetKeys) => {
        setTargetKeys(newTargetKeys);
      };

      return (
        <Transfer
          dataSource={mockData}
          targetKeys={targetKeys}
          onChange={handleChange}
          render={(item) => `test-${item}`}
          footer={() => <ButtonRender onClick={getMock} />}
        />
      );
    };

    const { container } = render(<App />);
    fireEvent.click(container.querySelector('.ant-transfer-list-header input[type="checkbox"]')!);
    fireEvent.click(container.querySelector('.ant-transfer-actions .ant-btn')!);
    expect(container.querySelectorAll('.ant-transfer-section')[1]).toBeTruthy();
    expect(
      container
        .querySelectorAll('.ant-transfer-section')[1]
        .querySelectorAll('.ant-transfer-list-content-item').length,
    ).toBe(2);

    fireEvent.click(
      container.querySelectorAll('.ant-transfer-list-header input[type="checkbox"]')![1],
    );
    expect(container.querySelectorAll('.ant-transfer-list-header-selected')[1]).toContainHTML(
      '2/2',
    );
    fireEvent.click(container.querySelector('.ant-transfer-list-footer .ant-btn')!);
    expect(container.querySelectorAll('.ant-transfer-list-header-selected')[1]).toContainHTML(
      '1/1',
    );
  });
});
