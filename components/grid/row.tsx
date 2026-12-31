import * as React from 'react';
import { useLayoutEffect } from '@rc-component/util';
import { clsx } from 'clsx';

import { isNumber, isPlainObject, isString } from '../_util/is';
import type { Breakpoint, ScreenMap } from '../_util/responsiveObserver';
import { responsiveArray, responsiveArrayReversed } from '../_util/responsiveObserver';
import { ConfigContext } from '../config-provider/context';
import { useToken } from '../theme/internal';
import useBreakpoint from './hooks/useBreakpoint';
import useGutter from './hooks/useGutter';
import RowContext from './RowContext';
import type { RowContextState } from './RowContext';
import { useRowStyle } from './style';

const _RowAligns = ['top', 'middle', 'bottom', 'stretch'] as const;
const _RowJustify = [
  'start',
  'end',
  'center',
  'space-around',
  'space-between',
  'space-evenly',
] as const;

type ResponsiveLike<T> = {
  [key in Breakpoint]?: T;
};

export type Gutter = number | string | undefined | Partial<Record<Breakpoint, number>>;

type ResponsiveAligns = ResponsiveLike<(typeof _RowAligns)[number]>;

type ResponsiveJustify = ResponsiveLike<(typeof _RowJustify)[number]>;

export interface RowProps extends React.HTMLAttributes<HTMLDivElement> {
  gutter?: Gutter | [Gutter, Gutter];
  align?: (typeof _RowAligns)[number] | ResponsiveAligns;
  justify?: (typeof _RowJustify)[number] | ResponsiveJustify;
  prefixCls?: string;
  responsiveMode?: 'screen' | 'container';
  wrap?: boolean;
}

function getHorizontalInsets(style: CSSStyleDeclaration) {
  let insets = 0;
  for (const key of [
    'paddingLeft',
    'paddingRight',
    'borderLeftWidth',
    'borderRightWidth',
  ] as const) {
    insets += Number.parseFloat(style[key]) || 0;
  }
  return insets;
}

function getContentWidth(element: Element) {
  const style = getComputedStyle(element);
  // A display: contents wrapper has no box, even if it specifies a width.
  if (style.display === 'contents') {
    return Infinity;
  }
  const width = Number.parseFloat(style.width);
  return style.boxSizing === 'border-box' ? width - getHorizontalInsets(style) : width;
}

function useContainerScreens(
  enabled: boolean,
  ref: React.RefObject<HTMLDivElement | null>,
  responsiveGutter: boolean,
) {
  const [, token] = useToken();
  const [active, setActive] = React.useState<Breakpoint>('xs');
  useLayoutEffect(() => {
    const row = ref.current;
    if (!enabled || !row) {
      return;
    }

    const parent = row.parentElement;
    let rowWidth: number;
    let parentWidth = Infinity;
    let current: Breakpoint | undefined;
    const update = () => {
      let available = rowWidth;
      let limit = parentWidth;
      if (responsiveGutter && parent) {
        // A gutter can expand a row, but cannot create space inside its parent.
        const style = getComputedStyle(row);
        limit -= getHorizontalInsets(style);
        // A flex item or a grid track can share that space with siblings.
        const layout = getComputedStyle(parent);
        const sharesWidth = layout.display.endsWith('grid')
          ? (row.computedStyleMap?.().get('width')?.toString() ?? (row.style.width || 'auto')) ===
            'auto'
          : layout.display.endsWith('flex') &&
            !layout.flexDirection.startsWith('column') &&
            Number(style.flexGrow) > 0;
        if (sharesWidth && style.width !== style.maxWidth && style.width !== style.minWidth) {
          for (const key of ['marginInlineStart', 'marginInlineEnd'] as const) {
            available += Math.min(0, Number.parseFloat(style[key] || style.marginInline) || 0);
          }
        }
      }
      const width = Math.min(available, limit);
      const next =
        responsiveArray.find(
          (size) => width >= token[`screen${size.toUpperCase() as Uppercase<Breakpoint>}`],
        ) ?? 'xs';
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };
    const measure = () => {
      rowWidth = getContentWidth(row);
      if (parent) {
        parentWidth = getContentWidth(parent) || Infinity;
      }
      update();
    };
    measure();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        if (target === row) {
          rowWidth = contentRect.width;
        } else {
          parentWidth = contentRect.width || getContentWidth(target) || 0;
        }
      }
      update();
    });
    observer.observe(row);
    if (parent) {
      observer.observe(parent);
    }
    return () => observer.disconnect();
  }, [enabled, ref, responsiveGutter, token]);

  return React.useMemo(() => {
    if (!enabled) {
      return undefined;
    }
    const screens: ScreenMap = {};
    for (const size of responsiveArrayReversed) {
      screens[size] = size !== 'xs' || size === active;
      if (size === active) {
        break;
      }
    }
    return screens;
  }, [enabled, active]);
}

