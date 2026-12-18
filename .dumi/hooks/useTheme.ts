import React from 'react';
import { canUseDom } from '@rc-component/util';
import { useSearchParams } from 'dumi';

import useLocalStorage from './useLocalStorage';

export type Theme = 'light' | 'dark';

export type ThemePreference = Theme | 'auto';

export const ANT_DESIGN_SITE_THEME = 'ant-design-site-theme';

export const isThemePreference = (val?: string): val is ThemePreference => {
  return val === 'light' || val === 'dark' || val === 'auto';
};

// 颜色模式优先级：URL Query > Local Storage > auto。
export const useColorPreference = (): ThemePreference => {
  const [searchParams] = useSearchParams();
  const [storedTheme] = useLocalStorage<string | undefined>(ANT_DESIGN_SITE_THEME, {
    initialValue: undefined,
  });
  const urlColor = searchParams
    .getAll('theme')
    .find((t): t is Theme => t === 'light' || t === 'dark');
  return urlColor || (isThemePreference(storedTheme) ? storedTheme : 'auto');
};

const getMediaQuery = () => {
  return canUseDom() ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined;
};

const subscribe = (onChange: () => void) => {
  const mediaQuery = getMediaQuery();
  mediaQuery?.addEventListener('change', onChange);
  return () => {
    mediaQuery?.removeEventListener('change', onChange);
  };
};

// 客户端渲染时，根据系统偏好获取主题
const getSnapshot = (): Theme => (getMediaQuery()?.matches ? 'dark' : 'light');

// 服务端渲染时，默认使用 light 主题
const getServerSnapshot = (): Theme => 'light';

const useTheme = (preference: ThemePreference = 'auto'): Theme => {
  const systemTheme = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return preference === 'auto' ? systemTheme : preference;
};

export default useTheme;
