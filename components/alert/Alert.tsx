import * as React from 'react';
import CheckCircleFilled from '@ant-design/icons/CheckCircleFilled';
import CloseCircleFilled from '@ant-design/icons/CloseCircleFilled';
import CloseOutlined from '@ant-design/icons/CloseOutlined';
import ExclamationCircleFilled from '@ant-design/icons/ExclamationCircleFilled';
import InfoCircleFilled from '@ant-design/icons/InfoCircleFilled';
import CSSMotion from '@rc-component/motion';
import { composeRef, isNonNullable, isReactRenderable, pickAttrs } from '@rc-component/util';
import { clsx } from 'clsx';

import type { ClosableType } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isPlainObject } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import useVariant from '../form/hooks/useVariants';
import { useLocale } from '../locale';
import useStyle from './style';

export interface AlertRef {
  nativeElement: HTMLDivElement;
}

export type AlertVariant = 'outlined' | 'filled';

export type AlertSemanticType = {
  classNames?: {
    root?: string;
    icon?: string;
    section?: string;
    title?: string;
    description?: string;
    actions?: string;
    close?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    icon?: React.CSSProperties;
    section?: React.CSSProperties;
    title?: React.CSSProperties;
    description?: React.CSSProperties;
    actions?: React.CSSProperties;
    close?: React.CSSProperties;
  };
};
export type AlertSemanticAllType = GenerateSemantic<AlertSemanticType, AlertProps>;

export interface AlertProps {
  /** Type of Alert styles, options:`success`, `info`, `warning`, `error` */
  type?: 'success' | 'info' | 'warning' | 'error';
  /**
   * Variant of Alert style
   * @since 6.4.0
   */
  variant?: AlertVariant;
  /** Whether Alert can be closed */
  closable?:
    | boolean
    | (Exclude<ClosableType, boolean> & {
        /** Callback when close Alert */
        onClose?: React.MouseEventHandler<HTMLButtonElement>;
      });
  /**
   * @deprecated please use `closable.closeIcon` instead.
   * Close text to show
   */
  closeText?: React.ReactNode;
  /** Content of Alert */
  title?: React.ReactNode;
  /**
   * @deprecated please use `title` instead.
   */
  message?: React.ReactNode;
  /** Additional content of Alert */
  description?: React.ReactNode;
  /**
   * @deprecated please use `closable.onClose` instead.
   */
  onClose?: React.MouseEventHandler<HTMLButtonElement>;
  /**
   * Trigger when animation ending of Alert
   * @deprecated please use `closable.afterClose` instead.
   */
  afterClose?: () => void;
  /** Whether to show icon */
  showIcon?: boolean;
  /** https://www.w3.org/TR/2014/REC-html5-20141028/dom.html#aria-role-attribute */
  role?: string;
  style?: React.CSSProperties;
  prefixCls?: string;
  className?: string;
  classNames?: AlertSemanticAllType['classNamesAndFn'];
  styles?: AlertSemanticAllType['stylesAndFn'];
  rootClassName?: string;
  banner?: boolean;
  icon?: React.ReactNode;
  /**
   * @deprecated please use `closable.closeIcon` instead.
   */
  closeIcon?: React.ReactNode;
  action?: React.ReactNode;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  onClick?: React.MouseEventHandler<HTMLDivElement>;

  id?: string;
}

interface IconNodeProps {
  type: AlertProps['type'];
  icon: AlertProps['icon'];
  className?: string;
  style?: React.CSSProperties;
  successIcon?: React.ReactNode;
  infoIcon?: React.ReactNode;
  warningIcon?: React.ReactNode;
  errorIcon?: React.ReactNode;
}

const IconNode: React.FC<IconNodeProps> = (props) => {
  const { icon, type, className, style, successIcon, infoIcon, warningIcon, errorIcon } = props;
  const iconMapFilled = {
    success: successIcon ?? <CheckCircleFilled />,
    info: infoIcon ?? <InfoCircleFilled />,
    error: errorIcon ?? <CloseCircleFilled />,
    warning: warningIcon ?? <ExclamationCircleFilled />,
  };
  return (
    <span className={className} style={style}>
      {icon ?? iconMapFilled[type!]}
    </span>
  );
};

