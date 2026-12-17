import { isNonNullable } from '@rc-component/util';
import { isFunction, isPlainObject } from '../_util/is';
import type { AnyObject } from '../_util/type';
import type { SizeType } from '../config-provider/SizeContext';
import type {
  ColumnTitle,
  ColumnTitleProps,
  ColumnType,
  Key,
  TablePaginationPlacement,
  TablePaginationPosition,
} from './interface';

const INTERNAL_COLUMN_POS = Symbol('columnPos');

export const setColumnPos = <Column extends object>(column: Column, pos: string): Column => ({
  ...column,
  [INTERNAL_COLUMN_POS]: pos,
});

export const getColumnOriginPos = (column: object): string | undefined =>
  (column as { [INTERNAL_COLUMN_POS]?: string })[INTERNAL_COLUMN_POS];

export const getColumnKey = <RecordType extends AnyObject = AnyObject>(
  column: ColumnType<RecordType>,
  defaultKey: string,
) => {
  if ('key' in column && isNonNullable(column.key)) {
    return column.key;
  }
  if (isNonNullable(column.dataIndex) && column.dataIndex !== '') {
    return Array.isArray(column.dataIndex) ? column.dataIndex.join('.') : (column.dataIndex as Key);
  }
  return getColumnOriginPos(column) ?? defaultKey;
};

export function getColumnPos(index: number, pos?: string) {
  return pos ? `${pos}-${index}` : `${index}`;
}

export const renderColumnTitle = <RecordType extends AnyObject = AnyObject>(
  title: ColumnTitle<RecordType>,
  props: ColumnTitleProps<RecordType>,
) => {
  if (isFunction(title)) {
    return title(props);
  }
  return title;
};

/**
 * @description Safe get column title, Should filter object
 * @param title
 */
export const safeColumnTitle = <RecordType extends AnyObject = AnyObject>(
  title: ColumnTitle<RecordType>,
  props: ColumnTitleProps<RecordType>,
) => {
  const result = renderColumnTitle<RecordType>(title, props);
  if (isPlainObject<RecordType>(result) || Array.isArray(result)) {
    return '';
  }
  return result;
};

export const normalizePlacement = (pos: TablePaginationPlacement | TablePaginationPosition) => {
  const lowerPos = pos.toLowerCase();
  if (lowerPos.includes('center')) {
    return 'center';
  }
  return lowerPos.includes('left') || lowerPos.includes('start') ? 'start' : 'end';
};

export const getPaginationSize = (paginationSize: SizeType, mergedSize: SizeType): SizeType => {
  if (paginationSize) {
    return paginationSize;
  }
  if (mergedSize === 'small' || mergedSize === 'medium') {
    return 'small';
  }
  return undefined;
};
