import { useCallback, useRef, useState, useSyncExternalStore } from 'react';

import type { ScreenMap } from '../../_util/responsiveObserver';
import useResponsiveObserver from '../../_util/responsiveObserver';

const skipSubscription = () => () => {};

function useBreakpoint(
  refreshOnChange: boolean,
  defaultScreens: null,
  enabled?: boolean,
): ScreenMap | null;
function useBreakpoint(refreshOnChange?: boolean, defaultScreens?: ScreenMap): ScreenMap;
function useBreakpoint(
  refreshOnChange = true,
  defaultScreens: ScreenMap | null = {} as ScreenMap,
  enabled = true,
): ScreenMap | null {
  const [initialScreens] = useState<ScreenMap>(defaultScreens as ScreenMap);
  const screensRef = useRef<ScreenMap | null>(defaultScreens);
  const responsiveObserver = useResponsiveObserver();

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const token = responsiveObserver.subscribe((supportScreens) => {
        screensRef.current = supportScreens;
        onStoreChange();
      });
      return () => {
        responsiveObserver.unsubscribe(token);
      };
    },
    [responsiveObserver],
  );

  const getSnapshot = useCallback(() => {
    if (refreshOnChange) {
      return responsiveObserver.getSnapshot?.() ?? initialScreens;
    }
    return initialScreens;
  }, [responsiveObserver, refreshOnChange, initialScreens]);

  const getServerSnapshot = useCallback(() => {
    return responsiveObserver.getServerSnapshot?.() ?? initialScreens;
  }, [responsiveObserver, initialScreens]);

  const screens = useSyncExternalStore<ScreenMap>(
    enabled ? subscribe : skipSubscription,
    enabled ? getSnapshot : getServerSnapshot,
    getServerSnapshot,
  );

  // Disabled refresh still exposes the latest breakpoints on the next parent render.
  return refreshOnChange ? screens : screensRef.current;
}

export default useBreakpoint;
