import React from 'react';

import InputNumber from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

describe('addon', () => {
  it('disabled status when prefix is active', () => {
    const { container } = render(<InputNumber prefix="¥" defaultValue={100} disabled controls />);
    expect(container.querySelector('input')).toBeDisabled();
  });

  it.each([undefined, '¥'])('disables addons with prefix %s', (prefix) => {
    const { container } = render(
      <InputNumber
        prefix={prefix}
        addonBefore="Before"
        addonAfter="After"
        defaultValue={100}
        disabled
        controls
      />,
    );
    expect(container.querySelector('.ant-space-addon-disabled')).toBeTruthy();
    expect(container.querySelector('input')).toBeDisabled();
  });

  it('applies the inherited disabled state to addons', () => {
    const { container } = render(
      <ConfigProvider componentDisabled>
        <InputNumber addonBefore="Before" addonAfter="After" />
      </ConfigProvider>,
    );
    expect(container.querySelector('input')).toBeDisabled();
    expect(container.querySelectorAll('.ant-space-addon-disabled')).toHaveLength(2);
  });

  it('applies the inherited variant to addons', () => {
    const { container } = render(
      <ConfigProvider variant="filled">
        <InputNumber addonBefore="Before" addonAfter="After" />
      </ConfigProvider>,
    );
    expect(container.querySelectorAll('.ant-space-addon-variant-filled')).toHaveLength(2);
  });
});
