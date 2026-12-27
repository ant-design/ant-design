import * as React from 'react';
import { raf, useEvent } from '@rc-component/util';

export default function useDelay(callback: VoidFunction) {
  const onFrame = useEvent(callback);
  const idRef = React.useRef<number>(0);

  const clearRaf = () => {
    raf.cancel(idRef.current);
  };

  React.useEffect(() => clearRaf, []);

  const triggerFn = useEvent(() => {
    clearRaf();
    idRef.current = raf(onFrame);
  });

  return triggerFn;
}
