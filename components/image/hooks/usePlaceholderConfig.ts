import { isValidElement, useMemo } from 'react';

import type { ImageProgressConfig, PlaceholderType } from '..';
import { isPlainObject } from '../../_util/is';

export function isPlaceholderConfig(
  placeholder: unknown,
): placeholder is { progress?: boolean | ImageProgressConfig } {
  return isPlainObject(placeholder) && !Array.isArray(placeholder) && !isValidElement(placeholder);
}

export default function usePlaceholderConfig(placeholder?: PlaceholderType) {
  return useMemo(() => {
    if (!placeholder || !isPlaceholderConfig(placeholder)) {
      return {};
    }

    if (typeof placeholder.progress === 'boolean') {
      return {
        progressConfig: placeholder.progress ? {} : undefined,
      };
    }

    return {
      progressConfig: placeholder.progress,
    };
  }, [placeholder]);
}
