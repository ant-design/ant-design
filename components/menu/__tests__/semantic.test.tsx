import React from 'react';
import { MailOutlined } from '@ant-design/icons';
import type { MenuProps } from '..';
import Menu from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('Menu.Semantic', () => {
  it('support classNames and styles', () => {
    const items = [
      {
        label: 'Navigation One',
        key: 'mail',
        icon: <MailOutlined />,
      },
      {
        key: 'SubMenu',
        label: 'Navigation One',
        icon: <MailOutlined />,
        children: [
          {
            key: 'g1',
            label: 'Item 1',
            type: 'group',
            children: [
              { key: '1', label: 'Option 1', icon: <MailOutlined /> },
              { key: '2', label: 'Option 2' },
            ],
          },
          {
            key: 'NestedSubMenu',
            label: 'Nested SubMenu',
            children: [{ key: 'nested-1', label: 'Nested Option 1' }],
          },
        ],
      },
    ];
    const testClassNames = {
      root: 'test-root',
      item: 'test-item',
      itemIcon: 'test-item-icon',
      itemContent: 'test-item-content',
      subItem: 'test-sub-item',
      subItemTitle: 'test-sub-item-title',
      subItemContent: 'test-sub-item-content',
      subMenu: {
        list: 'test-sub-menu-list',
        item: 'test-sub-menu-list-item',
        itemIcon: 'test-sub-menu-list-item-icon',
        itemContent: 'test-sub-menu-list-item-content',
        itemTitle: 'test-sub-menu-list-title',
        subItem: 'test-sub-menu-sub-item',
        subItemTitle: 'test-sub-menu-sub-item-title',
        subItemContent: 'test-sub-menu-sub-item-content',
      },
    };
    const testStyles = {
      root: { fontSize: '12px' },
      item: { backgroundColor: 'rgba(0, 123, 255, 0.8)' },
      itemIcon: { backgroundColor: 'rgba(40, 167, 69, 0.9)' },
      itemContent: { backgroundColor: 'rgba(255, 193, 7, 0.7)' },
      subItem: { width: '200px' },
      subItemTitle: { whiteSpace: 'normal' },
      subItemContent: { textTransform: 'uppercase' },
      subMenu: {
        list: { color: 'rgba(255, 7, 201, 0.7)' },
        item: { color: 'rgba(109, 76, 76, 0.8)' },
        itemIcon: { color: 'rgba(40, 167, 69, 0.9)' },
        itemContent: { color: 'rgba(68, 60, 35, 0.7)' },
        itemTitle: { color: 'rgba(255, 0, 0, 0.8)' },
        subItem: { width: '180px' },
        subItemTitle: { whiteSpace: 'break-spaces' },
        subItemContent: { textTransform: 'lowercase' },
      },
    };
    const { container } = render(
      <Menu
        selectedKeys={['mail']}
        mode="inline"
        items={items}
        openKeys={['SubMenu', 'NestedSubMenu']}
        classNames={testClassNames}
        styles={testStyles}
      />,
    );
    const root = container.querySelector('.ant-menu');
    const item = container.querySelectorAll('.ant-menu-item')[0];
    const itemIcon = container.querySelector('.ant-menu-item-icon');
    const itemContent = container.querySelector('.ant-menu-title-content');

    expect(root).toHaveClass(testClassNames.root);
    expect(root).toHaveStyle(testStyles.root);
    expect(item).toHaveClass(testClassNames.item);
    expect(item).toHaveStyle(testStyles.item);
    expect(itemIcon).toHaveClass(testClassNames.itemIcon);
    expect(itemIcon).toHaveStyle(testStyles.itemIcon);
    expect(itemContent).toHaveClass(testClassNames.itemContent);
    expect(itemContent).toHaveStyle(testStyles.itemContent);

    const subMenuList = document.querySelector(`.${testClassNames.subMenu.list}`);
    const subMenuListItem = document.querySelector(`.${testClassNames.subMenu.item}`);
    const subMenuListItemIcon = document.querySelector(`.${testClassNames.subMenu.itemIcon}`);
    const subMenuListItemContent = document.querySelector(`.${testClassNames.subMenu.itemContent}`);
    const subMenuListTitle = document.querySelector(`.${testClassNames.subMenu.itemTitle}`);

    expect(subMenuList).toHaveStyle(testStyles.subMenu.list);
    expect(subMenuListItem).toHaveStyle(testStyles.subMenu.item);
    expect(subMenuListItemIcon).toHaveStyle(testStyles.subMenu.itemIcon);
    expect(subMenuListItemContent).toHaveStyle(testStyles.subMenu.itemContent);
    expect(subMenuListTitle).toHaveStyle(testStyles.subMenu.itemTitle);

    const subItem = document.querySelector(`.${testClassNames.subItem}`);
    const subItemTitle = document.querySelector(`.${testClassNames.subItemTitle}`);
    expect(subItem).toHaveClass('ant-menu-submenu');
    expect(subItem).toHaveStyle(testStyles.subItem);
    expect(subItemTitle).toHaveClass('ant-menu-submenu-title');
    expect(subItemTitle).toHaveStyle(testStyles.subItemTitle);

    // subItemContent lands on the submenu title content span,
    // sibling of the leaf item `itemContent`.
    const subItemContent = subItemTitle?.querySelector('.ant-menu-title-content');
    expect(subItemContent).toHaveClass(testClassNames.subItemContent);
    expect(subItemContent).toHaveStyle(testStyles.subItemContent);

    const nestedSubItem = document.querySelector(`.${testClassNames.subMenu.subItem}`);
    const nestedSubItemTitle = document.querySelector(`.${testClassNames.subMenu.subItemTitle}`);
    expect(nestedSubItem).toHaveClass('ant-menu-submenu');
    expect(nestedSubItem).toHaveStyle(testStyles.subMenu.subItem);
    expect(nestedSubItemTitle).toHaveClass('ant-menu-submenu-title');
    expect(nestedSubItemTitle).toHaveStyle(testStyles.subMenu.subItemTitle);

    const nestedSubItemContent = nestedSubItemTitle?.querySelector('.ant-menu-title-content');
    expect(nestedSubItemContent).toHaveClass(testClassNames.subMenu.subItemContent);
    expect(nestedSubItemContent).toHaveStyle(testStyles.subMenu.subItemContent);
  });

  it('span title with icon should keep subItemContent config and caller className/style', () => {
    const items = [
      {
        key: 'SubMenu',
        icon: <MailOutlined />,
        label: (
          <span className="top-title" style={{ color: 'rgb(1, 2, 3)' }}>
            Top SubMenu
          </span>
        ),
        children: [
          {
            key: 'NestedSubMenu',
            icon: <MailOutlined />,
            label: (
              <span className="nested-title" style={{ color: 'rgb(4, 5, 6)' }}>
                Nested SubMenu
              </span>
            ),
            children: [{ key: 'nested-1', label: 'Nested Option 1' }],
          },
        ],
      },
    ];
    const testClassNames = {
      subItemContent: 'test-sub-item-content',
      subMenu: {
        subItemContent: 'test-sub-menu-sub-item-content',
      },
    };
    const testStyles = {
      subItemContent: { textTransform: 'uppercase' },
      subMenu: {
        subItemContent: { textTransform: 'lowercase' },
      },
    };
    const { container } = render(
      <Menu
        mode="inline"
        items={items}
        openKeys={['SubMenu', 'NestedSubMenu']}
        classNames={testClassNames}
        styles={testStyles}
      />,
    );

    // Top-level SubMenu: semantic class merged onto the caller span,
    // caller className/style preserved.
    const topContent = container.querySelector('.top-title');
    expect(topContent).toHaveClass('ant-menu-title-content', testClassNames.subItemContent);
    expect(topContent).toHaveStyle({
      color: 'rgb(1, 2, 3)',
      textTransform: 'uppercase',
    });

    // Nested SubMenu uses `subMenu.subItemContent`.
    const nestedContent = container.querySelector('.nested-title');
    expect(nestedContent).toHaveClass(
      'ant-menu-title-content',
      testClassNames.subMenu.subItemContent,
    );
    expect(nestedContent).toHaveStyle({
      color: 'rgb(4, 5, 6)',
      textTransform: 'lowercase',
    });
  });

  it('nested SubMenu subItem/subItemTitle do not fall back to subMenu.item/itemTitle', () => {
    const items = [
      {
        key: 'SubMenu',
        label: 'SubMenu',
        children: [
          {
            key: 'NestedSubMenu',
            label: 'Nested SubMenu',
            children: [{ key: 'nested-1', label: 'Nested Option 1' }],
          },
        ],
      },
    ];
    const testClassNames = {
      subMenu: {
        item: 'fb-sub-item',
        itemTitle: 'fb-sub-item-title',
        itemContent: 'fb-sub-item-content',
      },
    };
    const testStyles = {
      subMenu: {
        item: { width: '120px' },
        itemTitle: { whiteSpace: 'normal' },
        itemContent: { textTransform: 'uppercase' },
      },
    };
    render(
      <Menu
        mode="inline"
        items={items}
        openKeys={['SubMenu', 'NestedSubMenu']}
        classNames={testClassNames}
        styles={testStyles}
      />,
    );

    const nestedSubItem = document.querySelector('.ant-menu-submenu .ant-menu-submenu');
    const nestedSubItemTitle = nestedSubItem?.querySelector('.ant-menu-submenu-title');
    const nestedSubItemContent = nestedSubItemTitle?.querySelector('.ant-menu-title-content');
    expect(nestedSubItem).not.toHaveClass('fb-sub-item');
    expect(nestedSubItemTitle).not.toHaveClass('fb-sub-item-title');
    expect(nestedSubItemContent).not.toHaveClass('fb-sub-item-content');
  });
  it('support function classNames and styles', () => {
    const items = [
      {
        key: 'SubMenu',
        label: 'Navigation One',
        children: [
          {
            key: 'g1',
            label: 'Item 1',
            type: 'group',
            children: [
              { key: '1', label: 'Option 1' },
              { key: '2', label: 'Option 2' },
            ],
          },
        ],
      },
      { key: 'mail', label: 'Navigation Two' },
    ];
    const classNamesFn: MenuProps['classNames'] = (info) => {
      const grouped = !!info.props.items?.[0];
      return { root: grouped ? 'fn-root-grouped' : 'fn-root-plain' };
    };
    const stylesFn: MenuProps['styles'] = (info) => {
      const grouped = !!info.props.items?.[0];
      return { root: { backgroundColor: grouped ? 'rgb(240, 249, 255)' : 'rgb(255, 255, 255)' } };
    };

    const { container, rerender } = render(
      <Menu mode="inline" items={items} classNames={classNamesFn} styles={stylesFn} />,
    );
    const root = container.querySelector('.ant-menu');
    expect(root).toHaveClass('fn-root-grouped');
    expect(root).toHaveStyle({ backgroundColor: 'rgb(240, 249, 255)' });

    rerender(<Menu mode="inline" items={[]} classNames={classNamesFn} styles={stylesFn} />);

    expect(container.querySelector('.ant-menu')).toHaveClass('fn-root-plain');
    expect(container.querySelector('.ant-menu')).toHaveStyle({
      backgroundColor: 'rgb(255, 255, 255)',
    });
  });

  // https://github.com/ant-design/ant-design/issues/56017
  it('support MenuItem style', () => {
    const items = [
      { label: 'One', key: 'one', style: { color: 'red' } },
      {
        label: 'Two',
        key: 'two',
        children: [
          { label: 'Two-One', key: 'two-one', style: { color: 'green' } },
          { label: 'Two-Two', key: 'two-two', style: { color: 'blue' } },
        ],
      },
    ];

    const { getAllByRole } = render(<Menu mode="inline" items={items} openKeys={['two']} />);

    const menuItems = getAllByRole('menuitem');
    expect(menuItems).toBeTruthy();

    // { [label: color] }
    const expected: any = {
      One: 'rgb(255, 0, 0)',
      'Two-One': 'rgb(0, 128, 0)',
      'Two-Two': 'rgb(0, 0, 255)',
    };

    menuItems.forEach((item) => {
      const labelNode = item.querySelector('.ant-menu-title-content');
      const label = labelNode?.textContent?.trim();

      if (label && expected[label]) {
        expect(item).toHaveStyle({ color: expected[label] });
      }
    });
  });
  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        menu={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Menu
          items={[{ key: 'mail', label: 'Navigation One' }]}
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-menu'));
  });
});
