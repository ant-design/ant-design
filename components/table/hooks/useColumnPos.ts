import * as React from 'react';
import { EXPAND_COLUMN } from '@rc-component/table';

import type { AnyObject } from '../../_util/type';
import type { ColumnGroupType, ColumnsType } from '../interface';
import { COLUMN_ORIGIN, getColumnKey, getColumnPos } from '../util';
import { SELECTION_COLUMN } from './useSelection';

const fillColumnPos = <RecordType extends AnyObject = AnyObject>(
  columns: ColumnsType<RecordType>,
  pos?: string,
): ColumnsType<RecordType> =>
  columns.map((column, index) => {
    if (column === SELECTION_COLUMN || column === EXPAND_COLUMN) {
      return column;
    }

    const columnPos = getColumnPos(index, pos);
    const { children } = column as ColumnGroupType<RecordType>;
    const isGroup = Array.isArray(children);

    if (!isGroup && getColumnKey(column, columnPos) !== columnPos) {
      return column;
    }

    return {
      ...column,
      [COLUMN_ORIGIN]: { pos: columnPos, column },
      ...(isGroup && { children: fillColumnPos(children, columnPos) }),
    };
  });

/**
 * Columns without `key` or `dataIndex` use their position as key. Record it once, before the
 * columns hidden by `responsive` or `hidden` are removed and the expand column is inserted, so that
 * sorter and filter read the same key. A column object used twice gets a copy for each position.
 */
const useColumnPos = <RecordType extends AnyObject = AnyObject>(columns: ColumnsType<RecordType>) =>
  React.useMemo(() => fillColumnPos<RecordType>(columns), [columns]);

export default useColumnPos;
