import React from 'react';

import { pureRender } from '../utils';

export default function expectMemoizedContext<T>(
  context: React.Context<T>,
  wrap: (child: React.ReactElement, changed: boolean) => React.ReactElement,
  initial: Partial<NonNullable<T>>,
  updated: Partial<NonNullable<T>>,
) {
  const onRender = jest.fn();
  const Consumer = React.memo(() => {
    const value = React.useContext(context);
    React.useEffect(() => {
      onRender(value);
    });
    return null;
  });

  const { rerender } = pureRender(wrap(<Consumer />, false));
  expect(onRender).toHaveBeenLastCalledWith(expect.objectContaining(initial));
  onRender.mockClear();

  rerender(wrap(<Consumer />, false));
  expect(onRender).not.toHaveBeenCalled();

  rerender(wrap(<Consumer />, true));
  expect(onRender).toHaveBeenLastCalledWith(expect.objectContaining(updated));
}
