import * as React from 'react';
import { isReactRenderable, omit } from '@rc-component/util';
import { clsx } from 'clsx';

import type { PresetColorType, PresetStatusColorType } from '../_util/colors';
import { pickClosable, useClosable } from '../_util/hooks';
import type { ClosableType } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import { cloneElement, replaceElement } from '../_util/reactNode';
import type { LiteralUnion } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import Wave from '../_util/wave';
import { ConfigContext } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import useVariant from '../form/hooks/useVariants';
import DisabledContext from '../config-provider/DisabledContext';
import CheckableTag from './CheckableTag';
import CheckableTagGroup from './CheckableTagGroup';
import useColor from './hooks/useColor';
import useStyle from './style';
import PresetCmp from './style/presetCmp';
import StatusCmp from './style/statusCmp';

export type { CheckableTagProps } from './CheckableTag';
export type { CheckableTagGroupProps } from './CheckableTagGroup';

export type TagSemanticType = {
  classNames?: {
    root?: string;
    icon?: string;
    content?: string;
    close?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    icon?: React.CSSProperties;
    content?: React.CSSProperties;
    close?: React.CSSProperties;
  };
};

export type TagSemanticAllType = GenerateSemantic<TagSemanticType, TagProps>;

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  color?: LiteralUnion<PresetColorType | PresetStatusColorType>;
  variant?: 'filled' | 'solid' | 'outlined';
  /** Configure the close button and its accessibility attributes. */
  closable?: ClosableType;
  closeIcon?: React.ReactNode;
  onClose?: (e: React.MouseEvent<HTMLElement>) => void;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
  /** @deprecated Please use `variant="filled"` instead */
  bordered?: boolean;
  href?: string;
  target?: string;
  disabled?: boolean;
  classNames?: TagSemanticAllType['classNamesAndFn'];
  styles?: TagSemanticAllType['stylesAndFn'];
}

