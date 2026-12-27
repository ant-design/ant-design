import React from 'react';

import { computeClosable } from '../hooks/useClosable';

describe('computeClosable', () => {
  it('keeps contextual accessibility attributes when overriding the label and disabled state', () => {
    const icon = <span aria-label="original" />;
    const [visible, resolved, disabled, attrs] = computeClosable(
      { closable: { 'aria-label': 'Dismiss', disabled: false }, closeIcon: icon },
      { closable: { 'aria-describedby': 'reason', disabled: true } },
      { closable: true },
    );
    expect(visible).toBe(true);
    expect(disabled).toBe(false);
    expect(attrs).toMatchObject({ 'aria-label': 'Dismiss', 'aria-describedby': 'reason' });
    expect((resolved as React.ReactElement).props).toMatchObject(attrs);
    expect(icon.props['aria-label']).toBe('original');
  });
  it('does not forward hidden control props when the local override disables closing', () => {
    expect(
      computeClosable(
        { closable: false },
        { closable: { disabled: true, 'aria-label': 'Close panel' } },
        { closable: true },
      ),
    ).toEqual([false, null, false, {}]);
  });
});
