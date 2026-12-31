import * as React from 'react';

import type { BaseOptionType, CascaderAutoProps, CascaderProps, MultipleObject } from '..';
import Cascader from '..';
import { render } from '../../../tests/utils';
import type { CascaderPanelAutoProps, CascaderPanelProps } from '../Panel';

type SingleValueType = (string | number | null)[];

describe('Cascader.typescript', () => {
  it('options value', () => {
    const options = [
      {
        value: 1,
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

    const result = <Cascader options={options} defaultValue={[1, 'hangzhou']} />;

    expect(result).toBeTruthy();
  });

  it('suffix', () => {
    const { container } = render(<Cascader suffix={<span />} />);
    expect(
      container.querySelector('.ant-select-arrow')?.querySelector('span')?.className,
    ).toBeFalsy();
  });

  it('Generic', () => {
    interface MyOptionData extends BaseOptionType {
      customizeLabel: string;
      customizeValue: string;
      customizeChildren?: MyOptionData[];
    }

    const { container } = render(
      <Cascader<MyOptionData>
        options={[
          {
            customizeLabel: 'Bamboo',
            customizeValue: 'bamboo',
            customizeChildren: [
              {
                customizeLabel: 'Little',
                customizeValue: 'little',
              },
            ],
          },
        ]}
      />,
    );
    expect(container).toBeTruthy();
  });

  it('single onChange', () => {
    const { container } = render(<Cascader multiple={false} onChange={(values) => values} />);
    expect(container).toBeTruthy();
  });

  it('multiple onChange', () => {
    const { container } = render(<Cascader multiple onChange={(values) => values} />);
    expect(container).toBeTruthy();
  });

  it('cascader props', () => {
    // Incorrect usage, onChange value type is `value[]`
    const cascaderProps: { props?: CascaderProps }[] = [{ props: { multiple: true } }];
    expect(cascaderProps).toBeTruthy();

    const { container } = render(<Cascader onChange={(value) => value} />);
    expect(container).toBeTruthy();
  });

  it('cascader panel props', () => {
    // Incorrect usage, onChange value type is `value[]`
    const cascaderPanelProps: { props?: CascaderPanelProps }[] = [{ props: { multiple: true } }];
    expect(cascaderPanelProps).toBeTruthy();

    const { container } = render(<Cascader.Panel onChange={(value) => value} />);
    expect(container).toBeTruthy();
  });

  it('props', () => {
    const list: { props?: CascaderAutoProps }[] = [
      { props: { multiple: true, onChange: (value) => value } },
      { props: { multiple: false, onChange: (value) => value } },
      { props: { multiple: true, checkStrictly: true, onChange: (value) => value } },
      {
        props: {
          multiple: { checkStrictly: true },
          onChange: (value: SingleValueType[]) => value,
        },
      },
    ];
    expect(list).toBeTruthy();

    const list2: { props?: CascaderPanelAutoProps }[] = [
      { props: { multiple: true, onChange: (value) => value } },
      { props: { multiple: false, onChange: (value) => value } },
      { props: { multiple: true, checkStrictly: true, onChange: (value) => value } },
      {
        props: {
          multiple: { checkStrictly: true },
          onChange: (value: SingleValueType[]) => value,
        },
      },
    ];
    expect(list2).toBeTruthy();
  });

  it('explicitly typed props accept the multiple object form', () => {
    const multiTyped: CascaderProps<BaseOptionType, 'value', true | MultipleObject> = {
      multiple: { checkStrictly: true },
      onChange: (value: SingleValueType[]) => value,
    };
    expect(multiTyped).toBeTruthy();

    const singleTyped: CascaderProps<BaseOptionType, 'value', false> = {
      onChange: (value: SingleValueType) => value,
    };
    expect(singleTyped).toBeTruthy();

    const panelTyped: CascaderPanelProps<BaseOptionType, 'value', true | MultipleObject> = {
      multiple: { checkStrictly: true },
      onChange: (value: SingleValueType[]) => value,
    };
    expect(panelTyped).toBeTruthy();

    const objectTyped: CascaderProps<BaseOptionType, 'value', MultipleObject> = {
      multiple: { checkStrictly: false },
      onChange: (value: SingleValueType[]) => value,
    };
    expect(objectTyped).toBeTruthy();
  });

  it('semantic callback sees the multiple object type', () => {
    const list: { props?: CascaderProps }[] = [
      {
        props: {
          multiple: { checkStrictly: true },
          classNames: (info) => {
            const multiple: boolean | MultipleObject | undefined = info.props.multiple;
            return { root: typeof multiple === 'object' ? 'object' : 'boolean' };
          },
        },
      },
    ];
    expect(list).toBeTruthy();
  });
});
