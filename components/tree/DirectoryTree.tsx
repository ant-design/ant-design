import * as React from 'react';
import FileOutlined from '@ant-design/icons/FileOutlined';
import FolderOpenOutlined from '@ant-design/icons/FolderOpenOutlined';
import FolderOutlined from '@ant-design/icons/FolderOutlined';
import { conductExpandParent, convertDataToEntities, convertTreeToData } from '@rc-component/tree';
import type RcTree from '@rc-component/tree';
import type { BasicDataNode, DataNode, EventDataNode, TreeNodeProps } from '@rc-component/tree';
import { useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import { isFunction } from '../_util/is';
import { ConfigContext } from '../config-provider/context';
import type { AntdTreeNodeAttribute, TreeProps } from './Tree';
import Tree from './Tree';
import { calcRangeKeys, convertDirectoryKeysToNodes } from './utils/dictUtil';

export type ExpandAction = false | 'click' | 'doubleClick';

export interface DirectoryTreeFileDropInfo<T extends BasicDataNode = DataNode> {
  event: React.DragEvent<HTMLElement>;
  node: T;
  files: FileList;
}

export interface DirectoryTreeProps<T extends BasicDataNode = DataNode> extends TreeProps<T> {
  allowFileDrop?: boolean;
  expandAction?: ExpandAction;
  onFileDrop?: (info: DirectoryTreeFileDropInfo<T>) => void;
}

type DirectoryTreeCompoundedComponent = (<T extends BasicDataNode | DataNode = DataNode>(
  props: React.PropsWithChildren<DirectoryTreeProps<T>> & React.RefAttributes<RcTree>,
) => React.ReactElement) &
  Pick<React.FC, 'displayName'>;

export interface DirectoryTreeState {
  expandedKeys?: React.Key[];
  selectedKeys?: React.Key[];
}

function getIcon(props: AntdTreeNodeAttribute): React.ReactNode {
  const { isLeaf, expanded } = props;
  if (isLeaf) {
    return <FileOutlined />;
  }
  return expanded ? <FolderOpenOutlined /> : <FolderOutlined />;
}

function getTreeData({ treeData, children }: DirectoryTreeProps) {
  return treeData || convertTreeToData(children);
}

const DirectoryTree = React.forwardRef<RcTree, DirectoryTreeProps>((oriProps, ref) => {
  const { defaultExpandAll, defaultExpandParent = true, defaultExpandedKeys, ...props } = oriProps;

  // Shift click usage
  const lastSelectedKeyRef = React.useRef<React.Key>(null);

  const cachedSelectedKeysRef = React.useRef<React.Key[]>(null);

  const getInitExpandedKeys = () => {
    const { keyEntities } = convertDataToEntities(getTreeData(props), {
      fieldNames: props.fieldNames,
    });

    let initExpandedKeys: React.Key[];
    const mergedExpandedKeys = props.expandedKeys || defaultExpandedKeys || [];

    // Expanded keys
    if (defaultExpandAll) {
      initExpandedKeys = Object.values(keyEntities).map(({ key }) => key);
    } else if (defaultExpandParent) {
      initExpandedKeys = conductExpandParent(mergedExpandedKeys, keyEntities);
    } else {
      initExpandedKeys = mergedExpandedKeys;
    }
    return initExpandedKeys;
  };

  const [selectedKeys, setSelectedKeys] = useControlledState<React.Key[]>(
    props.defaultSelectedKeys || [],
    props.selectedKeys,
  );

  const [expandedKeys, setExpandedKeys] = useControlledState<React.Key[]>(
    getInitExpandedKeys,
    props.expandedKeys,
  );

  const [fileDropNode, setFileDropNode] = React.useState<DataNode | null>(null);
  const fileDropRows = React.useMemo(() => new WeakMap<Element, DataNode>(), []);

  const onExpand = (
    keys: React.Key[],
    info: {
      node: EventDataNode<any>;
      expanded: boolean;
      nativeEvent: MouseEvent;
    },
  ) => {
    setExpandedKeys(keys);
    // Call origin function
    return props.onExpand?.(keys, info);
  };

  const onSelect = (
    keys: React.Key[],
    event: {
      event: 'select';
      selected: boolean;
      node: EventDataNode<DataNode>;
      selectedNodes: DataNode[];
      nativeEvent: MouseEvent;
    },
  ) => {
    const { multiple, fieldNames } = props;
    const { node, nativeEvent } = event;
    const { key = '' } = node;

    const treeData = getTreeData(props);

    // We need wrap this event since some value is not same
    const newEvent = {
      ...event,
      selected: true, // Directory selected always true
    };

    // Windows / Mac single pick
    const ctrlPick: boolean = nativeEvent?.ctrlKey || nativeEvent?.metaKey;
    const shiftPick: boolean = nativeEvent?.shiftKey;

    // Generate new selected keys
    let newSelectedKeys: React.Key[];
    if (multiple && ctrlPick) {
      // Control click
      newSelectedKeys = keys;
      lastSelectedKeyRef.current = key;
      cachedSelectedKeysRef.current = newSelectedKeys;
      newEvent.selectedNodes = convertDirectoryKeysToNodes(treeData, newSelectedKeys, fieldNames);
    } else if (multiple && shiftPick) {
      // Shift click
      newSelectedKeys = Array.from(
        new Set([
          ...(cachedSelectedKeysRef.current || []),
          ...calcRangeKeys({
            treeData,
            expandedKeys,
            startKey: key,
            endKey: lastSelectedKeyRef.current!,
            fieldNames,
          }),
        ]),
      );
      newEvent.selectedNodes = convertDirectoryKeysToNodes(treeData, newSelectedKeys, fieldNames);
    } else {
      // Single click
      newSelectedKeys = [key];
      lastSelectedKeyRef.current = key;
      cachedSelectedKeysRef.current = newSelectedKeys;
      newEvent.selectedNodes = convertDirectoryKeysToNodes(treeData, newSelectedKeys, fieldNames);
    }

    props.onSelect?.(newSelectedKeys, newEvent);
    setSelectedKeys(newSelectedKeys);
  };
  const { getPrefixCls, direction } = React.useContext(ConfigContext);

  const {
    allowFileDrop,
    prefixCls: customizePrefixCls,
    className,
    showIcon = true,
    expandAction = 'click',
    onFileDrop: onFileDropCallback,
    titleRender,
    ...restProps
  } = props;

  const prefixCls = getPrefixCls('tree', customizePrefixCls);
  const titleField = props.fieldNames?.title ?? 'title';

  const connectClassName = clsx(
    `${prefixCls}-directory`,
    {
      [`${prefixCls}-directory-rtl`]: direction === 'rtl',
    },
    className,
  );

  const handleFileDrag = (event: React.DragEvent<HTMLElement>) => {
    const { dataTransfer } = event;
    const { files, types } = dataTransfer;
    if (!files.length && !types.includes('Files')) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const row = (event.target as Element).closest('[role="treeitem"]');
    const node = row && row.getAttribute('aria-disabled') !== 'true' && fileDropRows.get(row);

    if (event.type === 'drop') {
      setFileDropNode(null);
      if (node && files.length) {
        onFileDropCallback?.({ event, node, files });
      }
    } else {
      dataTransfer.dropEffect = node ? 'copy' : 'none';
      setFileDropNode(node || null);
    }
  };

  const targetCls = `${prefixCls}-file-drop-target`;
  const renderFileDropTarget = (node: DataNode, hidden = false) => {
    let row: Element | null;
    return (
      <span
        ref={(target) => {
          // React can reuse the row even when the title renderer changes.
          if (row) {
            fileDropRows.delete(row);
          }
          row = target?.closest('[role="treeitem"]') ?? null;
          if (row) {
            fileDropRows.set(row, node);
          }
        }}
        hidden={hidden}
        className={clsx(targetCls, fileDropNode === node && `${targetCls}-active`)}
      >
        {!hidden &&
          (titleRender ? titleRender(node) : (Reflect.get(node, titleField) as React.ReactNode))}
      </span>
    );
  };

  // rc-tree renders function titles directly, bypassing titleRender even for custom fields.
  const renderSwitcherExtra = ({ title, data }: TreeNodeProps) =>
    data && isFunction(title) ? renderFileDropTarget(data, true) : null;

  const treeNode = (
    <Tree
      icon={getIcon}
      ref={ref}
      blockNode
      {...restProps}
      draggable={!allowFileDrop && restProps.draggable}
      showIcon={showIcon}
      expandAction={expandAction}
      prefixCls={prefixCls}
      className={connectClassName}
      defaultExpandParent={defaultExpandParent}
      expandedKeys={expandedKeys}
      selectedKeys={selectedKeys}
      onSelect={onSelect}
      onExpand={onExpand}
      titleRender={allowFileDrop ? renderFileDropTarget : titleRender}
      renderSwitcherExtra={allowFileDrop ? renderSwitcherExtra : undefined}
    />
  );

  if (allowFileDrop) {
    return (
      <div
        className={`${prefixCls}-directory-file-drop`}
        onDragOver={handleFileDrag}
        onDrop={handleFileDrag}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setFileDropNode(null);
          }
        }}
      >
        {treeNode}
      </div>
    );
  }

  return treeNode;
}) as DirectoryTreeCompoundedComponent;

if (process.env.NODE_ENV !== 'production') {
  DirectoryTree.displayName = 'DirectoryTree';
}

export default DirectoryTree;