const getMergedPropByScreen = (
  oriProp: RowProps['align'] | RowProps['justify'],
  screen: ScreenMap | null,
) => {
  if (isString(oriProp)) {
    return oriProp;
  }

  if (isPlainObject(oriProp)) {
    for (let i = 0; i < responsiveArray.length; i++) {
      const breakpoint: Breakpoint = responsiveArray[i];
      if (!screen || !screen[breakpoint]) {
        continue;
      }
      const curVal = oriProp[breakpoint];
      if (curVal !== undefined) {
        return curVal;
      }
    }
  }

  return '';
};

const Row = React.forwardRef<HTMLDivElement, RowProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    justify,
    align,
    className,
    style,
    children,
    gutter = 0,
    responsiveMode,
    wrap,
    ...others
  } = props;

  const { getPrefixCls, direction } = React.useContext(ConfigContext);

  const responsiveGutter = isPlainObject(Array.isArray(gutter) ? gutter[0] : gutter);
  const needsBreakpoints =
    isPlainObject(align) ||
    isPlainObject(justify) ||
    responsiveGutter ||
    (Array.isArray(gutter) && isPlainObject(gutter[1]));
  const rowRef = React.useRef<HTMLDivElement>(null);
  const containerScreens = useContainerScreens(
    responsiveMode === 'container',
    rowRef,
    responsiveGutter,
  );
  React.useImperativeHandle(containerScreens ? ref : null, () => rowRef.current!, []);
  const viewportScreens = useBreakpoint(true, null, !containerScreens && needsBreakpoints);
  const screens = containerScreens ?? viewportScreens;

  const mergedAlign = getMergedPropByScreen(align, screens);
  const mergedJustify = getMergedPropByScreen(justify, screens);

  const prefixCls = getPrefixCls('row', customizePrefixCls);

  const [hashId, cssVarCls] = useRowStyle(prefixCls);

  const gutters = useGutter(gutter, screens);
  const classes = clsx(
    prefixCls,
    {
      [`${prefixCls}-no-wrap`]: wrap === false,
      [`${prefixCls}-${mergedJustify}`]: mergedJustify,
      [`${prefixCls}-${mergedAlign}`]: mergedAlign,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    className,
    hashId,
    cssVarCls,
  );

  // Add gutter related style
  const rowStyle: React.CSSProperties = {};

  if (gutters?.[0]) {
    const horizontalGutter = isNumber(gutters[0])
      ? `${gutters[0] / -2}px`
      : `calc(${gutters[0]} / -2)`;
    // Updating a shorthand in React can overwrite an unchanged longhand.
    if (containerScreens && (style?.marginInlineStart != null || style?.marginInlineEnd != null)) {
      rowStyle.marginInlineStart = horizontalGutter;
      rowStyle.marginInlineEnd = horizontalGutter;
    } else {
      rowStyle.marginInline = horizontalGutter;
    }
  }

  // "gutters" is a new array in each rendering phase, it'll make 'React.useMemo' effectless.
  // So we deconstruct "gutters" variable here.
  const [gutterH, gutterV] = gutters;

  rowStyle.rowGap = gutterV;

  const rowContext = React.useMemo<RowContextState>(
    () => ({ gutter: [gutterH, gutterV] as [number, number], wrap, containerScreens }),
    [gutterH, gutterV, wrap, containerScreens],
  );

  return (
    <RowContext.Provider value={rowContext}>
      <div
        {...others}
        className={classes}
        style={{ ...rowStyle, ...style }}
        ref={containerScreens ? rowRef : ref}
      >
        {children}
      </div>
    </RowContext.Provider>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Row.displayName = 'Row';
}

export default Row;
