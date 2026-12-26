import React from 'react';

import LocaleProvider from '..';
import expectMemoizedContext from '../../../tests/shared/expectMemoizedContext';
import LocaleContext from '../context';

it('keeps the locale context stable until the locale changes', () => {
  const initial = { locale: 'en' };
  const updated = { locale: 'fr' };

  expectMemoizedContext(
    LocaleContext,
    (child, changed) => (
      <LocaleProvider locale={changed ? updated : initial}>{child}</LocaleProvider>
    ),
    initial,
    updated,
  );
});
