import * as React from 'react';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { ConfigContext, useComponentConfig } from '../config-provider/context';
import { LayoutContext } from './context';
import useHasSider from './hooks/useHasSider';
import useStyle from './style';

export interface GeneratorProps {
  suffixCls?: string;
  tagName: 'header' | 'footer' | 'main' | 'div';
  displayName: string;
}

export interface BasicProps extends React.HTMLAttributes<HTMLDivElement> {
  prefixCls?: string;
  suffixCls?: string;
  rootClassName?: string;
  hasSider?: boolean;
}

export type HeaderTheme = 'light' | 'dark';

export interface HeaderProps extends BasicProps {
  /** Color theme of the header, `dark` by default */
  theme?: HeaderTheme;
}

interface BasicPropsWithTagName extends BasicProps {
  tagName: 'header' | 'footer' | 'main' | 'div';
  theme?: HeaderTheme;
}

const generator = <P extends BasicProps = BasicProps>({
  suffixCls,
  tagName,
  displayName,
}: GeneratorProps) => {
  return (Component: React.ComponentType<BasicPropsWithTagName & React.RefAttributes<any>>) => {
    const Adapter = React.forwardRef<HTMLElement, P>((props, ref) => (
      <Component ref={ref} suffixCls={suffixCls} tagName={tagName} {...props} />
    ));
    if (process.env.NODE_ENV !== 'production') {
      Adapter.displayName = displayName;
    }
    return Adapter;
  };
};

const Basic = React.forwardRef<HTMLDivElement, BasicPropsWithTagName>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    suffixCls,
    className,
    rootClassName,
    tagName: TagName,
    theme,
    ...others
  } = props;

  const passedProps = omit(others, ['hasSider']);

  const { getPrefixCls } = React.useContext(ConfigContext);
  const prefixCls = getPrefixCls('layout', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const suffixedCls = suffixCls ? `${prefixCls}-${suffixCls}` : prefixCls;

  return (
    <TagName
      className={clsx(
        customizePrefixCls,
        suffixedCls,
        {
          // Only Header supports `theme`. `dark` keeps the default header style.
          [`${suffixedCls}-light`]: suffixCls === 'header' && theme === 'light',
        },
        className,
        rootClassName,
        hashId,
        cssVarCls,
      )}
      ref={ref}
      {...passedProps}
    />
  );
});

const BasicLayout = React.forwardRef<HTMLDivElement, BasicPropsWithTagName>((props, ref) => {
  const { direction } = React.useContext(ConfigContext);

  const [siders, setSiders] = React.useState<string[]>([]);

  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    children,
    hasSider,
    tagName: Tag,
    style,
    ...others
  } = props;

  const passedProps = omit(others, ['suffixCls']);

  const {
    getPrefixCls,
    className: contextClassName,
    style: contextStyle,
  } = useComponentConfig('layout');
  const prefixCls = getPrefixCls('layout', customizePrefixCls);

  const mergedHasSider = useHasSider(siders, children, hasSider);

  const [hashId, cssVarCls] = useStyle(prefixCls);
  const classString = clsx(
    prefixCls,
    {
      [`${prefixCls}-has-sider`]: mergedHasSider,
      [`${prefixCls}-rtl`]: direction === 'rtl',
    },
    contextClassName,
    className,
    rootClassName,
    hashId,
    cssVarCls,
  );

  const contextValue = React.useMemo(
    () => ({
      siderHook: {
        addSider: (id: string) => {
          setSiders((prev) => [...prev, id]);
        },
        removeSider: (id: string) => {
          setSiders((prev) => {
            // Remove only one registration when multiple siders share an ID.
            const index = prev.indexOf(id);
            return prev.filter((_, currentIndex) => currentIndex !== index);
          });
        },
      },
    }),
    [],
  );

  return (
    <LayoutContext.Provider value={contextValue}>
      <Tag ref={ref} className={classString} style={{ ...contextStyle, ...style }} {...passedProps}>
        {children}
      </Tag>
    </LayoutContext.Provider>
  );
});

const Layout = generator({
  tagName: 'div',
  displayName: 'Layout',
})(BasicLayout);

const Header = generator<HeaderProps>({
  suffixCls: 'header',
  tagName: 'header',
  displayName: 'Header',
})(Basic);

const Footer = generator({
  suffixCls: 'footer',
  tagName: 'footer',
  displayName: 'Footer',
})(Basic);

const Content = generator({
  suffixCls: 'content',
  tagName: 'main',
  displayName: 'Content',
})(Basic);

export { Content, Footer, Header };

export default Layout;
