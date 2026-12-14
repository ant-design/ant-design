import React from 'react';

// Annotate the return type so the emitted declaration does not reference
// React.ActionDispatch, which only exists in @types/react 19 (#59881).
export const useForceUpdate = (): [number, () => void] => {
  return React.useReducer((ori) => ori + 1, 0);
};
