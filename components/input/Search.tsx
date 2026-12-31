import * as React from 'react';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import { composeRef, omit, pickAttrs } from '@rc-component/util';
import { clsx } from 'clsx';

import fallbackProp from '../_util/fallbackProp';
import {
  mergeClassNames,
  mergeStyles,
  resolveStyleOrClass,
  useMergeSemantic,
  useSemanticRootStyle,
} from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { cloneElement } from '../_util/reactNode';
import Button from '../button/Button';
import type { ButtonProps, ButtonSemanticType } from '../button/Button';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import useSize from '../config-provider/hooks/useSize';
import useVariant from '../form/hooks/useVariants';
import Compact, { useCompactItemContext } from '../space/Compact';
import type { InputProps, InputRef } from './Input';
import Input from './Input';
import useStyle from './style/search';

export type InputSearchSemanticType = {
  classNames?: {
    root?: string;
    input?: string;
    prefix?: string;
    suffix?: string;
    clear?: string;
    count?: string;
    button?: ButtonSemanticType['classNames'];
  };
  styles?: {
    root?: React.CSSProperties;
    input?: React.CSSProperties;
    prefix?: React.CSSProperties;
    suffix?: React.CSSProperties;
    clear?: React.CSSProperties;
    count?: React.CSSProperties;
    button?: ButtonSemanticType['styles'];
  };
};

export type InputSearchSemanticAllType = GenerateSemantic<InputSearchSemanticType, SearchProps>;

export interface SearchProps extends InputProps {
  inputPrefixCls?: string;
  onSearch?: (
    value: string,
    event?:
      | React.ChangeEvent<HTMLInputElement>
      | React.MouseEvent<HTMLElement>
      | React.KeyboardEvent<HTMLInputElement>,
    info?: {
      source?: 'clear' | 'input';
    },
  ) => void;
  searchIcon?: React.ReactNode;
  enterButton?: React.ReactNode;
  enterButtonProps?: ButtonProps;
  loading?: boolean;
  onPressEnter?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  classNames?: InputSearchSemanticAllType['classNamesAndFn'];
  styles?: InputSearchSemanticAllType['stylesAndFn'];
}

