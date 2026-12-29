import * as React from 'react';
import { useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import type { KeyWiseTransferItem } from '.';
import { isPlainObject } from '../_util/is';
import Pagination from '../pagination';
import type { PaginationType, TransferKey } from './interface';
import ListItem from './ListItem';
import type { RenderedItem, TransferListProps } from './Section';

export const OmitProps = ['handleFilter', 'handleClear', 'checkedKeys'] as const;
export type OmitProp = (typeof OmitProps)[number];
type PartialTransferListProps<RecordType> = Omit<TransferListProps<RecordType>, OmitProp>;
type ExistPagination = Exclude<PaginationType, boolean>;

export interface TransferListBodyProps<RecordType> extends PartialTransferListProps<RecordType> {
  filteredItems: RecordType[];
  filteredRenderItems: RenderedItem<RecordType>[];
  selectedKeys: TransferKey[];
}

interface DefaultListBodyProps<RecordType> extends TransferListBodyProps<RecordType> {
  selectedKeysSet?: ReadonlySet<TransferKey>;
}

const parsePagination = (pagination?: ExistPagination) => {
  const defaultPagination: PaginationType = {
    simple: true,
    showSizeChanger: false,
    showLessItems: false,
  };

  return { ...defaultPagination, ...pagination };
};
export interface ListBodyRef<RecordType extends KeyWiseTransferItem> {
  items?: RenderedItem<RecordType>[];
}

const TransferListBody = <RecordType extends KeyWiseTransferItem>(
  props: DefaultListBodyProps<RecordType>,
  ref: React.ForwardedRef<ListBodyRef<RecordType>>,
) => {
  const {
    prefixCls,
    classNames,
    styles,
    filteredItems,
    filteredRenderItems,
    selectedKeys,
    selectedKeysSet = new Set(selectedKeys),
    disabled: globalDisabled,
    showRemove,
    pagination,
    onScroll,
    onItemSelect,
    onItemRemove,
    remove,
  } = props;
  const [current, setCurrent] = React.useState<number>(1);

  const mergedPagination = React.useMemo(() => {
    if (!pagination) {
      return null;
    }

    const convertPagination = isPlainObject(pagination) ? pagination : {};

    return parsePagination(convertPagination);
  }, [pagination]);

  const [pageSize, setPageSize] = useControlledState<number>(10, mergedPagination?.pageSize);

  React.useEffect(() => {
    if (mergedPagination) {
      const maxPageCount = Math.ceil(filteredRenderItems.length / pageSize!);
      setCurrent(Math.max(1, Math.min(current, maxPageCount)));
    }
  }, [filteredRenderItems, mergedPagination, pageSize]);

  const onRemove = (item: KeyWiseTransferItem) => {
    onItemRemove?.([item.key]);
  };

  const onPageChange = (cur: number) => {
    setCurrent(cur);
  };

  const onSizeChange = (cur: number, size: number) => {
    setCurrent(cur);
    setPageSize(size);
  };

  const memoizedItems = React.useMemo<RenderedItem<RecordType>[]>(() => {
    const displayItems = mergedPagination
      ? filteredRenderItems.slice((current - 1) * pageSize!, current * pageSize!)
      : filteredRenderItems;
    return displayItems;
  }, [current, filteredRenderItems, mergedPagination, pageSize]);

  const onInternalClick = (item: KeyWiseTransferItem, e: React.MouseEvent<Element, MouseEvent>) => {
    const pageItems = mergedPagination ? memoizedItems.map((entry) => entry.item) : filteredItems;
    onItemSelect(item.key, !selectedKeysSet.has(item.key), e, pageItems);
  };

  React.useImperativeHandle(ref, () => ({ items: memoizedItems }));

  const paginationNode: React.ReactNode = mergedPagination ? (
    <Pagination
      size="small"
      disabled={globalDisabled}
      simple={mergedPagination.simple}
      pageSize={pageSize}
      showLessItems={mergedPagination.showLessItems}
      showSizeChanger={mergedPagination.showSizeChanger}
      className={`${prefixCls}-pagination`}
      total={filteredRenderItems.length}
      current={current}
      onChange={onPageChange}
      onShowSizeChange={onSizeChange}
    />
  ) : null;

  return (
    <>
      <ul
        className={clsx(`${prefixCls}-content`, classNames.list, {
          [`${prefixCls}-content-show-remove`]: showRemove,
        })}
        style={styles.list}
        onScroll={onScroll}
      >
        {(memoizedItems || []).map(({ renderedEl, renderedText, item }) => (
          <ListItem
            key={item.key}
            prefixCls={prefixCls}
            classNames={classNames}
            styles={styles}
            item={item}
            renderedText={renderedText}
            renderedEl={renderedEl}
            showRemove={showRemove}
            onClick={onInternalClick}
            onRemove={onRemove}
            removeLabel={remove}
            checked={selectedKeysSet.has(item.key)}
            disabled={globalDisabled}
          />
        ))}
      </ul>
      {paginationNode}
    </>
  );
};

if (process.env.NODE_ENV !== 'production') {
  TransferListBody.displayName = 'TransferListBody';
}

export default React.forwardRef(TransferListBody) as <RecordType extends KeyWiseTransferItem>(
  props: DefaultListBodyProps<RecordType> & React.RefAttributes<ListBodyRef<RecordType>>,
) => ReturnType<typeof TransferListBody>;
