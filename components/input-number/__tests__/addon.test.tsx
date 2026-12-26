import React from 'react';

import InputNumber from '..';
import { render } from '../../../tests/utils';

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
});
