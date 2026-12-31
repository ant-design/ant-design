import { createContext } from 'react';

import type { ScreenMap } from '../_util/responsiveObserver';

export type GutterUnit = number | string;

export type RowContextGutter = readonly [GutterUnit, GutterUnit];
export interface RowContextState {
  gutter?: RowContextGutter;
  wrap?: boolean;
  containerScreens?: ScreenMap;
}

const RowContext = createContext<RowContextState>({});

export default RowContext;
