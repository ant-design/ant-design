import React from 'react';

import InputNumber from '..';
import { render } from '../../../tests/utils';
import Button from '../../button';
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

  it('passes size to addons', () => {
    const { container } = render(
      <InputNumber size="large" addonBefore="Before" addonAfter="After" />,
    );
    expect(container.querySelectorAll('.ant-space-addon-large')).toHaveLength(2);
  });

  it('does not pass size to controls inside addons', () => {
    const { container } = render(
      <InputNumber size="large" addonBefore={<Button>Before</Button>} addonAfter="After" />,
    );
    expect(container.querySelectorAll('.ant-space-addon-large')).toHaveLength(2);
    expect(container.querySelector('.ant-btn')).not.toHaveClass('ant-btn-lg');
  });
});
