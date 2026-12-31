import React from 'react';
import type RcTree from '@rc-component/tree';
import type { BasicDataNode } from '@rc-component/tree';
import debounce from 'lodash/debounce';

import type { TreeProps } from '..';
import Tree from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';

const { DirectoryTree, TreeNode } = Tree;

interface FileDropTreeNode extends BasicDataNode {
  id: number;
  label: string;
}

jest.mock('lodash/debounce');

describe('Directory Tree', () => {
  mountTest(Tree);
  mountTest(DirectoryTree);

  rtlTest(Tree);
  rtlTest(DirectoryTree);

  (debounce as any).mockImplementation((fn: () => void) => fn);

  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
    (debounce as any).mockRestore();
  });

  function createTree(props?: TreeProps & React.RefAttributes<RcTree>) {
    return (
      <DirectoryTree {...props}>
        <TreeNode key="0-0">
          <TreeNode key="0-0-0" />
          <TreeNode key="0-0-1" />
        </TreeNode>
        <TreeNode key="0-1">
          <TreeNode key="0-1-0" />
          <TreeNode key="0-1-1" />
        </TreeNode>
      </DirectoryTree>
    );
  }

  describe('expand', () => {
    it('click', () => {
      const onExpand = jest.fn();
      const { container } = render(createTree({ onExpand }));

      fireEvent.click(container.querySelector('.ant-tree-node-content-wrapper')!);
      act(() => {
        jest.runAllTimers();
      });
      expect(onExpand).toHaveBeenCalledWith(['0-0'], expect.anything());
      onExpand.mockReset();

      act(() => {
        jest.runAllTimers();
      });
      fireEvent.click(container.querySelector('.ant-tree-node-content-wrapper')!);
      act(() => {
        jest.runAllTimers();
      });
      expect(onExpand).toHaveBeenCalledWith([], expect.anything());
    });

    it('double click', () => {
      const onExpand = jest.fn();
      const { container } = render(createTree({ expandAction: 'doubleClick', onExpand }));

      fireEvent.doubleClick(container.querySelector('.ant-tree-node-content-wrapper')!);
      act(() => {
        jest.runAllTimers();
      });
      expect(onExpand).toHaveBeenCalledWith(['0-0'], expect.anything());
      onExpand.mockReset();

      act(() => {
        jest.runAllTimers();
      });
      fireEvent.doubleClick(container.querySelector('.ant-tree-node-content-wrapper')!);
      act(() => {
        jest.runAllTimers();
      });
      expect(onExpand).toHaveBeenCalledWith([], expect.anything());
    });

    describe('with state control', () => {
      const StateDirTree: React.FC<TreeProps> = (props) => {
        const [expandedKeys, setExpandedKeys] = React.useState<React.Key[]>([]);
        return (
          <DirectoryTree expandedKeys={expandedKeys} onExpand={setExpandedKeys} {...props}>
            <TreeNode key="0-0" title="parent">
              <TreeNode key="0-0-0" title="children" />
            </TreeNode>
          </DirectoryTree>
        );
      };

      it('click', async () => {
        const { container, asFragment } = render(<StateDirTree expandAction="click" />);

        fireEvent.click(container.querySelector('.ant-tree-node-content-wrapper')!);
        await waitFakeTimer();
        expect(asFragment().firstChild).toMatchSnapshot();
      });
      it('doubleClick', async () => {
        const { container, asFragment } = render(<StateDirTree expandAction="doubleClick" />);

        fireEvent.doubleClick(container.querySelector('.ant-tree-node-content-wrapper')!);
        await waitFakeTimer();
        expect(asFragment().firstChild).toMatchSnapshot();
      });
    });
  });

  it('defaultExpandAll', () => {
    const { asFragment } = render(createTree({ defaultExpandAll: true }));
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('select multi nodes when shift key down', () => {
    const treeData = [
      { title: 'leaf 0-0', key: '0-0-0', isLeaf: true },
      { title: 'leaf 0-1', key: '0-0-1', isLeaf: true },
      { title: 'leaf 1-0', key: '0-1-0', isLeaf: true },
      { title: 'leaf 1-1', key: '0-1-1', isLeaf: true },
    ];
    const { container } = render(
      <DirectoryTree multiple defaultExpandAll={false} treeData={treeData} />,
    );
    expect(container.querySelectorAll('.ant-tree-node-content-wrapper').length).toBe(4);
    expect(container.querySelectorAll('.ant-tree-node-selected').length).toBe(0);
    const leaf0 = container.querySelectorAll('.ant-tree-node-content-wrapper')[0];
    const leaf1 = container.querySelectorAll('.ant-tree-node-content-wrapper')[1];
    const leaf2 = container.querySelectorAll('.ant-tree-node-content-wrapper')[2];
    const leaf3 = container.querySelectorAll('.ant-tree-node-content-wrapper')[3];
    fireEvent.click(leaf2);
    fireEvent.click(leaf0, { shiftKey: true });
    expect(leaf0).toHaveClass('ant-tree-node-selected');
    expect(leaf1).toHaveClass('ant-tree-node-selected');
    expect(leaf2).toHaveClass('ant-tree-node-selected');
    expect(leaf3).not.toHaveClass('ant-tree-node-selected');
  });

  it.each([false, true])('skip unselectable nodes in shift selection (reverse: %s)', (reverse) => {
    const onSelect = jest.fn();
    const treeData = [
      { title: 'A', key: 'a' },
      {
        title: 'B',
        key: 'b',
        selectable: false,
        children: [{ title: 'B child', key: 'b-child' }],
      },
      {
        title: 'D',
        key: 'd',
        disabled: true,
        children: [{ title: 'D child', key: 'd-child' }],
      },
      { title: 'C', key: 'c' },
    ];
    const { container, getByText } = render(
      <DirectoryTree
        multiple
        defaultExpandAll
        expandAction={false}
        treeData={treeData}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(getByText('B'));
    fireEvent.click(getByText('D'));
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.click(getByText(reverse ? 'C' : 'A'));
    fireEvent.click(getByText(reverse ? 'A' : 'C'), { shiftKey: true });

    expect(onSelect).toHaveBeenLastCalledWith(
      reverse ? ['c', 'a', 'b-child', 'd-child'] : ['a', 'b-child', 'd-child', 'c'],
      expect.objectContaining({
        selectedNodes: [
          treeData[0],
          treeData[1].children![0],
          treeData[2].children![0],
          treeData[3],
        ],
      }),
    );
    expect(
      Array.from(container.querySelectorAll('.ant-tree-node-selected .ant-tree-title')).map(
        (node) => node.textContent,
      ),
    ).toEqual(['A', 'B child', 'D child', 'C']);
  });

  it('select range when the first selected key is 0', () => {
    const onSelect = jest.fn();
    const treeData = [
      { title: 'Zero', key: 0 },
      { title: 'One', key: 1 },
      { title: 'Two', key: 2 },
    ];
    const { container } = render(
      <DirectoryTree multiple treeData={treeData} onSelect={onSelect} />,
    );
    const nodes = container.querySelectorAll('.ant-tree-node-content-wrapper');

    fireEvent.click(nodes[0]);
    fireEvent.click(nodes[2], { shiftKey: true });

    expect(container.querySelectorAll('.ant-tree-node-selected')).toHaveLength(3);
    expect(onSelect).toHaveBeenLastCalledWith(
      [0, 1, 2],
      expect.objectContaining({ selectedNodes: treeData }),
    );
  });

  it('selects a range of numeric keys with defaultExpandAll', () => {
    const onSelect = jest.fn();
    const treeData = [
      {
        key: 1,
        title: 'Folder',
        children: [
          { key: 2, title: 'File A' },
          { key: 3, title: 'File B' },
          { key: 4, title: 'File C' },
        ],
      },
    ];
    const { getByText, container } = render(
      <DirectoryTree
        multiple
        defaultExpandAll
        expandAction="doubleClick"
        treeData={treeData}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(getByText('File A'));
    fireEvent.click(getByText('File C'), { shiftKey: true });

    expect(container.querySelectorAll('.ant-tree-node-selected')).toHaveLength(3);
    expect(onSelect).toHaveBeenLastCalledWith(
      [2, 3, 4],
      expect.objectContaining({ selectedNodes: treeData[0].children }),
    );
  });

  it('preserves numeric node keys when files are dropped from outside the browser', () => {
    const onFileDrop = jest.fn();
    const file = new File(['content'], 'example.txt', { type: 'text/plain' });
    const { container } = render(
      <DirectoryTree
        allowFileDrop
        treeData={[{ key: 0, title: 'Zero' }]}
        onFileDrop={onFileDrop}
      />,
    );

    const targets = container.querySelectorAll('.ant-tree-file-drop-target');
    expect(targets[0]).toHaveTextContent('Zero');

    fireEvent.drop(targets[0], {
      dataTransfer: { files: [file], types: ['Files'] },
    });

    expect(onFileDrop).toHaveBeenCalledWith(
      expect.objectContaining({
        files: [file],
        node: expect.objectContaining({ key: 0 }),
      }),
    );
  });

  it.each([
    ['folder icon', '.ant-tree-iconEle svg path'],
    ['content background', '.ant-tree-node-content-wrapper'],
    ['row background', null],
  ])('drops files on the %s of the original node with a custom key', (_, selector) => {
    const onFileDrop = jest.fn();
    const files = [new File(['content'], 'example.txt')];
    const folder = { id: 0, label: 'Folder', isLeaf: false };
    const { getAllByRole } = render(
      <DirectoryTree<FileDropTreeNode>
        allowFileDrop
        draggable
        fieldNames={{ key: 'id', title: 'label' }}
        treeData={[{ id: 1, label: 'Other' }, folder]}
        onFileDrop={onFileDrop}
      />,
    );
    const row = getAllByRole('treeitem')[1];
    const target = selector ? row.querySelector(selector)! : row;
    const dataTransfer = { dropEffect: 'none', files: [], types: ['Files'] };

    expect(row).toHaveAttribute('draggable', 'false');
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer: { files, types: ['Files'] } });

    expect(onFileDrop).toHaveBeenCalledTimes(1);
    expect(onFileDrop.mock.calls[0][0].node).toBe(folder);
    expect(onFileDrop.mock.calls[0][0].files).toBe(files);
    expect(dataTransfer.dropEffect).toBe('copy');
  });

  it('drops files on a function title even without an icon and respects title precedence', () => {
    const onFileDrop = jest.fn();
    const titleRender = jest.fn(() => 'Fallback');
    const title = jest.fn(() => <strong>Function title</strong>);
    const node = { key: 0, title, isLeaf: true };
    const { getByText, getByRole } = render(
      <DirectoryTree
        allowFileDrop
        showIcon={false}
        titleRender={titleRender}
        treeData={[node]}
        onFileDrop={onFileDrop}
      />,
    );
    const row = getByRole('treeitem');
    const dataTransfer = {
      dropEffect: 'none',
      files: [new File(['x'], 'x.txt')],
      types: ['Files'],
    };

    expect(title).toHaveBeenCalledWith(node);
    expect(titleRender).not.toHaveBeenCalled();
    fireEvent.dragOver(row, { dataTransfer });
    expect(dataTransfer.dropEffect).toBe('copy');
    expect(row.querySelector('.ant-tree-file-drop-target-active')).toBeTruthy();
    fireEvent.drop(getByText('Function title'), { dataTransfer });
    expect(onFileDrop).toHaveBeenCalledTimes(1);
    expect(onFileDrop.mock.calls[0][0].node).toBe(node);
    expect(row.querySelector('.ant-tree-file-drop-target-active')).toBeNull();
  });

  it('drops on the current node when a custom title changes to a function with the same key', () => {
    const onFileDrop = jest.fn();
    const props = { allowFileDrop: true, fieldNames: { key: 'id', title: 'label' }, onFileDrop };
    const initial = { id: 0, label: 'Folder', isLeaf: false };
    const current = { ...initial, label: () => 'Updated' };
    const { getByRole, rerender } = render(<DirectoryTree {...props} treeData={[initial]} />);
    const row = getByRole('treeitem');
    const dataTransfer = { files: [new File(['x'], 'x.txt')], types: ['Files'] };

    rerender(<DirectoryTree {...props} treeData={[current]} />);
    expect(row).toHaveTextContent('Updated');
    fireEvent.drop(row.querySelector('.ant-tree-iconEle svg path')!, { dataTransfer });
    expect(onFileDrop).toHaveBeenCalledTimes(1);
    expect(onFileDrop.mock.calls[0][0].node).toBe(current);

    rerender(<DirectoryTree {...props} treeData={[{ ...current, disabled: true }]} />);
    fireEvent.drop(row, { dataTransfer });
    expect(onFileDrop).toHaveBeenCalledTimes(1);
  });

  it('keeps an omitted title empty and accepts files on its row', () => {
    const onFileDrop = jest.fn();
    const node = { key: 0 };
    const { getByRole } = render(
      <DirectoryTree allowFileDrop treeData={[node]} onFileDrop={onFileDrop} />,
    );
    const row = getByRole('treeitem');
    expect(row.querySelector('.ant-tree-title')?.textContent).toBe('');
    fireEvent.drop(row, { dataTransfer: { files: [new File(['x'], 'x.txt')], types: ['Files'] } });
    expect(onFileDrop.mock.calls[0][0].node).toBe(node);
  });

  it('forgets the previous drop target when a node overrides both renderers', () => {
    const onFileDrop = jest.fn();
    const initial = { key: 0, title: 'Original' };
    const current = { key: 0, title: () => 'Updated', switcherIcon: <span>Custom</span> };
    const { getByRole, rerender } = render(
      <DirectoryTree allowFileDrop treeData={[initial]} onFileDrop={onFileDrop} />,
    );
    const row = getByRole('treeitem');
    rerender(<DirectoryTree allowFileDrop treeData={[current]} onFileDrop={onFileDrop} />);
    expect(row).toHaveTextContent('Updated');
    expect(row).toHaveTextContent('Custom');
    const dataTransfer = {
      dropEffect: 'copy',
      files: [new File(['x'], 'x.txt')],
      types: ['Files'],
    };
    fireEvent.dragOver(row, { dataTransfer });
    expect(dataTransfer.dropEffect).toBe('none');
    fireEvent.drop(row, { dataTransfer });
    expect(onFileDrop).not.toHaveBeenCalled();
  });

  it('accepts files on enabled leaf nodes and clears the target over empty space', () => {
    const onFileDrop = jest.fn();
    const leaf = { key: 'leaf', title: 'File', isLeaf: true };
    const { getByRole, getByText } = render(
      <DirectoryTree allowFileDrop treeData={[leaf]} onFileDrop={onFileDrop} />,
    );
    const files = [new File(['content'], 'example.txt')];
    const dataTransfer = { files, types: ['Files'] };
    const row = getByRole('treeitem');
    const tree = getByRole('tree');

    fireEvent.dragOver(row, { dataTransfer });
    expect(getByText('File')).toHaveClass('ant-tree-file-drop-target-active');
    fireEvent.dragOver(tree, { dataTransfer });
    expect(getByText('File')).not.toHaveClass('ant-tree-file-drop-target-active');
    fireEvent.drop(tree, { dataTransfer });
    expect(onFileDrop).not.toHaveBeenCalled();

    fireEvent.drop(row, { dataTransfer });
    expect(onFileDrop).toHaveBeenCalledTimes(1);
    expect(onFileDrop.mock.calls[0][0].node).toBe(leaf);
  });

  it.each(['node', 'tree'])('rejects external files when the %s is disabled', (disabled) => {
    const onFileDrop = jest.fn();
    const { getByText, getByRole } = render(
      <DirectoryTree
        allowFileDrop
        disabled={disabled === 'tree'}
        treeData={[{ key: 'folder', title: 'Folder', disabled: disabled === 'node' }]}
        onFileDrop={onFileDrop}
      />,
    );
    const title = getByText('Folder');
    const dataTransfer = {
      dropEffect: 'copy',
      files: [new File(['content'], 'example.txt')],
      types: ['Files'],
    };

    fireEvent.dragOver(title, { dataTransfer });
    expect(title).not.toHaveClass('ant-tree-file-drop-target-active');
    expect(dataTransfer.dropEffect).toBe('none');
    fireEvent.drop(title, { dataTransfer });
    fireEvent.drop(getByRole('treeitem'), { dataTransfer });
    expect(onFileDrop).not.toHaveBeenCalled();
  });

  it('only handles external file drags and preserves custom titles', () => {
    const onFileDrop = jest.fn();
    const file = new File(['content'], 'example.txt', { type: 'text/plain' });
    const { container } = render(
      <DirectoryTree
        allowFileDrop
        treeData={[{ key: 'custom', title: 'Custom' }]}
        titleRender={(node) => <strong>{node.title}</strong>}
        onFileDrop={onFileDrop}
      />,
    );
    const target = container.querySelector<HTMLElement>('.ant-tree-file-drop-target')!;
    const wrapper = container.querySelector<HTMLElement>('.ant-tree-directory-file-drop')!;

    expect(target.querySelector('strong')).toHaveTextContent('Custom');

    const textDrop = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(textDrop, 'dataTransfer', {
      value: { files: [], types: ['text/plain'] },
    });
    target.dispatchEvent(textDrop);
    expect(textDrop.defaultPrevented).toBe(false);
    expect(onFileDrop).not.toHaveBeenCalled();

    const textDragOver = new Event('dragover', { bubbles: true, cancelable: true });
    Object.defineProperty(textDragOver, 'dataTransfer', {
      value: { files: [], types: ['text/plain'] },
    });
    target.dispatchEvent(textDragOver);
    expect(textDragOver.defaultPrevented).toBe(false);

    fireEvent.dragOver(target.querySelector('strong')!, {
      dataTransfer: { dropEffect: 'none', files: [], types: ['Files'] },
    });
    expect(target).toHaveClass('ant-tree-file-drop-target-active');

    const innerDragLeave = new Event('dragleave', { bubbles: true });
    Object.defineProperty(innerDragLeave, 'relatedTarget', { value: target });
    target.dispatchEvent(innerDragLeave);
    expect(target).toHaveClass('ant-tree-file-drop-target-active');

    fireEvent.dragLeave(wrapper, { relatedTarget: document.body });
    expect(target).not.toHaveClass('ant-tree-file-drop-target-active');

    fireEvent.drop(wrapper, {
      dataTransfer: { files: [file], types: ['Files'] },
    });
    expect(onFileDrop).not.toHaveBeenCalled();

    fireEvent.drop(target, {
      dataTransfer: { files: [file], types: ['Files'] },
    });
    expect(onFileDrop).toHaveBeenCalledTimes(1);
    expect(target).not.toHaveClass('ant-tree-file-drop-target-active');
  });

  it('handles external file drags on SVG elements inside custom titles', () => {
    const onFileDrop = jest.fn();
    const file = new File(['content'], 'example.txt', { type: 'text/plain' });
    const treeData = [{ key: 'svg', title: 'Svg' }];
    const { container } = render(
      <DirectoryTree
        allowFileDrop
        treeData={treeData}
        titleRender={() => (
          <svg>
            <title>Svg</title>
            <path d="M0 0h10v10H0z" />
          </svg>
        )}
        onFileDrop={onFileDrop}
      />,
    );
    const target = container.querySelector<HTMLElement>('.ant-tree-file-drop-target')!;
    const path = target.querySelector('path')!;

    const textDrop = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(textDrop, 'dataTransfer', {
      value: { files: [], types: ['text/plain'] },
    });
    path.dispatchEvent(textDrop);
    expect(textDrop.defaultPrevented).toBe(false);
    expect(onFileDrop).not.toHaveBeenCalled();

    fireEvent.dragOver(path, {
      dataTransfer: { dropEffect: 'none', files: [], types: ['Files'] },
    });
    expect(target).toHaveClass('ant-tree-file-drop-target-active');

    fireEvent.drop(path, {
      dataTransfer: { files: [file], types: ['Files'] },
    });
    expect(onFileDrop).toHaveBeenCalledTimes(1);
    expect(onFileDrop).toHaveBeenCalledWith(
      expect.objectContaining({ node: expect.objectContaining({ key: 'svg' }), files: [file] }),
    );
    expect(target).not.toHaveClass('ant-tree-file-drop-target-active');
  });

  it('preserves custom title fields when external files are dropped', () => {
    const onFileDrop = jest.fn();
    const file = new File(['content'], 'example.txt', { type: 'text/plain' });
    const treeData: FileDropTreeNode[] = [{ id: 0, label: 'Custom title' }];
    const { container } = render(
      <DirectoryTree<FileDropTreeNode>
        allowFileDrop
        treeData={treeData}
        fieldNames={{ key: 'id', title: 'label' }}
        onFileDrop={onFileDrop}
      />,
    );
    const target = container.querySelector<HTMLElement>('.ant-tree-file-drop-target')!;

    expect(target).toHaveTextContent('Custom title');

    fireEvent.drop(target, {
      dataTransfer: { files: [file], types: ['Files'] },
    });
    expect(onFileDrop).toHaveBeenCalledWith(
      expect.objectContaining({ node: treeData[0], files: [file] }),
    );
  });

  it('DirectoryTree should expend all when use treeData and defaultExpandAll is true', () => {
    const treeData = [
      {
        key: '0-0-0',
        title: 'Folder',
        children: [
          {
            title: 'Folder2',
            key: '0-0-1',
            children: [
              {
                title: 'File',
                key: '0-0-2',
                isLeaf: true,
              },
            ],
          },
        ],
      },
    ];
    const { asFragment } = render(createTree({ defaultExpandAll: true, treeData }));
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it.each([true, false])(
    'respects defaultExpandParent=%s for a nested key',
    (defaultExpandParent) => {
      const { getAllByRole } = render(
        createTree({ defaultExpandedKeys: ['0-0-0'], defaultExpandParent }),
      );
      const nodes = getAllByRole('treeitem');
      expect(nodes[0]).toHaveAttribute('aria-expanded', String(defaultExpandParent));
      expect(nodes).toHaveLength(defaultExpandParent ? 4 : 2);
    },
  );

  it('expandedKeys update', async () => {
    const { rerender, asFragment } = render(createTree());
    rerender(createTree({ expandedKeys: ['0-1'] }));
    await waitFakeTimer();
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('selectedKeys update', () => {
    const { rerender, asFragment } = render(createTree({ defaultExpandAll: true }));
    rerender(createTree({ selectedKeys: ['0-1-0'] }));
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('group select', () => {
    const onSelect = jest.fn();
    const { container, asFragment } = render(
      createTree({
        defaultExpandAll: true,
        expandAction: 'doubleClick',
        multiple: true,
        onSelect,
      }),
    );

    fireEvent.click(container.querySelectorAll('.ant-tree-node-content-wrapper')[0]);
    expect(onSelect.mock.calls[0][1].selected).toBeTruthy();
    expect(onSelect.mock.calls[0][1].selectedNodes.length).toBe(1);

    // Click twice should keep selected
    fireEvent.click(container.querySelectorAll('.ant-tree-node-content-wrapper')[0]);
    expect(onSelect.mock.calls[1][1].selected).toBeTruthy();
    expect(onSelect.mock.calls[0][0]).toEqual(onSelect.mock.calls[1][0]);
    expect(onSelect.mock.calls[1][1].selectedNodes.length).toBe(1);

    fireEvent.click(container.querySelectorAll('.ant-tree-node-content-wrapper')[1], {
      ctrlKey: true,
    });
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(onSelect.mock.calls[2][0].length).toBe(2);
    expect(onSelect.mock.calls[2][1].selected).toBeTruthy();
    expect(onSelect.mock.calls[2][1].selectedNodes.length).toBe(2);

    fireEvent.click(container.querySelectorAll('.ant-tree-node-content-wrapper')[4], {
      shiftKey: true,
    });
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(onSelect.mock.calls[3][0].length).toBe(5);
    expect(onSelect.mock.calls[3][1].selected).toBeTruthy();
    expect(onSelect.mock.calls[3][1].selectedNodes.length).toBe(5);
  });

  it('onDoubleClick', () => {
    const onDoubleClick = jest.fn();
    const { container } = render(createTree({ onDoubleClick }));
    fireEvent.doubleClick(container.querySelector('.ant-tree-node-content-wrapper')!);
    expect(onDoubleClick).toHaveBeenCalled();
  });

  it('should not expand tree now when pressing ctrl', () => {
    const onExpand = jest.fn();
    const onSelect = jest.fn();
    const { container } = render(createTree({ onExpand, onSelect }));
    fireEvent.click(container.querySelector('.ant-tree-node-content-wrapper')!, { ctrlKey: true });
    expect(onExpand).not.toHaveBeenCalled();
    expect(onSelect).toHaveBeenCalledWith(
      ['0-0'],
      expect.objectContaining({ event: 'select', nativeEvent: expect.anything() }),
    );
  });

  it('should not expand tree now when click leaf node', () => {
    const onExpand = jest.fn();
    const onSelect = jest.fn();
    const { container } = render(
      createTree({
        onExpand,
        onSelect,
        defaultExpandAll: true,
        treeData: [
          {
            key: '0-0-0',
            title: 'Folder',
            children: [
              {
                title: 'Folder2',
                key: '0-0-1',
                children: [
                  {
                    title: 'File',
                    key: '0-0-2',
                    isLeaf: true,
                  },
                ],
              },
            ],
          },
        ],
      }),
    );
    const nodeList = container.querySelectorAll('.ant-tree-node-content-wrapper');
    fireEvent.click(nodeList[nodeList.length - 1]);
    expect(onExpand).not.toHaveBeenCalled();
    expect(onSelect).toHaveBeenCalledWith(
      ['0-0-2'],
      expect.objectContaining({ event: 'select', nativeEvent: expect.anything() }),
    );
  });

  // https://github.com/ant-design/ant-design/issues/49668
  it('should stay uncontrolled when expandedKeys is undefined', () => {
    const { container } = render(createTree({ expandedKeys: undefined }));
    expect(container.querySelectorAll('[role="treeitem"]')).toHaveLength(2);

    fireEvent.click(container.querySelector('.ant-tree-node-content-wrapper')!);
    act(() => {
      jest.runAllTimers();
    });
    expect(container.querySelectorAll('[role="treeitem"]')).toHaveLength(4);
  });

  it('should stay controlled when expandedKeys is provided', () => {
    const onExpand = jest.fn();
    const { container } = render(createTree({ expandedKeys: [], onExpand }));
    expect(container.querySelectorAll('[role="treeitem"]')).toHaveLength(2);

    fireEvent.click(container.querySelector('.ant-tree-node-content-wrapper')!);
    act(() => {
      jest.runAllTimers();
    });
    // The caller owns the state, so nothing expands until it feeds new keys back in
    expect(onExpand).toHaveBeenCalledWith(['0-0'], expect.anything());
    expect(container.querySelectorAll('[role="treeitem"]')).toHaveLength(2);
  });

  it('should support shift range selection when expandedKeys is undefined', () => {
    const onSelect = jest.fn();
    const treeData = [
      { title: 'Zero', key: 0 },
      { title: 'One', key: 1 },
      { title: 'Two', key: 2 },
    ];
    const { container } = render(
      <DirectoryTree multiple expandedKeys={undefined} treeData={treeData} onSelect={onSelect} />,
    );
    const nodes = container.querySelectorAll('.ant-tree-node-content-wrapper');

    fireEvent.click(nodes[0]);
    fireEvent.click(nodes[2], { shiftKey: true });

    expect(onSelect).toHaveBeenLastCalledWith(
      [0, 1, 2],
      expect.objectContaining({ selectedNodes: treeData }),
    );
  });

  it('ref support', () => {
    const treeRef = React.createRef<RcTree>();
    render(createTree({ ref: treeRef }));
    expect('scrollTo' in treeRef.current!).toBeTruthy();
  });

  it('fieldNames support', () => {
    const treeData = [
      {
        id: '0-0-0',
        label: 'Folder',
        child: [
          {
            label: 'Folder2',
            id: '0-0-1',
            child: [
              {
                label: 'File',
                id: '0-0-2',
                isLeaf: true,
              },
            ],
          },
        ],
      },
    ];
    const onSelect = jest.fn();
    const { container } = render(
      createTree({
        defaultExpandAll: true,
        // @ts-ignore
        treeData,
        onSelect,
        fieldNames: { key: 'id', title: 'label', children: 'child' },
      }),
    );

    // https://github.com/ant-design/ant-design/issues/55418
    expect(container.querySelectorAll('.ant-tree-node-content-wrapper-open').length).toBe(2);

    fireEvent.click(container.querySelectorAll('.ant-tree-node-content-wrapper')[0]);
    expect(onSelect.mock.calls[0][1].selectedNodes.length).toBe(1);
  });
});
