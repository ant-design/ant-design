import * as React from 'react';
import { useCallback, useMemo } from 'react';
import DownOutlined from '@ant-design/icons/DownOutlined';
import { INTERNAL_COL_DEFINE } from '@rc-component/table';
import type { FixedType } from '@rc-component/table';
import { arrAdd, arrDel, conductCheck, convertDataToEntities } from '@rc-component/tree';
import type { DataNode } from '@rc-component/tree';
import { isNonNullable, useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMultipleSelect } from '../../_util/hooks';
import { isFunction, isPlainObject, isString } from '../../_util/is';
import type { AnyObject } from '../../_util/type';
import { devUseWarning } from '../../_util/warning';
import type { CheckboxProps } from '../../checkbox';
import Checkbox from '../../checkbox';
import Dropdown from '../../dropdown';
import type { RadioProps } from '../../radio';
import Radio from '../../radio';
import type {
  ColumnsType,
  ColumnType,
  ExpandType,
  GetPopupContainer,
  GetRowKey,
  Key,
  RowSelectMethod,
  SelectionItem,
  TableLocale,
  TableRowSelection,
  TransformColumns,
} from '../interface';

// TODO: warning if use ajax!!!

export const SELECTION_COLUMN = {} as const;
export const SELECTION_ALL = 'SELECT_ALL' as const;
export const SELECTION_INVERT = 'SELECT_INVERT' as const;
export const SELECTION_NONE = 'SELECT_NONE' as const;

const EMPTY_LIST: React.Key[] = [];

interface SelectionMenuProps {
  menu: React.ComponentProps<typeof Dropdown>['menu'];
  getPopupContainer?: GetPopupContainer;
  label: string;
}

const SelectionMenu: React.FC<SelectionMenuProps> = (props) => {
  const { menu, getPopupContainer, label } = props;
  const [open, setOpen] = React.useState(false);

  return (
    <Dropdown
      menu={menu}
      getPopupContainer={getPopupContainer}
      trigger={['click', 'hover']}
      onOpenChange={setOpen}
    >
      <DownOutlined
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
      />
    </Dropdown>
  );
};

interface UseSelectionConfig<RecordType = AnyObject> {
  prefixCls: string;
  pageData: RecordType[];
  data: RecordType[];
  getRowKey: GetRowKey<RecordType>;
  getRecordByKey: (key: Key) => RecordType;
  expandType: ExpandType;
  childrenColumnName: string;
  locale: TableLocale;
  getPopupContainer?: GetPopupContainer;
}

export type INTERNAL_SELECTION_ITEM =
  | SelectionItem
  | typeof SELECTION_ALL
  | typeof SELECTION_INVERT
  | typeof SELECTION_NONE;

const flattenData = <RecordType extends AnyObject = AnyObject>(
  childrenColumnName: keyof RecordType,
  data?: RecordType[],
  list: RecordType[] = [],
): RecordType[] => {
  (data || []).forEach((record) => {
    list.push(record);
    if (isPlainObject(record) && childrenColumnName in record) {
      flattenData<RecordType>(childrenColumnName, record[childrenColumnName], list);
    }
  });
  return list;
};

const pruneCachedRecord = <RecordType extends AnyObject = AnyObject>(
  record: RecordType,
  childrenColumnName: keyof RecordType,
  getRowKey: GetRowKey<RecordType>,
  keysSet: Set<Key>,
): RecordType | null => {
  const key = getRowKey(record);
  if (keysSet.has(key)) {
    return null;
  }
  keysSet.add(key);

  const children = record[childrenColumnName];
  if (!Array.isArray(children)) {
    return record;
  }

  let changed = false;
  const nextChildren: RecordType[] = [];
  (children as RecordType[]).forEach((child) => {
    const nextChild = pruneCachedRecord(child, childrenColumnName, getRowKey, keysSet);
    if (nextChild) {
      nextChildren.push(nextChild);
    }
    if (nextChild !== child) {
      changed = true;
    }
  });

  return changed ? { ...record, [childrenColumnName]: nextChildren } : record;
};

