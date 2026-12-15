import type * as React from 'react';
import { FastColor } from '@ant-design/fast-color';
import { clsx } from 'clsx';

import { isPresetColor } from '../_util/colors';
import { genCssVar } from '../theme/util/genStyleUtils';

export const parseColor = (rootPrefixCls: string, prefixCls: string, color?: string) => {
  const isInternalColor = isPresetColor(color);

  const [varName] = genCssVar(rootPrefixCls, 'tooltip');

  const className = clsx({ [`${prefixCls}-${color}`]: color && isInternalColor });

  const overlayStyle: React.CSSProperties = {};
  const arrowStyle: React.CSSProperties = {};
  if (color && !isInternalColor) {
    const rgb = new FastColor(color).toRgb();
    const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    overlayStyle.background = color;
    overlayStyle[varName('overlay-color')] = luminance < 0.5 ? '#FFF' : '#000';
    arrowStyle[varName('arrow-background-color')] = color;
  }

  return { className, overlayStyle, arrowStyle };
};
