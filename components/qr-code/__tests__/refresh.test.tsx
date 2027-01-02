import React from 'react';

import QRCode from '..';
import { fireEvent, render } from '../../../tests/utils';

describe('QRCode refresh lifecycle', () => {
  it('only exposes the current refresh action while expired', () => {
    const first = jest.fn();
    const latest = jest.fn();
    const { getByRole, queryByRole, rerender } = render(
      <QRCode value="one" status="expired" onRefresh={first} />,
    );
    fireEvent.click(getByRole('button'));
    expect(first).toHaveBeenCalledTimes(1);
    rerender(<QRCode value="one" status="scanned" onRefresh={first} />);
    expect(queryByRole('button')).toBeNull();
    rerender(<QRCode value="two" status="active" onRefresh={latest} />);
    expect(queryByRole('button')).toBeNull();
    rerender(<QRCode value="two" status="expired" onRefresh={latest} />);
    fireEvent.click(getByRole('button'));
    expect(latest).toHaveBeenCalledTimes(1);
    expect(first).toHaveBeenCalledTimes(1);
    rerender(<QRCode value="two" status="expired" />);
    expect(queryByRole('button')).toBeNull();
  });
});
