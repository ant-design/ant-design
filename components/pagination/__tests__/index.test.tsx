import React from 'react';

import type { PaginationProps } from '..';
import Pagination from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Select from '../../select';

describe('Pagination', () => {
  mountTest(Pagination);
  rtlTest(Pagination);

  it('should pass disabled to prev and next buttons', () => {
    const itemRender: PaginationProps['itemRender'] = (_, type, originalElement) => {
      if (type === 'prev') {
        return <button type="button">prev</button>;
      }
      if (type === 'next') {
        return <button type="button">next</button>;
      }
      return originalElement;
    };
    const { container } = render(
      <Pagination defaultCurrent={1} total={50} itemRender={itemRender} />,
    );
    expect(container.querySelector('button')?.disabled).toBe(true);
  });

  it('should automatically be small when size is not specified', async () => {
    const { container } = render(<Pagination responsive total={100} />);
    expect(container.querySelector('ul')?.className.includes('ant-pagination-mini')).toBe(true);
    expect(container.querySelector('ul')).toHaveClass('ant-pagination-small');
    expect(container.querySelector('.ant-select')).toHaveClass('ant-select-sm');
  });

  it('should respect size when responsive', () => {
    const { container } = render(<Pagination responsive size="large" />);
    expect(container.querySelector('ul')).toHaveClass('ant-pagination-large');
    expect(container.querySelector('ul')).not.toHaveClass('ant-pagination-small');
  });

  // https://github.com/ant-design/ant-design/issues/24913
  // https://github.com/ant-design/ant-design/issues/24501
  it('should onChange called when pageSize change', () => {
    const onChange = jest.fn();
    const onShowSizeChange = jest.fn();
    const { container } = render(
      <Pagination
        defaultCurrent={1}
        total={500}
        onChange={onChange}
        onShowSizeChange={onShowSizeChange}
      />,
    );

    fireEvent.mouseDown(container.querySelector('.ant-select')!);

    expect(container.querySelectorAll('.ant-select-item-option').length).toBe(4);
    fireEvent.click(container.querySelectorAll('.ant-select-item-option')[1]);
    expect(onChange).toHaveBeenCalledWith(1, 20, expect.objectContaining({ recommendPage: 1 }));
  });

  it('keeps the page size numeric when the size changer uses labelInValue', () => {
    const onChange = jest.fn();
    const onShowSizeChange = jest.fn();
    const onSelectChange = jest.fn();
    const { container } = render(
      <Pagination
        defaultCurrent={4}
        total={500}
        showSizeChanger={{ labelInValue: true, onChange: onSelectChange }}
        onChange={onChange}
        onShowSizeChange={onShowSizeChange}
      />,
    );

    fireEvent.mouseDown(container.querySelector('.ant-select')!);
    fireEvent.click(container.querySelectorAll('.ant-select-item-option')[1]);

    expect(onShowSizeChange).toHaveBeenCalledWith(4, 20);
    expect(onChange).toHaveBeenCalledWith(4, 20, expect.objectContaining({ recommendPage: 2 }));
    expect(onSelectChange).toHaveBeenCalledWith(
      expect.objectContaining({ value: 20, label: expect.anything() }),
      expect.objectContaining({ value: 20 }),
    );
    expect(container.querySelector('.ant-pagination-item-25')).toBeInTheDocument();
  });

  it('keeps the current page size when the size changer is cleared', () => {
    const onChange = jest.fn();
    const onShowSizeChange = jest.fn();
    const onSelectChange = jest.fn();
    const { container } = render(
      <Pagination
        total={500}
        showSizeChanger={{ allowClear: true, onChange: onSelectChange }}
        onChange={onChange}
        onShowSizeChange={onShowSizeChange}
      />,
    );

    fireEvent.click(container.querySelector('.ant-select-clear')!);

    expect(onSelectChange).toHaveBeenCalledWith(undefined, undefined);
    expect(onShowSizeChange).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelector('.ant-pagination-item-50')).toBeInTheDocument();
  });

  it('should support custom selectComponentClass', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const CustomSelect: React.FC<{ className?: string }> & { Option: typeof Select.Option } = ({
      className,
      ...props
    }) => <Select className={`${className} custom-select`} {...props} />;

    CustomSelect.Option = Select.Option;

    const { container } = render(
      <Pagination defaultCurrent={1} total={500} selectComponentClass={CustomSelect} />,
    );
    expect(container.querySelectorAll('.custom-select').length).toBeTruthy();
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Pagination] `selectComponentClass` is not official api which will be removed.',
    );

    errorSpy.mockRestore();
  });

  describe('ConfigProvider', () => {
    it('should be rendered correctly in RTL', () => {
      const { asFragment } = render(
        <ConfigProvider direction="rtl">
          <Pagination defaultCurrent={1} total={50} />
        </ConfigProvider>,
      );
      expect(asFragment().firstChild).toMatchSnapshot();
    });

    it('should be rendered correctly when componentSize is large', () => {
      const { container, asFragment } = render(
        <ConfigProvider componentSize="large">
          <Pagination defaultCurrent={1} total={50} showSizeChanger />
        </ConfigProvider>,
      );
      expect(asFragment().firstChild).toMatchSnapshot();
      expect(container.querySelectorAll('.ant-select-lg').length).toBe(1);
    });

    it('should follow ConfigProvider variant for quick jumper input', () => {
      const { container } = render(
        <ConfigProvider variant="filled">
          <Pagination defaultCurrent={1} total={50} showQuickJumper />
        </ConfigProvider>,
      );

      expect(container.querySelector('.ant-pagination')).toHaveClass('ant-pagination-filled');
      expect(container.querySelector('.ant-pagination-options-quick-jumper input')).toBeTruthy();
    });
  });

  describe('should support align props', () => {
    it('should support align to start', () => {
      const { container } = render(<Pagination align="start" />);
      expect(container.querySelector('.ant-pagination-start')).toBeTruthy();
    });
    it('should support align to center', () => {
      const { container } = render(<Pagination align="center" />);
      expect(container.querySelector('.ant-pagination-center')).toBeTruthy();
    });
    it('should support align to end', () => {
      const { container } = render(<Pagination align="end" />);
      expect(container.querySelector('.ant-pagination-end')).toBeTruthy();
    });
  });

  it('showSizeChanger support showSearch=false', () => {
    const { container } = render(
      <Pagination
        defaultCurrent={1}
        total={500}
        showSizeChanger={{
          showSearch: false,
        }}
      />,
    );

    // Expect `input` is `readonly`
    expect(container.querySelector('.ant-select input')).toHaveAttribute('readonly');
  });

  it('should support custom size changer component', () => {
    const onChange = jest.fn();
    const onSizeChangerRender = jest.fn();
    const { container } = render(
      <Pagination
        defaultCurrent={1}
        total={500}
        showSizeChanger
        components={{
          sizeChanger: (sizeChangerProps) => {
            onSizeChangerRender(sizeChangerProps);
            const { className, onChange: onSizeChange } = sizeChangerProps;
            return (
              <button className={className} type="button" onClick={() => onSizeChange(15)}>
                Custom size changer
              </button>
            );
          },
        }}
        onChange={onChange}
      />,
    );

    expect(onSizeChangerRender).toHaveBeenLastCalledWith({
      value: 10,
      onChange: expect.any(Function),
      disabled: false,
      className: 'ant-pagination-options-size-changer',
    });
    fireEvent.click(container.querySelector('.ant-pagination-options-size-changer')!);
    expect(onChange).toHaveBeenCalledWith(1, 15, expect.objectContaining({ recommendPage: 1 }));
  });
});
