import * as React from 'react';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import { isReactRenderable, useId } from '@rc-component/util';
import { clsx } from 'clsx';

import type { KeyWiseTransferItem, TransferSemanticAllType } from '.';
import { isNumber } from '../_util/is';
import Checkbox from '../checkbox';
import { useLocale } from '../locale';
import defaultLocale from '../locale/en_US';

type ListItemProps<RecordType> = {
  prefixCls: string;
  classNames: NonNullable<TransferSemanticAllType['classNames']>;
  styles: NonNullable<TransferSemanticAllType['styles']>;
  renderedText?: string | number;
  renderedEl: React.ReactNode;
  disabled?: boolean;
  checked?: boolean;
  onClick: (item: RecordType, e: React.MouseEvent<HTMLLIElement, MouseEvent>) => void;
  onRemove?: (item: RecordType) => void;
  item: RecordType;
  showRemove?: boolean;
  removeLabel?: string;
};

const ListItem = <RecordType extends KeyWiseTransferItem>(props: ListItemProps<RecordType>) => {
  const {
    prefixCls,
    classNames,
    styles,
    renderedText,
    renderedEl,
    item,
    checked,
    disabled,
    onClick,
    onRemove,
    showRemove,
    removeLabel,
  } = props;
  const mergedDisabled = disabled || item?.disabled;
  const classes = clsx(`${prefixCls}-content-item`, classNames.item, {
    [`${prefixCls}-content-item-disabled`]: mergedDisabled,
    [`${prefixCls}-content-item-checked`]: checked && !mergedDisabled,
  });

  let title: string | undefined;
  if (typeof renderedText === 'string' || isNumber(renderedText)) {
    title = String(renderedText);
  }

  const [contextLocale] = useLocale('Transfer', defaultLocale.Transfer);
  const id = useId();
  const labelId = !showRemove && isReactRenderable(renderedEl) ? id : undefined;

  const liProps: React.HTMLAttributes<HTMLLIElement> = {
    className: classes,
    style: styles.item,
    title,
  };

  const labelNode = (
    <span
      id={labelId}
      className={clsx(`${prefixCls}-content-item-text`, classNames.itemContent)}
      style={styles.itemContent}
    >
      {renderedEl}
    </span>
  );

  if (showRemove) {
    return (
      <li {...liProps}>
        {labelNode}
        <button
          type="button"
          disabled={mergedDisabled}
          className={`${prefixCls}-content-item-remove`}
          aria-label={removeLabel ?? contextLocale?.remove}
          onClick={() => onRemove?.(item)}
        >
          <DeleteOutlined />
        </button>
      </li>
    );
  }

  // Default click to select
  liProps.onClick = mergedDisabled ? undefined : (event) => onClick(item, event);

  return (
    <li {...liProps}>
      <Checkbox
        skipGroup
        aria-labelledby={labelId}
        className={clsx(`${prefixCls}-checkbox`, classNames.itemIcon)}
        style={styles.itemIcon}
        checked={checked}
        disabled={mergedDisabled}
      />
      {labelNode}
    </li>
  );
};

export default React.memo(ListItem);