type CloseIconProps = {
  isClosable: boolean;
  disabled?: boolean;
  prefixCls: AlertProps['prefixCls'];
  closeIcon: AlertProps['closeIcon'];
  handleClose: AlertProps['onClose'];
  ariaProps: React.AriaAttributes;
  className?: string;
  style?: React.CSSProperties;
};

const CloseIconNode: React.FC<CloseIconProps> = (props) => {
  const { isClosable, disabled, prefixCls, closeIcon, handleClose, ariaProps, className, style } =
    props;
  const mergedCloseIcon =
    closeIcon === true || closeIcon === undefined ? <CloseOutlined /> : closeIcon;
  return isClosable ? (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClose}
      className={clsx(`${prefixCls}-close-icon`, className)}
      style={style}
      {...ariaProps}
    >
      {mergedCloseIcon}
    </button>
  ) : null;
};

const Alert = React.forwardRef<AlertRef, AlertProps>((props, ref) => {
  const {
    description,
    prefixCls: customizePrefixCls,
    message,
    title,
    banner,
    className,
    rootClassName,
    style,
    onMouseEnter,
    onMouseLeave,
    onClick,
    afterClose,
    showIcon,
    closable,
    closeText,
    closeIcon,
    action,
    id,
    styles,
    classNames,
    ...otherProps
  } = props;

  const mergedTitle = title ?? message;

  const [closed, setClosed] = React.useState(false);

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Alert');
    [
      ['closeText', 'closable.closeIcon'],
      ['message', 'title'],
    ].forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
    });
  }

  const internalRef = React.useRef<HTMLDivElement>(null);

  React.useImperativeHandle(ref, () => ({
    nativeElement: internalRef.current!,
  }));

  const {
    getPrefixCls,
    direction,
    closable: contextClosable,
    closeIcon: contextCloseIcon,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
    successIcon,
    infoIcon,
    warningIcon,
    errorIcon,
  } = useComponentConfig('alert');

  const prefixCls = getPrefixCls('alert', customizePrefixCls);

  const [contextLocale] = useLocale('global');

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const {
    onClose: closableOnClose,
    afterClose: closableAfterClose,
    disabled: closeBtnIsDisabled,
  } = isPlainObject(closable) ? closable : {};

  const handleClose = (e: React.MouseEvent<HTMLButtonElement>) => {
    setClosed(true);
    (closableOnClose ?? props.onClose)?.(e);
  };

  const type = React.useMemo<AlertProps['type']>(() => {
    if (props.type !== undefined) {
      return props.type;
    }
    // banner mode defaults to 'warning'
    return banner ? 'warning' : 'info';
  }, [props.type, banner]);

  const [mergedVariant] = useVariant('alert', props.variant, {
    variants: ['outlined', 'filled'],
    defaultVariant: 'outlined',
  });

  // closeable when closeText or closeIcon is assigned
  const isClosable = React.useMemo<boolean>(() => {
    if (isPlainObject(closable)) {
      return true;
    }
    if (closeText) {
      return true;
    }
    if (typeof closable === 'boolean') {
      return closable;
    }
    // should be true when closeIcon is 0 or ''
    if (closeIcon !== false && isNonNullable(closeIcon)) {
      return true;
    }

    return !!contextClosable;
  }, [closeText, closeIcon, closable, contextClosable]);

  // banner mode defaults to Icon
  const isShowIcon = banner && showIcon === undefined ? true : showIcon;

  // =========== Merged Props for Semantic ==========
  const mergedProps: AlertProps = {
    ...props,
    prefixCls,
    variant: mergedVariant,
    type,
    showIcon: isShowIcon,
    closable: isClosable,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    AlertSemanticAllType['classNames'],
    AlertSemanticAllType['styles'],
    AlertProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const alertCls = clsx(
    prefixCls,
    `${prefixCls}-${type}`,
    `${prefixCls}-${mergedVariant}`,
    {
      [`${prefixCls}-with-description`]: isReactRenderable(description),
      [`${prefixCls}-no-icon`]: !isShowIcon,
      [`${prefixCls}-banner`]: !!banner,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    contextClassName,
    className,
    rootClassName,
    mergedClassNames.root,
    cssVarCls,
    hashId,
  );

  const restProps = pickAttrs(otherProps, { aria: true, data: true });

  const mergedCloseIcon = React.useMemo(() => {
    if (isPlainObject(closable) && closable.closeIcon) {
      return closable.closeIcon;
    }
    if (closeText) {
      return closeText;
    }
    if (closeIcon !== undefined) {
      return closeIcon;
    }
    if (isPlainObject(contextClosable) && contextClosable.closeIcon) {
      return contextClosable.closeIcon;
    }
    return contextCloseIcon;
  }, [closeIcon, closable, contextClosable, closeText, contextCloseIcon]);

  const mergedAriaProps = React.useMemo<React.AriaAttributes>(() => {
    const ariaProps: React.AriaAttributes = pickAttrs(
      {
        ...(isPlainObject(contextClosable) ? contextClosable : {}),
        ...(isPlainObject(closable) ? closable : {}),
      },
      { data: true, aria: true },
    );
    // Only the default icon is named here. A custom close icon or text is named by its content.
    // `undefined` and `true` are what `CloseIconNode` replaces with the default icon.
    const isDefaultIcon = mergedCloseIcon === undefined || mergedCloseIcon === true;
    if (isDefaultIcon && ariaProps['aria-label'] === undefined) {
      return { ...ariaProps, 'aria-label': contextLocale.close };
    }
    return ariaProps;
  }, [closable, contextClosable, contextLocale, mergedCloseIcon]);

  return (
    <CSSMotion
      visible={!closed}
      motionName={`${prefixCls}-motion`}
      motionAppear={false}
      motionEnter={false}
      onLeaveStart={(node) => ({ maxHeight: node.offsetHeight })}
      onLeaveEnd={closableAfterClose ?? afterClose}
    >
      {({ className: motionClassName, style: motionStyle }, setRef) => (
        <div
          id={id}
          ref={composeRef(internalRef, setRef)}
          data-show={!closed}
          className={clsx(alertCls, motionClassName)}
          style={{
            ...mergedStyles.root,
            ...motionStyle,
          }}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          onClick={onClick}
          role="alert"
          {...restProps}
        >
          {isShowIcon ? (
            <IconNode
              className={clsx(`${prefixCls}-icon`, mergedClassNames.icon)}
              style={mergedStyles.icon}
              icon={props.icon}
              type={type}
              successIcon={successIcon}
              infoIcon={infoIcon}
              warningIcon={warningIcon}
              errorIcon={errorIcon}
            />
          ) : null}
          <div
            className={clsx(`${prefixCls}-section`, mergedClassNames.section)}
            style={mergedStyles.section}
          >
            {isReactRenderable(mergedTitle) ? (
              <div
                className={clsx(`${prefixCls}-title`, mergedClassNames.title)}
                style={mergedStyles.title}
              >
                {mergedTitle}
              </div>
            ) : null}
            {isReactRenderable(description) ? (
              <div
                className={clsx(`${prefixCls}-description`, mergedClassNames.description)}
                style={mergedStyles.description}
              >
                {description}
              </div>
            ) : null}
          </div>
          {isReactRenderable(action) ? (
            <div
              className={clsx(`${prefixCls}-actions`, mergedClassNames.actions)}
              style={mergedStyles.actions}
            >
              {action}
            </div>
          ) : null}
          <CloseIconNode
            className={mergedClassNames.close}
            style={mergedStyles.close}
            isClosable={isClosable}
            disabled={closeBtnIsDisabled}
            prefixCls={prefixCls}
            closeIcon={mergedCloseIcon}
            handleClose={handleClose}
            ariaProps={mergedAriaProps}
          />
        </div>
      )}
    </CSSMotion>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Alert.displayName = 'Alert';
}

export default Alert;
