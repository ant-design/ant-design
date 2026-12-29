import * as React from 'react';
import { SubMenu as RcSubMenu, useFullPath } from '@rc-component/menu';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { useZIndex } from '../_util/hooks';
import { cloneElement } from '../_util/reactNode';
import type { SubMenuType } from './interface';
import type { MenuContextProps } from './MenuContext';
import MenuContext from './MenuContext';

export interface SubMenuProps
  extends Omit<SubMenuType, 'ref' | 'key' | 'children' | 'label' | 'title'> {
  title?: React.ReactNode;
  children?: React.ReactNode;
}

const SubMenu: React.FC<SubMenuProps> = (props) => {
  const { popupClassName, icon, title, theme: customTheme } = props;
  const context = React.useContext(MenuContext);
  const {
    prefixCls,
    inlineCollapsed,
    theme: contextTheme,
    firstLevel,
    classNames,
    styles,
  } = context;

  const parentPath = useFullPath();

  const semanticClassNames = firstLevel ? classNames : classNames?.subMenu;
  const semanticStyles = firstLevel ? styles : styles?.subMenu;
  const subItemContentClassName = semanticClassNames?.subItemContent;
  const subItemContentStyle = semanticStyles?.subItemContent;

  const titleContent = (
    <span
      className={clsx(`${prefixCls}-title-content`, subItemContentClassName)}
      style={subItemContentStyle}
    >
      {title}
    </span>
  );

  let titleNode: React.ReactNode;

  if (!icon) {
    titleNode =
      inlineCollapsed && !parentPath.length && title && typeof title === 'string' ? (
        <div className={`${prefixCls}-inline-collapsed-noicon`}>{title.charAt(0)}</div>
      ) : (
        titleContent
      );
  } else {
    // inline-collapsed.md demo 依赖 span 来隐藏文字,有 icon 属性，则内部包裹一个 span
    // ref: https://github.com/ant-design/ant-design/pull/23456
    const titleIsSpan = React.isValidElement(title) && title.type === 'span';
    titleNode = (
      <>
        {cloneElement(icon, (oriProps) => ({
          className: clsx(oriProps.className, `${prefixCls}-item-icon`, classNames?.itemIcon),
          style: { ...oriProps.style, ...styles?.itemIcon },
        }))}
        {titleIsSpan
          ? cloneElement(title, (oriProps) => ({
              className: clsx(
                `${prefixCls}-title-content`,
                subItemContentClassName,
                oriProps.className,
              ),
              style: { ...subItemContentStyle, ...oriProps.style },
            }))
          : titleContent}
      </>
    );
  }

  const contextValue = React.useMemo<MenuContextProps>(
    () => ({ ...context, firstLevel: false }),
    [context],
  );

  // ============================ zIndex ============================
  const [zIndex] = useZIndex('Menu');

  return (
    <MenuContext.Provider value={contextValue}>
      <RcSubMenu
        {...omit(props, ['icon'])}
        title={titleNode}
        classNames={{
          list: classNames?.subMenu?.list,
          listTitle: classNames?.subMenu?.itemTitle,
          subItem: semanticClassNames?.subItem,
          subItemTitle: semanticClassNames?.subItemTitle,
        }}
        styles={{
          list: styles?.subMenu?.list,
          listTitle: styles?.subMenu?.itemTitle,
          subItem: semanticStyles?.subItem,
          subItemTitle: semanticStyles?.subItemTitle,
        }}
        popupClassName={clsx(
          prefixCls,
          popupClassName,
          classNames?.popup?.root,
          `${prefixCls}-${customTheme || contextTheme}`,
        )}
        popupStyle={{
          zIndex,
          // fix: https://github.com/ant-design/ant-design/issues/47826#issuecomment-2360737237
          ...props.popupStyle,
          ...styles?.popup?.root,
        }}
      />
    </MenuContext.Provider>
  );
};

export default SubMenu;
