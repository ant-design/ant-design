import type { Component } from 'react';
import React from 'react';
import HolderOutlined from '@ant-design/icons/HolderOutlined';
import type { CSSMotionProps } from '@rc-component/motion';
import type {
  BasicDataNode,
  DataNode,
  TreeProps as RcTreeProps,
  TreeNodeProps,
} from '@rc-component/tree';
import RcTree from '@rc-component/tree';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import initCollapseMotion from '../_util/motion';
import { devUseWarning } from '../_util/warning';
import { ConfigContext, useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import { useToken } from '../theme/internal';
import useStyle from './style';
import dropIndicatorRender from './utils/dropIndicator';
import SwitcherIconCom from './utils/iconUtil';

export type SwitcherIcon = React.ReactNode | ((props: AntTreeNodeProps) => React.ReactNode);
export type TreeLeafIcon = React.ReactNode | ((props: AntTreeNodeProps) => React.ReactNode);
type TreeIcon = React.ReactNode | ((props: AntdTreeNodeAttribute) => React.ReactNode);

export interface AntdTreeNodeAttribute {
  eventKey: string;
  prefixCls: string;
  className: string;
  expanded: boolean;
  selected: boolean;
  checked: boolean;
  halfChecked: boolean;
  children: React.ReactNode;
  title: React.ReactNode;
  pos: string;
  dragOver: boolean;
  dragOverGapTop: boolean;
  dragOverGapBottom: boolean;
  isLeaf: boolean;
  selectable: boolean;
  disabled: boolean;
  disableCheckbox: boolean;
}

export interface AntTreeNodeProps {
  className?: string;
  checkable?: boolean;
  disabled?: boolean;
  disableCheckbox?: boolean;
  title?: React.ReactNode | ((data: DataNode) => React.ReactNode);
  key?: React.Key;
  eventKey?: React.Key;
  isLeaf?: boolean;
  checked?: boolean;
  expanded?: boolean;
  loading?: boolean;
  selected?: boolean;
  selectable?: boolean;
  icon?: TreeIcon;
  children?: React.ReactNode;
  [customProp: string]: any;
}

export interface AntTreeNode extends Component<AntTreeNodeProps> {}

export interface AntTreeNodeBaseEvent {
  node: AntTreeNode;
  nativeEvent: MouseEvent;
}

export interface AntTreeNodeCheckedEvent extends AntTreeNodeBaseEvent {
  event: 'check';
  checked?: boolean;
  checkedNodes?: AntTreeNode[];
}

export interface AntTreeNodeSelectedEvent extends AntTreeNodeBaseEvent {
  event: 'select';
  selected?: boolean;
  selectedNodes?: DataNode[];
}

export interface AntTreeNodeExpandedEvent extends AntTreeNodeBaseEvent {
  expanded?: boolean;
}

export interface AntTreeNodeMouseEvent {
  node: AntTreeNode;
  event: React.DragEvent<HTMLElement>;
}

export interface AntTreeNodeDragEnterEvent extends AntTreeNodeMouseEvent {
  expandedKeys: React.Key[];
}

export interface AntTreeNodeDropEvent {
  node: AntTreeNode;
  dragNode: AntTreeNode;
  dragNodesKeys: React.Key[];
  dropPosition: number;
  dropToGap?: boolean;
  event: React.MouseEvent<HTMLElement>;
}

// [Legacy] Compatible for v3
export type TreeNodeNormal = DataNode;

type DraggableFn = (node: DataNode) => boolean;

interface DraggableConfig {
  icon?: React.ReactNode;
  nodeDraggable?: DraggableFn;
}

export type TreeSemanticType = {
  classNames?: {
    root?: string;
    item?: string;
    itemIcon?: string;
    itemTitle?: string;
    itemSwitcher?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    item?: React.CSSProperties;
    itemIcon?: React.CSSProperties;
    itemTitle?: React.CSSProperties;
    itemSwitcher?: React.CSSProperties;
  };
};

export type TreeSemanticAllType = GenerateSemantic<TreeSemanticType, TreeProps>;

export interface TreeProps<T extends BasicDataNode = DataNode>
  extends Omit<
    RcTreeProps<T>,
    | 'prefixCls'
    | 'showLine'
    | 'direction'
    | 'draggable'
    | 'icon'
    | 'switcherIcon'
    | 'classNames'
    | 'styles'
    | 'rootStyle'
  > {
  showLine?: boolean | { showLeafIcon: boolean | TreeLeafIcon };
  className?: string;
  classNames?: TreeSemanticAllType['classNamesAndFn'];
  styles?: TreeSemanticAllType['stylesAndFn'];
  /** @deprecated Please use `styles.root` instead */
  rootStyle?: React.CSSProperties;
  /** Whether to support multiple selection */
  multiple?: boolean;
  /** Whether to automatically expand the parent node */
  autoExpandParent?: boolean;
  /** Node selection in Checkable state is fully controlled (the selected state of parent and child nodes is no longer associated) */
  checkStrictly?: boolean;
  /** Whether to support selection */
  checkable?: boolean;
  /** whether to disable the tree */
  disabled?: boolean;
  /** Expand all tree nodes by default */
  defaultExpandAll?: boolean;
  /** Expand the corresponding tree node by default */
  defaultExpandParent?: boolean;
  /** Expand the specified tree node by default */
  defaultExpandedKeys?: React.Key[];
  /** (Controlled) Expand the specified tree node */
  expandedKeys?: React.Key[];
  /** (Controlled) Tree node with checked checkbox */
  checkedKeys?: React.Key[] | { checked: React.Key[]; halfChecked: React.Key[] };
  /** Tree node with checkbox checked by default */
  defaultCheckedKeys?: React.Key[];
  /** (Controlled) Set the selected tree node */
  selectedKeys?: React.Key[];
  /** Tree node selected by default */
  defaultSelectedKeys?: React.Key[];
  selectable?: boolean;
  /**
   * @deprecated It has no effect — the underlying tree component never reads it. Use `filterTreeNode` instead.
   *   Kept only for type compatibility; to be removed in the next major version.
   */
  filterAntTreeNode?: (node: AntTreeNode) => boolean;
  loadedKeys?: React.Key[];
  /** Set the node to be draggable (IE>8) */
  draggable?: DraggableFn | boolean | DraggableConfig;
  style?: React.CSSProperties;
  showIcon?: boolean;
  icon?: TreeIcon;
  switcherIcon?: SwitcherIcon;
  switcherLoadingIcon?: React.ReactNode;
  prefixCls?: string;
  children?: React.ReactNode;
  blockNode?: boolean;
}

export type TreeComponent = <T extends BasicDataNode | DataNode = DataNode>(
  props: React.PropsWithChildren<TreeProps<T>> & React.RefAttributes<RcTree>,
) => React.ReactElement;

interface InternalTreeProps extends TreeProps {
  renderSwitcherExtra?: (nodeProps: TreeNodeProps) => React.ReactElement | null;
}

const Tree = React.forwardRef<RcTree, InternalTreeProps>((oriProps, ref) => {
  const { renderSwitcherExtra, ...props } = oriProps;
  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('tree');
  const { virtual } = React.useContext(ConfigContext);
  const {
    prefixCls: customizePrefixCls,
    className,
    showIcon = false,
    showLine,
    switcherIcon,
    switcherLoadingIcon,
    blockNode = false,
    children,
    checkable = false,
    selectable = true,
    draggable,
    disabled,
    motion: customMotion,
    style,
    rootClassName,
    rootStyle,
    classNames,
    styles,
    icon,
  } = props;

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Tree');
    warning.deprecated(!rootStyle, 'rootStyle', 'styles.root');
  }

  const contextDisabled = React.useContext(DisabledContext);
  const mergedDisabled = disabled ?? contextDisabled;

  const prefixCls = getPrefixCls('tree', customizePrefixCls);
  const rootPrefixCls = getPrefixCls();

  const motion: CSSMotionProps = customMotion ?? {
    ...initCollapseMotion(rootPrefixCls),
    motionAppear: false,
  };

  // =========== Merged Props for Semantic ==========
  const mergedProps: TreeProps = {
    ...props,
    showIcon,
    blockNode,
    checkable,
    selectable,
    disabled: mergedDisabled,
    motion,
  };

  const rootStyleRoot = useSemanticRootStyle(rootStyle);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    TreeSemanticAllType['classNames'],
    TreeSemanticAllType['styles'],
    TreeProps
  >([contextClassNames, classNames], [contextStyles, rootStyleRoot, styles], {
    props: mergedProps,
  });

  const newProps = {
    ...mergedProps,
    showLine: Boolean(showLine),
    icon: icon as RcTreeProps<DataNode>['icon'],
    dropIndicatorRender: dropIndicatorRender as RcTreeProps<DataNode>['dropIndicatorRender'],
  };

  const [hashId, cssVarCls] = useStyle(prefixCls);
  const [, token] = useToken();

  const itemHeight = token.paddingXS / 2 + (token.Tree?.titleHeight || token.controlHeightSM);

  const draggableConfig = React.useMemo(() => {
    if (!draggable) {
      return false;
    }

    let mergedDraggable: DraggableConfig = {};
    switch (typeof draggable) {
      case 'function':
        mergedDraggable.nodeDraggable = draggable;
        break;
      case 'object':
        mergedDraggable = { ...draggable };
        break;
      default:
        break;
      // Do nothing
    }

    if (mergedDraggable.icon !== false) {
      mergedDraggable.icon = mergedDraggable.icon || <HolderOutlined />;
    }

    return mergedDraggable;
  }, [draggable]);

  const renderSwitcherIcon = (nodeProps: TreeNodeProps) => {
    const iconNode = (
      <SwitcherIconCom
        prefixCls={prefixCls}
        switcherIcon={switcherIcon}
        switcherLoadingIcon={switcherLoadingIcon}
        treeNodeProps={nodeProps}
        showLine={showLine}
      />
    );
    const extra = renderSwitcherExtra?.(nodeProps);
    if (!extra) {
      return iconNode;
    }
    return (
      <>
        {iconNode}
        {extra}
      </>
    );
  };
  return (
    <RcTree
      itemHeight={itemHeight}
      ref={ref}
      virtual={virtual}
      {...newProps}
      // newProps may contain style so declare style below it
      prefixCls={prefixCls}
      className={clsx(
        {
          [`${prefixCls}-icon-hide`]: !showIcon,
          [`${prefixCls}-block-node`]: blockNode,
          [`${prefixCls}-unselectable`]: !selectable,
          [`${prefixCls}-rtl`]: direction === 'rtl',
          [`${prefixCls}-disabled`]: mergedDisabled,
        },
        contextClassName,
        className,
        hashId,
        cssVarCls,
      )}
      style={{ ...contextStyle, ...style }}
      rootClassName={clsx(mergedClassNames.root, rootClassName)}
      rootStyle={mergedStyles.root}
      classNames={mergedClassNames}
      styles={mergedStyles}
      direction={direction}
      checkable={checkable ? <span className={`${prefixCls}-checkbox-inner`} /> : checkable}
      selectable={selectable}
      switcherIcon={renderSwitcherIcon}
      draggable={draggableConfig}
    >
      {children}
    </RcTree>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Tree.displayName = 'Tree';
}

export default Tree as typeof Tree & TreeComponent;
