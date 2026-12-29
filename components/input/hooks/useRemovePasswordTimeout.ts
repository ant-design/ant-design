import { useEffect, useRef } from 'react';

import type { InputRef } from '../Input';

export default function useRemovePasswordTimeout(
  inputRef: React.RefObject<InputRef | null>,
  triggerOnMount?: boolean,
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const removePasswordTimeout = () => {
    if (timerRef.current !== null) {
      return;
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      const input = inputRef.current?.input;
      if (input?.getAttribute('type') === 'password' && input.hasAttribute('value')) {
        input.removeAttribute('value');
      }
    });
  };

  useEffect(() => {
    if (triggerOnMount) {
      removePasswordTimeout();
    }

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [triggerOnMount]);

  return removePasswordTimeout;
}
