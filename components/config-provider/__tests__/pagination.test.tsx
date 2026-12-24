import React from 'react';

import ConfigProvider from '..';
import { render } from '../../../tests/utils';
import type { PaginationProps } from '../../pagination';
import Pagination from '../../pagination';

describe('ConfigProvider.Pagination', () => {
  it('updates the default alignment in RTL alongside showSizeChanger', () => {
    const pagination = (align?: PaginationProps['align']) => (
      <ConfigProvider direction="rtl" pagination={{ align, showSizeChanger: true }}>
        <Pagination total={30} />
      </ConfigProvider>
    );

    const { getByRole, rerender } = render(pagination('start'));
    expect(getByRole('list')).toHaveStyle({ direction: 'rtl', justifyContent: 'start' });
    expect(getByRole('combobox')).toBeInTheDocument();

    rerender(pagination('end'));
    expect(getByRole('list')).toHaveStyle({ direction: 'rtl', justifyContent: 'end' });

    rerender(pagination());
    expect(getByRole('list')).not.toHaveClass(/^ant-pagination-(start|center|end)$/);
  });

  it('prefers the instance alignment over the nearest provider in rendering and semantic props', () => {
    const { getAllByRole } = render(
      <ConfigProvider pagination={{ align: 'end' }}>
        <Pagination />
        <ConfigProvider
          pagination={{
            align: 'center',
            classNames: ({ props }) => ({ root: `custom-${props.align}` }),
          }}
        >
          <Pagination />
          <Pagination align="start" />
        </ConfigProvider>
      </ConfigProvider>,
    );

    const [outer, inner, overridden] = getAllByRole('list');
    expect(outer).toHaveClass('ant-pagination-end');
    expect(inner).toHaveClass('ant-pagination-center', 'custom-center');
    expect(overridden).toHaveClass('ant-pagination-start', 'custom-start');
    expect(overridden).not.toHaveClass('ant-pagination-center');
  });

  it('showSizeChanger', () => {
    // Default have
    const sharedNode = <Pagination total={1000} />;
    const { container: rawContainer } = render(sharedNode);
    expect(rawContainer.querySelector('.ant-pagination-options-size-changer')).toBeTruthy();

    const { container } = render(
      <ConfigProvider pagination={{ showSizeChanger: false }}>{sharedNode}</ConfigProvider>,
    );
    expect(container.querySelector('.ant-pagination-options-size-changer')).toBeFalsy();
  });

  it('totalBoundaryShowSizeChanger', () => {
    const { container } = render(
      <ConfigProvider pagination={{ totalBoundaryShowSizeChanger: 100 }}>
        <Pagination total={80} />
      </ConfigProvider>,
    );
    // total={80} < 100, so size changer should not be visible
    expect(container.querySelector('.ant-pagination-options-size-changer')).toBeFalsy();
  });
});
