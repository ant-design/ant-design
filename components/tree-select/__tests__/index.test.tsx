import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { SmileOutlined } from '@ant-design/icons';

import TreeSelect, { TreeNode } from '..';
import { resetWarned } from '../../_util/warning';
import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, screen } from '../../../tests/utils';
import Button from '../../button';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import Input from '../../input';
import zhCN from '../../locale/zh_CN';
import Space from '../../space';
import theme from '../../theme';
import type { AntTreeNodeProps } from '../../tree';

describe('TreeSelect', () => {
  focusTest(TreeSelect, { refFocus: true });
  mountTest(TreeSelect);
  rtlTest(TreeSelect);

  it.each([undefined, '#00aa77'])(
    'resolves the virtual scrollbar thumb against the local colorSplit (scrollBarThumbBg: %s)',
    (scrollBarThumbBg) => {
      const cache = createCache();
      const { container } = render(
        <StyleProvider cache={cache}>
          <ConfigProvider
            theme={{
              token: { colorSplit: '#112233' },
              components: scrollBarThumbBg ? { TreeSelect: { scrollBarThumbBg } } : undefined,
            }}
          >
            <TreeSelect open listHeight={100} treeData={[{ value: '1', title: 'Node' }]} />
          </ConfigProvider>
        </StyleProvider>,
      );

      const root = container.querySelector<HTMLElement>('.ant-select-tree')!;
      root.style.setProperty('--ant-color-split', '#ff1100');
      const thumb = getComputedStyle(root).getPropertyValue('--rc-virtual-list-scrollbar-bg');
      expect([
        'var(--ant-tree-scroll-thumb-bg, var(--ant-color-split))',
        scrollBarThumbBg ?? '#ff1100',
      ]).toContain(thumb);

      const css = extractStyle(cache, { plain: true });
      expect(css).toContain(
        '--ant-tree-scroll-thumb-bg:var(--ant-tree-select-scroll-bar-thumb-bg);',
      );
      if (scrollBarThumbBg) {
        expect(css).toContain(`--ant-tree-select-scroll-bar-thumb-bg:${scrollBarThumbBg};`);
      } else {
        expect(css).not.toContain('--ant-tree-select-scroll-bar-thumb-bg:');
      }
    },
  );

  it('keeps the dark scrollbar color with a custom prefixCls', () => {
    const treeData = [{ value: 'leaf', title: 'Leaf' }];
    const { container } = render(
      <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
        <TreeSelect open treeData={treeData} />
        <TreeSelect open prefixCls="demo-select" treeData={treeData} />
      </ConfigProvider>,
    );

    const getScrollbarColor = (prefix: string) =>
      getComputedStyle(container.querySelector(`.${prefix}-tree`)!).getPropertyValue(
        '--rc-virtual-list-scrollbar-bg',
      );
    const defaultColor = getScrollbarColor('ant-select');

    expect(defaultColor).toBeTruthy();
    expect(getScrollbarColor('demo-select')).toBe(defaultColor);
  });

  describe('TreeSelect Custom Icons', () => {
    it('should support customized icons', () => {
      const { container } = render(
        <TreeSelect
          showSearch
          clearIcon={<span>clear</span>}
          removeIcon={<span>remove</span>}
          value={['leaf1', 'leaf2']}
          placeholder="Please select"
          multiple
          allowClear
          treeDefaultExpandAll
        >
          <TreeNode value="parent 1" title="parent 1" key="0-1">
            <TreeNode value="parent 1-0" title="parent 1-0" key="0-1-1">
              <TreeNode value="leaf1" title="my leaf" key="random" />
              <TreeNode value="leaf2" title="your leaf" key="random1" />
            </TreeNode>
          </TreeNode>
        </TreeSelect>,
      );

      expect(container.firstChild).toMatchSnapshot();
    });

    it('should `treeIcon` work', () => {
      const { container } = render(
        <TreeSelect treeIcon open>
          <TreeNode value="parent 1" title="parent 1" icon={<span className="bamboo" />} />
        </TreeSelect>,
      );

      expect(container.querySelector('.ant-select-tree-treenode .bamboo')).toBeTruthy();
    });
  });

  it('should support notFoundContent', () => {
    const content = 'notFoundContent';
    const { container } = render(<TreeSelect treeIcon open notFoundContent={content} />);
    expect(container.querySelector('.ant-select-empty')?.innerHTML).toBe(content);
  });

  it('should pass TreeSelect to ConfigProvider renderEmpty', () => {
    const renderEmpty = jest.fn((name) => name === 'TreeSelect' && <span>tree empty</span>);
    const { container } = render(
      <ConfigProvider renderEmpty={renderEmpty}>
        <TreeSelect open treeData={[]} />
      </ConfigProvider>,
    );

    expect(renderEmpty).toHaveBeenCalledWith('TreeSelect');
    expect(container.querySelector('.ant-select-empty')).toHaveTextContent('tree empty');
  });

  it('legacy popupClassName', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<TreeSelect popupClassName="legacy" open />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: TreeSelect] `popupClassName` is deprecated. Please use `classNames.popup.root` instead.',
    );
    expect(container.querySelector('.legacy')).toBeTruthy();

    errSpy.mockRestore();
  });

  it('legacy dropdownClassName', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<TreeSelect dropdownClassName="legacy" open />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: TreeSelect] `dropdownClassName` is deprecated. Please use `classNames.popup.root` instead.',
    );
    expect(container.querySelector('.legacy')).toBeTruthy();

    errSpy.mockRestore();
  });

  it('legacy dropdownMatchSelectWidth', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<TreeSelect dropdownMatchSelectWidth open />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: TreeSelect] `dropdownMatchSelectWidth` is deprecated. Please use `popupMatchSelectWidth` instead.',
    );

    errSpy.mockRestore();
  });

  it('legacy dropdownStyle', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<TreeSelect dropdownStyle={{ color: 'red' }} open />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: TreeSelect] `dropdownStyle` is deprecated. Please use `styles.popup.root` instead.',
    );
    expect(container.querySelector('.ant-select-dropdown')).toBeTruthy();

    errSpy.mockRestore();
  });

  it('legacy dropdownRender', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <TreeSelect dropdownRender={(menu) => <div className="custom-dropdown">{menu}</div>} open />,
    );
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: TreeSelect] `dropdownRender` is deprecated. Please use `popupRender` instead.',
    );
    expect(container.querySelector('.custom-dropdown')).toBeTruthy();

    errSpy.mockRestore();
  });

  it('legacy onDropdownVisibleChange', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onDropdownVisibleChange = jest.fn();

    const { container } = render(<TreeSelect onDropdownVisibleChange={onDropdownVisibleChange} />);

    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: TreeSelect] `onDropdownVisibleChange` is deprecated. Please use `onOpenChange` instead.',
    );

    fireEvent.mouseDown(container.querySelector('.ant-select')!);
    expect(onDropdownVisibleChange).toHaveBeenCalled();

    errSpy.mockRestore();
  });

  it('support aria-*', async () => {
    const { container } = render(
      <TreeSelect
        open
        treeData={[{ value: 'parent 1', title: 'parnet 1', 'aria-label': 'label' }]}
      />,
    );
    expect(
      container.querySelector('.ant-select-tree-treenode-leaf-last')?.getAttribute('aria-label'),
    ).toBe('label');
  });

  it('deprecate showArrow', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container, rerender } = render(<TreeSelect showArrow />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: TreeSelect] `showArrow` is deprecated which will be removed in next major version. It will be a default behavior, you can hide it by setting `suffix` to null.',
    );
    expect(container.querySelector('.ant-select-show-arrow')).toBeTruthy();

    rerender(<TreeSelect showArrow suffix={null} />);
    expect(container.querySelector('.ant-select-show-arrow')).toBeTruthy();

    errSpy.mockRestore();
  });

  describe('suffix', () => {
    it('should support suffix prop', () => {
      const { container } = render(<TreeSelect suffix="suffix" />);
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
    });

    it('should prefer suffix prop over suffixIcon prop', () => {
      const { container } = render(<TreeSelect suffix="suffix" suffixIcon={null} />);
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
    });

    it.each([
      ['custom', 'suffix'],
      ['null', null],
    ])('should keep feedback icon with %s suffix', (_, suffix) => {
      const { container } = render(
        <Form>
          <Form.Item hasFeedback validateStatus="error">
            <TreeSelect suffix={suffix} />
          </Form.Item>
        </Form>,
      );
      expect(container.querySelector('.ant-form-item-feedback-icon-error')).toBeTruthy();
    });

    it('should warn when using deprecated suffixIcon prop', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const { container } = render(<TreeSelect suffixIcon="suffix" />);
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: TreeSelect] `suffixIcon` is deprecated. Please use `suffix` instead.',
      );
      errSpy.mockRestore();
    });
  });

  it('support classNames and styles for basic elements (root, prefix, input, suffix, content)', () => {
    const treeData = [
      {
        value: 'parent 1',
        title: 'parent 1',
        children: [
          {
            value: 'leaf1',
            title: 'my leaf',
          },
        ],
      },
    ];
    const customClassNames = {
      root: 'test-root',
      prefix: 'test-prefix',
      input: 'test-input',
      suffix: 'test-suffix',
      content: 'test-content',
    };
    const customStyles = {
      root: { backgroundColor: 'rgb(255, 0, 0)' },
      prefix: { color: 'rgb(0, 255, 0)' },
      input: { color: 'rgb(0, 0, 255)' },
      suffix: { color: 'rgb(255, 255, 0)' },
      content: { color: 'rgb(255, 192, 203)' },
    };
    const { container } = render(
      <TreeSelect
        classNames={customClassNames}
        styles={customStyles}
        showSearch
        prefix="P"
        suffix={<SmileOutlined />}
        treeData={treeData}
      />,
    );

    const selectRoot = container.querySelector('.ant-tree-select');
    const prefix = container.querySelector('.ant-select-prefix');
    const content = container.querySelector('.ant-select-content');
    const suffix = container.querySelector('.ant-select-suffix');
    const input = container.querySelector('.ant-select-input');

    expect(selectRoot).toHaveClass(customClassNames.root);
    expect(prefix).toHaveClass(customClassNames.prefix);
    expect(content).toHaveClass(customClassNames.content);
    expect(suffix).toHaveClass(customClassNames.suffix);
    expect(input).toHaveClass(customClassNames.input);

    expect(selectRoot).toHaveStyle(customStyles.root);
    expect(prefix).toHaveStyle(customStyles.prefix);
    expect(content).toHaveStyle(customStyles.content);
    expect(suffix).toHaveStyle(customStyles.suffix);
    expect(input).toHaveStyle(customStyles.input);
  });

  it('support classNames and styles for placeholder', () => {
    const treeData = [
      {
        value: 'leaf1',
        title: 'Leaf 1',
      },
    ];
    const customClassNames = {
      placeholder: 'test-placeholder',
    };
    const customStyles = {
      placeholder: { color: 'rgb(165, 42, 42)' },
    };
    const { container } = render(
      <TreeSelect
        classNames={customClassNames}
        styles={customStyles}
        placeholder="Please select"
        treeData={treeData}
      />,
    );

    const placeholder = container.querySelector('.ant-select-placeholder');

    expect(placeholder).toHaveClass(customClassNames.placeholder);
    expect(placeholder).toHaveStyle(customStyles.placeholder);
  });

  it('support classNames and styles for items (item, itemContent, itemRemove)', () => {
    const treeData = [
      {
        value: 'parent 1',
        title: 'parent 1',
        children: [
          {
            value: 'parent 1-0',
            title: 'parent 1-0',
            children: [
              {
                value: 'leaf1',
                title: 'my leaf',
              },
              {
                value: 'leaf2',
                title: 'your leaf',
              },
            ],
          },
        ],
      },
    ];
    const customClassNames = {
      item: 'test-item',
      itemContent: 'test-item-content',
      itemRemove: 'test-item-remove',
      popup: {
        root: 'test-popup',
        item: 'test-popup-item',
        itemTitle: 'test-item-title',
      },
    };
    const customStyles = {
      item: { color: 'rgb(70, 130, 180)' },
      itemContent: { color: 'rgb(255, 20, 147)' },
      itemRemove: { color: 'rgb(34, 139, 34)' },
      popup: {
        root: { color: 'rgb(255, 165, 0)' },
        item: { color: 'rgb(0, 0, 0)' },
        itemTitle: { color: 'rgb(128, 0, 128)' },
      },
    };
    const { container } = render(
      <TreeSelect
        classNames={customClassNames}
        styles={customStyles}
        multiple
        value={['leaf1']}
        open
        treeDefaultExpandAll
        treeData={treeData}
      />,
    );

    const selectedItem = container.querySelector('.ant-select-selection-item');
    const itemContent = container.querySelector('.ant-select-selection-item-content');
    const itemRemove = container.querySelector('.ant-select-selection-item-remove');
    const popup = container.querySelector('.ant-tree-select-dropdown');
    const itemTitle = container.querySelector('.ant-select-tree-title');

    expect(selectedItem).toHaveClass(customClassNames.item);
    expect(itemContent).toHaveClass(customClassNames.itemContent);
    expect(itemRemove).toHaveClass(customClassNames.itemRemove);
    expect(popup).toHaveClass(customClassNames.popup.root);
    expect(itemTitle).toHaveClass(customClassNames.popup.itemTitle);

    expect(selectedItem).toHaveStyle(customStyles.item);
    expect(itemContent).toHaveStyle(customStyles.itemContent);
    expect(itemRemove).toHaveStyle(customStyles.itemRemove);
    expect(popup).toHaveStyle(customStyles.popup.root);
    expect(itemTitle).toHaveStyle(customStyles.popup.itemTitle);

    // Test popup item if it exists
    const popupItem = container.querySelector(`.${customClassNames.popup.item}`);
    if (popupItem) {
      expect(popupItem).toHaveStyle(customStyles.popup.item);
    }
  });

  it('TreeSelect ContextIsolator', () => {
    const { container } = render(
      <Space.Compact>
        <TreeSelect
          open
          defaultValue="lucy"
          style={{ width: 120 }}
          popupRender={(menu) => {
            return (
              <div>
                {menu}
                <Button>123</Button>
                <Input style={{ width: 50 }} />
              </div>
            );
          }}
          treeData={[
            { value: 'jack', title: 'Jack', children: [{ value: 'Emily', title: 'Emily' }] },
            { value: 'lucy', title: 'Lucy' },
          ]}
        />
        <Button className="test-button">test</Button>
      </Space.Compact>,
    );
    const compactButton = container.querySelector('.test-button');
    const popupElement = document.querySelector('.ant-select-dropdown');
    // selector should have compact
    expect(compactButton).toBeInTheDocument();
    expect(compactButton!.className.includes('compact')).toBeTruthy();
    // popupRender element haven't compact
    expect(popupElement).toBeInTheDocument();
    const button = popupElement!.querySelector('button');
    const input = popupElement!.querySelector('input');
    expect(button!.className.includes('compact')).toBeFalsy();
    expect(input!.className.includes('compact')).toBeFalsy();
  });

  it('should support switcherIcon from ConfigProvider', () => {
    render(
      <ConfigProvider
        treeSelect={{
          switcherIcon: ({ expanded }: AntTreeNodeProps) => {
            return expanded ? (
              <span data-testid="custom-expanded">▼</span>
            ) : (
              <span data-testid="custom-collapsed">▶</span>
            );
          },
        }}
      >
        <TreeSelect open>
          <TreeNode value="parent 1" title="parent 1" key="0-1">
            <TreeNode value="parent 1-0" title="parent 1-0" key="0-1-1">
              <TreeNode value="leaf1" title="my leaf" key="random" />
              <TreeNode value="leaf2" title="your leaf" key="random1" />
            </TreeNode>
          </TreeNode>
        </TreeSelect>
      </ConfigProvider>,
    );

    const customIcon = screen.getByTestId(/custom-(expanded|collapsed)/);
    expect(customIcon).toBeInTheDocument();
  });

  describe('clear button accessibility', () => {
    const props = {
      treeData: [{ value: 'parent-1', title: 'parent 1' }],
      defaultValue: 'parent-1',
    };

    it('should expose an accessible label on the clear button', () => {
      const { container } = render(<TreeSelect {...props} allowClear />);
      expect(container.querySelector('.ant-select-clear')).toHaveAttribute('aria-label', 'Clear');
    });

    it('should localize the clear button accessible label', () => {
      const { container } = render(
        <ConfigProvider locale={zhCN}>
          <TreeSelect {...props} allowClear />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-select-clear')).toHaveAttribute(
        'aria-label',
        zhCN.global?.clear,
      );
    });

    it('should prefer a custom label from allowClear over the locale', () => {
      const { container } = render(
        <ConfigProvider locale={zhCN}>
          <TreeSelect {...props} allowClear={{ label: 'Custom clear' }} />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-select-clear')).toHaveAttribute(
        'aria-label',
        'Custom clear',
      );
    });
  });

  describe('clearIcon', () => {
    const props = {
      treeData: [{ value: 'parent-1', title: 'parent 1' }],
      defaultValue: 'parent-1',
    };

    it('should support default clear icon if only label is passed in allowClear prop', () => {
      const { container } = render(<TreeSelect {...props} allowClear={{ label: 'Clear' }} />);
      expect(
        container.querySelector('.ant-select-clear .anticon-close-circle'),
      ).toBeInTheDocument();
    });

    it('should support clearIcon prop if only label is passed in allowClear prop', () => {
      const { container } = render(
        <TreeSelect {...props} allowClear={{ label: 'Clear' }} clearIcon="clear" />,
      );
      expect(container.querySelector('.ant-select-clear')!.textContent).toBe('clear');
    });

    it('should support custom clear icon if both label and icon are passed in allowClear prop', () => {
      const { container } = render(
        <TreeSelect {...props} allowClear={{ label: 'Clear', clearIcon: 'custom' }} />,
      );
      expect(container.querySelector('.ant-select-clear')!.textContent).toBe('custom');
    });
  });
});
