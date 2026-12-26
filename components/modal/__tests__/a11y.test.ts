import React from 'react';

import accessibilityDemoTest, { expectNoViolations } from '../../../tests/shared/accessibilityTest';
import { fireEvent, render } from '../../../tests/utils';
import BasicDemo from '../demo/basic';

// skip debug components
accessibilityDemoTest('modal', { skip: ['wireframe.tsx', 'render-panel.tsx'] });

it('checks the accessible name and contents of the opened dialog', async () => {
  const { getByRole, findByRole } = render(React.createElement(BasicDemo));
  fireEvent.click(getByRole('button', { name: 'Open Modal' }));
  const dialog = await findByRole('dialog', { name: 'Basic Modal' });
  await expectNoViolations(dialog);
});