const useSelection = <RecordType extends AnyObject = AnyObject>(
  config: UseSelectionConfig<RecordType>,
  rowSelection?: TableRowSelection<RecordType>,
): readonly [TransformColumns<RecordType>, Set<Key>] => {
  const {
    preserveSelectedRowKeys,
    selectedRowKeys,
    defaultSelectedRowKeys,
    getCheckboxProps,
    getTitleCheckboxProps,
    onChange: onSelectionChange,
    onSelect,
    onSelectAll,
    onSelectInvert,
    onSelectNone,
    onSelectMultiple,
    columnWidth: selectionColWidth,
    type: selectionType,
    selections,
    fixed,
    renderCell: customizeRenderCell,
    hideSelectAll,
    checkStrictly = true,
  } = rowSelection || {};

  const {
    prefixCls,
    data,
    pageData,
    getRecordByKey,
    getRowKey,
    expandType,
    childrenColumnName,
    locale: tableLocale,
    getPopupContainer,
  } = config;
  const {
    selectAll,
    selectRow = 'Select row',
    selectedRow = 'Row selected',
    selectionMenu = 'Selection menu',
  } = tableLocale;

  const warning = devUseWarning('Table');

  // ========================= MultipleSelect =========================
  const [multipleSelect, updatePrevSelectedIndex] = useMultipleSelect<React.Key, React.Key>(
    (item) => item,
  );

  // ========================= Keys =========================
  const [mergedSelectedKeys, setMergedSelectedKeys] = useControlledState(
    defaultSelectedRowKeys || EMPTY_LIST,
    selectedRowKeys,
  );
  const mergedSelectedKeyList = mergedSelectedKeys ?? EMPTY_LIST;

  // ======================== Caches ========================
  const preserveRecordsRef = React.useRef(new Map<Key, RecordType>());

  const updatePreserveRecordsCache = useCallback(
    (keys: Key[]) => {
      if (preserveSelectedRowKeys) {
        const newCache = new Map<Key, RecordType>();
        let cachedDescendantMap: Map<Key, RecordType> | undefined;
        // Keep key if mark as preserveSelectedRowKeys
        keys.forEach((key) => {
          let record = getRecordByKey(key);

          if (!record && preserveRecordsRef.current.has(key)) {
            record = preserveRecordsRef.current.get(key)!;
          }

          if (!record && preserveRecordsRef.current.size) {
            cachedDescendantMap ??= new Map(
              flattenData(
                childrenColumnName,
                Array.from(preserveRecordsRef.current.values()).filter(isNonNullable),
              ).map((item) => [getRowKey(item), item]),
            );
            record = cachedDescendantMap.get(key)!;
          }

          newCache.set(key, record);
        });
        // Refresh to new cache
        preserveRecordsRef.current = newCache;
      }
    },
    [childrenColumnName, getRecordByKey, getRowKey, preserveSelectedRowKeys],
  );

  // Update cache with selectedKeys
  React.useEffect(() => {
    updatePreserveRecordsCache(mergedSelectedKeyList);
  }, [mergedSelectedKeyList, updatePreserveRecordsCache]);

  // Preserved keys may no longer exist in `data`, so fall back to their cached records
  const getSelectedRecord = useCallback(
    (key: Key) => {
      const record = getRecordByKey(key);
      return !record && preserveSelectedRowKeys ? preserveRecordsRef.current.get(key)! : record;
    },
    [getRecordByKey, preserveSelectedRowKeys],
  );

  // Get flatten data
  const hasSelection = !!rowSelection;
  const flattedData = useMemo(
    () => (hasSelection ? flattenData(childrenColumnName, pageData) : []),
    [childrenColumnName, pageData, hasSelection],
  );

  const { keyEntities } = useMemo(() => {
    if (checkStrictly) {
      return { keyEntities: null };
    }
    let convertData = data;
    if (preserveSelectedRowKeys && preserveRecordsRef.current.size) {
      // Cached records should only fill gaps in the full tree, including off-page rows.
      const keysSet = new Set(flattenData(childrenColumnName, data).map(getRowKey));
      // Exclude cached records and descendants already present in the current tree.
      const preserveRecords: RecordType[] = [];
      preserveRecordsRef.current.forEach((value) => {
        if (value !== undefined) {
          const record = pruneCachedRecord(value, childrenColumnName, getRowKey, keysSet);
          if (record) {
            preserveRecords.push(record);
          }
        }
      });
      convertData = [...convertData, ...preserveRecords];
    }
    return convertDataToEntities(convertData as unknown as DataNode[], {
      externalGetKey: getRowKey as any,
      childrenPropName: childrenColumnName,
    });
  }, [data, getRowKey, checkStrictly, childrenColumnName, preserveSelectedRowKeys]);

  // Get all checkbox props
  const checkboxPropsMap = useMemo(() => {
    const map = new Map<Key, Partial<CheckboxProps>>();
    flattedData.forEach((record, index) => {
      const key = getRowKey(record, index);
      const checkboxProps = (getCheckboxProps ? getCheckboxProps(record) : null) || {};
      map.set(key, checkboxProps);

      warning(
        !('checked' in checkboxProps || 'defaultChecked' in checkboxProps),
        'usage',
        'Do not set `checked` or `defaultChecked` in `getCheckboxProps`. Please use `selectedRowKeys` instead.',
      );
    });
    return map;
  }, [flattedData, getRowKey, getCheckboxProps]);

  const isCheckboxDisabled = useCallback(
    (r: RecordType): boolean => {
      const rowKey = getRowKey(r);
      let checkboxProps: Partial<CheckboxProps> | undefined;
      if (checkboxPropsMap.has(rowKey)) {
        checkboxProps = checkboxPropsMap.get(getRowKey(r));
      } else {
        checkboxProps = getCheckboxProps ? getCheckboxProps(r) : undefined;
      }
      return !!checkboxProps?.disabled;
    },
    [checkboxPropsMap, getRowKey],
  );

  const [derivedSelectedKeys, derivedHalfSelectedKeys, unloadedKeys] = useMemo(() => {
    if (checkStrictly) {
      return [mergedSelectedKeyList, [], EMPTY_LIST];
    }
    // Only loaded records can participate in parent/child selection.
    const unloaded: Key[] = [];
    let treeKeys = mergedSelectedKeyList;
    if (preserveSelectedRowKeys) {
      treeKeys = [];
      mergedSelectedKeyList.forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(keyEntities, String(key))) {
          treeKeys.push(key);
        } else {
          unloaded.push(key);
        }
      });
    }
    const { checkedKeys, halfCheckedKeys } = conductCheck(
      treeKeys,
      true,
      keyEntities as any,
      isCheckboxDisabled as any,
    );
    return [checkedKeys || [], halfCheckedKeys, unloaded];
  }, [
    mergedSelectedKeyList,
    checkStrictly,
    keyEntities,
    isCheckboxDisabled,
    preserveSelectedRowKeys,
  ]);

  const derivedSelectedKeySet = useMemo<Set<Key>>(() => {
    const keys = selectionType === 'radio' ? derivedSelectedKeys.slice(0, 1) : derivedSelectedKeys;
    return new Set(keys);
  }, [derivedSelectedKeys, selectionType]);

  const derivedHalfSelectedKeySet = useMemo<Set<Key>>(
    () => (selectionType === 'radio' ? new Set() : new Set(derivedHalfSelectedKeys)),
    [derivedHalfSelectedKeys, selectionType],
  );

  // Reset if rowSelection reset
  React.useEffect(() => {
    if (!hasSelection) {
      setMergedSelectedKeys(EMPTY_LIST);
    }
  }, [hasSelection]);

  const setSelectedKeys = useCallback(
    (keys: Key[], method: RowSelectMethod, onSelectRows?: (rows: RecordType[]) => void) => {
      // Keys outside the selection tree may still have records hidden by a filter.
      const keepExtraKeys =
        unloadedKeys.length > 0 && selectionType !== 'radio' && method !== 'none';
      let availableKeys = keepExtraKeys ? [...unloadedKeys, ...keys] : keys;
      let records: RecordType[];

      if (method === 'invert' && onSelectInvert) {
        warning.deprecated(false, 'onSelectInvert', 'onChange');
        onSelectInvert(availableKeys);
      }

      if (preserveSelectedRowKeys) {
        updatePreserveRecordsCache(availableKeys);
        records = availableKeys.map((key) => preserveRecordsRef.current.get(key)!);
        if (keepExtraKeys) {
          records = records.filter(isNonNullable);
        }
        onSelectRows?.(records.slice());
      } else {
        onSelectRows?.(keys.map(getRecordByKey));
        // Filter key which not exist in the `dataSource`
        availableKeys = [];
        records = [];

        keys.forEach((key) => {
          const record = getRecordByKey(key);
          if (record !== undefined) {
            availableKeys.push(key);
            records.push(record);
          }
        });
      }

      setMergedSelectedKeys(availableKeys);

      onSelectionChange?.(availableKeys, records, { type: method });
    },
    [
      unloadedKeys,
      selectionType,
      onSelectInvert,
      preserveSelectedRowKeys,
      updatePreserveRecordsCache,
      getRecordByKey,
      setMergedSelectedKeys,
      onSelectionChange,
    ],
  );

  // ====================== Selections ======================
  // Trigger single `onSelect` event
  const triggerSingleSelection = useCallback(
    (key: Key, selected: boolean, keys: Key[], event: Event) => {
      setSelectedKeys(
        keys,
        'single',
        onSelect && ((rows) => onSelect(getRecordByKey(key), selected, rows, event)),
      );
    },
    [onSelect, getRecordByKey, setSelectedKeys],
  );

  const mergedSelections = useMemo<SelectionItem[] | null>(() => {
    if (!selections || hideSelectAll) {
      return null;
    }

    const selectionList: INTERNAL_SELECTION_ITEM[] =
      selections === true ? [SELECTION_ALL, SELECTION_INVERT, SELECTION_NONE] : selections;

    return selectionList.map((selection: INTERNAL_SELECTION_ITEM) => {
      let mergedSelection: SelectionItem;

      if (selection === SELECTION_ALL) {
        mergedSelection = {
          key: 'all',
          text: tableLocale.selectionAll,
          onSelect() {
            setSelectedKeys(
              flattenData(childrenColumnName, data).reduce<Key[]>((keys, record, index) => {
                const key = getRowKey(record, index);
                if (!isCheckboxDisabled(record) || derivedSelectedKeySet.has(key)) {
                  keys.push(key);
                }
                return keys;
              }, []),
              'all',
            );
          },
        };
      } else if (selection === SELECTION_INVERT) {
        mergedSelection = {
          key: 'invert',
          text: tableLocale.selectInvert,
          onSelect() {
            const keySet = new Set(derivedSelectedKeySet);
            flattedData.forEach((record, index) => {
              const key = getRowKey(record, index);
              const checkProps = checkboxPropsMap.get(key);

              if (!checkProps?.disabled) {
                if (keySet.has(key)) {
                  keySet.delete(key);
                } else {
                  keySet.add(key);
                }
              }
            });

            setSelectedKeys(Array.from(keySet), 'invert');
          },
        };
      } else if (selection === SELECTION_NONE) {
        mergedSelection = {
          key: 'none',
          text: tableLocale.selectNone,
          onSelect() {
            onSelectNone?.();
            setSelectedKeys(
              Array.from(derivedSelectedKeySet).filter((key) => {
                const record = getSelectedRecord(key);
                return record !== undefined && isCheckboxDisabled(record);
              }),
              'none',
            );
          },
        };
      } else {
        mergedSelection = selection as SelectionItem;
      }

      return {
        ...mergedSelection,
        onSelect: (currentRowKeys) => {
          mergedSelection.onSelect?.(currentRowKeys);
          updatePrevSelectedIndex(null);
        },
      };
    });
  }, [
    selections,
    hideSelectAll,
    tableLocale.selectionAll,
    tableLocale.selectInvert,
    tableLocale.selectNone,
    checkboxPropsMap,
    isCheckboxDisabled,
    derivedSelectedKeySet,
    data,
    childrenColumnName,
    flattedData,
    getRowKey,
    getSelectedRecord,
    setSelectedKeys,
  ]);

  // ======================= Columns ========================
  const transformColumns = useCallback(
    (columns: ColumnsType<RecordType>): ColumnsType<RecordType> => {
      // >>>>>>>>>>> Skip if not exists `rowSelection`
      if (!rowSelection) {
        warning(
          !columns.includes(SELECTION_COLUMN),
          'usage',
          '`rowSelection` is not config but `SELECTION_COLUMN` exists in the `columns`.',
        );

        return columns.filter((col) => col !== SELECTION_COLUMN);
      }

      // >>>>>>>>>>> Support selection
      let cloneColumns = [...columns];
      const keySet = new Set(derivedSelectedKeySet);

      // Record key only need check with enabled
      const recordKeys = flattedData.reduce<Key[]>((keys, record, index) => {
        const key = getRowKey(record, index);
        if (!checkboxPropsMap.get(key)!.disabled) {
          keys.push(key);
        }
        return keys;
      }, []);
      const checkedCurrentAll = recordKeys.every((key) => keySet.has(key));
      const checkedCurrentSome = recordKeys.some((key) => keySet.has(key));

      const onSelectAllChange = () => {
        const changeKeys: Key[] = [];

        if (checkedCurrentAll) {
          recordKeys.forEach((key) => {
            keySet.delete(key);
            changeKeys.push(key);
          });
        } else {
          recordKeys.forEach((key) => {
            if (!keySet.has(key)) {
              keySet.add(key);
              changeKeys.push(key);
            }
          });
        }

        const keys = Array.from(keySet);

        setSelectedKeys(
          keys,
          'all',
          onSelectAll &&
            ((rows) => onSelectAll(!checkedCurrentAll, rows, changeKeys.map(getRecordByKey))),
        );
        updatePrevSelectedIndex(null);
      };

      // ===================== Render =====================
      // Title Cell
      let title: React.ReactNode;
      let columnTitleCheckbox: React.ReactNode;
      if (selectionType !== 'radio') {
        let customizeSelections: React.ReactNode;
        if (mergedSelections) {
          const menu = {
            getPopupContainer,
            items: mergedSelections.map((selection, index) => {
              const { key, text, onSelect: onSelectionClick } = selection;

              return {
                key: key ?? index,
                onClick: () => {
                  onSelectionClick?.(recordKeys);
                },
                label: text,
              };
            }),
          };
          customizeSelections = (
            <div className={`${prefixCls}-selection-extra`}>
              <SelectionMenu
                menu={menu}
                getPopupContainer={getPopupContainer}
                label={selectionMenu}
              />
            </div>
          );
        }

        // Disabled rows only affect the header checkbox when no rows are selectable.
        const allDisabledData = (recordKeys.length ? [] : flattedData).reduce<
          Array<Partial<CheckboxProps> & { checked?: boolean }>
        >((list, record, index) => {
          const key = getRowKey(record, index);
          const checkboxProps = checkboxPropsMap.get(key) || {};
          const item = { checked: keySet.has(key), ...checkboxProps };
          if (item.disabled) {
            list.push(item);
          }
          return list;
        }, []);

        const allDisabled =
          !!allDisabledData.length && allDisabledData.length === flattedData.length;

        const allDisabledAndChecked =
          allDisabled && allDisabledData.every(({ checked }) => checked);
        const allDisabledSomeChecked =
          allDisabled && allDisabledData.some(({ checked }) => checked);
        const customCheckboxProps = getTitleCheckboxProps?.() || {};
        const { onChange, disabled } = customCheckboxProps;
        const selectAllLabel = isString(selectAll) && selectAll ? selectAll : 'Select all';
        columnTitleCheckbox = (
          <Checkbox
            aria-label={selectAllLabel}
            {...customCheckboxProps}
            checked={
              !allDisabled ? !!flattedData.length && checkedCurrentAll : allDisabledAndChecked
            }
            indeterminate={
              !allDisabled
                ? !checkedCurrentAll && checkedCurrentSome
                : !allDisabledAndChecked && allDisabledSomeChecked
            }
            onChange={(e) => {
              onSelectAllChange();
              onChange?.(e);
            }}
            disabled={disabled ?? (flattedData.length === 0 || allDisabled)}
            skipGroup
          />
        );

        title = !hideSelectAll && (
          <div className={`${prefixCls}-selection`}>
            {columnTitleCheckbox}
            {customizeSelections}
          </div>
        );
      }

      // Body Cell
      let renderCell: (
        _: RecordType,
        record: RecordType,
        index: number,
      ) => { node: React.ReactNode; checked: boolean };
      if (selectionType === 'radio') {
        renderCell = (_, record, index) => {
          const key = getRowKey(record, index);
          const checked = keySet.has(key);
          const checkboxProps = checkboxPropsMap.get(key) as unknown as RadioProps;
          const defaultAriaLabel = selectRow;
          return {
            node: (
              <Radio
                aria-label={defaultAriaLabel}
                {...checkboxProps}
                checked={checked}
                onClick={(e) => {
                  e.stopPropagation();
                  checkboxProps?.onClick?.(e);
                }}
                onChange={(event) => {
                  if (!keySet.has(key)) {
                    triggerSingleSelection(key, true, [key], event.nativeEvent);
                  }
                  checkboxProps?.onChange?.(event);
                }}
              />
            ),
            checked,
          };
        };
      } else {
        renderCell = (_, record, index) => {
          const key = getRowKey(record, index);
          const checked = keySet.has(key);
          const indeterminate = derivedHalfSelectedKeySet.has(key);
          const checkboxProps = checkboxPropsMap.get(key);
          let mergedIndeterminate: boolean;
          if (expandType === 'nest') {
            mergedIndeterminate = indeterminate;
            warning(
              typeof checkboxProps?.indeterminate !== 'boolean',
              'usage',
              'set `indeterminate` using `rowSelection.getCheckboxProps` is not allowed with tree structured dataSource.',
            );
          } else {
            mergedIndeterminate = checkboxProps?.indeterminate ?? indeterminate;
          }
          const defaultAriaLabel = checked ? selectedRow : selectRow;
          // Record checked
          return {
            node: (
              <Checkbox
                aria-label={defaultAriaLabel}
                {...checkboxProps}
                indeterminate={mergedIndeterminate}
                checked={checked}
                skipGroup
                onClick={(e) => {
                  e.stopPropagation();
                  checkboxProps?.onClick?.(e);
                }}
                onChange={(event) => {
                  const { nativeEvent } = event;
                  const { shiftKey } = nativeEvent;
                  const currentSelectedIndex = recordKeys.indexOf(key);
                  const isMultiple =
                    derivedSelectedKeySet.size > 0 &&
                    recordKeys.some((key) => derivedSelectedKeySet.has(key));

                  if (shiftKey && checkStrictly && isMultiple) {
                    const changedKeys = multipleSelect(currentSelectedIndex, recordKeys, keySet);
                    const keys = Array.from(keySet);

                    onSelectMultiple?.(
                      keySet.has(key),
                      keys.map<RecordType>(getSelectedRecord),
                      changedKeys.map<RecordType>(getRecordByKey),
                    );

                    setSelectedKeys(keys, 'multiple');
                  } else {
                    // Single record selected
                    const originCheckedKeys = derivedSelectedKeys;
                    if (checkStrictly) {
                      const checkedKeys = checked
                        ? arrDel(originCheckedKeys, key)
                        : arrAdd(originCheckedKeys, key);
                      triggerSingleSelection(key, !checked, checkedKeys, nativeEvent);
                    } else {
                      // Always fill first
                      const result = conductCheck(
                        [...originCheckedKeys, key],
                        true,
                        keyEntities as any,
                        isCheckboxDisabled as any,
                      );
                      const { checkedKeys, halfCheckedKeys } = result;
                      let nextCheckedKeys = checkedKeys;

                      // If remove, we do it again to correction
                      if (checked) {
                        const tempKeySet = new Set(checkedKeys);
                        tempKeySet.delete(key);
                        nextCheckedKeys = conductCheck(
                          Array.from(tempKeySet),
                          { checked: false, halfCheckedKeys },
                          keyEntities as any,
                          isCheckboxDisabled as any,
                        ).checkedKeys;
                      }

                      triggerSingleSelection(key, !checked, nextCheckedKeys, nativeEvent);
                    }
                  }

                  if (checked) {
                    updatePrevSelectedIndex(null);
                  } else {
                    updatePrevSelectedIndex(currentSelectedIndex);
                  }
                  checkboxProps?.onChange?.(event);
                }}
              />
            ),
            checked,
          };
        };
      }

      const renderSelectionCell = (_: any, record: RecordType, index: number) => {
        const { node, checked } = renderCell(_, record, index);

        if (customizeRenderCell) {
          return customizeRenderCell(checked, record, index, node);
        }

        return node;
      };

      // Insert selection column if not exist
      if (!cloneColumns.includes(SELECTION_COLUMN)) {
        // Always after expand icon
        if (
          cloneColumns.findIndex(
            (col: any) => col[INTERNAL_COL_DEFINE]?.columnType === 'EXPAND_COLUMN',
          ) === 0
        ) {
          const [expandColumn, ...restColumns] = cloneColumns;
          cloneColumns = [expandColumn, SELECTION_COLUMN, ...restColumns];
        } else {
          // Normal insert at first column
          cloneColumns = [SELECTION_COLUMN, ...cloneColumns];
        }
      }

      // Deduplicate selection column
      const selectionColumnIndex = cloneColumns.indexOf(SELECTION_COLUMN);

      warning(
        cloneColumns.filter((col) => col === SELECTION_COLUMN).length <= 1,
        'usage',
        'Multiple `SELECTION_COLUMN` exist in `columns`.',
      );

      cloneColumns = cloneColumns.filter(
        (column, index) => column !== SELECTION_COLUMN || index === selectionColumnIndex,
      );

      // Fixed column logic
      const prevCol: ColumnType<RecordType> & Record<string, any> =
        cloneColumns[selectionColumnIndex - 1];
      const nextCol: ColumnType<RecordType> & Record<string, any> =
        cloneColumns[selectionColumnIndex + 1];

      let mergedFixed: FixedType | undefined = fixed;

      if (mergedFixed === undefined) {
        if (nextCol?.fixed !== undefined) {
          mergedFixed = nextCol.fixed;
        } else if (prevCol?.fixed !== undefined) {
          mergedFixed = prevCol.fixed;
        }
      }

      if (
        mergedFixed &&
        prevCol &&
        prevCol[INTERNAL_COL_DEFINE]?.columnType === 'EXPAND_COLUMN' &&
        prevCol.fixed === undefined
      ) {
        prevCol.fixed = mergedFixed;
      }

      const columnCls = clsx(`${prefixCls}-selection-col`, {
        [`${prefixCls}-selection-col-with-dropdown`]: selections && selectionType === 'checkbox',
      });

      const renderColumnTitle = () => {
        if (!rowSelection?.columnTitle) {
          return title;
        }
        if (isFunction(rowSelection.columnTitle)) {
          return rowSelection.columnTitle(columnTitleCheckbox);
        }
        return rowSelection.columnTitle;
      };

      // Replace with real selection column
      const selectionColumn: ColumnsType<RecordType>[0] & {
        RC_TABLE_INTERNAL_COL_DEFINE: Record<string, any>;
      } = {
        fixed: mergedFixed,
        width: selectionColWidth,
        className: `${prefixCls}-selection-column`,
        title: renderColumnTitle(),
        render: renderSelectionCell,
        onCell: rowSelection.onCell,
        align: rowSelection.align,
        [INTERNAL_COL_DEFINE]: { className: columnCls },
      };

      return cloneColumns.map((col) => (col === SELECTION_COLUMN ? selectionColumn : col));
    },
    [
      getRowKey,
      flattedData,
      rowSelection,
      derivedSelectedKeys,
      derivedSelectedKeySet,
      derivedHalfSelectedKeySet,
      selectionColWidth,
      mergedSelections,
      expandType,
      checkboxPropsMap,
      onSelectMultiple,
      triggerSingleSelection,
      isCheckboxDisabled,
      selectAll,
      selectRow,
      selectedRow,
      selectionMenu,
    ],
  );

  return [transformColumns, derivedSelectedKeySet] as const;
};

export default useSelection;
