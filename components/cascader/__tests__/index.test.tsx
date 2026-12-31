import React from 'react';

import type { DefaultOptionType } from '..';
import Cascader from '..';
import CascaderPanel from '../Panel';
import { resetWarned } from '../../_util/warning';
import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, screen, waitFakeTimer } from '../../../tests/utils';
import Button from '../../button';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import Input from '../../input';
import zhCN from '../../locale/zh_CN';
import Space from '../../space';

const { SHOW_CHILD, SHOW_PARENT } = Cascader;

type SingleValueType = (string | number)[];

function toggleOpen(container: ReturnType<typeof render>['container']) {
  fireEvent.mouseDown(container.querySelector('.ant-select')!);
}

function isOpen(container: ReturnType<typeof render>['container']) {
  return container.querySelector('.ant-cascader')?.className.includes('ant-select-open');
}

function getDropdown(container: ReturnType<typeof render>['container']) {
  return container.querySelector('.ant-select-dropdown');
}

function clickOption(
  container: ReturnType<typeof render>['container'],
  menuIndex: number,
  itemIndex: number,
  type = 'click',
) {
  const menu = container.querySelectorAll('ul.ant-cascader-menu')[menuIndex];
  const itemList = menu.querySelectorAll('li.ant-cascader-menu-item');
  fireEvent?.[type as keyof typeof fireEvent]?.(itemList[itemIndex]);
}

const options = [
  {
    value: 'zhejiang',
    label: 'Zhejiang',
    'aria-label': 'Zhejiang',
    'data-title': 'Zhejiang',
    children: [
      {
        value: 'hangzhou',
        label: 'Hangzhou',
        'aria-label': 'Hangzhou',
        'data-title': 'Hangzhou',
        children: [
          {
            value: 'xihu',
            label: 'West Lake',
          },
        ],
      },
    ],
  },
  {
    value: 'jiangsu',
    label: 'Jiangsu',
    children: [
      {
        value: 'nanjing',
        label: 'Nanjing',
        children: [
          {
            value: 'zhonghuamen',
            label: 'Zhong Hua Men',
          },
        ],
      },
    ],
  },
];

function filter<OptionType extends DefaultOptionType = DefaultOptionType>(
  inputValue: string,
  path: OptionType[],
): boolean {
  return path.some((option) =>
    option.label?.toString().toLowerCase().includes(inputValue.toLowerCase()),
  );
}

