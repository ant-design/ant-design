import React from 'react';

import allowClearTest from '../../../tests/shared/allowClearTest';
import { render } from '../../../tests/utils';
import AutoComplete from '../../auto-complete';
import Cascader from '../../cascader';
import ConfigProvider from '../../config-provider';
import Select from '../../select';
import TreeSelect from '../../tree-select';

allowClearTest([
  {
    name: 'Select',
    configKey: 'select',
    render: (props) => <Select defaultValue="value" options={[{ value: 'value' }]} {...props} />,
  },
  {
    name: 'AutoComplete',
    configKey: 'autoComplete',
    render: (props) => <AutoComplete defaultValue="value" {...props} />,
  },
  {
    name: 'TreeSelect',
    configKey: 'treeSelect',
    render: (props) => (
      <TreeSelect defaultValue="value" treeData={[{ value: 'value', title: 'Value' }]} {...props} />
    ),
  },
  {
    name: 'Cascader',
    configKey: 'cascader',
    render: (props) => (
      <Cascader
        defaultValue={['value']}
        options={[{ value: 'value', label: 'Value' }]}
        {...props}
      />
    ),
  },
]);

it.each([true, {}, { tabIndex: 0 }])(
  'keeps AutoComplete outside select.allowClear configuration (%j)',
  (allowClear) => {
    const { getByRole, queryByTestId } = render(
      <ConfigProvider
        select={{
          allowClear: {
            clearIcon: <span data-testid="select-clear" />,
            disabled: true,
            tabIndex: -1,
            label: 'Select clear',
          },
        }}
      >
        <AutoComplete defaultValue="value" allowClear={allowClear} />
      </ConfigProvider>,
    );
    expect(getByRole('button', { name: 'Clear' })).not.toHaveAttribute('tabindex', '-1');
    expect(queryByTestId('select-clear')).not.toBeInTheDocument();
  },
);
