import * as React from 'react';
import FilterFilled from '@ant-design/icons/FilterFilled';
import type { FieldDataNode } from '@rc-component/tree';
import { isEqual, isNonNullable, mergeProps } from '@rc-component/util';
import { clsx } from 'clsx';

import type { FilterState } from '.';
import { useSyncState } from '../../../_util/hooks';
import { isFunction, isNumber } from '../../../_util/is';
import type { AnyObject } from '../../../_util/type';
import { devUseWarning } from '../../../_util/warning';
import Button from '../../../button/Button';
import type { CheckboxChangeEvent } from '../../../checkbox';
import Checkbox from '../../../checkbox';
import { ConfigContext } from '../../../config-provider/context';
import Dropdown from '../../../dropdown';
import type { DropdownProps } from '../../../dropdown';
import Empty from '../../../empty';
import type { MenuProps } from '../../../menu';
import Menu from '../../../menu';
import { OverrideProvider } from '../../../menu/OverrideContext';
import Radio from '../../../radio';
import type { EventDataNode } from '../../../tree';
import Tree from '../../../tree';
import type {
  ColumnFilterItem,
  ColumnType,
  FilterSearchType,
  FilterValue,
  GetPopupContainer,
  Key,
  TableLocale,
} from '../../interface';
import TableMeasureRowContext from '../../TableMeasureRowContext';
import FilterSearch from './FilterSearch';
import FilterDropdownMenuWrapper from './FilterWrapper';

type FilterTreeDataNode = FieldDataNode<{ title: React.ReactNode; key: string }>;

interface FilterResetProps {
  confirm?: boolean;
  closeDropdown?: boolean;
}

export function flattenKeys(filters?: ColumnFilterItem[]) {
  const keys: FilterValue = [];
  const visit = (items?: ColumnFilterItem[]) => {
    items?.forEach(({ value, children }) => {
      keys.push(value);
      if (children) {
        visit(children);
      }
    });
  };
  visit(filters);
  return keys;
}

type FilterItemValue = ColumnFilterItem['value'];

export function getFilterOptions(filters?: ColumnFilterItem[]) {
  const values = flattenKeys(filters);
  const byKey = new Map<string, FilterItemValue>();
  values.forEach((value) => {
    byKey.set(String(value), value);
  });

  // Menu and Tree use string keys. Only disambiguate columns where string conversion loses type.
  if (byKey.size === values.length) {
    return { values, getKey: String, byKey };
  }

  const typedKey = (value: FilterItemValue) => `${typeof value}:${value}`;
  const typedValues = new Map(values.map((value) => [typedKey(value), value]));
  const getKey = (value: FilterItemValue) => {
    const key = typedKey(value);
    // Keep supporting string keys for options without an exact string match.
    return typedValues.has(key) ? key : typedKey(byKey.get(String(value)) ?? value);
  };

  return { values, getKey, byKey: typedValues };
}

function hasSubMenu(filters: ColumnFilterItem[]) {
  return filters.some(({ children }) => children);
}

function getTabbableFilterControl(icon: React.ReactNode) {
  if (!React.isValidElement<React.HTMLProps<HTMLElement>>(icon)) {
    return null;
  }

  const { type, props } = icon;
  if (props.disabled || props.hidden || (props.tabIndex ?? 0) < 0) {
    return null;
  }

  const tabbable =
    type === 'button' ||
    (type === 'a' && isNonNullable(props.href)) ||
    (type === 'input' && props.type?.toLowerCase() !== 'hidden') ||
    type === 'select' ||
    type === 'textarea';
  return tabbable ? icon : null;
}

const searchValueMatched = (normalizedSearchValue: string, text: React.ReactNode) => {
  if (typeof text === 'string' || isNumber(text)) {
    return text.toString().toLowerCase().includes(normalizedSearchValue);
  }
  return false;
};

interface RenderFilterItemsOptions {
  filters: ColumnFilterItem[];
  prefixCls: string;
  filteredKeys: ReadonlySet<string>;
  getKey: (value: FilterItemValue) => string;
  filterMultiple: boolean;
  searchValue: string;
  normalizedSearchValue: string;
  filterSearch: FilterSearchType<ColumnFilterItem>;
}