const InternalTag = React.forwardRef<HTMLSpanElement | HTMLAnchorElement, TagProps>(
  (props, ref) => {
    const {
      prefixCls: customizePrefixCls,
      className,
      rootClassName,
      style,
      children,
      icon,
      color,
      variant: _variant,
      onClose,
      bordered,
      disabled: customDisabled,
      href,
      target,
      styles,
      classNames,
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

    // ===================== Warnings =====================
    if (process.env.NODE_ENV !== 'production') {
      const warning = devUseWarning('Tag');
      warning.deprecated(bordered !== false, 'bordered={false}', 'variant="filled"');
      warning.deprecated(!color?.endsWith('-inverse'), 'color="xxx-inverse"', 'variant="solid"');
    }

    // ====================== Colors ======================
    const [contextVariant] = useVariant('tag', undefined, {
      variants: ['filled', 'solid', 'outlined'],
      defaultVariant: 'filled',
    });
    const [mergedVariant, mergedColor, isPreset, isStatus, customTagStyle] = useColor(
      props,
      contextVariant,
    );

    const isInternalColor = isPreset || isStatus;

    // ===================== Disabled =====================
    const disabled = React.useContext(DisabledContext);
    const mergedDisabled = customDisabled ?? disabled;

    const { tag: tagContext } = React.useContext(ConfigContext);
    const [visible, setVisible] = React.useState(true);

    const domProps = omit(restProps, ['closeIcon', 'closable']);

    // =========== Merged Props for Semantic ===========
    const mergedProps: TagProps = {
      ...props,
      color: mergedColor,
      variant: mergedVariant,
      disabled: mergedDisabled,
    };

    // ====================== Styles ======================
    const contextStyleRoot = useSemanticRootStyle(contextStyle);
    const styleRoot = useSemanticRootStyle(style);

    const [mergedClassNames, mergedStyles] = useMergeSemantic<
      TagSemanticAllType['classNames'],
      TagSemanticAllType['styles'],
      TagProps
    >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
      props: mergedProps,
    });

    const tagStyle = React.useMemo(() => {
      let nextTagStyle: React.CSSProperties = mergedStyles.root;

      if (!mergedDisabled) {
        nextTagStyle = { ...customTagStyle, ...nextTagStyle };
      }

      return nextTagStyle;
    }, [mergedStyles.root, customTagStyle, mergedDisabled]);

    const prefixCls = getPrefixCls('tag', customizePrefixCls);
    const [hashId, cssVarCls] = useStyle(prefixCls);

    const tagClassName = clsx(
      prefixCls,
      contextClassName,
      mergedClassNames.root,
      `${prefixCls}-${mergedVariant}`,
      {
        [`${prefixCls}-${mergedColor}`]: isInternalColor,
        [`${prefixCls}-hidden`]: !visible,
        [`${prefixCls}-rtl`]: direction === 'rtl',
        [`${prefixCls}-disabled`]: mergedDisabled,
      },
      className,
      rootClassName,
      hashId,
      cssVarCls,
    );

    // ===================== Closable =====================
    const triggerClose: React.MouseEventHandler<HTMLElement> = (e) => {
      if (mergedDisabled) {
        return;
      }
      e.stopPropagation();
      onClose?.(e);

      if (e.defaultPrevented) {
        return;
      }
      if (href) {
        e.preventDefault();
      }
      setVisible(false);
    };

    const handleCloseKeyDown: React.KeyboardEventHandler<HTMLElement> = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) {
          e.currentTarget.click();
        }
      }
    };

    const [, mergedCloseIcon] = useClosable(pickClosable(props), pickClosable(tagContext), {
      closable: false,
      closeIconRender: (iconNode: React.ReactNode) => {
        const replacement = (
          <span
            role="button"
            tabIndex={mergedDisabled ? -1 : 0}
            aria-disabled={mergedDisabled || undefined}
            className={clsx(`${prefixCls}-close-icon`, mergedClassNames.close)}
            onClick={triggerClose}
            onKeyDown={handleCloseKeyDown}
            style={mergedStyles.close}
          >
            {iconNode}
          </span>
        );
        return replaceElement(iconNode, replacement, (originProps) => ({
          onClick: (e: React.MouseEvent<HTMLElement>) => {
            originProps?.onClick?.(e);
            triggerClose(e);
          },
          onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
            originProps?.onKeyDown?.(e);

            if (!e.defaultPrevented) {
              handleCloseKeyDown(e);
            }
          },
          role: 'button',
          tabIndex: mergedDisabled ? -1 : 0,
          'aria-disabled': mergedDisabled || undefined,
          className: clsx(
            originProps?.className,
            `${prefixCls}-close-icon`,
            mergedClassNames.close,
          ),
          style: { ...mergedStyles.close, ...originProps?.style },
        }));
      },
    });

    // ====================== Render ======================
    const isLink = React.isValidElement(children) && children.type === 'a';
    const isNeedWave = isFunction(restProps.onClick) || isLink;
    const content =
      mergedDisabled && isLink
        ? cloneElement(children, {
            href: undefined,
            tabIndex: -1,
            'aria-disabled': true,
            onClick: undefined,
            onClickCapture: undefined,
          })
        : children;

    let iconNode: React.ReactNode = icon;
    if (React.isValidElement<{ className?: string; style?: React.CSSProperties }>(icon)) {
      iconNode = cloneElement(icon, {
        className: clsx(icon.props?.className, mergedClassNames.icon),
        style: mergedStyles.icon,
      });
    } else if (isReactRenderable(icon)) {
      // A string or a number is not an element, so there is nothing to attach the icon class and
      // style to. Wrap it like `Button` does, which also gives the icon spacing rule a target.
      iconNode = (
        <span
          className={clsx(`${prefixCls}-icon`, mergedClassNames.icon)}
          style={mergedStyles.icon}
        >
          {icon}
        </span>
      );
    }

    const child: React.ReactNode = isReactRenderable(iconNode) ? (
      <>
        {iconNode}
        {isReactRenderable(content) && (
          <span className={mergedClassNames.content} style={mergedStyles.content}>
            {content}
          </span>
        )}
      </>
    ) : (
      content
    );

    const TagWrapper = href ? 'a' : 'span';

    const tagNode: React.ReactNode = (
      <TagWrapper
        {...domProps}
        ref={ref as React.Ref<HTMLAnchorElement & HTMLSpanElement>}
        className={tagClassName}
        style={tagStyle}
        href={mergedDisabled ? undefined : href}
        target={target}
        onClick={mergedDisabled ? undefined : domProps.onClick}
        {...(href && mergedDisabled ? { 'aria-disabled': true } : {})}
      >
        {child}
        {mergedCloseIcon}
        {isPreset && <PresetCmp key="preset" prefixCls={prefixCls} />}
        {isStatus && <StatusCmp key="status" prefixCls={prefixCls} />}
      </TagWrapper>
    );

    return isNeedWave ? <Wave component="Tag">{tagNode}</Wave> : tagNode;
  },
);

export type TagType = typeof InternalTag & {
  CheckableTag: typeof CheckableTag;
  CheckableTagGroup: typeof CheckableTagGroup;
};

const Tag = InternalTag as TagType;

if (process.env.NODE_ENV !== 'production') {
  Tag.displayName = 'Tag';
}

Tag.CheckableTag = CheckableTag;
Tag.CheckableTagGroup = CheckableTagGroup;

export default Tag;
