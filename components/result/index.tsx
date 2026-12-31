import * as React from 'react';
import CheckCircleFilled from '@ant-design/icons/CheckCircleFilled';
import CloseCircleFilled from '@ant-design/icons/CloseCircleFilled';
import ExclamationCircleFilled from '@ant-design/icons/ExclamationCircleFilled';
import WarningFilled from '@ant-design/icons/WarningFilled';
import { isReactRenderable, pickAttrs } from '@rc-component/util';
import { clsx } from 'clsx';

import type { HTMLAriaDataAttributes } from '../_util/aria-data-attrs';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isNumber, isString } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import noFound from './noFound';
import serverError from './serverError';
import useStyle from './style';
import unauthorized from './unauthorized';

export const IconMap = {
  success: CheckCircleFilled,
  error: CloseCircleFilled,
  info: ExclamationCircleFilled,
  warning: WarningFilled,
};

export const ExceptionMap = {
  '404': noFound,
  '500': serverError,
  '403': unauthorized,
};

export type ExceptionStatusType = 403 | 404 | 500 | '403' | '404' | '500';

export type ResultStatusType = ExceptionStatusType | keyof typeof IconMap;

export type ResultSemanticType = {
  classNames?: {
    root?: string;
    title?: string;
    subTitle?: string;
    body?: string;
    extra?: string;
    icon?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    title?: React.CSSProperties;
    subTitle?: React.CSSProperties;
    body?: React.CSSProperties;
    extra?: React.CSSProperties;
    icon?: React.CSSProperties;
  };
};

export type ResultSemanticAllType = GenerateSemantic<ResultSemanticType, ResultProps>;

export interface ResultProps extends HTMLAriaDataAttributes {
  icon?: React.ReactNode;
  status?: ResultStatusType;
  title?: React.ReactNode;
  subTitle?: React.ReactNode;
  extra?: React.ReactNode;
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  classNames?: ResultSemanticAllType['classNamesAndFn'];
  styles?: ResultSemanticAllType['stylesAndFn'];
}

export interface ResultRef {
  nativeElement: HTMLDivElement;
}

// ExceptionImageMap keys
const ExceptionStatus = Object.keys(ExceptionMap);

/**
 * Render icon if ExceptionStatus includes ,render svg image else render iconNode
 *
 * @param prefixCls
 * @param {status, icon}
 */

interface IconProps extends Pick<ResultProps, 'title' | 'subTitle'> {
  className: string;
  icon: React.ReactNode;
  status: ResultStatusType;
  style?: React.CSSProperties;
}

const Icon: React.FC<IconProps> = ({ icon, status, className, style, title, subTitle }) => {
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Result');
    warning(
      !(typeof icon === 'string' && icon.length > 2),
      'breaking',
      `\`icon\` is using ReactNode instead of string naming in v4. Please check \`${icon}\` at https://ant.design/components/icon`,
    );
  }

  if (icon === null || icon === false) {
    return null;
  }

  if (ExceptionStatus.includes(`${status}`)) {
    const SVGComponent = ExceptionMap[status as ExceptionStatusType];
    const decorative = [title, subTitle].some(
      (node) => isNumber(node) || (isString(node) && node.trim()),
    );
    return (
      <div className={className} style={style} aria-hidden={decorative || undefined}>
        <SVGComponent />
      </div>
    );
  }

  const iconNode = React.createElement(
    IconMap[status as Exclude<ResultStatusType, ExceptionStatusType>],
  );

  return (
    <div className={className} style={style}>
      {isReactRenderable(icon) ? icon : iconNode}
    </div>
  );
};

interface ExtraProps {
  extra: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const Extra: React.FC<ExtraProps> = ({ className, extra, style }) => {
  if (!isReactRenderable(extra)) {
    return null;
  }
  return (
    <div className={className} style={style}>
      {extra}
    </div>
  );
};

export interface ResultType
  extends React.ForwardRefExoticComponent<ResultProps & React.RefAttributes<ResultRef>> {
  PRESENTED_IMAGE_404: React.FC;
  PRESENTED_IMAGE_403: React.FC;
  PRESENTED_IMAGE_500: React.FC;
}

const Result = React.forwardRef<ResultRef, ResultProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    className: customizeClassName,
    rootClassName,
    subTitle,
    title,
    style,
    children,
    status = 'info',
    icon,
    extra,
    styles,
    classNames,
    ...rest
  } = props;

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('result');

  // =========== Merged Props for Semantic ==========
  const mergedProps: ResultProps = {
    ...props,
    status,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    ResultSemanticAllType['classNames'],
    ResultSemanticAllType['styles'],
    ResultProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const prefixCls = getPrefixCls('result', customizePrefixCls);

  // Style
  const [hashId, cssVarCls] = useStyle(prefixCls);

  const rootClassNames = clsx(
    prefixCls,
    `${prefixCls}-${status}`,
    customizeClassName,
    contextClassName,
    rootClassName,
    { [`${prefixCls}-rtl`]: direction === 'rtl' },
    hashId,
    cssVarCls,
    mergedClassNames.root,
  );

  const titleClassNames = clsx(`${prefixCls}-title`, mergedClassNames.title);

  const subTitleClassNames = clsx(`${prefixCls}-subtitle`, mergedClassNames.subTitle);

  const extraClassNames = clsx(`${prefixCls}-extra`, mergedClassNames.extra);

  const bodyClassNames = clsx(`${prefixCls}-body`, mergedClassNames.body);

  const iconClassNames = clsx(
    `${prefixCls}-icon`,
    { [`${prefixCls}-image`]: ExceptionStatus.includes(`${status}`) },
    mergedClassNames.icon,
  );

  const rootStyles: React.CSSProperties = {
    ...mergedStyles.root,
  };

  const restProps = pickAttrs(rest, { aria: true, data: true });

  const nativeElementRef = React.useRef<HTMLDivElement>(null);

  React.useImperativeHandle(ref, () => ({
    nativeElement: nativeElementRef.current!,
  }));

  return (
    <div ref={nativeElementRef} {...restProps} className={rootClassNames} style={rootStyles}>
      <Icon
        className={iconClassNames}
        style={mergedStyles.icon}
        status={status}
        icon={icon}
        title={title}
        subTitle={subTitle}
      />
      {isReactRenderable(title) && (
        <div className={titleClassNames} style={mergedStyles.title}>
          {title}
        </div>
      )}
      {isReactRenderable(subTitle) && (
        <div className={subTitleClassNames} style={mergedStyles.subTitle}>
          {subTitle}
        </div>
      )}
      <Extra className={extraClassNames} extra={extra} style={mergedStyles.extra} />
      {isReactRenderable(children) && (
        <div className={bodyClassNames} style={mergedStyles.body}>
          {children}
        </div>
      )}
    </div>
  );
}) as ResultType;

Result.PRESENTED_IMAGE_403 = ExceptionMap['403'];
Result.PRESENTED_IMAGE_404 = ExceptionMap['404'];
Result.PRESENTED_IMAGE_500 = ExceptionMap['500'];

if (process.env.NODE_ENV !== 'production') {
  Result.displayName = 'Result';
}

export default Result;