const renderFilterItems = (options: RenderFilterItemsOptions): Required<MenuProps>['items'] => {
  const {
    filters,
    prefixCls,
    filteredKeys,
    getKey,
    filterMultiple,
    searchValue,
    normalizedSearchValue,
    filterSearch,
  } = options;

  return filters.map((filter, index) => {
    const key = getKey(filter.value);

    if (filter.children) {
      return {
        key: key || index,
        label: filter.text,
        popupClassName: `${prefixCls}-dropdown-submenu`,
        children: renderFilterItems({
          ...options,
          filters: filter.children,
        }),
      };
    }

    const Component = filterMultiple ? Checkbox : Radio;

    const item = {
      key: filter.value !== undefined ? key : index,
      label: (
        <>
          <Component checked={filteredKeys.has(key)} />
          <span>{filter.text}</span>
        </>
      ),
    };
    if (normalizedSearchValue) {
      if (isFunction(filterSearch)) {
        return filterSearch(searchValue, filter) ? item : null;
      }
      return searchValueMatched(normalizedSearchValue, filter.text) ? item : null;
    }
    return item;
  });
};

export type TreeColumnFilterItem = ColumnFilterItem & FilterTreeDataNode;

export interface FilterDropdownProps<RecordType = AnyObject> {
  tablePrefixCls: string;
  prefixCls: string;
  dropdownPrefixCls: string;
  column: ColumnType<RecordType>;
  filterState?: FilterState<RecordType>;
  filterOnClose: boolean;
  filterMultiple: boolean;
  filterMode?: 'menu' | 'tree';
  filterSearch?: FilterSearchType<ColumnFilterItem | TreeColumnFilterItem>;
  columnKey: Key;
  children: React.ReactNode;
  triggerFilter: (filterState: FilterState<RecordType>) => void;
  locale: TableLocale;
  getPopupContainer?: GetPopupContainer;
  filterResetToDefaultFilteredValue?: boolean;
  rootClassName?: string;
}

