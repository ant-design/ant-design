import React from 'react';
import { token2CSSVar } from '@ant-design/cssinjs';
import { canUseDom } from '@rc-component/util';

import { isString } from '../_util/is';
import { noop } from '../_util/warning';
import { darkQuery } from '../theme/getDesignToken';
import type { GlobalToken } from '../theme/interface';
import useToken from '../theme/useToken';

const getMedia = () => (canUseDom() ? window.matchMedia?.(darkQuery) : undefined);
const subscribe = (notify: () => void) => {
  const media = getMedia();
  media?.addEventListener('change', notify);
  return () => media?.removeEventListener('change', notify);
};
const getSnapshot = () => getMedia()?.matches ?? false;
const getServerSnapshot = () => null;
const skip = () => noop;

export const useSystemDark = (enabled: boolean) =>
  React.useSyncExternalStore(
    enabled ? subscribe : skip,
    enabled ? getSnapshot : getServerSnapshot,
    getServerSnapshot,
  );

// An empty custom property hides one value, while initial selects the fallback.
export function getSystemToken<T extends object>(
  light: T,
  dark: T,
  lightBase?: Partial<T>,
  darkBase?: Partial<T>,
): T {
  const result = { ...light };
  for (const key of Object.keys(light) as (keyof T)[]) {
    const value = light[key];
    if (
      isString(value) &&
      isString(dark[key]) &&
      value !== dark[key] &&
      (value !== lightBase?.[key] || dark[key] !== darkBase?.[key])
    ) {
      result[key] = `var(--ant-light,${value}) var(--ant-dark,${dark[key]})` as T[keyof T];
    }
  }
  return result;
}

export type SystemToken = { dark: GlobalToken; getSystemToken: typeof getSystemToken };

// Let CSS apply dark variables before hydration, then hand over to the live theme.
export const SystemStyle: React.FC<{ nonce?: string }> = ({ nonce }) => {
  const [, light, , , cssVar] = useToken();
  const { dark } = (light as GlobalToken & { _system: SystemToken })._system;
  const vars = Object.entries(dark)
    .filter(([key, value]) => isString(value) && value !== light[key as keyof typeof light])
    .map(([key, value]) => `${token2CSSVar(key, cssVar?.prefix)}:${value}`)
    .join(';');

  const scope = `.${cssVar?.key}`;
  return (
    <style nonce={nonce}>
      {`${scope}{--ant-light:initial;--ant-dark: }@media ${darkQuery}{${scope}{--ant-light: ;--ant-dark:initial;${vars}}}`}
    </style>
  );
};
