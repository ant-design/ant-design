import * as React from 'react';
import type {
  BaseOptionType,
  DefaultOptionType,
  FieldNames,
  CascaderProps as RcCascaderProps,
  SearchConfig,
} from '@rc-component/cascader';
import RcCascader from '@rc-component/cascader';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { useAllowClear, useZIndex } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isNumber, isPlainObject, isString } from '../_util/is';
import type { SelectCommonPlacement } from '../_util/motion';
import { getTransitionName } from '../_util/motion';
import genPurePanel from '../_util/PurePanel';
import type { InputStatus } from '../_util/statusUtils';
import { getMergedStatus, getStatusClassNames } from '../_util/statusUtils';
import { devUseWarning } from '../_util/warning';
import type { Variant } from '../config-provider';
import { ConfigContext, useComponentConfig } from '../config-provider/context';
import DefaultRenderEmpty from '../config-provider/defaultRenderEmpty';
import DisabledContext from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import { FormItemInputContext } from '../form/context';
import useVariant from '../form/hooks/useVariants';
import { useLocale } from '../locale';
import type { SelectSemanticType } from '../select';
import mergedBuiltinPlacements from '../select/mergedBuiltinPlacements';
import useSelectStyle from '../select/style';
import useSelectIcons from '../select/useIcons';
import usePopupRender from '../select/usePopupRender';
import useShowArrow from '../select/useShowArrow';
import { useCompactItemContext } from '../space/CompactContext';
import useBase from './hooks/useBase';
import useCheckable from './hooks/useCheckable';
import useIcons from './hooks/useIcons';
import CascaderPanel from './Panel';
import useStyle from './style';

// Align the design since we use `@rc-component/select` in root. This help:
// - List search content will show all content
// - Hover opacity style
// - Search filter match case

export type { BaseOptionType, DefaultOptionType };

export type FieldNamesType = FieldNames;

export type FilledFieldNamesType = Required<FieldNamesType>;

export type CascaderSemanticType = {
  classNames?: {
    root?: string;
    prefix?: string;
    suffix?: string;
    input?: string;
    placeholder?: string;
    content?: string;
    item?: string;
    itemContent?: string;
    itemRemove?: string;
    clear?: string;
    popup?: NonNullable<SelectSemanticType['classNames']>['popup'];
  };
  styles?: {
    root?: React.CSSProperties;
    prefix?: React.CSSProperties;
    suffix?: React.CSSProperties;
    input?: React.CSSProperties;
    placeholder?: React.CSSProperties;
    content?: React.CSSProperties;
    item?: React.CSSProperties;
    itemContent?: React.CSSProperties;
    itemRemove?: React.CSSProperties;
    clear?: React.CSSProperties;
    popup?: NonNullable<SelectSemanticType['styles']>['popup'];
  };
};

export type CascaderSemanticAllType = GenerateSemantic<CascaderSemanticType, CascaderProps>;

const { SHOW_CHILD, SHOW_PARENT } = RcCascader;

const highlightKeyword = (str: string, lowerKeyword: string, prefixCls?: string) => {
  const cells = str
    .toLowerCase()
    .split(lowerKeyword)
    .reduce<string[]>(
      (list, cur, index) => (index === 0 ? [cur] : [...list, lowerKeyword, cur]),
      [],
    );
  const fillCells: React.ReactNode[] = [];
  let start = 0;

  cells.forEach((cell, index) => {
    const end = start + cell.length;
    let originWorld: React.ReactNode = str.slice(start, end);
    start = end;

    if (index % 2 === 1) {
      originWorld = (
        // eslint-disable-next-line react/no-array-index-key
        <span className={`${prefixCls}-menu-item-keyword`} key={`separator-${index}`}>
          {originWorld}
        </span>
      );
    }

    fillCells.push(originWorld);
  });

  return fillCells;
};

const defaultSearchRender: SearchConfig['render'] = (inputValue, path, prefixCls, fieldNames) => {
  const optionList: React.ReactNode[] = [];

  // We do lower here to save perf
  const lower = inputValue.toLowerCase();

  path.forEach((node, index) => {
    if (index !== 0) {
      optionList.push(' / ');
    }

    let label = node[fieldNames.label!];
    if (isString(label) || isNumber(label)) {
      label = highlightKeyword(String(label), lower, prefixCls);
    }

    optionList.push(label);
  });
  return optionList;
};

export type MultipleObject = { checkStrictly?: boolean };

export interface CascaderProps<
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
  Multiple extends boolean | MultipleObject = boolean | MultipleObject,
