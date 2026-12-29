import { createTheme, getComputedToken } from '@ant-design/cssinjs';
import { canUseDom } from '@rc-component/util';

import type { ThemeConfig } from '../config-provider/context';
import type { AliasToken } from './interface';
import darkAlgorithm from './themes/dark';
import defaultAlgorithm from './themes/default';
import defaultTheme from './themes/default/theme';
import seedToken from './themes/seed';
import formatToken from './util/alias';

export const darkQuery = '(prefers-color-scheme: dark)';

export const getTheme = (config?: ThemeConfig, systemDark?: boolean) => {
  const { colorScheme, algorithm = [] } = config || {};
  if (!colorScheme) {
    return !Array.isArray(algorithm) || algorithm.length > 0
      ? createTheme(algorithm)
      : defaultTheme;
  }

  const dark =
    colorScheme === 'dark' ||
    (colorScheme === 'system' &&
      (systemDark ?? (canUseDom() && window.matchMedia?.(darkQuery).matches)));
  const extra = (Array.isArray(algorithm) ? algorithm : [algorithm]).filter(
    (fn) => fn !== darkAlgorithm && fn !== defaultAlgorithm,
  );
  return createTheme([dark ? darkAlgorithm : defaultAlgorithm, ...extra]);
};

const getDesignToken = (config?: ThemeConfig): AliasToken => {
  const theme = getTheme(config);
  const mergedToken = {
    ...seedToken,
    ...config?.token,
  };
  return getComputedToken(mergedToken as any, { override: config?.token }, theme, formatToken);
};

export default getDesignToken;