const FilterDropdown = <RecordType extends AnyObject = AnyObject>(
  props: FilterDropdownProps<RecordType>,
) => {
  const {
    tablePrefixCls,
    prefixCls,
    column,
    dropdownPrefixCls,
    columnKey,
    filterOnClose,
    filterMultiple,
    filterMode = 'menu',
    filterSearch = false,
    filterState,
    triggerFilter,
    locale,
    children,
    getPopupContainer,
    rootClassName,
  } = props;

  const {
    filterResetToDefaultFilteredValue,
    defaultFilteredValue,
    filterDropdownProps = {},
    // Deprecated
    filterDropdownOpen,
    onFilterDropdownOpenChange,
  } = column;
  const [visible, setVisible] = React.useState(false);
  const inMeasureRow = React.useContext(TableMeasureRowContext);

  const filtered: boolean = !!(
    filterState &&
    (filterState.filteredKeys?.length || filterState.forceFiltered)
  );
  const triggerOpen = (nextOpen: boolean) => {
    setVisible(nextOpen);
    filterDropdownProps.onOpenChange?.(nextOpen);
    // deprecated
    onFilterDropdownOpenChange?.(nextOpen);
  };

  // =================Warning===================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Table');

    const deprecatedList: [keyof typeof column, string][] = [
      ['filterDropdownOpen', 'filterDropdownProps.open'],
      ['onFilterDropdownOpenChange', 'filterDropdownProps.onOpenChange'],
    ];

    deprecatedList.forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in column), deprecatedName, newName);
    });
    warning.deprecated(
      !('filterCheckall' in locale),
      'filterCheckall' as 'deprecated',
      'locale.filterCheckAll',
    );
  }

  const mergedVisible =
    filterDropdownProps.open ??
    filterDropdownOpen ?? // deprecated
    visible; // inner state

  // ===================== Select Keys =====================
  const propFilteredKeys = filterState?.filteredKeys;
  const [getFilteredKeysSync, setFilteredKeysSync] = useSyncState<FilterValue>(
    propFilteredKeys ?? [],
  );
  const { values, getKey, byKey } = React.useMemo(
    () => getFilterOptions(column.filters),
    [column.filters],
  );

  const onSelectKeys = ({ selectedKeys }: { selectedKeys: string[] }) => {
    // Selected values can outlive their options while filters are loading.
    const previous = new Map(getFilteredKeysSync().map((value) => [getKey(value), value]));
    setFilteredKeysSync(selectedKeys.map((key) => previous.get(key) ?? byKey.get(key) ?? key));
  };

  const onCheck = (
    keys: string[],
    { node, checked }: { node: EventDataNode<FilterTreeDataNode>; checked: boolean },
  ) => {
    if (!filterMultiple) {
      onSelectKeys({ selectedKeys: checked ? [node.key] : [] });
    } else {
      onSelectKeys({ selectedKeys: keys });
    }
  };

  React.useEffect(() => {
    if (!mergedVisible) {
      return;
    }
    setFilteredKeysSync(propFilteredKeys ?? []);
  }, [propFilteredKeys, mergedVisible]);

  // ====================== Open Keys ======================
  const [openKeys, setOpenKeys] = React.useState<string[]>([]);
  const onOpenChange = (keys: string[]) => {
    setOpenKeys(keys);
  };

  // search in tree mode column filter
  const [searchValue, setSearchValue] = React.useState('');

  const normalizedSearchValue = React.useMemo<string>(
    () => searchValue.trim().toLowerCase(),
    [searchValue],
  );

  const onSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSearchValue(value);
  };
  // clear search value after close filter dropdown
  React.useEffect(() => {
    if (!mergedVisible) {
      setSearchValue('');
    }
  }, [mergedVisible]);

  // ======================= Submit ========================
  const internalTriggerFilter = (keys?: FilterValue) => {
    const mergedKeys = keys?.length ? keys : null;
    if (mergedKeys === null && (!filterState || !filterState.filteredKeys)) {
      return null;
    }

    if (isEqual(mergedKeys, filterState?.filteredKeys, true)) {
      return null;
    }

    triggerFilter({
      column,
      key: columnKey,
      filteredKeys: mergedKeys,
    });
  };

  const onConfirm = () => {
    triggerOpen(false);
    internalTriggerFilter(getFilteredKeysSync());
  };

  const onReset = (
    { confirm, closeDropdown }: FilterResetProps = { confirm: false, closeDropdown: false },
  ) => {
    if (confirm) {
      internalTriggerFilter([]);
    }
    if (closeDropdown) {
      triggerOpen(false);
    }

    setSearchValue('');

    if (filterResetToDefaultFilteredValue) {
      setFilteredKeysSync(defaultFilteredValue ?? []);
    } else {
      setFilteredKeysSync([]);
    }
  };

  const doFilter = ({ closeDropdown } = { closeDropdown: true }) => {
    if (closeDropdown) {
      triggerOpen(false);
    }
    internalTriggerFilter(getFilteredKeysSync());
  };

  const onDropdownOpenChange: DropdownProps['onOpenChange'] = (nextOpen, info) => {
    if (info.source === 'trigger') {
      if (nextOpen && propFilteredKeys !== undefined) {
        // Sync filteredKeys on appear in controlled mode (propFilteredKeys !== undefined)
        setFilteredKeysSync(propFilteredKeys ?? []);
      }

      if (!nextOpen && !column.filterDropdown && filterOnClose) {
        onConfirm();
      } else {
        triggerOpen(nextOpen);
      }
    }
  };

  // ======================== Style ========================
  const dropdownMenuClass = clsx({
    [`${dropdownPrefixCls}-menu-without-submenu`]: !hasSubMenu(column.filters || []),
  });

  const onCheckAll = (e: CheckboxChangeEvent) => {
    setFilteredKeysSync(e.target.checked ? values : []);
  };

  const getTreeData = ({ filters }: { filters?: ColumnFilterItem[] }) =>
    (filters || []).map((filter, index) => {
      const key = getKey(filter.value);
      const item: FilterTreeDataNode = {
        title: filter.text,
        key: filter.value !== undefined ? key : String(index),
      };
      if (filter.children) {
        item.children = getTreeData({ filters: filter.children });
      }
      return item;
    });

  const getFilterData = (node: FilterTreeDataNode): TreeColumnFilterItem => {
    const key = String(byKey.get(node.key) ?? node.key);
    return {
      ...node,
      key,
      text: node.title,
      value: key,
      children: node.children?.map<TreeColumnFilterItem>(getFilterData) || [],
    };
  };

  let dropdownContent: React.ReactNode;

  const { direction, renderEmpty } = React.useContext(ConfigContext);

  if (isFunction(column.filterDropdown)) {
    dropdownContent = column.filterDropdown({
      prefixCls: `${dropdownPrefixCls}-custom`,
      setSelectedKeys: setFilteredKeysSync,
      selectedKeys: getFilteredKeysSync() as Key[],
      confirm: doFilter,
      clearFilters: onReset,
      filters: column.filters,
      visible: mergedVisible,
      close: () => {
        triggerOpen(false);
      },
    });
  } else if (column.filterDropdown) {
    dropdownContent = column.filterDropdown;
  } else {
    const selectedKeys = getFilteredKeysSync().map(getKey);
    const getFilterComponent = () => {
      const empty = renderEmpty?.('Table.filter') ?? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={locale.filterEmptyText}
          styles={{
            image: {
              height: 24,
            },
          }}
          style={{
            margin: 0,
            padding: '16px 0',
          }}
        />
      );
      if ((column.filters || []).length === 0) {
        return empty;
      }
      if (filterMode === 'tree') {
        return (
          <>
            <FilterSearch<TreeColumnFilterItem>
              filterSearch={filterSearch}
              value={searchValue}
              onChange={onSearch}
              tablePrefixCls={tablePrefixCls}
              locale={locale}
            />
            <div className={`${tablePrefixCls}-filter-dropdown-tree`}>
              {filterMultiple ? (
                <Checkbox
                  checked={selectedKeys.length === values.length}
                  indeterminate={selectedKeys.length > 0 && selectedKeys.length < values.length}
                  className={`${tablePrefixCls}-filter-dropdown-checkall`}
                  onChange={onCheckAll}
                >
                  {locale?.filterCheckall ?? locale?.filterCheckAll}
                </Checkbox>
              ) : null}
              <Tree<FilterTreeDataNode>
                checkable
                selectable={false}
                blockNode
                multiple={filterMultiple}
                checkStrictly={!filterMultiple}
                className={`${dropdownPrefixCls}-menu`}
                onCheck={onCheck as any}
                checkedKeys={selectedKeys}
                selectedKeys={selectedKeys}
                showIcon={false}
                treeData={getTreeData({ filters: column.filters })}
                autoExpandParent
                defaultExpandAll
                filterTreeNode={
                  normalizedSearchValue
                    ? (node) => {
                        if (isFunction(filterSearch)) {
                          return filterSearch(searchValue, getFilterData(node));
                        }
                        return searchValueMatched(normalizedSearchValue, node.title);
                      }
                    : undefined
                }
              />
            </div>
          </>
        );
      }

      const items = renderFilterItems({
        filters: column.filters || [],
        filterSearch,
        prefixCls,
        filteredKeys: new Set(selectedKeys),
        getKey,
        filterMultiple,
        searchValue,
        normalizedSearchValue,
      });

      const isEmpty = items.every((item) => item === null);

      return (
        <>
          <FilterSearch
            filterSearch={filterSearch}
            value={searchValue}
            onChange={onSearch}
            tablePrefixCls={tablePrefixCls}
            locale={locale}
          />
          {isEmpty ? (
            empty
          ) : (
            <Menu
              selectable
              multiple={filterMultiple}
              prefixCls={`${dropdownPrefixCls}-menu`}
              className={dropdownMenuClass}
              onSelect={onSelectKeys}
              onDeselect={onSelectKeys}
              selectedKeys={selectedKeys}
              getPopupContainer={getPopupContainer}
              openKeys={openKeys}
              onOpenChange={onOpenChange}
              items={items}
            />
          )}
        </>
      );
    };

    const getResetDisabled = () => {
      if (filterResetToDefaultFilteredValue) {
        return isEqual((defaultFilteredValue ?? []).map(getKey), selectedKeys, true);
      }
      return selectedKeys.length === 0;
    };

    dropdownContent = (
      <>
        {getFilterComponent()}
        <div className={`${prefixCls}-dropdown-btns`}>
          <Button type="link" size="small" disabled={getResetDisabled()} onClick={() => onReset()}>
            {locale.filterReset}
          </Button>
          <Button type="primary" size="small" onClick={onConfirm}>
            {locale.filterConfirm}
          </Button>
        </div>
      </>
    );
  }

  // We should not block customize Menu with additional props
  if (column.filterDropdown) {
    dropdownContent = <OverrideProvider selectable={undefined}>{dropdownContent}</OverrideProvider>;
  }

  dropdownContent = (
    <FilterDropdownMenuWrapper className={`${prefixCls}-dropdown`}>
      {dropdownContent}
    </FilterDropdownMenuWrapper>
  );

  const getDropdownTrigger = () => {
    const { disabled } = filterDropdownProps;
    let filterIcon: React.ReactNode;
    if (isFunction(column.filterIcon)) {
      filterIcon = column.filterIcon(filtered);
    } else if (column.filterIcon) {
      filterIcon = column.filterIcon;
    } else {
      filterIcon = <FilterFilled aria-hidden />;
    }

    const control = getTabbableFilterControl(filterIcon);
    if (control) {
      const setExpanded =
        (control.type === 'button' || control.type === 'a') &&
        control.props['aria-expanded'] === undefined;

      if (inMeasureRow) {
        // The hidden copy must not take focus or replace the visible control's ref.
        filterIcon = React.cloneElement(control, { tabIndex: -1, ref: null });
      } else if (disabled || setExpanded) {
        filterIcon = React.cloneElement(control, {
          ...(disabled && { tabIndex: -1 }),
          ...(setExpanded && { 'aria-expanded': mergedVisible }),
        });
      }
    }

    const buttonProps = control
      ? {}
      : {
          role: 'button',
          'aria-label': locale.filterTitle,
          'aria-disabled': inMeasureRow ? undefined : disabled,
          'aria-expanded': inMeasureRow ? undefined : mergedVisible,
          tabIndex: inMeasureRow || disabled ? -1 : 0,
        };

    return (
      <span
        {...buttonProps}
        className={clsx(`${prefixCls}-trigger`, { active: filtered })}
        onClick={(e) => {
          e.stopPropagation();
        }}
        onKeyDown={(e) => {
          if (!inMeasureRow && (e.key === 'Enter' || e.key === ' ')) {
            e.stopPropagation();
            if (control || e.target !== e.currentTarget) {
              return;
            }

            e.preventDefault();
            if (!disabled && !e.repeat) {
              onDropdownOpenChange(!mergedVisible, { source: 'trigger' });
            }
          }
        }}
      >
        {filterIcon}
      </span>
    );
  };

  const triggerNode = getDropdownTrigger();

  // MeasureRow：仅渲染静态 trigger，不渲染 Dropdown 实例
  if (inMeasureRow) {
    return (
      <div className={`${prefixCls}-column`}>
        <span className={`${tablePrefixCls}-column-title`}>{children}</span>
        {triggerNode}
      </div>
    );
  }

  const mergedDropdownProps = mergeProps(
    {
      trigger: ['click'],
      placement: direction === 'rtl' ? 'bottomLeft' : 'bottomRight',
      children: triggerNode,
      getPopupContainer,
    },
    {
      ...filterDropdownProps,
      rootClassName: clsx(rootClassName, filterDropdownProps.rootClassName),
      open: mergedVisible,
      onOpenChange: onDropdownOpenChange,
      popupRender: () => {
        const customRender =
          filterDropdownProps?.popupRender ?? filterDropdownProps?.dropdownRender;
        if (isFunction(customRender)) {
          return customRender(dropdownContent);
        }
        return dropdownContent;
      },
    },
  );

  return (
    <div className={`${prefixCls}-column`}>
      <span className={`${tablePrefixCls}-column-title`}>{children}</span>
      <Dropdown {...mergedDropdownProps} />
    </div>
  );
};

export default FilterDropdown;
