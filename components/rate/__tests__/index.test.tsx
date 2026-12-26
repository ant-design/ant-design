import React from 'react';
import { fireEvent, render } from '@testing-library/react';

import Rate from '..';
import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';

describe('Rate', () => {
  focusTest(Rate, { refFocus: true });
  mountTest(Rate);
  rtlTest(Rate);

  it('shows the string or configured tooltip for the hovered star', async () => {
    const { getAllByRole, findByRole, queryByRole } = render(
      <Rate count={2} tooltips={['Poor', { title: 'Good' }]} />,
    );
    const [first, second] = getAllByRole('radio');
    fireEvent.mouseEnter(first);
    expect(await findByRole('tooltip', { name: 'Poor' })).toBeInTheDocument();
    expect(queryByRole('tooltip', { name: 'Good' })).not.toBeInTheDocument();

    fireEvent.mouseLeave(first);
    fireEvent.mouseEnter(second);
    expect(await findByRole('tooltip', { name: 'Good' })).toBeInTheDocument();
  });

  it('selects and clears a star, then ignores clicks when disabled', () => {
    const onChange = jest.fn();
    const { getAllByRole, rerender } = render(<Rate onChange={onChange} />);
    const second = getAllByRole('radio')[1];
    fireEvent.click(second);
    expect(second).toBeChecked();
    fireEvent.click(second);
    expect(second).not.toBeChecked();

    rerender(<Rate disabled onChange={onChange} />);
    fireEvent.click(getAllByRole('radio')[1]);
    expect(onChange.mock.calls).toEqual([[2], [0]]);
  });

  describe('size', () => {
    it('size=small', () => {
      const { container } = render(<Rate count={3} value={1} size="small" />);
      expect(container.querySelector('.ant-rate-small')).toBeTruthy();
    });
    it('size=large', () => {
      const { container } = render(<Rate count={3} value={1} size="large" />);
      expect(container.querySelector('.ant-rate-large')).toBeTruthy();
    });
  });
});
