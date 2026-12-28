import React from 'react';
import { render } from '@testing-library/react';

import Spin from '..';
import { waitFakeTimer } from '../../../tests/utils';

describe('delay spinning', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('starts spinning after the delay and stops immediately', async () => {
    const { container, rerender } = render(<Spin spinning delay={500} />);
    expect(container.querySelector('.ant-spin')).not.toHaveClass('ant-spin-spinning');

    await waitFakeTimer(499, 1);
    expect(container.querySelector('.ant-spin')).not.toHaveClass('ant-spin-spinning');
    await waitFakeTimer(1, 1);
    expect(container.querySelector('.ant-spin')).toHaveClass('ant-spin-spinning');

    rerender(<Spin spinning={false} delay={500} />);
    expect(container.querySelector('.ant-spin')).not.toHaveClass('ant-spin-spinning');
  });

  it('should clear timer when unmount', () => {
    const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout');
    const { unmount } = render(<Spin spinning delay={100} />);

    expect(clearTimeoutSpy).not.toHaveBeenCalled();

    unmount();

    expect(clearTimeoutSpy).toHaveBeenCalled();

    clearTimeoutSpy.mockRestore();
  });
});
