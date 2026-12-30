import React from 'react';
import { token2CSSVar, unit } from '@ant-design/cssinjs';
import { canUseDom } from '@rc-component/util';

import { isNumber, isString } from '../_util/is';
import { noop } from '../_util/warning';
import { darkQuery } from '../theme/getDesignToken';
import type {
  AliasToken,
  ComponentTokenMap,
  GlobalToken,
  OverrideComponent,
} from '../theme/interface';
import useToken, { unitless } from '../theme/useToken';

const getMedia = () => (canUseDom() ? window.matchMedia?.(darkQuery) : undefined);
const subscribe = (notify: () => void) => {
  const media = getMedia();
  if (media?.addEventListener) {
    media.addEventListener('change', notify);
    return () => media.removeEventListener('change', notify);
  }
  media?.addListener?.(notify);
  return () => media?.removeListener?.(notify);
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

const isCSSValue = (value: unknown) => isNumber(value) || isString(value);
type Unitless = Partial<Record<string, boolean>>;
// cssinjs-utils treats zIndexPopup as unitless for every component.
const cssValue = (value: string | number, key: string, noUnit: Unitless = unitless) =>
  key === 'zIndexPopup' || noUnit[key] ? value : unit(value);

// An empty custom property hides one value, while initial selects the fallback.
export function getSystemToken<T extends object>(
  light: T,
  dark: T,
  noUnit?: Unitless,
  lightBase?: Partial<T>,
  darkBase?: Partial<T>,
): T {
  const result = { ...light };
  for (const key of Object.keys(light) as (keyof T & string)[]) {
    const value = light[key];
    const other = dark[key];
    // cssinjs omits overrides equal to the global token. They may differ in dark mode.
    const matchesLight = value === lightBase?.[key];
    if (
      isCSSValue(value) &&
      isCSSValue(other) &&
      (matchesLight ? other !== darkBase?.[key] : value !== other)
    ) {
      const day = cssValue(value, key, noUnit);
      const night = cssValue(other, key, noUnit);
      result[key] = `var(--ant-light,${day}) var(--ant-dark,${night})` as T[typeof key];
    }
  }
  return result;
}

type ComponentInput<C extends OverrideComponent> = AliasToken & Partial<ComponentTokenMap[C]>;

export function createSystemToken(light: GlobalToken | undefined, dark: GlobalToken) {
  return {
    dark,
    defaults<C extends OverrideComponent>(
      component: C | [C, string],
      derive: (token: ComponentInput<C>) => ComponentTokenMap[C],
      token: ComponentInput<C>,
      noUnit?: Unitless,
    ) {
      // Derive with raw colors and numbers before merging them into CSS variables.
      const name = Array.isArray(component) ? component[0] : component;
      const day = derive(light ? { ...light, ...light[name] } : token);
      const night = derive({ ...dark, ...dark[name] });
      return day && night ? getSystemToken(day, night, noUnit) : day;
    },
  };
}

export type SystemToken = ReturnType<typeof createSystemToken>;

// Let CSS apply dark variables before hydration, then hand over to the live theme.
export const SystemStyle: React.FC<{ nonce?: string }> = ({ nonce }) => {
  const [, light, , , cssVar] = useToken();
  const { dark } = (light as GlobalToken & { _system: SystemToken })._system;
  const vars = Object.entries(dark)
    .map(([key, value]) =>
      isCSSValue(value) && value !== light[key as keyof typeof light]
        ? `${token2CSSVar(key, cssVar?.prefix)}:${cssValue(value, key)}`
        : '',
    )
    .filter(Boolean)
    .join(';');

  const scope = `.${cssVar?.key}`;
  return (
    <style nonce={nonce}>
      {`${scope}{--ant-light:initial;--ant-dark: }@media ${darkQuery}{${scope}{--ant-light: ;--ant-dark:initial;${vars}}}`}
    </style>
  );
};
