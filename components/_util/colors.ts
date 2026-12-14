import { FastColor } from '@ant-design/fast-color';

import type { PresetColorKey } from '../theme/interface';
import { PresetColors } from '../theme/interface';

type InverseColor = `${PresetColorKey}-inverse`;
const inverseColors = PresetColors.map<InverseColor>((color) => `${color}-inverse`);

export const PresetStatusColors = ['success', 'processing', 'error', 'default', 'warning'] as const;

export type PresetColorType = PresetColorKey | InverseColor;

export type PresetStatusColorType = (typeof PresetStatusColors)[number];

/**
 * determine if the color keyword belongs to the `Ant Design` {@link PresetColors}.
 * @param color color to be judged
 * @param includeInverse whether to include reversed colors
 */
export function isPresetColor(color?: any, includeInverse = true) {
  if (includeInverse) {
    return [...inverseColors, ...PresetColors].includes(color);
  }

  return PresetColors.includes(color);
}

export function isPresetStatusColor(color?: any): color is PresetStatusColorType {
  return PresetStatusColors.includes(color);
}

export function isBright(value: Pick<FastColor, 'toRgb' | 'toRgbString'>, bgColorToken: string) {
  const { r, g, b, a } = value.toRgb();
  if (a <= 0.5) {
    return new FastColor(value.toRgbString()).onBackground(bgColorToken).toHsv().v > 0.5;
  }
  return r * 0.299 + g * 0.587 + b * 0.114 > 192;
}

export function getSolidTextColor(background: string) {
  // A cleared ColorPicker value represents transparent black.
  return isBright(new FastColor(background || '#0000'), '#fff') ? '#000' : '#fff';
}
