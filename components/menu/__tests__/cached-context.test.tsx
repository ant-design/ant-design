import React from 'react';

import Menu from '..';
import { pureRender } from '../../../tests/utils';
import MenuContext from '../MenuContext';

it('propagates theme changes to a memoized menu item', () => {
  const Theme = React.memo(() => <span>{React.useContext(MenuContext).theme}</span>);
  const items = [{ key: 'theme', label: <Theme /> }];
  const { container, rerender } = pureRender(<Menu theme="light" items={items} />);
  expect(container.querySelector('[role="menuitem"]')).toHaveTextContent('light');

  rerender(<Menu theme="dark" items={items} />);
  expect(container.querySelector('[role="menuitem"]')).toHaveTextContent('dark');
});