const Search = React.forwardRef<InputRef, SearchProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    inputPrefixCls: customizeInputPrefixCls,
    className,
    rootClassName,
    size: customizeSize,
    style,
    enterButton = false,
    enterButtonProps: customizeEnterButtonProps,
    searchIcon: customizeSearchIcon,
    addonAfter,
    loading,
    disabled,
    onSearch: customOnSearch,
    onChange: customOnChange,
    onCompositionStart,
    onCompositionEnd,
    variant: customizeVariant,
    onPressEnter: customOnPressEnter,
    classNames,
    styles,
    hidden,
    ...restProps
  } = props;

  const {
    direction,
    getPrefixCls,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
    searchIcon: contextSearchIcon,
  } = useComponentConfig('inputSearch');

  const contextDisabled = React.useContext(DisabledContext);
  const mergedDisabled = disabled ?? contextDisabled;
  const [mergedVariant, , isVariantConfigured] = useVariant(
    'inputSearch',
    customizeVariant,
    props.bordered,
  );
  const variant = isVariantConfigured ? mergedVariant : undefined;
  const [inputVariant] = useVariant('inputSearch', customizeVariant, props.bordered, 'input');

  const prefixCls = getPrefixCls('input-search', customizePrefixCls);
  const { compactSize } = useCompactItemContext(prefixCls, direction);

  const size = useSize((ctx) => customizeSize ?? compactSize ?? ctx);

  const mergedProps: SearchProps = {
    ...props,
    enterButton,
    variant,
    size,
    disabled: mergedDisabled,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    InputSearchSemanticAllType['classNames'],
    InputSearchSemanticAllType['styles'],
    SearchProps
  >(
    [contextClassNames, classNames],
    [contextStyles, contextStyleRoot, styles, styleRoot],
    { props: mergedProps },
    {
      button: {
        _default: 'root',
      },
    },
  );

  const composedRef = React.useRef<boolean>(false);

  const inputPrefixCls = getPrefixCls('input', customizeInputPrefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls);

  const inputRef = React.useRef<InputRef>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e?.target && e.type === 'click' && customOnSearch) {
      customOnSearch((e as React.ChangeEvent<HTMLInputElement>).target.value, e, {
        source: 'clear',
      });
    }
    customOnChange?.(e);
  };

  const onMouseDown: React.MouseEventHandler<HTMLElement> = (e) => {
    if (document.activeElement === inputRef.current?.input) {
      e.preventDefault();
    }
  };

  const onSearch = (e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLInputElement>) => {
    if (customOnSearch) {
      customOnSearch(inputRef.current?.input?.value!, e, {
        source: 'input',
      });
    }
  };

  const onPressEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (composedRef.current || loading) {
      return;
    }
    customOnPressEnter?.(e);
    onSearch(e);
  };

  const searchIcon =
    typeof enterButton === 'boolean'
      ? fallbackProp(customizeSearchIcon, contextSearchIcon, <SearchOutlined />)
      : null;
  const btnPrefixCls = `${prefixCls}-btn`;
  const btnClassName = clsx(btnPrefixCls, {
    [`${btnPrefixCls}-${variant}`]: variant,
  });

  let button: React.ReactNode;
  const enterButtonAsElement = (enterButton || {}) as React.ReactElement;
  const isAntdButton =
    enterButtonAsElement.type && (enterButtonAsElement.type as typeof Button).__ANT_BUTTON === true;
  if (isAntdButton || enterButtonAsElement.type === 'button') {
    const enterButtonProps = enterButtonAsElement.props as Pick<
      ButtonProps,
      'className' | 'disabled' | 'loading' | 'onMouseDown'
    >;

    button = cloneElement(enterButtonAsElement, {
      disabled: mergedDisabled || enterButtonProps.disabled || (!isAntdButton && loading),
      onMouseDown: (e: React.MouseEvent<HTMLElement>) => {
        enterButtonProps.onMouseDown?.(e);
        onMouseDown(e);
      },
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        (
          enterButtonAsElement as React.ReactElement<{
            onClick?: React.MouseEventHandler<HTMLButtonElement>;
          }>
        )?.props?.onClick?.(e);
        onSearch(e);
      },
      key: 'enterButton',
      ...(isAntdButton
        ? {
            className: clsx(btnClassName, enterButtonProps.className),
            loading: loading || enterButtonProps.loading,
            size,
          }
        : {}),
    });
  } else {
    const {
      className: enterButtonClassName,
      disabled: enterButtonDisabled,
      loading: enterButtonLoading,
      onClick: enterButtonOnClick,
      onMouseDown: enterButtonOnMouseDown,
      classNames: enterButtonClassNames,
      styles: enterButtonStyles,
      ...restEnterButtonProps
    } = customizeEnterButtonProps || {};

    // Button prioritizes a color and variant pair over type and danger.
    const defaultButtonProps: ButtonProps = {};
    if (!restEnterButtonProps.type && !restEnterButtonProps.danger) {
      defaultButtonProps.color = enterButton ? 'primary' : 'default';
      if (variant === 'borderless' || variant === 'filled' || variant === 'underlined') {
        defaultButtonProps.variant = 'text';
      } else if (enterButton) {
        defaultButtonProps.variant = 'solid';
      }
    }

    button = (
      <Button
        className={clsx(btnClassName, enterButtonClassName)}
        size={size}
        disabled={enterButtonDisabled || mergedDisabled}
        key="enterButton"
        onMouseDown={(e) => {
          onMouseDown(e);
          enterButtonOnMouseDown?.(e);
        }}
        onClick={(e) => {
          enterButtonOnClick?.(e);
          onSearch(e);
        }}
        loading={loading || enterButtonLoading}
        icon={searchIcon}
        {...defaultButtonProps}
        {...restEnterButtonProps}
        classNames={(info) =>
          mergeClassNames(
            {},
            mergedClassNames.button,
            resolveStyleOrClass(enterButtonClassNames, info),
          )
        }
        styles={(info) =>
          mergeStyles(mergedStyles.button, resolveStyleOrClass(enterButtonStyles, info))
        }
      >
        {enterButton}
      </Button>
    );
  }

  if (addonAfter) {
    button = [button, cloneElement(addonAfter, { key: 'addonAfter' })];
  }

  const mergedClassName = clsx(
    prefixCls,
    cssVarCls,
    {
      [`${prefixCls}-rtl`]: direction === 'rtl',
      [`${prefixCls}-${size}`]: !!size,
      [`${prefixCls}-with-button`]: !!enterButton,
    },
    className,
    rootClassName,
    contextClassName,
    hashId,
    mergedClassNames.root,
  );

  const handleOnCompositionStart: React.CompositionEventHandler<HTMLInputElement> = (e) => {
    composedRef.current = true;
    onCompositionStart?.(e);
  };

  const handleOnCompositionEnd: React.CompositionEventHandler<HTMLInputElement> = (e) => {
    composedRef.current = false;
    onCompositionEnd?.(e);
  };

  // ========================== Render ==========================
  // >>> Root Props
  const rootProps = pickAttrs(restProps, {
    data: true,
  });

  const inputProps: InputProps = omit(
    {
      ...restProps,
      classNames: omit(mergedClassNames, ['button', 'root']),
      styles: omit(mergedStyles, ['button', 'root']),
      prefixCls: inputPrefixCls,
      type: 'search',
      size,
      variant: inputVariant,
      onPressEnter,
      onCompositionStart: handleOnCompositionStart,
      onCompositionEnd: handleOnCompositionEnd,
      onChange,
      disabled,
    },
    Object.keys(rootProps) as Array<keyof typeof rootProps>,
  );

  return (
    <Compact className={mergedClassName} style={mergedStyles.root} {...rootProps} hidden={hidden}>
      <Input ref={composeRef<InputRef>(inputRef, ref)} {...inputProps} />
      {button}
    </Compact>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Search.displayName = 'Search';
}

export default Search;
