import React from 'react';
import userEvent from '@testing-library/user-event';

import allowClearTest from '../../../tests/shared/allowClearTest';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Input from '../../input';
import InputNumber from '../../input-number';
import Mentions from '../../mentions';
import type { AllowClear } from '../hooks';

describe.each([
  { name: 'Input', Component: Input, configKey: 'input' },
  { name: 'TextArea', Component: Input.TextArea, configKey: 'textArea' },
  { name: 'Mentions', Component: Mentions, configKey: 'mentions' },
] as const)('$name allowClear.tabIndex', ({ Component, configKey }) => {
  it('keeps the clear button keyboard accessible by default', async () => {
    const user = userEvent.setup();
    const { getByRole } = render(
      <Component defaultValue="value" allowClear={{ clearIcon: 'Clear' }} />,
    );

    await user.tab();
    expect(getByRole('textbox')).toHaveFocus();
    await user.tab();
    expect(getByRole('button', { name: 'Clear' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(getByRole('textbox')).toHaveValue('');
  });

  it('skips the clear button with tabIndex -1 and still allows clicking to clear', async () => {
    const user = userEvent.setup();
    const onClear = jest.fn();
    const { getByRole } = render(
      <>
        <Component
          aria-label="Value"
          defaultValue="value"
          allowClear={{ clearIcon: 'Clear', tabIndex: -1 }}
          onClear={onClear}
        />
        <input aria-label="Next" />
      </>,
    );

    await user.tab();
    expect(getByRole('textbox', { name: 'Value' })).toHaveFocus();
    await user.tab();
    expect(getByRole('textbox', { name: 'Next' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(getByRole('textbox', { name: 'Value' })).toHaveFocus();
    await user.click(getByRole('button', { name: 'Clear' }));
    expect(getByRole('textbox', { name: 'Value' })).toHaveValue('');
    expect(getByRole('textbox', { name: 'Value' })).toHaveFocus();
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('inherits the global tabIndex and lets the component override it with 0', () => {
    const Demo = ({ allowClear }: { allowClear?: AllowClear }) => (
      <ConfigProvider {...{ [configKey]: { allowClear: { clearIcon: 'Clear', tabIndex: -1 } } }}>
        <Component defaultValue="value" allowClear={allowClear} />
      </ConfigProvider>
    );
    const { getByRole, queryByRole, rerender } = render(<Demo />);
    expect(getByRole('button', { name: 'Clear' })).toHaveAttribute('tabindex', '-1');

    rerender(<Demo allowClear />);
    expect(getByRole('button', { name: 'Clear' })).toHaveAttribute('tabindex', '-1');

    rerender(<Demo allowClear={{ tabIndex: 0 }} />);
    expect(getByRole('button', { name: 'Clear' })).toHaveAttribute('tabindex', '0');

    rerender(<Demo allowClear={false} />);
    expect(queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });
});

allowClearTest([
  {
    name: 'Input',
    configKey: 'input',
    render: (props) => <Input defaultValue="value" {...props} />,
  },
  {
    name: 'TextArea',
    configKey: 'textArea',
    render: (props) => <Input.TextArea defaultValue="value" {...props} />,
  },
  {
    name: 'Search',
    configKey: 'input',
    render: (props) => <Input.Search defaultValue="value" {...props} />,
  },
  {
    name: 'Password',
    configKey: 'input',
    render: (props) => <Input.Password defaultValue="value" {...props} />,
  },
  {
    name: 'Mentions',
    configKey: 'mentions',
    render: (props) => <Mentions defaultValue="value" {...props} />,
  },
  {
    name: 'InputNumber',
    configKey: 'inputNumber',
    render: (props) => <InputNumber defaultValue={0} {...props} />,
  },
]);