> extends Omit<
    RcCascaderProps<OptionType, ValueField, Extract<boolean, Multiple>>,
    'checkable' | 'classNames' | 'styles' | 'popupRender'
  > {
  multiple?: Multiple;
  size?: SizeType;
  /**
   * @deprecated `showArrow` is deprecated which will be removed in next major version. It will be a
   *   default behavior, you can hide it by setting `suffix` to null.
   */
  showArrow?: boolean;
  disabled?: boolean;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  placement?: SelectCommonPlacement;
  /** @since 6.7.0 */
  suffix?: RcCascaderProps<OptionType, ValueField, Extract<boolean, Multiple>>['suffix'];
  /** @deprecated Please use `suffix` instead. */
  suffixIcon?: React.ReactNode;
  showSearch?:
    | boolean
    | (SearchConfig<OptionType, keyof OptionType> & { searchIcon?: React.ReactNode });
  options?: OptionType[];
  status?: InputStatus;

  rootClassName?: string;
  /** @deprecated Please use `classNames.popup.root` instead */
  popupClassName?: string;
  /** @deprecated Please use `classNames.popup.root` instead */
  dropdownClassName?: string;
  /** @deprecated Please use `styles.popup.root` instead */
  dropdownStyle?: React.CSSProperties;
  /** @deprecated Please use `popupRender` instead */
  dropdownRender?: (menu: React.ReactElement) => React.ReactNode;
  popupRender?: (menu: React.ReactElement) => React.ReactNode;
  /** @deprecated Please use `styles.popup.listItem` instead */
  dropdownMenuColumnStyle?: React.CSSProperties;
  /** @deprecated Please use `styles.popup.listItem` instead */
  popupMenuColumnStyle?: React.CSSProperties;
  /** @deprecated Please use `onOpenChange` instead */
  onDropdownVisibleChange?: (visible: boolean) => void;
  /** @deprecated Please use `onOpenChange` instead */
  onPopupVisibleChange?: (visible: boolean) => void;
  onOpenChange?: (open: boolean) => void;
  /**
   * @since 5.13.0
   * @default "outlined"
   */
  variant?: Variant;
  classNames?: CascaderSemanticAllType['classNamesAndFn'];
  styles?: CascaderSemanticAllType['stylesAndFn'];
}

export type CascaderAutoProps<
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
> =
  | (CascaderProps<OptionType, ValueField> & { multiple?: false })
  | (CascaderProps<OptionType, ValueField, true> & { multiple: true })
  | (Omit<CascaderProps<OptionType, ValueField, true>, 'multiple'> & { multiple: MultipleObject });

export interface CascaderRef {
  focus: () => void;
  blur: () => void;
}

