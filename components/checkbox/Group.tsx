import React from 'react';
import { isNonNullable, omit, useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import type { HTMLAriaDataAttributes } from '../_util/aria-data-attrs';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isNumber, isString } from '../_util/is';
import { ConfigContext } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import type { CheckboxChangeEvent } from './Checkbox';
import Checkbox from './Checkbox';
import type { CheckboxGroupContext } from './GroupContext';
import GroupContext from './GroupContext';
import useStyle from './style';

export interface CheckboxOptionType<T = any> {
  label: React.ReactNode;
  value: T;
  style?: React.CSSProperties;
  className?: string; // 👈 5.25.0+
  disabled?: boolean;
  title?: string;
  id?: string;
  onChange?: (e: CheckboxChangeEvent) => void;
  required?: boolean;
}

export interface AbstractCheckboxGroupProps<T = any> extends HTMLAriaDataAttributes {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  options?: (CheckboxOptionType<T> | string | number)[];
  disabled?: boolean;
  style?: React.CSSProperties;
}

export type CheckboxGroupSemanticType = {
  classNames?: {
    root?: string;
    item?: string;
    itemIcon?: string;
    itemLabel?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    item?: React.CSSProperties;
    itemIcon?: React.CSSProperties;
    itemLabel?: React.CSSProperties;
  };
};

export type CheckboxGroupSemanticAllType<T = any> = GenerateSemantic<
  CheckboxGroupSemanticType,
  CheckboxGroupProps<T>
>;

export interface CheckboxGroupProps<T = any> extends AbstractCheckboxGroupProps<T> {
  name?: string;
  defaultValue?: T[];
  value?: T[];
  onChange?: (checkedValue: T[]) => void;
  children?: React.ReactNode;
  classNames?: CheckboxGroupSemanticAllType<T>['classNamesAndFn'];
  styles?: CheckboxGroupSemanticAllType<T>['stylesAndFn'];
}

type InternalCheckboxValueType = string | number | boolean;

const CheckboxGroup = React.forwardRef(
  <T extends InternalCheckboxValueType = InternalCheckboxValueType>(
    props: CheckboxGroupProps<T>,
    ref: React.ForwardedRef<HTMLDivElement>,
  ) => {
    const {
      defaultValue,
      children,
      options = [],
      prefixCls: customizePrefixCls,
      className,
      rootClassName,
      classNames,
      styles,
      style,
      onChange,
      role = 'group',
      ...restProps
    } = props;
    const { getPrefixCls, direction } = React.useContext(ConfigContext);
    const contextDisabled = React.useContext(DisabledContext);
    const mergedDisabled = restProps.disabled ?? contextDisabled;

    const [value, setValue] = useControlledState<T[]>(defaultValue || [], restProps.value);
    const mergedValue = value || [];
    const registeredValues = React.useRef(new Map<T, number>());

    const memoizedOptions = React.useMemo(() => {
      return options
        .map((option) => {
          if (isString(option) || isNumber(option)) {
            return { label: option, value: option };
          }
          return option;
        })
        .filter(
          (item): item is CheckboxOptionType<T> => isNonNullable(item) && isNonNullable(item.value),
        );
    }, [options]);

    const cancelValue = (val: T) => {
      const count = registeredValues.current.get(val) ?? 0;
      if (count > 1) {
        registeredValues.current.set(val, count - 1);
      } else {
        registeredValues.current.delete(val);
      }
    };

    const registerValue: CheckboxGroupContext<T>['registerValue'] = (val) => {
      registeredValues.current.set(val, (registeredValues.current.get(val) ?? 0) + 1);
    };

    const toggleOption: CheckboxGroupContext<T>['toggleOption'] = (option) => {
      const optionIndex = mergedValue.indexOf(option.value);
      const newValue = [...mergedValue];
      if (optionIndex === -1) {
        newValue.push(option.value);
      } else {
        newValue.splice(optionIndex, 1);
      }
      setValue(newValue);
      if (!onChange) {
        return;
      }

      const checkedValues = newValue.filter((val) => registeredValues.current.has(val));
      if (memoizedOptions.length > 0 && checkedValues.length > 1) {
        const optionOrder = new Map<T, number>();
        for (const val of checkedValues) {
          optionOrder.set(val, -1);
        }

        // Stop once each checked value has its first matching option index.
        let remaining = optionOrder.size;
        for (let i = 0; i < memoizedOptions.length && remaining > 0; i += 1) {
          const { value: val } = memoizedOptions[i];
          if (optionOrder.get(val) === -1 && !Number.isNaN(val)) {
            optionOrder.set(val, i);
            remaining -= 1;
          }
        }
        checkedValues.sort((a, b) => optionOrder.get(a)! - optionOrder.get(b)!);
      }
      onChange(checkedValues);
    };

    const prefixCls = getPrefixCls('checkbox', customizePrefixCls);
    const groupPrefixCls = `${prefixCls}-group`;

    const rootCls = useCSSVarCls(prefixCls);
    const [hashId, cssVarCls] = useStyle(prefixCls, rootCls);

    const mergedProps: CheckboxGroupProps<T> = {
      ...props,
      options,
      value,
      disabled: mergedDisabled,
    };

    const styleRoot = useSemanticRootStyle(style);
    const [mergedClassNames, mergedStyles] = useMergeSemantic<
      CheckboxGroupSemanticAllType<T>['classNames'],
      CheckboxGroupSemanticAllType<T>['styles'],
      CheckboxGroupProps<T>
    >([classNames], [styles, styleRoot], {
      props: mergedProps,
    });

    const domProps = omit(restProps, ['value', 'disabled']);

    const childrenNode =
      memoizedOptions.length > 0
        ? memoizedOptions.map((option) => (
            <Checkbox
              prefixCls={prefixCls}
              key={`${typeof option.value}:${String(option.value)}`}
              disabled={'disabled' in option ? option.disabled : restProps.disabled}
              value={option.value}
              checked={mergedValue.includes(option.value)}
              onChange={option.onChange}
              className={clsx(`${groupPrefixCls}-item`, option.className)}
              style={option.style}
              title={option.title}
              id={option.id}
              required={option.required}
            >
              {option.label}
            </Checkbox>
          ))
        : children;

    const contextValue: CheckboxGroupContext<T> = {
      toggleOption,
      value: mergedValue,
      disabled: restProps.disabled,
      name: restProps.name,
      classNames: {
        root: mergedClassNames.item,
        icon: mergedClassNames.itemIcon,
        label: mergedClassNames.itemLabel,
      },
      styles: {
        root: mergedStyles.item,
        icon: mergedStyles.itemIcon,
        label: mergedStyles.itemLabel,
      },
      // https://github.com/ant-design/ant-design/issues/16376
      registerValue,
      cancelValue,
    };

    const classString = clsx(
      groupPrefixCls,
      {
        [`${groupPrefixCls}-rtl`]: direction === 'rtl',
      },
      className,
      rootClassName,
      mergedClassNames.root,
      cssVarCls,
      rootCls,
      hashId,
    );

    return (
      <div className={classString} style={mergedStyles.root} role={role} {...domProps} ref={ref}>
        <GroupContext.Provider value={contextValue}>{childrenNode}</GroupContext.Provider>
      </div>
    );
  },
);

export type { CheckboxGroupContext } from './GroupContext';

export { GroupContext };

export default CheckboxGroup as <T = any>(
  props: CheckboxGroupProps<T> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement;
