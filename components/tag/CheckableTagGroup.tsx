import React, { useImperativeHandle, useMemo } from 'react';
import type { ReactNode } from 'react';
import { isNonNullable, pickAttrs, useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isPlainObject } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import CheckableTag from './CheckableTag';
import useStyle from './style';

export type CheckableTagOption<CheckableTagValue> = {
  value: CheckableTagValue;
  label: ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

interface CheckableTagGroupSingleProps<CheckableTagValue> {
  multiple?: false;
  value?: CheckableTagValue | null;
  defaultValue?: CheckableTagValue | null;
  onChange?: (value: CheckableTagValue | null) => void;
}

interface CheckableTagGroupMultipleProps<CheckableTagValue> {
  multiple: true;
  value?: CheckableTagValue[];
  defaultValue?: CheckableTagValue[];
  onChange?: (value: CheckableTagValue[]) => void;
}

export type CheckableTagGroupSemanticType = {
  classNames?: {
    root?: string;
    item?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    item?: React.CSSProperties;
  };
};

export type CheckableTagGroupSemanticAllType = GenerateSemantic<
  CheckableTagGroupSemanticType,
  CheckableTagGroupBaseProps<any>
>;

type CheckableTagGroupBaseProps<CheckableTagValue> = {
  // style
  prefixCls?: string;
  rootClassName?: string;
  options?: (CheckableTagOption<CheckableTagValue> | CheckableTagValue)[];
  disabled?: boolean;
} & (
  | CheckableTagGroupSingleProps<CheckableTagValue>
  | CheckableTagGroupMultipleProps<CheckableTagValue>
) &
  Pick<React.HTMLAttributes<HTMLDivElement>, 'className' | 'style' | 'id' | 'role'> & {
    [key: `data-${string}`]: any;
    [key: `aria-${string}`]: any;
  };

export type CheckableTagGroupProps<CheckableTagValue = any> =
  CheckableTagGroupBaseProps<CheckableTagValue> & {
    classNames?: CheckableTagGroupSemanticAllType['classNamesAndFn'];
    styles?: CheckableTagGroupSemanticAllType['stylesAndFn'];
  };

export interface CheckableTagGroupRef {
  nativeElement: HTMLDivElement;
}

type CheckableTagValue = string | number;

const CheckableTagGroup = React.forwardRef<
  CheckableTagGroupRef,
  CheckableTagGroupProps<CheckableTagValue>
>((props, ref) => {
  const {
    id,
    prefixCls: customizePrefixCls,
    rootClassName,
    className,
    style,
    classNames,
    styles,

    disabled: customDisabled,
    options,
    value,
    defaultValue,
    onChange,
    multiple,

    ...restProps
  } = props;

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('tag');

  const prefixCls = getPrefixCls('tag', customizePrefixCls);
  const groupPrefixCls = `${prefixCls}-checkable-group`;

  // =============================== Warning ===============================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Tag.CheckableTagGroup');

    warning(
      !multiple || value === undefined || value === null || Array.isArray(value),
      'usage',
      '`value` should be an array when `multiple` is true.',
    );
  }

  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls, rootCls);

  // ===================== Disabled =====================
  const disabled = React.useContext(DisabledContext);
  const mergedDisabled = customDisabled ?? disabled;

  // =========== Merged Props for Semantic ==========
  const mergedProps: CheckableTagGroupBaseProps<CheckableTagValue> = {
    ...props,
    disabled: mergedDisabled,
  };

  // ====================== Styles ======================
  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    CheckableTagGroupSemanticAllType['classNames'],
    CheckableTagGroupSemanticAllType['styles'],
    CheckableTagGroupBaseProps<CheckableTagValue>
  >(
    [contextClassNames as CheckableTagGroupProps['classNames'], classNames],
    [contextStyles as CheckableTagGroupProps['styles'], contextStyleRoot, styles, styleRoot],
    {
      props: mergedProps,
    },
  );

  // =============================== Option ===============================
  const parsedOptions = useMemo(() => {
    if (!Array.isArray(options)) {
      return [];
    }
    return options.map((option) => {
      if (isPlainObject(option)) {
        return option;
      }
      return { value: option, label: option };
    });
  }, [options]);

  // =============================== Values ===============================
  const [mergedValue, setMergedValue] = useControlledState(defaultValue, value);
  let valueList: CheckableTagValue[] = [];
  if (Array.isArray(mergedValue)) {
    valueList = mergedValue;
  } else if (isNonNullable(mergedValue)) {
    valueList = [mergedValue];
  }

  const handleChange = (checked: boolean, option: CheckableTagOption<CheckableTagValue>) => {
    let newValue: CheckableTagValue | CheckableTagValue[] | null = null;

    if (multiple) {
      newValue = checked
        ? [...valueList, option.value]
        : valueList.filter((item) => item !== option.value);
    } else {
      newValue = checked ? option.value : null;
    }

    setMergedValue(newValue);
    onChange?.(newValue as any); // TS not support generic type in function call
  };

  // ================================ Refs ================================
  const divRef = React.useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    nativeElement: divRef.current!,
  }));

  // ================================ ARIA ================================
  const ariaProps = pickAttrs(restProps, {
    aria: true,
    data: true,
  });

  // =============================== Render ===============================
  return (
    <div
      {...ariaProps}
      className={clsx(
        groupPrefixCls,
        contextClassName,
        rootClassName,
        {
          [`${groupPrefixCls}-disabled`]: mergedDisabled,
          [`${groupPrefixCls}-rtl`]: direction === 'rtl',
        },
        hashId,
        cssVarCls,
        className,
        mergedClassNames.root,
      )}
      style={mergedStyles.root}
      id={id}
      ref={divRef}
    >
      {parsedOptions.map((option) => (
        <CheckableTag
          key={`${typeof option.value}:${option.value}`}
          className={clsx(`${groupPrefixCls}-item`, mergedClassNames.item, option.className)}
          style={{ ...mergedStyles.item, ...option.style }}
          checked={multiple ? valueList.includes(option.value) : valueList[0] === option.value}
          onChange={(checked) => handleChange(checked, option)}
          disabled={mergedDisabled}
        >
          {option.label}
        </CheckableTag>
      ))}
    </div>
  );
}) as (<CheckableTagValue extends string | number>(
  props: CheckableTagGroupProps<CheckableTagValue> & { ref?: React.Ref<CheckableTagGroupRef> },
) => React.ReactElement<any>) & { displayName?: string };

if (process.env.NODE_ENV !== 'production') {
  CheckableTagGroup.displayName = 'CheckableTagGroup';
}

export default CheckableTagGroup;
