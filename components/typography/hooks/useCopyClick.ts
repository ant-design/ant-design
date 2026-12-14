import * as React from 'react';
import { useDelayState, useEvent } from '@rc-component/util';

import copy from '../../_util/copy';
import { isFunction } from '../../_util/is';
import toList from '../../_util/toList';
import type { CopyConfig } from '../Base';

const useCopyClick = ({
  copyConfig,
  children,
}: {
  copyConfig: CopyConfig;
  children?: React.ReactNode;
}) => {
  const [copied, setCopied] = useDelayState(false);

  const [copyLoading, setCopyLoading] = React.useState(false);
  const copyIdRef = React.useRef(0);

  const copyOptions: Pick<CopyConfig, 'format'> = {};
  if (copyConfig.format) {
    copyOptions.format = copyConfig.format;
  }

  // Keep copy action up to date
  const onClick = useEvent(async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    copyIdRef.current += 1;
    const copyId = copyIdRef.current;
    setCopyLoading(true);
    try {
      const text = isFunction(copyConfig.text) ? await copyConfig.text() : copyConfig.text;
      // A newer click may have already supplied different text.
      if (copyId !== copyIdRef.current) {
        return;
      }

      const success = await copy(
        text || toList(children, { skipEmpty: true }).join('') || '',
        copyOptions,
      );
      if (copyId === copyIdRef.current) {
        setCopied(success, true);
        if (success) {
          setCopied(false, { ms: 3000 });
        }
      }

      if (success) {
        copyConfig.onCopy?.(e);
      }
    } finally {
      if (copyId === copyIdRef.current) {
        setCopyLoading(false);
      }
    }
  });

  return {
    copied,
    copyLoading,
    onClick,
  };
};

export default useCopyClick;
