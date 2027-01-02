import React from 'react';
import { render as testLibRender } from '@testing-library/react';

import Transfer from '..';
import { fireEvent, render } from '../../../tests/utils';
import Search from '../search';

describe('Transfer.Search', () => {
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  const dataSource = [
    { key: 'a', title: 'a', description: 'a' },
    { key: 'b', title: 'b', description: 'b' },
    { key: 'c', title: 'c', description: 'c' },
  ];

  afterEach(() => {
    errorSpy.mockReset();
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  it('shows all rows while the search field is hidden and restores its query when shown', () => {
    const props = { dataSource, render: (item: (typeof dataSource)[number]) => item.title };
    const { container, rerender } = render(<Transfer {...props} showSearch />);
    const rows = () => container.querySelectorAll('.ant-transfer-list-content-item');
    fireEvent.change(container.querySelector('input[type="text"]')!, { target: { value: 'b' } });
    expect(rows()).toHaveLength(1);
    rerender(<Transfer {...props} showSearch={false} />);
    expect(rows()).toHaveLength(3);
    rerender(<Transfer {...props} showSearch />);
    expect(container.querySelector('input[type="text"]')).toHaveValue('b');
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent('b');
  });

  it('skips rendering items rejected by filterOption and renders them again on clear', () => {
    const renderItem = jest.fn((item: (typeof dataSource)[number]) => item.title);
    const { container } = render(
      <Transfer
        dataSource={dataSource}
        render={renderItem}
        filterOption={(value, item) => value === `sku-${item.key}`}
        showSearch
      />,
    );
    const input = container.querySelector('input[type="text"]')!;
    renderItem.mockClear();

    fireEvent.change(input, { target: { value: 'sku-b' } });
    expect(renderItem).toHaveBeenCalledWith(dataSource[1]);
    expect(renderItem).not.toHaveBeenCalledWith(dataSource[0]);
    expect(renderItem).not.toHaveBeenCalledWith(dataSource[2]);
    expect(container.querySelector('.ant-transfer-list-content-item')).toHaveTextContent('b');

    fireEvent.change(input, { target: { value: '' } });
    expect(container.querySelectorAll('.ant-transfer-list-content-item')).toHaveLength(3);
  });

  it('uses the current rendered value for default matching without onSearch', () => {
    let query = '';
    const renderItem = (item: (typeof dataSource)[number]) => ({
      label: <span>{item.title}</span>,
      value: query ? `sku-${item.key}` : item.title,
    });
    const { container } = render(
      <div
        onChangeCapture={(event) => {
          query = (event.target as HTMLInputElement).value;
        }}
      >
        <Transfer dataSource={dataSource} render={renderItem} showSearch />
      </div>,
    );

    fireEvent.change(container.querySelector('input[type="text"]')!, {
      target: { value: 'sku-b' },
    });
    expect(container.querySelector('.ant-transfer-list-content-item')).toHaveTextContent('b');
  });

  it('refreshes a stable renderer that uses onSearch to highlight matches', () => {
    let query = '';
    const renderItem = (item: (typeof dataSource)[number]) => ({
      label: item.title === query ? <mark>{item.title}</mark> : <span>{item.title}</span>,
      value: item.title,
    });
    const { container } = render(
      <Transfer
        dataSource={dataSource}
        render={renderItem}
        showSearch
        onSearch={(_, value) => {
          query = value;
        }}
      />,
    );
    const input = container.querySelector('input[type="text"]')!;

    fireEvent.change(input, { target: { value: 'b' } });
    expect(container.querySelector('mark')).toHaveTextContent('b');
    fireEvent.change(input, { target: { value: '' } });
    expect(container.querySelector('mark')).toBeNull();
  });

  it('should show cross icon when input value exists', () => {
    const { container, rerender } = render(<Search value="" />);
    expect(container.firstChild).toMatchSnapshot();
    rerender(<Search value="a" />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('onSearch', () => {
    jest.useFakeTimers();

    const onSearch = jest.fn();
    const { container } = render(
      <Transfer
        dataSource={dataSource}
        selectedKeys={[]}
        targetKeys={[]}
        render={(item) => item.title}
        onSearch={onSearch}
        showSearch
      />,
    );
    fireEvent.change(container.querySelectorAll('.ant-input').item(0), { target: { value: 'a' } });

    expect(onSearch).toHaveBeenCalledWith('left', 'a');
    onSearch.mockReset();
    fireEvent.click(container.querySelectorAll('.ant-input-clear-icon').item(0));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('left', '');
    jest.useRealTimers();
  });

  it('legacy props#onSearchChange does not work anymore', () => {
    const onSearchChange = jest.fn();
    const props = { onSearchChange };
    const { container } = render(<Transfer render={(item) => item.title!} {...props} showSearch />);
    fireEvent.change(container.querySelector('.ant-input')!, { target: { value: 'a' } });
    expect(errorSpy).not.toHaveBeenCalled();
    expect(onSearchChange).not.toHaveBeenCalled();
  });

  // https://github.com/ant-design/ant-design/issues/26208
  it('typing space should trigger filterOption', () => {
    const filterOption = jest.fn();

    // We use origin testing lib here since StrictMode will render multiple times
    const { container } = testLibRender(
      <Transfer filterOption={filterOption} dataSource={dataSource} showSearch />,
    );

    fireEvent.change(container.querySelector('.ant-input')!, { target: { value: ' ' } });

    expect(filterOption).toHaveBeenCalledTimes(dataSource.length);
  });

  it('The filterOption parameter is correct when use input in search box', () => {
    const filterOption = jest.fn();

    const { container } = testLibRender(
      <Transfer
        filterOption={filterOption}
        dataSource={dataSource}
        targetKeys={['b']}
        showSearch
      />,
    );

    fireEvent.change(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(0)
        ?.querySelector('input[type="text"]')!,
      { target: { value: 'a' } },
    );
    expect(filterOption).toHaveBeenNthCalledWith(
      1,
      'a',
      { key: 'a', title: 'a', description: 'a' },
      'left',
    );
    expect(filterOption).toHaveBeenLastCalledWith(
      'a',
      { key: 'c', title: 'c', description: 'c' },
      'left',
    );
    filterOption.mockReset();
    fireEvent.change(
      container
        ?.querySelectorAll('.ant-transfer-section')
        ?.item(1)
        ?.querySelector('input[type="text"]')!,
      { target: { value: 'b' } },
    );
    expect(filterOption).toHaveBeenCalledWith(
      'b',
      { key: 'b', title: 'b', description: 'b' },
      'right',
    );
  });
});
