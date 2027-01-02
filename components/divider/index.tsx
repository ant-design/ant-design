import * as React from 'react';
import { isReactRenderable } from '@rc-component/util';
import { clsx } from 'clsx';

import { useOrientation } from '../_util/hooks';
import type { Orientation } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isNumber } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import useVariant from '../form/hooks/useVariants';
import useStyle from './style';

export type TitlePlacement =
  | 'left'
  | 'right'
  | 'center'
  | 'start' // 👈 5.24.0+
  | 'end'; // 👈 5.24.0+

const titlePlacementList = ['left', 'right', 'center', 'start', 'end'];

export type DividerSemanticType = {
  classNames?: {
    root?: string;
    rail?: string;
    content?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    rail?: React.CSSProperties;
    content?: React.CSSProperties;
  };
};

export type DividerSemanticAllType = GenerateSemantic<DividerSemanticType, DividerProps>;

export interface DividerProps {
  prefixCls?: string;
  /**  @deprecated please use `orientation`*/
  type?: Orientation;
  orientation?: Orientation;
  vertical?: boolean;
  titlePlacement?: TitlePlacement;
  /** @deprecated please use `styles.content.margin` */
  orientationMargin?: string | number;
  className?: string;
  rootClassName?: string;
  children?: React.ReactNode;
  dashed?: boolean;
  /**
   * @since 5.20.0
   * @default solid
   */
  variant?: 'dashed' | 'dotted' | 'solid';
  style?: React.CSSProperties;
  size?: SizeType;
  plain?: boolean;
  classNames?: DividerSemanticAllType['classNamesAndFn'];
  styles?: DividerSemanticAllType['stylesAndFn'];
}

export interface DividerRef {
  nativeElement: HTMLDivElement;
}

const Divider = React.forwardRef<DividerRef, DividerProps>((props, ref) => {
  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('divider');

  const {
    prefixCls: customizePrefixCls,
    type,
    orientation,
    vertical,
    titlePlacement,
    orientationMargin,
    className,
    rootClassName,
    children,
    dashed,
    variant: customVariant,
    plain,
    style,
    size: customSize,
    classNames,
    styles,
    ...restProps
  } = props;

  const [variant] = useVariant('divider', customVariant, {
    variants: ['dashed', 'dotted', 'solid'],
    defaultVariant: 'solid',
  });

  const prefixCls = getPrefixCls('divider', customizePrefixCls);
  const railCls = `${prefixCls}-rail`;

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const sizeFullName = useSize(customSize);

  const hasChildren = isReactRenderable(children);

  const validTitlePlacement = titlePlacementList.includes(orientation || '');

  const mergedTitlePlacement = React.useMemo<'start' | 'end' | 'center'>(() => {
    const placement =
      titlePlacement ?? (validTitlePlacement ? (orientation as TitlePlacement) : 'center');
    if (placement === 'left') {
      return direction === 'rtl' ? 'end' : 'start';
    }
    if (placement === 'right') {
      return direction === 'rtl' ? 'start' : 'end';
    }
    return placement;
  }, [direction, orientation, titlePlacement, validTitlePlacement]);

  const hasMarginStart = mergedTitlePlacement === 'start' && orientationMargin != null;

  const hasMarginEnd = mergedTitlePlacement === 'end' && orientationMargin != null;

  const [mergedOrientation, mergedVertical] = useOrientation(orientation, vertical, type);

  // ========================= Semantic =========================
  const mergedProps: DividerProps = {
    ...props,
    variant,
    orientation: mergedOrientation,
    titlePlacement: mergedTitlePlacement,
    size: sizeFullName,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    DividerSemanticAllType['classNames'],
    DividerSemanticAllType['styles'],
    DividerProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles], {
    props: mergedProps,
  });

  const classString = clsx(
    prefixCls,
    contextClassName,
    hashId,
    cssVarCls,
    `${prefixCls}-${mergedOrientation}`,
    {
      [`${prefixCls}-with-text`]: hasChildren,
      [`${prefixCls}-with-text-${mergedTitlePlacement}`]: hasChildren,
      [`${prefixCls}-dashed`]: !!dashed,
      [`${prefixCls}-${variant}`]: variant !== 'solid',
      [`${prefixCls}-plain`]: !!plain,
      [`${prefixCls}-rtl`]: direction === 'rtl',
      [`${prefixCls}-no-default-orientation-margin-start`]: hasMarginStart,
      [`${prefixCls}-no-default-orientation-margin-end`]: hasMarginEnd,
      [`${prefixCls}-md`]: sizeFullName === 'medium' || sizeFullName === 'middle',
      [`${prefixCls}-sm`]: sizeFullName === 'small',
      [railCls]: !hasChildren,
      [mergedClassNames.rail as string]: mergedClassNames.rail && !hasChildren,
    },
    className,
    rootClassName,
    mergedClassNames.root,
  );

  const memoizedPlacementMargin = React.useMemo<string | number>(() => {
    if (isNumber(orientationMargin)) {
      return orientationMargin;
    }
    if (/^\d+$/.test(orientationMargin!)) {
      return Number(orientationMargin);
    }
    return orientationMargin!;
  }, [orientationMargin]);

  const innerStyle: React.CSSProperties = {
    marginInlineStart: hasMarginStart ? memoizedPlacementMargin : undefined,
    marginInlineEnd: hasMarginEnd ? memoizedPlacementMargin : undefined,
  };

  const nativeElementRef = React.useRef<HTMLDivElement>(null);

  React.useImperativeHandle(ref, () => ({
    nativeElement: nativeElementRef.current!,
  }));

  // =================== Warning =====================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Divider');

    warning(!children || !mergedVertical, 'usage', '`children` not working in `vertical` mode.');
    warning(
      !validTitlePlacement,
      'usage',
      '`orientation` is used for direction, please use `titlePlacement` replace this',
    );
    [
      ['type', 'orientation'],
      ['orientationMargin', 'styles.content.margin'],
    ].forEach(([deprecatedName, newName]) => {
      warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
    });
  }

  return (
    <div
      ref={nativeElementRef}
      className={classString}
      style={{
        ...mergedStyles.root,
        ...(hasChildren ? {} : mergedStyles.rail),
        ...style,
      }}
      aria-orientation={mergedVertical ? 'vertical' : undefined}
      {...restProps}
      role="separator"
    >
      {hasChildren && !mergedVertical && (
        <>
          <div
            className={clsx(railCls, `${railCls}-start`, mergedClassNames.rail)}
            style={mergedStyles.rail}
          />
          <span
            className={clsx(`${prefixCls}-inner-text`, mergedClassNames.content)}
            style={{ ...innerStyle, ...mergedStyles.content }}
          >
            {children}
          </span>
          <div
            className={clsx(railCls, `${railCls}-end`, mergedClassNames.rail)}
            style={mergedStyles.rail}
          />
        </>
      )}
    </div>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Divider.displayName = 'Divider';
}

export default Divider;
