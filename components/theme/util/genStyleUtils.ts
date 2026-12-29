import { useContext } from 'react';
import { genStyleUtils } from '@ant-design/cssinjs-utils';
import type { GetCompUnitless } from '@ant-design/cssinjs-utils/es/util/genStyleUtils';

import { isFunction } from '../../_util/is';
import type { SystemToken } from '../../config-provider/colorScheme';
import { ConfigContext, defaultIconPrefixCls } from '../../config-provider/context';
import { genCommonStyle, genIconStyle, genLinkStyle } from '../../style';
import type { AliasToken, ComponentTokenMap, SeedToken } from '../interface';
import useLocalToken, { unitless } from '../useToken';

const {
  genStyleHooks: createStyleHooks,
  genComponentStyleHook,
  genSubStyleComponent,
} = genStyleUtils<ComponentTokenMap, AliasToken, SeedToken>({
  usePrefix: () => {
    const { getPrefixCls, iconPrefixCls } = useContext(ConfigContext);

    const rootPrefixCls = getPrefixCls();

    return {
      rootPrefixCls,
      iconPrefixCls,
    };
  },
  useToken: () => {
    const [theme, realToken, hashId, token, cssVar, zeroRuntime] = useLocalToken();
    return { theme, realToken, hashId, token, cssVar, zeroRuntime };
  },
  useCSP: () => {
    const { csp } = useContext(ConfigContext);
    return csp ?? {};
  },
  getResetStyles: (token, config) => {
    const linkStyle = genLinkStyle(token);
    return [
      linkStyle,
      { '&': linkStyle },
      genIconStyle(config?.prefix.iconPrefixCls ?? defaultIconPrefixCls),
    ];
  },
  getCommonStyle: genCommonStyle,
  getCompUnitless: (() => unitless) as GetCompUnitless<ComponentTokenMap, AliasToken>,
});

export { genComponentStyleHook, genSubStyleComponent };

export const genStyleHooks: typeof createStyleHooks = (
  component,
  styleFn,
  getDefaultToken,
  options,
) =>
  createStyleHooks(
    component,
    styleFn,
    isFunction(getDefaultToken)
      ? (token) => {
          const light = getDefaultToken(token);
          const system = (token as typeof token & { _system?: SystemToken })._system;
          if (system) {
            const name = Array.isArray(component) ? component[0] : component;
            const dark = getDefaultToken({ ...system.dark, ...system.dark[name] });
            return light && dark ? system.getSystemToken(light, dark) : light;
          }
          return light;
        }
      : getDefaultToken,
    options,
  );

type CssVarName = (name: string) => `--${string}`;
type CssVarRef = (name: string, fallback?: string | number) => `var(--${string})`;

export const genCssVar = (
  antCls: string,
  component: string,
): readonly [varName: CssVarName, varRef: CssVarRef] => {
  const cssPrefix = `--${antCls.replace(/\./g, '')}-${component}-` satisfies `--${string}`;
  const varName: CssVarName = (name) => {
    return `${cssPrefix}${name}`;
  };
  const varRef: CssVarRef = (name, fallback) => {
    return fallback ? `var(${cssPrefix}${name}, ${fallback})` : `var(${cssPrefix}${name})`;
  };
  return [varName, varRef] as const;
};
