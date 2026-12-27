import React from 'react';

import { act, fireEvent, render } from '../../../tests/utils';
import ActionButton from '../ActionButton';

describe('ActionButton reuse', () => {
  it('can close a second popup with the same button when onConfirm is omitted', () => {
    const onClick = jest.fn();
    const first = jest.fn();
    const second = jest.fn();
    const props = {
      prefixCls: 'ant-btn',
      emitEvent: true,
      quitOnNullishReturnValue: true,
      buttonProps: { onClick },
    };
    const { getByRole, rerender } = render(
      <ActionButton {...props} close={first}>
        OK
      </ActionButton>,
    );
    fireEvent.click(getByRole('button'));
    rerender(
      <ActionButton {...props} close={second}>
        OK
      </ActionButton>,
    );
    fireEvent.click(getByRole('button'));
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(2);
  });
  it('does not run a pending action twice', async () => {
    const action = jest.fn(() => Promise.resolve());
    const close = jest.fn();
    const { getByRole } = render(
      <ActionButton
        prefixCls="ant-btn"
        emitEvent
        quitOnNullishReturnValue
        actionFn={action}
        close={close}
      >
        OK
      </ActionButton>,
    );
    const button = getByRole('button');
    await act(async () => {
      fireEvent.click(button);
      fireEvent.click(button);
    });
    expect(action).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
  });
});