describe('Cascader', () => {
  focusTest(Cascader, { refFocus: true });
  mountTest(Cascader);
  rtlTest(Cascader);

  it('popup correctly when panel is hidden', () => {
    const { container } = render(<Cascader options={options} />);
    expect(isOpen(container)).toBeFalsy();
  });

  it('popup correctly when panel is open', () => {
    const onOpenChange = jest.fn();
    const { container } = render(<Cascader options={options} onOpenChange={onOpenChange} />);
    toggleOpen(container);
    expect(isOpen(container)).toBeTruthy();
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('support controlled mode', () => {
    const { rerender, asFragment } = render(<Cascader options={options} />);
    rerender(<Cascader options={options} value={['zhejiang', 'hangzhou', 'xihu']} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('popup correctly with defaultValue', () => {
    const { container } = render(
      <Cascader options={options} defaultValue={['zhejiang', 'hangzhou']} />,
    );
    toggleOpen(container);
    expect(getDropdown(container)).toMatchSnapshot();
  });

  it('can be selected', () => {
    const onChange = jest.fn();
    const { container } = render(<Cascader open options={options} onChange={onChange} />);

    clickOption(container, 0, 0);
    expect(getDropdown(container)).toMatchSnapshot();

    clickOption(container, 1, 0);
    expect(getDropdown(container)).toMatchSnapshot();

    clickOption(container, 2, 0);
    expect(getDropdown(container)).toMatchSnapshot();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(['zhejiang', 'hangzhou', 'xihu'], expect.anything());
  });

  it('backspace should work with `Cascader[showSearch]`', async () => {
    const { container } = render(<Cascader options={options} showSearch />);
    fireEvent.change(container.querySelector('input')!, { target: { value: '123' } });
    expect(isOpen(container)).toBeTruthy();

    fireEvent.keyDown(container.querySelector('input')!, { key: 'Backspace', keyCode: 8 });
    expect(isOpen(container)).toBeTruthy();

    fireEvent.change(container.querySelector('input')!, { target: { value: '' } });
    expect(isOpen(container)).toBeTruthy();

    fireEvent.keyDown(container.querySelector('input')!, { key: 'Backspace', keyCode: 8 });
    await waitFakeTimer();
    expect(isOpen(container)).toBeFalsy();
  });

  it('should highlight keyword and filter when search in Cascader', () => {
    const { container } = render(<Cascader options={options} showSearch={{ filter }} />);
    fireEvent.change(container.querySelector('input')!, { target: { value: 'z' } });

    // React 18 with testing lib will have additional space. We have to compare innerHTML. Sad.
    expect(getDropdown(container)?.innerHTML).toMatchSnapshot();
  });

  it('should highlight keyword and filter when search in Cascader with same field name of label and value', () => {
    const customOptions = [
      {
        name: 'Zhejiang',
        children: [
          {
            name: 'Hangzhou',
            children: [
              {
                name: 'West Lake',
              },
              {
                name: 'Xia Sha',
                disabled: true,
              },
            ],
          },
        ],
      },
    ];
    function customFilter<OptionType extends DefaultOptionType = DefaultOptionType>(
      inputValue: string,
      path: OptionType[],
    ): boolean {
      return path.some((option) => option.name.toLowerCase().includes(inputValue.toLowerCase()));
    }
    const { container } = render(
      <Cascader
        options={customOptions}
        fieldNames={{ label: 'name', value: 'name' }}
        showSearch={{ filter: customFilter }}
      />,
    );
    fireEvent.change(container.querySelector('input')!, { target: { value: 'z' } });

    // React 18 with testing lib will have additional space. We have to compare innerHTML. Sad.
    expect(getDropdown(container)?.innerHTML).toMatchSnapshot();
  });

  it('should render not found content', () => {
    const { container } = render(<Cascader options={options} showSearch={{ filter }} />);
    fireEvent.change(container.querySelector('input')!, {
      target: { value: '__notfoundkeyword__' },
    });
    expect(getDropdown(container)).toMatchSnapshot();
  });

  it('should render custom notFoundContent when search returns no results', () => {
    const { container } = render(
      <Cascader
        options={options}
        placeholder="Please select"
        showSearch={{ filter }}
        notFoundContent="no data"
        optionRender={(option) => option?.label}
      />,
    );
    fireEvent.change(container.querySelector('input')!, {
      target: { value: '__notfoundkeyword__' },
    });
    const dropdown = getDropdown(container);
    expect(dropdown).toBeTruthy();
    const notFoundElement = dropdown?.querySelector('.ant-cascader-menu-item-content');
    expect(notFoundElement?.textContent).toBe('no data');
    expect(dropdown).toMatchSnapshot();
  });

  it('should support notFoundContent={null}', () => {
    const { container } = render(<Cascader open options={[]} notFoundContent={null} />);

    expect(container.querySelector('.ant-empty')).toBeNull();
  });

  it('should support notFoundContent={null} in panel', () => {
    const { container } = render(<Cascader.Panel options={[]} notFoundContent={null} />);

    expect(container.querySelector('.ant-empty')).toBeNull();
  });

  it('should support to clear selection', () => {
    const { container } = render(
      <Cascader options={options} defaultValue={['zhejiang', 'hangzhou']} />,
    );
    expect(container.querySelector('.ant-select-content')).toHaveTextContent('Zhejiang / Hangzhou');
    fireEvent.click(container.querySelector('.ant-select-clear')!);
    expect(container.querySelector('.ant-select-content')).not.toHaveTextContent(
      'Zhejiang / Hangzhou',
    );
  });

  it('should clear search input when clear selection', () => {
    const { container } = render(
      <Cascader options={options} defaultValue={['zhejiang', 'hangzhou']} showSearch />,
    );
    fireEvent.change(container.querySelector('input')!, { target: { value: 'xxx' } });
    fireEvent.click(container.querySelector('.ant-select-clear')!);
    expect(container.querySelector('input')?.value).toBe('');
  });

  describe('clear button accessibility', () => {
    it('should expose an accessible label on the clear button', () => {
      const { container } = render(
        <Cascader options={options} defaultValue={['zhejiang', 'hangzhou']} allowClear />,
      );
      expect(container.querySelector('.ant-select-clear')).toHaveAttribute('aria-label', 'Clear');
    });

    it('should localize the clear button accessible label', () => {
      const { container } = render(
        <ConfigProvider locale={zhCN}>
          <Cascader options={options} defaultValue={['zhejiang', 'hangzhou']} allowClear />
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
          <Cascader
            options={options}
            defaultValue={['zhejiang', 'hangzhou']}
            allowClear={{ label: 'Custom clear' }}
          />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-select-clear')).toHaveAttribute(
        'aria-label',
        'Custom clear',
      );
    });
  });

  it('should change filtered item when options are changed', () => {
    const { container, rerender } = render(<Cascader options={options} showSearch={{ filter }} />);
    fireEvent.change(container.querySelector('input')!, { target: { value: 'a' } });
    expect(container.querySelectorAll('.ant-cascader-menu-item').length).toBe(2);

    rerender(<Cascader options={[options[0]]} showSearch={{ filter }} />);
    expect(container.querySelectorAll('.ant-cascader-menu-item').length).toBe(1);
  });

  it('should select item immediately when searching and pressing down arrow key', () => {
    const { container } = render(<Cascader options={options} showSearch={{ filter }} />);
    fireEvent.change(container.querySelector('input')!, { target: { value: 'a' } });

    expect(container.querySelectorAll('.ant-cascader-menu-item').length).toBe(2);
    expect(container.querySelectorAll('.ant-cascader-menu-item-active').length).toBe(0);
    fireEvent.keyDown(container.querySelector('input')!, { key: 'Down', keyCode: 40 });
    expect(container.querySelectorAll('.ant-cascader-menu-item-active').length).toBe(1);
  });

  it('can use fieldNames', () => {
    const customOptions = [
      {
        code: 'zhejiang',
        name: 'Zhejiang',
        items: [
          {
            code: 'hangzhou',
            name: 'Hangzhou',
            items: [
              {
                code: 'xihu',
                name: 'West Lake',
              },
            ],
          },
        ],
      },
      {
        code: 'jiangsu',
        name: 'Jiangsu',
        items: [
          {
            code: 'nanjing',
            name: 'Nanjing',
            items: [
              {
                code: 'zhonghuamen',
                name: 'Zhong Hua Men',
              },
            ],
          },
        ],
      },
    ];

    const onChange = jest.fn();

    const { container } = render(
      <Cascader
        options={customOptions}
        onChange={onChange}
        fieldNames={{
          children: 'items',
          label: 'name',
          value: 'code',
        }}
        open
      />,
    );

    clickOption(container, 0, 0);
    clickOption(container, 1, 0);
    clickOption(container, 2, 0);
    expect(container.querySelector('.ant-select-content')).toHaveTextContent(
      'Zhejiang / Hangzhou / West Lake',
    );
    expect(onChange).toHaveBeenCalledWith(['zhejiang', 'hangzhou', 'xihu'], expect.anything());
  });

  it('should show not found content when options.length is 0', () => {
    const { container } = render(<Cascader options={[]} />);
    toggleOpen(container);
    expect(getDropdown(container)).toMatchSnapshot();
  });

  it('not found content should be disabled', () => {
    const { container } = render(<Cascader options={[]} open />);
    expect(container.querySelectorAll('.ant-cascader-menu-item-disabled').length).toBe(1);
  });

  describe('limit filtered item count', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    afterAll(() => {
      errorSpy.mockRestore();
    });

    it('limit with positive number', () => {
      const { container } = render(
        <Cascader options={options} showSearch={{ filter, limit: 1 }} />,
      );
      fireEvent.change(container.querySelector('input')!, { target: { value: 'a' } });
      expect(container.querySelectorAll('.ant-cascader-menu-item')).toHaveLength(1);
    });

    it('not limit', () => {
      const { container } = render(
        <Cascader options={options} showSearch={{ filter, limit: false }} />,
      );
      fireEvent.change(container.querySelector('input')!, { target: { value: 'a' } });
      expect(container.querySelectorAll('.ant-cascader-menu-item')).toHaveLength(2);
    });

    it('negative limit', () => {
      const { container } = render(
        <Cascader options={options} showSearch={{ filter, limit: -1 }} />,
      );
      fireEvent.click(container.querySelector('input')!);
      fireEvent.change(container.querySelector('input')!, { target: { value: 'a' } });
      expect(container.querySelectorAll('.ant-cascader-menu-item')).toHaveLength(2);
    });
  });

  // FIXME: Move to `@rc-component/tree-select` instead
  // eslint-disable-next-line jest/no-disabled-tests
  it.skip('should warning if not find `value` in `options`', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<Cascader options={[{ label: 'a', value: 'a', children: [{ label: 'b' }] }]} />);
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Cascader] Not found `value` in `options`.',
    );
    errorSpy.mockRestore();
  });

  // https://github.com/ant-design/ant-design/issues/17690
  it('should not breaks when children is null', () => {
    const optionsWithChildrenNull = [
      {
        value: 'zhejiang',
        label: 'Zhejiang',
        children: [
          {
            value: 'hangzhou',
            label: 'Hangzhou',
            children: null as any,
          },
        ],
      },
    ];
    expect(() => {
      render(<Cascader options={optionsWithChildrenNull} />);
    }).not.toThrow();
  });

  it('placeholder works correctly', () => {
    const { container, rerender } = render(<Cascader options={[]} />);
    expect(container.querySelector('.ant-select-placeholder')?.textContent).toBe('');

    const customPlaceholder = 'Custom placeholder';
    rerender(<Cascader options={[]} placeholder={customPlaceholder} />);
    expect(container.querySelector('.ant-select-placeholder')?.textContent).toBe(customPlaceholder);
  });

  it('placement work correctly', async () => {
    const customOptions = [
      {
        value: 'zhejiang',
        label: 'Zhejiang',
        children: [
          {
            value: 'hangzhou',
            label: 'Hangzhou',
          },
        ],
      },
    ];
    const { container } = render(<Cascader options={customOptions} placement="topRight" />);
    toggleOpen(container);

    // Inject in tests/__mocks__/@rc-component/trigger.tsx
    expect((global as any)?.triggerProps.popupPlacement).toBe('topRight');
  });

  it('popup correctly with defaultValue RTL', () => {
    const { asFragment } = render(
      <ConfigProvider direction="rtl">
        <Cascader options={options} defaultValue={['zhejiang', 'hangzhou']} open />
      </ConfigProvider>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('can be selected in RTL direction', () => {
    const options2 = [
      {
        value: 'zhejiang',
        label: 'Zhejiang',
        children: [
          {
            value: 'hangzhou',
            label: 'Hangzhou',
            children: [
              {
                value: 'xihu',
                label: 'West Lake',
              },
            ],
          },
        ],
      },
      {
        value: 'jiangsu',
        label: 'Jiangsu',
        children: [
          {
            value: 'nanjing',
            label: 'Nanjing',
            children: [
              {
                value: 'zhonghuamen',
                label: 'Zhong Hua Men',
              },
            ],
          },
        ],
      },
    ];
    const onChange = jest.fn();
    const { container } = render(
      <ConfigProvider direction="rtl">
        <Cascader
          options={options2}
          defaultValue={['zhejiang', 'hangzhou']}
          onChange={onChange}
          placement="bottomRight"
          open
        />
      </ConfigProvider>,
    );

    clickOption(container, 0, 0);
    expect(getDropdown(container)).toMatchSnapshot();

    clickOption(container, 1, 0);
    expect(getDropdown(container)).toMatchSnapshot();

    clickOption(container, 2, 0);
    expect(getDropdown(container)).toMatchSnapshot();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(['zhejiang', 'hangzhou', 'xihu'], expect.anything());
  });

  it('defaultValue works correctly when no match options', () => {
    const { container } = render(
      <Cascader options={options} defaultValue={['options1', 'options2']} />,
    );
    expect(container.querySelector('.ant-select-content')).toHaveTextContent('options1 / options2');
  });

  it('can be selected when showSearch', () => {
    const onChange = jest.fn();
    const { container } = render(<Cascader options={options} onChange={onChange} showSearch />);
    fireEvent.change(container.querySelector('input')!, { target: { value: 'Zh' } });

    expect(container.querySelectorAll('.ant-cascader-menu').length).toBe(1);
    clickOption(container, 0, 0);
    expect(onChange).toHaveBeenCalledWith(['zhejiang', 'hangzhou', 'xihu'], expect.anything());
  });

  it('options should open after press esc and then search', async () => {
    const { container } = render(<Cascader options={options} showSearch />);
    fireEvent.change(container.querySelector('input')!, { target: { value: 'jin' } });
    expect(isOpen(container)).toBeTruthy();
    fireEvent.keyDown(container.querySelector('input')!, { key: 'Esc', keyCode: 27 });
    await waitFakeTimer();
    expect(isOpen(container)).toBeFalsy();
    fireEvent.change(container.querySelector('input')!, { target: { value: 'jin' } });
    expect(isOpen(container)).toBeTruthy();
  });

  it('onChange works correctly when the label of fieldNames is the same as value', () => {
    const onChange = jest.fn();
    const sameNames = { label: 'label', value: 'label' } as const;
    const { container } = render(
      <Cascader options={options} onChange={onChange} showSearch fieldNames={sameNames} />,
    );
    fireEvent.change(container.querySelector('input')!, { target: { value: 'est' } });
    clickOption(container, 0, 0);
    expect(onChange).toHaveBeenCalledWith(['Zhejiang', 'Hangzhou', 'West Lake'], expect.anything());
  });

  it('rtl should work well with placement', () => {
    const { container } = render(<Cascader options={options} direction="rtl" />);
    toggleOpen(container);

    // Inject in tests/__mocks__/@rc-component/trigger.tsx
    expect((global as any).triggerProps.popupPlacement).toBe('bottomRight');
  });

  describe('legacy props', () => {
    it('legacy dropdownClassName', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const { container } = render(<Cascader dropdownClassName="legacy" open />);
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `dropdownClassName` is deprecated. Please use `classNames.popup.root` instead.',
      );
      expect(container.querySelector('.legacy')).toBeTruthy();

      errSpy.mockRestore();
    });

    it('legacy dropdownStyle', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { container } = render(<Cascader dropdownStyle={{ padding: 10 }} open />);
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `dropdownStyle` is deprecated. Please use `styles.popup.root` instead.',
      );
      expect(container.querySelector<HTMLElement>('.ant-select-dropdown')).toHaveStyle({
        padding: '10px',
      });

      errSpy.mockRestore();
    });

    it('legacy dropdownRender', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const customContent = <div className="custom-dropdown-content">Custom Content</div>;
      const dropdownRender = (menu: React.ReactElement) => (
        <>
          {menu}
          {customContent}
        </>
      );

      const { container } = render(<Cascader dropdownRender={dropdownRender} open />);
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `dropdownRender` is deprecated. Please use `popupRender` instead.',
      );
      expect(container.querySelector('.custom-dropdown-content')).toBeTruthy();

      errSpy.mockRestore();
    });

    it('legacy dropdownMenuColumnStyle', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByRole } = render(
        <Cascader
          options={[{ label: 'test', value: 1 }]}
          dropdownMenuColumnStyle={{ padding: 10 }}
          open
        />,
      );
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `dropdownMenuColumnStyle` is deprecated. Please use `styles.popup.listItem` instead.',
      );
      const menuColumn = getByRole('menuitemcheckbox');
      expect(menuColumn).toHaveStyle({ padding: '10px' });

      errSpy.mockRestore();
    });

    it('deprecated popupMenuColumnStyle', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByRole } = render(
        <Cascader
          options={[{ label: 'test', value: 1 }]}
          popupMenuColumnStyle={{ padding: 10 }}
          open
        />,
      );
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `popupMenuColumnStyle` is deprecated. Please use `styles.popup.listItem` instead.',
      );
      const menuColumn = getByRole('menuitemcheckbox');
      expect(menuColumn).toHaveStyle({ padding: '10px' });

      errSpy.mockRestore();
    });

    it('styles.popup.listItem should override popupMenuColumnStyle', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByRole } = render(
        <Cascader
          options={[{ label: 'test', value: 1 }]}
          popupMenuColumnStyle={{ padding: 10 }}
          styles={{ popup: { listItem: { padding: 20 } } }}
          open
        />,
      );

      expect(getByRole('menuitemcheckbox')).toHaveStyle({ padding: '20px' });

      errSpy.mockRestore();
    });

    it('legacy onDropdownVisibleChange', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const onDropdownVisibleChange = jest.fn();
      const { container } = render(<Cascader onDropdownVisibleChange={onDropdownVisibleChange} />);
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `onDropdownVisibleChange` is deprecated. Please use `onOpenChange` instead.',
      );

      toggleOpen(container);
      expect(onDropdownVisibleChange).toHaveBeenCalledWith(true);

      errSpy.mockRestore();
    });

    it('should support showCheckedStrategy child', () => {
      const multipleOptions = [
        {
          value: 'zhejiang',
          label: 'Zhejiang',
          children: [
            {
              value: 'hangzhou',
              label: 'Hangzhou',
              children: [
                {
                  value: 'xihu',
                  label: 'West Lake',
                },
                {
                  value: 'donghu',
                  label: 'East Lake',
                },
              ],
            },
          ],
        },
        {
          value: 'jiangsu',
          label: 'Jiangsu',
          children: [
            {
              value: 'nanjing',
              label: 'Nanjing',
              children: [
                {
                  value: 'zhonghuamen',
                  label: 'Zhong Hua Men',
                },
              ],
            },
          ],
        },
      ];

      let selectedValue: SingleValueType[];
      const onChange = function onChange(value: SingleValueType[]) {
        selectedValue = value;
      };

      const { container, asFragment } = render(
        <Cascader
          options={multipleOptions}
          onChange={onChange}
          multiple
          showCheckedStrategy={SHOW_CHILD}
        />,
      );
      toggleOpen(container);
      expect(asFragment().firstChild).toMatchSnapshot();

      clickOption(container, 0, 0);
      clickOption(container, 1, 0);
      clickOption(container, 2, 0);
      clickOption(container, 2, 1);
      expect(selectedValue![0].join(',')).toBe('zhejiang,hangzhou,xihu');
      expect(selectedValue![1].join(',')).toBe('zhejiang,hangzhou,donghu');
      expect(selectedValue!.join(',')).toBe('zhejiang,hangzhou,xihu,zhejiang,hangzhou,donghu');
    });

    it('should support showCheckedStrategy parent', () => {
      const multipleOptions = [
        {
          value: 'zhejiang',
          label: 'Zhejiang',
          children: [
            {
              value: 'hangzhou',
              label: 'Hangzhou',
              children: [
                {
                  value: 'xihu',
                  label: 'West Lake',
                },
                {
                  value: 'donghu',
                  label: 'East Lake',
                },
              ],
            },
          ],
        },
        {
          value: 'jiangsu',
          label: 'Jiangsu',
          children: [
            {
              value: 'nanjing',
              label: 'Nanjing',
              children: [
                {
                  value: 'zhonghuamen',
                  label: 'Zhong Hua Men',
                },
              ],
            },
          ],
        },
      ];

      let selectedValue: SingleValueType[];
      const onChange = function onChange(value: SingleValueType[]) {
        selectedValue = value;
      };

      const { container, asFragment } = render(
        <Cascader
          options={multipleOptions}
          onChange={onChange}
          multiple
          showCheckedStrategy={SHOW_PARENT}
        />,
      );
      toggleOpen(container);
      expect(asFragment().firstChild).toMatchSnapshot();
      clickOption(container, 0, 0);
      clickOption(container, 1, 0);
      clickOption(container, 2, 0);
      clickOption(container, 2, 1);

      expect(selectedValue!.length).toBe(1);
      expect(selectedValue!.join(',')).toBe('zhejiang');
    });
  });

  describe('multiple.checkStrictly', () => {
    const multipleCheckStrictlyOptions = [
      {
        value: 'zhejiang',
        label: 'Zhejiang',
        children: [
          {
            value: 'hangzhou',
            label: 'Hangzhou',
            children: [
              { value: 'xihu', label: 'West Lake' },
              { value: 'donghu', label: 'East Lake' },
            ],
          },
        ],
      },
    ];

    function clickCheckbox(
      container: ReturnType<typeof render>['container'],
      menuIndex: number,
      itemIndex: number,
    ) {
      const menu = container.querySelectorAll('ul.ant-cascader-menu')[menuIndex];
      const item = menu.querySelectorAll('li.ant-cascader-menu-item')[itemIndex];
      fireEvent.click(item.querySelector('.ant-cascader-checkbox')!);
    }

    it('checking parent via checkbox does not check children and produces no indeterminate state', () => {
      let selectedValue: SingleValueType[];
      const onChange = (value: SingleValueType[]) => {
        selectedValue = value;
      };

      const { container } = render(
        <Cascader
          options={multipleCheckStrictlyOptions}
          onChange={onChange}
          multiple={{ checkStrictly: true }}
        />,
      );

      toggleOpen(container);
      clickCheckbox(container, 0, 0);

      expect(selectedValue![0].join(',')).toBe('zhejiang');
      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
    });

    it('showCheckedStrategy is ignored when checkStrictly is enabled', () => {
      let selectedValue: SingleValueType[];
      const onChange = (value: SingleValueType[]) => {
        selectedValue = value;
      };

      const { container } = render(
        <Cascader
          options={multipleCheckStrictlyOptions}
          onChange={onChange}
          multiple={{ checkStrictly: true }}
          showCheckedStrategy={SHOW_PARENT}
        />,
      );

      toggleOpen(container);
      clickCheckbox(container, 0, 0);
      clickOption(container, 0, 0);
      clickOption(container, 1, 0);
      clickCheckbox(container, 2, 0);
      clickCheckbox(container, 2, 1);

      expect(selectedValue!.length).toBe(3);
      expect(selectedValue!.join(',')).toBe(
        'zhejiang,zhejiang,hangzhou,xihu,zhejiang,hangzhou,donghu',
      );
    });

    it('warns when showCheckedStrategy is used together with checkStrictly', () => {
      resetWarned();
      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <Cascader
          options={multipleCheckStrictlyOptions}
          multiple={{ checkStrictly: true }}
          showCheckedStrategy={SHOW_PARENT}
        />,
      );

      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `showCheckedStrategy` is ignored when `checkStrictly` is enabled.',
      );

      errSpy.mockRestore();
    });

    it('does not warn for a spread showCheckedStrategy: undefined', () => {
      resetWarned();
      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <Cascader
          options={multipleCheckStrictlyOptions}
          multiple={{ checkStrictly: true }}
          {...({ showCheckedStrategy: undefined } as Record<string, unknown>)}
        />,
      );

      expect(errSpy).not.toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `showCheckedStrategy` is ignored when `checkStrictly` is enabled.',
      );

      errSpy.mockRestore();
    });

    it('legacy top-level checkStrictly still works with multiple', () => {
      const { container } = render(
        <Cascader options={multipleCheckStrictlyOptions} multiple checkStrictly />,
      );

      toggleOpen(container);
      clickCheckbox(container, 0, 0);
      // Expand `zhejiang` — without conduction, `hangzhou` stays unchecked.
      clickOption(container, 0, 0);

      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
    });

    it('empty multiple object keeps parent/child conduction', () => {
      const { container } = render(
        <Cascader options={multipleCheckStrictlyOptions} multiple={{}} />,
      );

      toggleOpen(container);
      clickCheckbox(container, 0, 0);
      clickOption(container, 0, 0);

      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(2);
    });

    it('explicit multiple.checkStrictly=false takes priority over top-level checkStrictly', () => {
      const { container } = render(
        <Cascader
          options={multipleCheckStrictlyOptions}
          multiple={{ checkStrictly: false }}
          checkStrictly
        />,
      );

      toggleOpen(container);
      clickCheckbox(container, 0, 0);
      clickOption(container, 0, 0);

      // Conduction restored: `zhejiang` and its child `hangzhou` are checked.
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(2);
    });

    const disableCheckboxOptions = [
      {
        value: 'zhejiang',
        label: 'Zhejiang',
        children: [
          { value: 'hangzhou', label: 'Hangzhou', disableCheckbox: true },
          { value: 'ningbo', label: 'Ningbo' },
        ],
      },
    ];

    it('checking an enabled node under checkStrictly does not conduct across disableCheckbox siblings and yields no indeterminate state', () => {
      let selectedValue: SingleValueType[];
      const onChange = (value: SingleValueType[]) => {
        selectedValue = value;
      };

      const { container } = render(
        <Cascader
          options={disableCheckboxOptions}
          onChange={onChange}
          multiple={{ checkStrictly: true }}
        />,
      );

      toggleOpen(container);
      clickCheckbox(container, 0, 0);
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);

      clickOption(container, 0, 0);
      clickCheckbox(container, 1, 1);
      expect(selectedValue!.map((v) => v.join(',')).sort()).toEqual([
        'zhejiang',
        'zhejiang,ningbo',
      ]);
      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);
    });

    it('preserves controlled value when switching between non-strict and checkStrictly multiple', () => {
      let selectedValue: SingleValueType[];
      const onChange = (value: SingleValueType[]) => {
        selectedValue = value;
      };

      const { container, rerender } = render(
        <Cascader
          options={multipleCheckStrictlyOptions}
          value={[['zhejiang', 'hangzhou']] as any}
          onChange={onChange}
          multiple
        />,
      );

      toggleOpen(container);
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
      rerender(
        <Cascader
          options={multipleCheckStrictlyOptions}
          value={[['zhejiang', 'hangzhou']] as any}
          onChange={onChange}
          multiple={{ checkStrictly: true }}
        />,
      );

      toggleOpen(container);
      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(0);

      clickOption(container, 0, 0);
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);

      clickCheckbox(container, 0, 0);

      expect(selectedValue!.length).toBe(2);
      expect(selectedValue!.map((v) => v.join(',')).sort()).toEqual([
        'zhejiang',
        'zhejiang,hangzhou',
      ]);
    });
  });

  describe('Cascader.Panel checkStrictly', () => {
    const panelOptions = [
      {
        value: 'zhejiang',
        label: 'Zhejiang',
        children: [
          { value: 'hangzhou', label: 'Hangzhou' },
          { value: 'ningbo', label: 'Ningbo' },
        ],
      },
    ];

    function clickPanelCheckbox(
      container: ReturnType<typeof render>['container'],
      menuIndex: number,
      itemIndex: number,
    ) {
      const menu = container.querySelectorAll('ul.ant-cascader-menu')[menuIndex];
      const item = menu.querySelectorAll('li.ant-cascader-menu-item')[itemIndex];
      fireEvent.click(item.querySelector('.ant-cascader-checkbox')!);
    }

    function clickPanelOption(
      container: ReturnType<typeof render>['container'],
      menuIndex: number,
      itemIndex: number,
    ) {
      const menu = container.querySelectorAll('ul.ant-cascader-menu')[menuIndex];
      fireEvent.click(menu.querySelectorAll('li.ant-cascader-menu-item')[itemIndex]);
    }

    it('multiple (non-object) falls back to non-strict: checking parent conducts to children', () => {
      let selectedValue: SingleValueType[];
      const onChange = (value: SingleValueType[]) => {
        selectedValue = value;
      };

      const { container } = render(
        <CascaderPanel options={panelOptions} onChange={onChange} multiple />,
      );

      clickPanelCheckbox(container, 0, 0);
      expect(selectedValue![0].join(',')).toBe('zhejiang');
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
    });

    it('legacy top-level checkStrictly still works with multiple', () => {
      const { container } = render(<CascaderPanel options={panelOptions} multiple checkStrictly />);

      clickPanelCheckbox(container, 0, 0);
      // Expand `zhejiang` — without conduction, both children stay unchecked.
      clickPanelOption(container, 0, 0);

      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
    });

    it('warns when showCheckedStrategy is used together with checkStrictly on Panel', () => {
      resetWarned();
      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <CascaderPanel
          options={panelOptions}
          multiple={{ checkStrictly: true }}
          showCheckedStrategy={SHOW_PARENT}
        />,
      );

      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `showCheckedStrategy` is ignored when `checkStrictly` is enabled.',
      );

      errSpy.mockRestore();
    });

    it('multiple={{ checkStrictly: true }} checks parent independently, no conduction to children', () => {
      let selectedValue: SingleValueType[];
      const onChange = (value: SingleValueType[]) => {
        selectedValue = value;
      };

      const { container } = render(
        <CascaderPanel
          options={panelOptions}
          onChange={onChange}
          multiple={{ checkStrictly: true }}
        />,
      );

      clickPanelCheckbox(container, 0, 0);
      expect(selectedValue![0].join(',')).toBe('zhejiang');
      expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(1);
      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);

      clickPanelOption(container, 0, 0);
      clickPanelCheckbox(container, 1, 1);
      expect(selectedValue!.map((v) => v.join(',')).sort()).toEqual([
        'zhejiang',
        'zhejiang,ningbo',
      ]);
      expect(container.querySelectorAll('.ant-cascader-checkbox-indeterminate')).toHaveLength(0);
    });
  });

  it('should be correct expression with disableCheckbox', () => {
    const { container } = render(
      <Cascader
        multiple
        options={[
          {
            label: '台湾',
            value: 'tw',
            children: [
              {
                label: '福建',
                value: 'fj',
                disableCheckbox: true,
              },
              {
                label: '兰州',
                value: 'lz',
              },
              { label: '北京', value: 'bj' },
            ],
          },
        ]}
      />,
    );
    fireEvent.mouseDown(container.querySelector('.ant-select')!);
    // disabled className
    fireEvent.click(container.querySelector('.ant-cascader-menu-item')!);
    expect(container.querySelectorAll('.ant-cascader-checkbox-disabled')).toHaveLength(1);
    // Check all children except disableCheckbox When the parent checkbox is checked
    expect(container.querySelectorAll('.ant-cascader-checkbox')).toHaveLength(4);
    fireEvent.click(container.querySelector('.ant-cascader-checkbox')!);
    expect(container.querySelectorAll('.ant-cascader-checkbox-checked')).toHaveLength(3);
  });

  it('deprecate showArrow', () => {
    resetWarned();

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<Cascader showArrow />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: Cascader] `showArrow` is deprecated which will be removed in next major version. It will be a default behavior, you can hide it by setting `suffix` to null.',
    );
    expect(container.querySelector('.ant-select-show-arrow')).toBeTruthy();

    errSpy.mockRestore();
  });

  describe('suffix', () => {
    it('should support suffix prop', () => {
      const { container } = render(<Cascader suffix="suffix" />);
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
    });

    it('should prefer suffix prop over suffixIcon prop', () => {
      const { container } = render(<Cascader suffix="suffix" suffixIcon={null} />);
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
    });

    it('should support suffix prop in config provider', () => {
      const { container } = render(
        <ConfigProvider cascader={{ suffix: 'suffix' }}>
          <Cascader />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
    });

    it('should preserve suffixIcon config provider compatibility', () => {
      const { container } = render(
        <ConfigProvider cascader={{ suffixIcon: 'legacy' }}>
          <Cascader />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('legacy');
    });

    it('should prefer suffix over suffixIcon in config provider', () => {
      const { container } = render(
        <ConfigProvider cascader={{ suffix: 'suffix', suffixIcon: 'legacy' }}>
          <Cascader />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
    });

    it.each([
      ['custom', 'suffix'],
      ['null', null],
    ])('should keep feedback icon with %s suffix', (_, suffix) => {
      const { container } = render(
        <Form>
          <Form.Item hasFeedback validateStatus="error">
            <Cascader suffix={suffix} />
          </Form.Item>
        </Form>,
      );
      expect(container.querySelector('.ant-form-item-feedback-icon-error')).toBeTruthy();
    });

    it('should warn when using deprecated suffixIcon prop', () => {
      resetWarned();

      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const { container } = render(<Cascader suffixIcon="suffix" />);
      expect(container.querySelector('.ant-select-suffix')).toHaveTextContent('suffix');
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Cascader] `suffixIcon` is deprecated. Please use `suffix` instead.',
      );
      errSpy.mockRestore();
    });
  });

  it('Support aria-* and data-* in options', () => {
    const { container } = render(
      <Cascader options={options} open defaultValue={['zhejiang', 'hangzhou']} />,
    );
    const menuItems = container.querySelectorAll('.ant-cascader-menu-item');
    expect(menuItems[0].getAttribute('aria-label')).toBe('Zhejiang');
    expect(menuItems[0].getAttribute('data-title')).toBe('Zhejiang');
    expect(menuItems[2].getAttribute('aria-label')).toBe('Hangzhou');
    expect(menuItems[2].getAttribute('data-title')).toBe('Hangzhou');
  });
  it('Cascader ContextIsolator', () => {
    const { container } = render(
      <Space.Compact>
        <Cascader
          open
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
          options={[
            { value: 'jack', label: 'Jack' },
            { value: 'lucy', label: 'Lucy' },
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

  describe('expandIcon', () => {
    it('should support custom expandIcon', () => {
      render(<Cascader open expandIcon={<div>bamboo</div>} options={options} />);
      expect(screen.getAllByText('bamboo').length).toBe(2);
    });

    it('should support ConfigProvider expandIcon', () => {
      render(
        <ConfigProvider cascader={{ expandIcon: <div>foobar</div> }}>
          <Cascader open options={options} />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('foobar').length).toBe(2);
    });

    it('should prefer prop expandIcon over ConfigProvider expandIcon', () => {
      render(
        <ConfigProvider cascader={{ expandIcon: <div>foobar</div> }}>
          <Cascader open options={options} expandIcon={<div>bamboo</div>} />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('bamboo').length).toBe(2);
    });
  });

  describe('loadingIcon', () => {
    it('should support custom loadingIcon', () => {
      render(<Cascader loading loadingIcon={<div>bamboo</div>} options={options} />);
      expect(screen.getAllByText('bamboo').length).toBe(1);
    });

    it('should support ConfigProvider loadingIcon', () => {
      render(
        <ConfigProvider cascader={{ loadingIcon: <div>foobar</div> }}>
          <Cascader loading options={options} />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('foobar').length).toBe(1);
    });

    it('should prefer prop loadingIcon over ConfigProvider loadingIcon', () => {
      render(
        <ConfigProvider cascader={{ loadingIcon: <div>foobar</div> }}>
          <Cascader loading options={options} loadingIcon={<div>bamboo</div>} />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('bamboo').length).toBe(1);
    });
  });

  describe('clearIcon', () => {
    it('should support custom clearIcon', () => {
      render(
        <Cascader
          open
          allowClear={{ clearIcon: <div>bamboo</div> }}
          options={options}
          defaultValue={['zhejiang', 'hangzhou']}
        />,
      );
      expect(screen.getAllByText('bamboo').length).toBe(1);
    });

    it('should support ConfigProvider clearIcon', () => {
      render(
        <ConfigProvider cascader={{ clearIcon: <div>foobar</div> }}>
          <Cascader options={options} defaultValue={['zhejiang', 'hangzhou']} allowClear />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('foobar').length).toBe(1);
    });

    it('should prefer prop clearIcon over ConfigProvider clearIcon', () => {
      render(
        <ConfigProvider cascader={{ clearIcon: <div>foobar</div> }}>
          <Cascader
            allowClear={{ clearIcon: <div>bamboo</div> }}
            options={options}
            defaultValue={['zhejiang', 'hangzhou']}
          />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('bamboo').length).toBe(1);
    });

    it('should support default clear icon if only label is passed in allowClear prop', () => {
      const { container } = render(
        <Cascader
          options={options}
          defaultValue={['zhejiang', 'hangzhou']}
          allowClear={{ label: 'Clear' }}
        />,
      );
      expect(
        container.querySelector('.ant-select-clear .anticon-close-circle'),
      ).toBeInTheDocument();
    });

    it('should support clearIcon prop if only label is passed in allowClear prop', () => {
      const { container } = render(
        <Cascader
          options={options}
          defaultValue={['zhejiang', 'hangzhou']}
          allowClear={{ label: 'Clear' }}
          clearIcon="clear"
        />,
      );
      expect(container.querySelector('.ant-select-clear')!.textContent).toBe('clear');
    });

    it('should support custom clear icon if both label and icon are passed in allowClear prop', () => {
      const { container } = render(
        <Cascader
          options={options}
          defaultValue={['zhejiang', 'hangzhou']}
          allowClear={{ label: 'Clear', clearIcon: 'custom' }}
        />,
      );
      expect(container.querySelector('.ant-select-clear')!.textContent).toBe('custom');
    });
  });

  describe('removeIcon', () => {
    it('should support custom removeIcon', () => {
      render(
        <Cascader
          multiple
          removeIcon={<div>bamboo</div>}
          options={options}
          defaultValue={[
            ['zhejiang', 'hangzhou'],
            ['jiangsu', 'nanjing'],
          ]}
        />,
      );
      expect(screen.getAllByText('bamboo').length).toBe(2);
    });

    it('should support ConfigProvider removeIcon', () => {
      render(
        <ConfigProvider cascader={{ removeIcon: <div>foobar</div> }}>
          <Cascader
            multiple
            options={options}
            defaultValue={[
              ['zhejiang', 'hangzhou'],
              ['jiangsu', 'nanjing'],
            ]}
          />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('foobar').length).toBe(2);
    });

    it('should prefer prop removeIcon over ConfigProvider removeIcon', () => {
      render(
        <ConfigProvider cascader={{ removeIcon: <div>foobar</div> }}>
          <Cascader
            multiple
            options={options}
            defaultValue={[
              ['zhejiang', 'hangzhou'],
              ['jiangsu', 'nanjing'],
            ]}
            removeIcon={<div>bamboo</div>}
          />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('bamboo').length).toBe(2);
    });
  });

  describe('searchIcon', () => {
    it('should support custom searchIcon', () => {
      render(<Cascader open showSearch={{ searchIcon: <div>bamboo</div> }} options={options} />);
      expect(screen.getAllByText('bamboo').length).toBe(1);
    });

    it('should support ConfigProvider searchIcon', () => {
      render(
        <ConfigProvider cascader={{ searchIcon: <div>foobar</div> }}>
          <Cascader open options={options} showSearch />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('foobar').length).toBe(1);
    });

    it('should prefer prop searchIcon over ConfigProvider searchIcon', () => {
      render(
        <ConfigProvider cascader={{ searchIcon: <div>foobar</div> }}>
          <Cascader open showSearch={{ searchIcon: <div>bamboo</div> }} options={options} />
        </ConfigProvider>,
      );
      expect(screen.getAllByText('bamboo').length).toBe(1);
    });
  });
});