const Cascader = React.forwardRef<CascaderRef, CascaderProps<any>>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    size: customizeSize,
    disabled: customDisabled,
    className,
    rootClassName,
    multiple,
    bordered = true,
    transitionName,
    choiceTransitionName = '',
    popupClassName,
    expandIcon,
    placement,
    showSearch,
    allowClear,
    notFoundContent,
    direction,
    getPopupContainer,
    status: customStatus,
    showArrow,
    builtinPlacements,
    style,
    variant: customVariant,
    dropdownClassName,
    dropdownRender,
    onDropdownVisibleChange,
    onPopupVisibleChange,
    dropdownMenuColumnStyle,
    popupRender,
    dropdownStyle,
    popupMenuColumnStyle,
    onOpenChange,
    styles,
    classNames,
    loadingIcon,
    clearIcon,
    removeIcon,
    checkStrictly: topCheckStrictly,
    suffix: customSuffix,
    suffixIcon: customSuffixIcon,
    ...restProps
  } = props;

  // =================== Multiple ====================
  const multipleObj = isPlainObject(multiple) ? (multiple as MultipleObject) : undefined;
  const mergedMultiple = !!multiple;
  // Explicit `multiple.checkStrictly` takes priority (including `false`),
  // falling back to the legacy top-level `checkStrictly` for compatibility.
  const checkStrictly = multipleObj?.checkStrictly ?? topCheckStrictly;
  const [locale] = useLocale('global');

  const {
    getPrefixCls,
    getPopupContainer: getContextPopupContainer,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
    expandIcon: contextExpandIcon,
    loadingIcon: contextLoadingIcon,
    clearIcon: contextClearIcon,
    allowClear: contextAllowClear,
    removeIcon: contextRemoveIcon,
    suffix: contextSuffix,
    suffixIcon: contextSuffixIcon,
    searchIcon: contextSearchIcon,
  } = useComponentConfig('cascader');

  const { popupOverflow } = React.useContext(ConfigContext);

  // =================== Form =====================
  const {
    status: contextStatus,
    hasFeedback,
    isFormItemInput,
    feedbackIcon,
  } = React.useContext(FormItemInputContext);
  const mergedStatus = getMergedStatus(contextStatus, customStatus);

  // =================== Warning =====================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Cascader');

    // v5 deprecated dropdown api
    const deprecatedProps = {
      dropdownClassName: 'classNames.popup.root',
      dropdownStyle: 'styles.popup.root',
      dropdownRender: 'popupRender',
      dropdownMenuColumnStyle: 'styles.popup.listItem',
      popupMenuColumnStyle: 'styles.popup.listItem',
      onDropdownVisibleChange: 'onOpenChange',
      onPopupVisibleChange: 'onOpenChange',
      bordered: 'variant',
      suffixIcon: 'suffix',
    };

    Object.entries(deprecatedProps).forEach(([oldProp, newProp]) => {
      warning.deprecated(!(oldProp in props), oldProp, newProp);
    });

    warning(
      !('showArrow' in props),
      'deprecated',
      '`showArrow` is deprecated which will be removed in next major version. It will be a default behavior, you can hide it by setting `suffix` to null.',
    );

    // `showCheckedStrategy` is ignored when `checkStrictly` is enabled
    warning(
      !(checkStrictly && 'showCheckedStrategy' in props),
      'usage',
      '`showCheckedStrategy` is ignored when `checkStrictly` is enabled.',
    );
  }

  // ==================== Prefix =====================
  const [prefixCls, cascaderPrefixCls, mergedDirection, renderEmpty] = useBase(
    customizePrefixCls,
    direction,
  );
  const isRtl = mergedDirection === 'rtl';

  const rootPrefixCls = getPrefixCls();

  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useSelectStyle(prefixCls, rootCls);
  const cascaderRootCls = useCSSVarCls(cascaderPrefixCls);
  useStyle(cascaderPrefixCls, cascaderRootCls);

  const { compactSize, compactItemClassnames } = useCompactItemContext(prefixCls, direction);

  const [variant, enableVariantCls] = useVariant('cascader', customVariant, bordered);

  // =================== No Found ====================
  const mergedNotFoundContent =
    notFoundContent !== undefined
      ? notFoundContent
      : renderEmpty?.('Cascader') || <DefaultRenderEmpty componentName="Cascader" />;

  const mergedPopupRender = usePopupRender(popupRender || dropdownRender);

  const mergedPopupMenuColumnStyle = popupMenuColumnStyle || dropdownMenuColumnStyle;

  const mergedOnOpenChange = onOpenChange || onPopupVisibleChange || onDropdownVisibleChange;

  // ==================== Search =====================
  const mergedShowSearch = React.useMemo(() => {
    if (!showSearch) {
      return showSearch;
    }

    let searchConfig: SearchConfig = {
      render: defaultSearchRender,
    };

    if (isPlainObject(showSearch)) {
      searchConfig = { ...searchConfig, ...showSearch };
    }

    return searchConfig;
  }, [showSearch]);

  // ===================== Size ======================
  const mergedSize = useSize((ctx) => customizeSize ?? compactSize ?? ctx);

  // ===================== Disabled =====================
  const disabled = React.useContext(DisabledContext);
  const mergedDisabled = customDisabled ?? disabled;

  // ===================== Icon ======================
  const { expandIcon: mergedExpandIcon, loadingIcon: mergedLoadingIcon } = useIcons({
    contextExpandIcon,
    contextLoadingIcon,
    expandIcon,
    loadingIcon,
    isRtl,
  });

  // =================== Multiple ====================
  const checkable = useCheckable(cascaderPrefixCls, mergedMultiple);

  // ===================== Icons =====================
  const mergedCustomSuffix = customSuffix !== undefined ? customSuffix : customSuffixIcon;
  const showSuffix = useShowArrow(mergedCustomSuffix, showArrow);
  const { suffix: mergedSuffix, removeIcon: mergedRemoveIcon } = useSelectIcons({
    ...props,
    removeIcon,
    contextRemoveIcon,
    loadingIcon: mergedLoadingIcon,
    suffix: mergedCustomSuffix,
    contextSuffix: contextSuffix !== undefined ? contextSuffix : contextSuffixIcon,
    searchIcon: isPlainObject(showSearch) ? showSearch.searchIcon : undefined,
    contextSearchIcon,
    hasFeedback,
    feedbackIcon,
    showSuffix,
    multiple: mergedMultiple,
    prefixCls,
  });

  // ===================== Placement =====================
  const memoPlacement = React.useMemo<SelectCommonPlacement>(() => {
    if (placement !== undefined) {
      return placement;
    }
    return isRtl ? 'bottomRight' : 'bottomLeft';
  }, [placement, isRtl]);

  const mergedAllowClear = useAllowClear({
    allowClear,
    contextAllowClear,
    defaultAllowClear: true,
    clearIcon,
    contextClearIcon,
    defaultLabel: locale.clear,
    componentName: 'Cascader',
  });

  // =========== Merged Props for Semantic ==========
  const mergedProps: CascaderProps<any> = {
    ...props,
    variant,
    size: mergedSize,
    status: mergedStatus,
    disabled: mergedDisabled,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    CascaderSemanticAllType['classNames'],
    CascaderSemanticAllType['styles'],
    CascaderProps
  >(
    [contextClassNames, classNames],
    [contextStyles, contextStyleRoot, styles, styleRoot],
    { props: mergedProps as CascaderProps },
    {
      popup: {
        _default: 'root',
      },
    },
  );

  // =================== Dropdown ====================
  const mergedPopupStyle = { ...mergedStyles.popup.root, ...dropdownStyle };

  // ============================ zIndex ============================
  const [zIndex] = useZIndex('SelectLike', mergedPopupStyle?.zIndex as number);

  const mergedPopupClassName = clsx(
    popupClassName || dropdownClassName,
    `${cascaderPrefixCls}-dropdown`,
    {
      [`${cascaderPrefixCls}-dropdown-rtl`]: mergedDirection === 'rtl',
    },
    rootClassName,
    rootCls,
    mergedClassNames.popup.root,
    cascaderRootCls,
    hashId,
    cssVarCls,
  );

  // ==================== Render =====================
  return (
    <RcCascader
      prefixCls={prefixCls}
      className={clsx(
        !customizePrefixCls && cascaderPrefixCls,
        {
          [`${prefixCls}-lg`]: mergedSize === 'large',
          [`${prefixCls}-sm`]: mergedSize === 'small',
          [`${prefixCls}-rtl`]: isRtl,
          [`${prefixCls}-${variant}`]: enableVariantCls,
          [`${prefixCls}-in-form-item`]: isFormItemInput,
        },
        getStatusClassNames(prefixCls, mergedStatus, hasFeedback),
        compactItemClassnames,
        contextClassName,
        className,
        rootClassName,
        mergedClassNames.root,
        rootCls,
        cascaderRootCls,
        hashId,
        cssVarCls,
      )}
      disabled={mergedDisabled}
      style={mergedStyles.root}
      classNames={mergedClassNames}
      styles={mergedStyles}
      {...(restProps as any)}
      builtinPlacements={mergedBuiltinPlacements(builtinPlacements, popupOverflow)}
      direction={mergedDirection}
      placement={memoPlacement}
      notFoundContent={mergedNotFoundContent}
      allowClear={mergedAllowClear}
      showSearch={mergedShowSearch}
      expandIcon={mergedExpandIcon}
      suffix={mergedSuffix}
      removeIcon={mergedRemoveIcon}
      loadingIcon={mergedLoadingIcon}
      checkable={checkable}
      checkStrictly={checkStrictly || undefined}
      popupClassName={mergedPopupClassName}
      popupPrefixCls={customizePrefixCls || cascaderPrefixCls}
      popupStyle={{ ...mergedPopupStyle, zIndex }}
      popupRender={mergedPopupRender}
      popupMenuColumnStyle={mergedPopupMenuColumnStyle}
      onPopupVisibleChange={mergedOnOpenChange}
      choiceTransitionName={getTransitionName(rootPrefixCls, '', choiceTransitionName)}
      transitionName={getTransitionName(rootPrefixCls, 'slide-up', transitionName)}
      getPopupContainer={getPopupContainer || getContextPopupContainer}
      ref={ref}
    />
  );
}) as unknown as (<
  OptionType extends DefaultOptionType = DefaultOptionType,
  ValueField extends keyof OptionType = keyof OptionType,
>(
  props: React.PropsWithChildren<CascaderAutoProps<OptionType, ValueField>> &
    React.RefAttributes<CascaderRef>,
) => React.ReactElement) & {
  displayName: string;
  SHOW_PARENT: typeof SHOW_PARENT;
  SHOW_CHILD: typeof SHOW_CHILD;
  Panel: typeof CascaderPanel;
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
};
if (process.env.NODE_ENV !== 'production') {
  Cascader.displayName = 'Cascader';
}

// We don't care debug panel
/* istanbul ignore next */
const PurePanel = genPurePanel(Cascader, 'popupAlign', (props: any) => omit(props, ['visible']));

Cascader.SHOW_PARENT = SHOW_PARENT;
Cascader.SHOW_CHILD = SHOW_CHILD;
Cascader.Panel = CascaderPanel;
Cascader._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

export default Cascader;
