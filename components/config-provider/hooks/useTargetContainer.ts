import * as React from 'react';

import { ConfigContext } from '../context';

export default function useTargetContainer() {
  const { getTargetContainer } = React.useContext(ConfigContext);

  return React.useMemo(() => {
    if (!getTargetContainer) {
      return undefined;
    }

    return () => {
      const target = getTargetContainer();
      // A shadow root created in another window has a different constructor.
      if (
        target &&
        'nodeType' in target &&
        target.nodeType === Node.DOCUMENT_FRAGMENT_NODE &&
        'host' in target
      ) {
        return target.host as HTMLElement;
      }
      return target;
    };
  }, [getTargetContainer]);
}
