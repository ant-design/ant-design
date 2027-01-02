import * as React from 'react';
import type { CSSObject } from '@ant-design/cssinjs';

import { ConfigContext } from '../../config-provider/context';
import type { AliasToken, OverrideToken } from '../../theme/interface';
import { useStyleRegister, useToken } from '../../theme/internal';

const staticViewTransitionName = 'ant-image';

export function useViewTransitionName(enabled?: boolean) {
  const [, token, , , , zeroRuntime] = useToken();
  const imageToken: OverrideToken['Image'] = token.Image;

  if (!enabled || !token.motion || imageToken?.motion === false) {
    return undefined;
  }

  // Document pseudo-elements cannot inherit the Image wrapper's CSS variables.
  // Use the resolved token key so nested themes can have different motion settings.
  const { _tokenKey } = token as typeof token & { _tokenKey: string };
  return zeroRuntime ? staticViewTransitionName : `${staticViewTransitionName}-${_tokenKey}`;
}

export function genViewTransitionStyle(
  token: AliasToken,
  name = staticViewTransitionName,
): CSSObject {
  const {
    motionDurationFast,
    motionDurationMid,
    motionDurationSlow,
    motionEaseOutCirc,
    motionEaseInOutCirc,
  } = token;
  const enter = `${name}-expand`;
  const leave = `${name}-collapse`;
  return {
    [`::view-transition-group(${enter})`]: {
      zIndex: 1,
      animationDuration: motionDurationSlow,
      animationTimingFunction: motionEaseOutCirc,
    },
    [`::view-transition-group(${leave})`]: {
      zIndex: 1,
      animationDuration: motionDurationMid,
      animationTimingFunction: motionEaseInOutCirc,
    },
    [`::view-transition-new(${enter}-overlay), ::view-transition-old(${leave}-overlay)`]: {
      animationDuration: motionDurationSlow,
      animationTimingFunction: 'ease',
    },
    [`::view-transition-image-pair(${enter}), ::view-transition-image-pair(${leave})`]: {
      overflow: 'clip',
    },
    // Resize a single snapshot when the thumbnail and preview have different crops.
    [`::view-transition-old(${enter}), ::view-transition-new(${leave})`]: { display: 'none' },
    [`::view-transition-new(${enter}), ::view-transition-old(${leave})`]: {
      height: '100%',
      objectFit: 'cover',
    },
    [`::view-transition-new(${enter}), ::view-transition-old(${name}-thumbnail)`]: {
      animation: 'none',
    },
    // Finish shrinking before fading back to the thumbnail and its cover.
    [`::view-transition-old(${leave})`]: {
      animationDelay: motionDurationMid,
      animationDuration: motionDurationFast,
      animationTimingFunction: 'linear',
    },
  };
}

function ViewTransitionStyle({ name }: { name: string }) {
  const [theme, token] = useToken();
  const { csp } = React.useContext(ConfigContext);
  const imageToken: OverrideToken['Image'] = token.Image;

  useStyleRegister(
    {
      theme,
      token,
      path: ['Image', 'ViewTransition', name],
      layer: { name: 'antd' },
      nonce: csp?.nonce,
    },
    () => genViewTransitionStyle({ ...token, ...imageToken }, name),
  );

  return null;
}

export function wrapViewTransitionStyle(node: React.ReactElement, name?: string) {
  if (!name || name === staticViewTransitionName) {
    return node;
  }
  return (
    <>
      {node}
      <ViewTransitionStyle name={name} />
    </>
  );
}
