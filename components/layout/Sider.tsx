import * as React from 'react';
import { useContext, useEffect, useRef, useState } from 'react';
import BarsOutlined from '@ant-design/icons/BarsOutlined';
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import { omit, useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import { validateBreakpoints } from '../_util/responsiveObserver';
import type { Breakpoint } from '../_util/responsiveObserver';
import { ConfigContext } from '../config-provider';
import { LayoutContext } from './context';
import useStyle from './style/sider';
import { useToken } from '../theme/internal';

const isNumeric = (val: any) =>
  !Number.isNaN(Number.parseFloat(val)) && Number.isFinite(Number(val));

export interface SiderContextProps {
  siderCollapsed?: boolean;
}

export const SiderContext: React.Context<SiderContextProps> = React.createContext({});

export type CollapseType = 'clickTrigger' | 'responsive';

export type SiderTheme = 'light' | 'dark';

export type SiderSemanticType = {
  classNames?: {
    root?: string;
    body?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    body?: React.CSSProperties;
  };
};

export type SiderSemanticAllType = GenerateSemantic<SiderSemanticType, SiderProps>;

export interface SiderProps extends React.HTMLAttributes<HTMLDivElement> {
  prefixCls?: string;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  reverseArrow?: boolean;
  onCollapse?: (collapsed: boolean, type: CollapseType) => void;
  zeroWidthTriggerStyle?: React.CSSProperties;
  trigger?: React.ReactNode;
  width?: number | string;
  collapsedWidth?: number | string;
  breakpoint?: Breakpoint;
  theme?: SiderTheme;
  onBreakpoint?: (broken: boolean) => void;
  classNames?: SiderSemanticAllType['classNamesAndFn'];
  styles?: SiderSemanticAllType['stylesAndFn'];
}

export interface SiderState {
  collapsed?: boolean;
  below: boolean;
}

const generateId = (() => {
  let i = 0;
  return (prefix = '') => {
    i += 1;
    return `${prefix}${i}`;
  };
})();

const Sider = React.forwardRef<HTMLDivElement, SiderProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    trigger,
    children,
    defaultCollapsed = false,
    theme = 'dark',
    style = {},
    collapsible = false,
    reverseArrow = false,
    width = 200,
    collapsedWidth = 80,
    zeroWidthTriggerStyle,
    breakpoint,
    onCollapse,
    onBreakpoint,
    classNames,
    styles,
    ...otherProps
  } = props;
  const { siderHook } = useContext(LayoutContext);

  const [collapsed, setCollapsed] = useControlledState(defaultCollapsed, props.collapsed);
  const [below, setBelow] = useState(false);

  const handleSetCollapsed = (value: boolean, type: CollapseType) => {
    setCollapsed(value);
    onCollapse?.(value, type);
  };

  const semanticProps: SiderProps = {
    ...props,
    collapsed,
    defaultCollapsed,
    theme,
    style,
    collapsible,
    reverseArrow,
    width,
    collapsedWidth,
    zeroWidthTriggerStyle,
    breakpoint,
    onCollapse,
    onBreakpoint,
  };

  const [mergedClassNames, mergedStyles] = useMergeSemantic([classNames], [styles], {
    props: semanticProps,
  });

  // =========================== Prefix ===========================
  const { getPrefixCls, direction } = useContext(ConfigContext);
  const prefixCls = getPrefixCls('layout-sider', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  // ========================= Responsive =========================
  const [, token] = useToken();
  // Only check & compute breakpoint widths when the responsive collapse is
  // enabled, so Siders without `breakpoint` are unaffected by unrelated
  // breakpoint token mis-configurations.
  const validatedToken = breakpoint ? validateBreakpoints(token) : undefined;
  const breakpointWidth = breakpoint
    ? (validatedToken as unknown as Record<string, number>)[`screen${breakpoint.toUpperCase()}`]
    : undefined;
  const breakpointMaxWidth =
    breakpointWidth !== undefined ? Number((breakpointWidth - 0.02).toFixed(2)) : undefined;

  const responsiveHandlerRef = useRef<(mql: MediaQueryListEvent | MediaQueryList) => void>(null);
  responsiveHandlerRef.current = (mql: MediaQueryListEvent | MediaQueryList) => {
    setBelow(mql.matches);
    onBreakpoint?.(mql.matches);

    if (collapsed !== mql.matches) {
      handleSetCollapsed(mql.matches, 'responsive');
    }
  };

  useEffect(() => {
    function responsiveHandler(mql: MediaQueryListEvent | MediaQueryList) {
      return responsiveHandlerRef.current?.(mql);
    }
    let mql: MediaQueryList;
    if (
      typeof window?.matchMedia !== 'undefined' &&
      breakpoint &&
      breakpointMaxWidth !== undefined
    ) {
      mql = window.matchMedia(`screen and (max-width: ${breakpointMaxWidth}px)`);
      if (isFunction(mql?.addEventListener)) {
        mql.addEventListener('change', responsiveHandler);
      }
      responsiveHandler(mql);
    }
    return () => {
      if (isFunction(mql?.removeEventListener)) {
        mql.removeEventListener('change', responsiveHandler);
      }
    };
  }, [breakpoint, breakpointMaxWidth]);

  useEffect(() => {
    const uniqueId = generateId('ant-sider-');
    siderHook.addSider(uniqueId);
    return () => siderHook.removeSider(uniqueId);
  }, []);

  const toggle = () => {
    handleSetCollapsed(!collapsed, 'clickTrigger');
  };

  const divProps = omit(otherProps, ['collapsed']);
  const rawWidth = collapsed ? collapsedWidth : width;
  // use "px" as fallback unit for width
  const siderWidth = isNumeric(rawWidth) ? `${rawWidth}px` : String(rawWidth);
  // special trigger when collapsedWidth == 0
  const zeroWidthTrigger =
    Number.parseFloat(String(collapsedWidth || 0)) === 0 ? (
      <span
        onClick={toggle}
        className={clsx(
          `${prefixCls}-zero-width-trigger`,
          `${prefixCls}-zero-width-trigger-${reverseArrow ? 'right' : 'left'}`,
        )}
        style={zeroWidthTriggerStyle}
      >
        {trigger || <BarsOutlined />}
      </span>
    ) : null;

  const reverseIcon = (direction === 'rtl') === !reverseArrow;

  const iconObj = {
    expanded: reverseIcon ? <RightOutlined /> : <LeftOutlined />,
    collapsed: reverseIcon ? <LeftOutlined /> : <RightOutlined />,
  };

  const status = collapsed ? 'collapsed' : 'expanded';
  const defaultTrigger = iconObj[status];
  const triggerDom =
    trigger !== null
      ? zeroWidthTrigger || (
          <div className={`${prefixCls}-trigger`} onClick={toggle} style={{ width: siderWidth }}>
            {trigger || defaultTrigger}
          </div>
        )
      : null;

  const divStyle: React.CSSProperties = {
    ...style,
    flex: `0 0 ${siderWidth}`,
    maxWidth: siderWidth, // Fix width transition bug in IE11
    minWidth: siderWidth, // https://github.com/ant-design/ant-design/issues/6349
    width: siderWidth,
  };

  const siderCls = clsx(
    prefixCls,
    `${prefixCls}-${theme}`,
    {
      [`${prefixCls}-collapsed`]: !!collapsed,
      [`${prefixCls}-has-trigger`]: collapsible && trigger !== null && !zeroWidthTrigger,
      [`${prefixCls}-below`]: !!below,
      [`${prefixCls}-zero-width`]: Number.parseFloat(siderWidth) === 0,
    },
    className,
    mergedClassNames.root,
    hashId,
    cssVarCls,
  );

  const contextValue = React.useMemo<SiderContextProps>(
    () => ({ siderCollapsed: collapsed }),
    [collapsed],
  );

  return (
    <SiderContext.Provider value={contextValue}>
      <aside
        className={siderCls}
        {...divProps}
        style={{ ...mergedStyles.root, ...divStyle }}
        ref={ref}
      >
        <div
          className={clsx(`${prefixCls}-children`, mergedClassNames.body)}
          style={mergedStyles.body}
        >
          {children}
        </div>
        {collapsible || (below && zeroWidthTrigger) ? triggerDom : null}
      </aside>
    </SiderContext.Provider>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Sider.displayName = 'Sider';
}

export default Sider;
