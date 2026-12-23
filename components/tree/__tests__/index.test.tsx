import React from 'react';
import { SmileOutlined } from '@ant-design/icons';

import Tree from '..';
import { fireEvent, render, screen, waitFakeTimer } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import type { AntTreeNodeProps } from '../Tree';

const { TreeNode } = Tree;

describe('Tree', () => {
  it('icon and switcherIcon of Tree with showLine should render correctly', () => {
    const { asFragment } = render(
      <Tree showLine showIcon>
        <TreeNode icon="icon" switcherIcon="switcherIcon" key="0-0">
          <TreeNode icon="icon" switcherIcon="switcherIcon" key="0-0-0" />
          <TreeNode switcherIcon="switcherIcon" key="0-0-1" />
          <TreeNode icon="icon" key="0-0-2" />
          <TreeNode key="0-0-3" />
        </TreeNode>
        <TreeNode switcherIcon="switcherIcon" key="0-1">
          <TreeNode icon="icon" switcherIcon="switcherIcon" key="0-0-0" />
          <TreeNode switcherIcon="switcherIcon" key="0-0-1" />
          <TreeNode icon="icon" key="0-0-2" />
          <TreeNode key="0-0-3" />
        </TreeNode>
        <TreeNode key="0-2">
          <TreeNode icon="icon" switcherIcon="switcherIcon" key="0-0-0" />
          <TreeNode switcherIcon="switcherIcon" key="0-0-1" />
          <TreeNode icon="icon" key="0-0-2" />
          <TreeNode key="0-0-3" />
        </TreeNode>
      </Tree>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('switcherIcon in Tree should not render at leaf nodes', () => {
    const { container } = render(
      <Tree switcherIcon={<i className="switcherIcon" />} defaultExpandAll>
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );
    expect(container.querySelectorAll('.switcherIcon').length).toBe(1);
  });

  it('leaf nodes should render custom icons when provided', () => {
    const { container } = render(
      <Tree showLine={{ showLeafIcon: <i className="customLeafIcon" /> }} defaultExpandAll>
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );
    expect(container.querySelectorAll('.customLeafIcon').length).toBe(2);
  });

  it('leaf nodes should render custom icons when provided as render function', () => {
    const { container } = render(
      <Tree showLine={{ showLeafIcon: () => <i className="customLeafIcon" /> }} defaultExpandAll>
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );

    expect(container.querySelectorAll('.customLeafIcon').length).toBe(2);
  });

  it('leaf nodes should render custom icons when provided as string', async () => {
    render(
      <Tree showLine={{ showLeafIcon: 'customLeafIcon' }} defaultExpandAll>
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );

    const customIcons = await screen.findAllByText('customLeafIcon');
    expect(customIcons).toHaveLength(2);
  });

  it('switcherIcon in Tree could be string', () => {
    const { asFragment } = render(
      <Tree switcherIcon="switcherIcon" defaultExpandAll>
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('switcherIcon should be loading icon when loadData', () => {
    const onLoadData = () =>
      new Promise<void>((resolve) => {
        setTimeout(() => {
          resolve();
        }, 1000);
      });
    const { asFragment } = render(
      <Tree switcherIcon="switcherIcon" defaultExpandAll loadData={onLoadData}>
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('support switcherLoadingIcon prop when loadData', () => {
    const onLoadData = () =>
      new Promise<void>((resolve) => {
        setTimeout(() => {
          resolve();
        }, 1000);
      });
    const { asFragment } = render(
      <Tree
        switcherIcon="switcherIcon"
        loadData={onLoadData}
        defaultExpandedKeys={['0-0-2', '0-0-3']}
        switcherLoadingIcon={<div>loading...</div>}
      >
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('switcherIcon in Tree could be render prop function', () => {
    const { container } = render(
      <Tree
        defaultExpandAll
        switcherIcon={({ expanded }: AntTreeNodeProps) =>
          expanded ? <span className="open" /> : <span className="close" />
        }
      >
        <TreeNode icon="icon">
          <TreeNode title="node1" icon="icon" key="0-0-2" />
          <TreeNode title="node2" key="0-0-3" />
        </TreeNode>
      </Tree>,
    );
    expect(container.querySelectorAll('.open').length).toBe(1);
  });

  // https://github.com/ant-design/ant-design/issues/23261
  it('showLine is object type should render correctly', () => {
    const { asFragment } = render(
      <Tree showLine={{ showLeafIcon: false }} defaultExpandedKeys={['0-0-0']}>
        <TreeNode title="parent 1" key="0-0">
          <TreeNode title="parent 1-0" key="0-0-0">
            <TreeNode title="leaf" key="0-0-0-0" />
            <TreeNode title="leaf" key="0-0-0-1" />
            <TreeNode title="leaf" key="0-0-0-2" />
          </TreeNode>
          <TreeNode title="parent 1-1" key="0-0-1">
            <TreeNode title="leaf" key="0-0-1-0" />
          </TreeNode>
          <TreeNode title="parent 1-2" key="0-0-2">
            <TreeNode title="leaf" key="0-0-2-0" />
            <TreeNode title="leaf" key="0-0-2-1" />
          </TreeNode>
        </TreeNode>
      </Tree>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  describe('showLine motion', () => {
    const nestedTreeData = [
      {
        title: 'parent',
        key: 'parent',
        children: [
          { title: 'branch', key: 'branch', children: [{ title: 'leaf', key: 'leaf' }] },
          { title: 'sibling', key: 'sibling' },
        ],
      },
      { title: 'next parent', key: 'next-parent' },
    ];

    it('keeps the outer connecting line opaque while an inner branch expands and collapses', async () => {
      jest.useFakeTimers();
      try {
        const { container } = render(
          <Tree showLine defaultExpandedKeys={['parent']} treeData={nestedTreeData} />,
        );
        const getBranchSwitcher = () =>
          screen
            .getByText('branch')
            .closest('.ant-tree-treenode')!
            .querySelector('.ant-tree-switcher')!;

        fireEvent.click(getBranchSwitcher());
        await waitFakeTimer(16, 5);

        const expandMotion = container.querySelector<HTMLElement>('.ant-tree-treenode-motion');
        expect(
          expandMotion?.querySelector(
            '.ant-tree-indent-unit:first-child:not(.ant-tree-indent-unit-end)',
          ),
        ).toBeInTheDocument();
        expect(expandMotion?.style.opacity).toBe('');
        expect(getComputedStyle(expandMotion!).opacity || '1').toBe('1');

        await waitFakeTimer(100, 10);

        fireEvent.click(getBranchSwitcher());
        await waitFakeTimer(16, 5);

        const collapseMotion = container.querySelector<HTMLElement>('.ant-tree-treenode-motion');
        expect(
          collapseMotion?.querySelector(
            '.ant-tree-indent-unit:first-child:not(.ant-tree-indent-unit-end)',
          ),
        ).toBeInTheDocument();
        expect(collapseMotion).toHaveStyle({ height: '0px' });
        expect(collapseMotion?.style.opacity).toBe('');
        expect(getComputedStyle(collapseMotion!).opacity || '1').toBe('1');
      } finally {
        jest.useRealTimers();
      }
    });

    it('preserves default opacity transition when showLine is false', async () => {
      jest.useFakeTimers();
      try {
        const { container } = render(<Tree defaultExpandAll treeData={nestedTreeData} />);
        const branch = screen.getByText('branch').closest('.ant-tree-treenode')!;
        fireEvent.click(branch.querySelector('.ant-tree-switcher')!);
        await waitFakeTimer(16, 5);

        const motion = container.querySelector<HTMLElement>('.ant-tree-treenode-motion');
        expect(motion).toHaveStyle({ height: '0px', opacity: '0' });
      } finally {
        jest.useRealTimers();
      }
    });

    it('preserves custom motion opacity when showLine is true', async () => {
      jest.useFakeTimers();
      try {
        const { container } = render(
          <Tree
            showLine
            defaultExpandAll
            treeData={nestedTreeData}
            motion={{
              motionName: 'custom-collapse',
              motionAppear: false,
              onLeaveStart: () => ({ height: 24, opacity: 1 }),
              onLeaveActive: () => ({ height: 0, opacity: 0.25 }),
            }}
          />,
        );
        const branch = screen.getByText('branch').closest('.ant-tree-treenode')!;
        fireEvent.click(branch.querySelector('.ant-tree-switcher')!);
        await waitFakeTimer(16, 5);

        const motion = container.querySelector<HTMLElement>('.ant-tree-treenode-motion');
        expect(motion).toHaveStyle({ height: '0px', opacity: '0.25' });
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('draggable', () => {
    const dragTreeData = [
      {
        title: 'bamboo',
        key: 'bamboo',
      },
    ];

    it('hide icon', () => {
      const { container } = render(<Tree treeData={dragTreeData} draggable={{ icon: false }} />);
      expect(container.querySelector('.anticon-holder')).toBeFalsy();
    });

    it('customize icon', () => {
      const { container } = render(
        <Tree treeData={dragTreeData} draggable={{ icon: <span className="little" /> }} />,
      );
      expect(container.querySelector('.little')).toBeTruthy();
    });

    it('nodeDraggable', () => {
      const nodeDraggable = jest.fn(() => false);
      render(<Tree treeData={dragTreeData} draggable={{ nodeDraggable }} />);
      expect(nodeDraggable).toHaveBeenCalledWith(dragTreeData[0]);
    });

    it('nodeDraggable func', () => {
      const nodeDraggable = jest.fn(() => false);
      render(<Tree treeData={dragTreeData} draggable={nodeDraggable} />);
      expect(nodeDraggable).toHaveBeenCalledWith(dragTreeData[0]);
    });
  });

  describe('hidden switcherIcon', () => {
    it('use `switcherIcon={() => null}`', () => {
      const { container } = render(
        <Tree defaultExpandAll switcherIcon={() => null}>
          <TreeNode icon="icon">
            <TreeNode title="node1" icon="icon" key="0-0-2" />
            <TreeNode title="node2" key="0-0-3" />
          </TreeNode>
        </Tree>,
      );
      container.querySelectorAll('.ant-tree-switcher').forEach((el) => {
        expect(el.children.length).toBe(0);
      });
    });
    it('use `switcherIcon={null}`', () => {
      const { container } = render(
        <Tree defaultExpandAll switcherIcon={null}>
          <TreeNode icon="icon">
            <TreeNode title="node1" icon="icon" key="0-0-2" />
            <TreeNode title="node2" key="0-0-3" />
          </TreeNode>
        </Tree>,
      );
      container.querySelectorAll('.ant-tree-switcher').forEach((el) => {
        expect(el.children.length).toBe(0);
      });
    });
  });
  it('customize classNames and styles', () => {
    const data = [
      {
        title: 'parent 1',
        key: '0-0',
        icon: <SmileOutlined />,
        children: [
          {
            title: 'leaf',
            key: '0-0-0',
            icon: <SmileOutlined />,
          },
          {
            title: 'leaf',
            key: '0-0-1',
            icon: <SmileOutlined />,
          },
        ],
      },
    ];
    const testClassNames = {
      item: 'test-item',
      itemIcon: 'test-icon',
      itemTitle: 'test-title',
      root: 'test-root',
    };
    const testStyles = {
      item: { backgroundColor: 'rgb(255, 0, 0)' },
      itemIcon: { color: 'rgb(0, 0, 255)' },
      itemTitle: { color: 'rgb(255, 255, 0)' },
      root: { color: 'rgb(0, 255, 0)' },
    };
    const { container } = render(
      <Tree
        treeData={data}
        showIcon
        defaultExpandAll
        styles={testStyles}
        classNames={testClassNames}
      />,
    );
    const root = container.querySelector('.ant-tree');
    const title = container.querySelector('.ant-tree-title');
    const item = container.querySelector(`.${testClassNames.item}`);
    const icon = container.querySelector('.ant-tree-iconEle');

    expect(root).toHaveStyle(testStyles.root);
    expect(root).toHaveClass(testClassNames.root);
    expect(icon).toHaveStyle(testStyles.itemIcon);
    expect(icon).toHaveClass(testClassNames.itemIcon);
    expect(title).toHaveStyle(testStyles.itemTitle);
    expect(title).toHaveClass(testClassNames.itemTitle);
    expect(item).toHaveStyle(testStyles.item);
  });
  describe('unselectable', () => {
    it('selectable={false} should show disabled style in non-checkable mode', () => {
      const { container } = render(
        <Tree defaultExpandAll>
          <TreeNode title="normal" key="0-0" />
          <TreeNode title="unselectable" key="0-1" selectable={false} />
          <TreeNode title="disabled" key="0-2" disabled />
        </Tree>,
      );

      const nodes = Array.from(container.querySelectorAll<HTMLElement>('.ant-tree-treenode'));
      const normalNode = nodes.find((node) => node.textContent?.includes('normal'));
      const unselectableNode = nodes.find((node) => node.textContent?.includes('unselectable'));
      const disabledNode = nodes.find((node) => node.textContent?.includes('disabled'));

      expect(unselectableNode).toHaveClass('ant-tree-treenode-unselectable');
      expect(normalNode).not.toHaveClass('ant-tree-treenode-unselectable');

      // Should apply the same disabled color as `ant-tree-treenode-disabled`
      const unselectableContent = unselectableNode?.querySelector<HTMLElement>(
        '.ant-tree-node-content-wrapper',
      );
      const disabledContent = disabledNode?.querySelector<HTMLElement>(
        '.ant-tree-node-content-wrapper',
      );
      expect(getComputedStyle(unselectableContent!).color).toBe(
        getComputedStyle(disabledContent!).color,
      );
    });

    it('selectable={false} should not show unselectable class in checkable mode', () => {
      const { container } = render(
        <Tree defaultExpandAll checkable>
          <TreeNode title="normal" key="0-0" />
          <TreeNode title="unselectable" key="0-1" selectable={false} />
        </Tree>,
      );

      const nodes = Array.from(container.querySelectorAll<HTMLElement>('.ant-tree-treenode'));
      const unselectableNode = nodes.find((node) => node.textContent?.includes('unselectable'));

      expect(unselectableNode).not.toHaveClass('ant-tree-treenode-unselectable');
    });
  });

  describe('form disabled', () => {
    it('should support Form disabled', () => {
      const { container } = render(
        <Form disabled>
          <Form.Item name="tree1" label="禁用">
            <Tree>
              <TreeNode title="parent 1" key="0-0">
                <TreeNode title="child 1" key="0-0-0" />
              </TreeNode>
            </Tree>
          </Form.Item>
        </Form>,
      );

      expect(container.querySelector('.ant-tree.ant-tree-disabled')).toBeTruthy();
    });

    it('set Tree enabled when ConfigProvider componentDisabled is false', () => {
      const { container } = render(
        <Form disabled>
          <ConfigProvider componentDisabled={false}>
            <Form.Item name="tree1" label="启用">
              <Tree>
                <TreeNode title="parent 1" key="0-0">
                  <TreeNode title="child 1" key="0-0-0" />
                </TreeNode>
              </Tree>
            </Form.Item>
          </ConfigProvider>
          <Form.Item name="tree2" label="禁用">
            <Tree>
              <TreeNode title="parent 2" key="1-0">
                <TreeNode title="child 2" key="1-0-0" />
              </TreeNode>
            </Tree>
          </Form.Item>
        </Form>,
      );

      const trees = container.querySelectorAll('.ant-tree');
      expect(trees[0]).not.toHaveClass('ant-tree-disabled');
      expect(trees[1]).toHaveClass('ant-tree-disabled');
    });
  });
});
