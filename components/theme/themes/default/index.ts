import { generate, presetPalettes, presetPrimaryColors } from '@ant-design/colors';

import type {
  ColorPalettes,
  LegacyColorPalettes,
  MapToken,
  PresetColorType,
  SeedToken,
} from '../../interface';
import { defaultPresetColors } from '../seed';
import genColorMapToken from '../shared/genColorMapToken';
import genCommonMapToken from '../shared/genCommonMapToken';
import genControlHeight from '../shared/genControlHeight';
import genFontMapToken from '../shared/genFontMapToken';
import genSizeMapToken from '../shared/genSizeMapToken';
import { generateColorPalettes, generateNeutralColorPalettes } from './colors';

export default function derivative(token: SeedToken): MapToken {
  // pink is deprecated name of magenta, keep this for backwards compatibility
  presetPrimaryColors.pink = presetPrimaryColors.magenta;
  presetPalettes.pink = presetPalettes.magenta;
  const colorPalettes: Record<string, string> = {};
  Object.keys(defaultPresetColors).forEach((colorKey) => {
    const colors =
      token[colorKey as keyof PresetColorType] === presetPrimaryColors[colorKey]
        ? presetPalettes[colorKey]
        : generate(token[colorKey as keyof PresetColorType]);
    for (let i = 0; i < 10; i += 1) {
      colorPalettes[`${colorKey}-${i + 1}`] = colors[i];
      colorPalettes[`${colorKey}${i + 1}`] = colors[i];
    }
  });

  return {
    ...token,
    ...(colorPalettes as ColorPalettes & LegacyColorPalettes),
    // Colors
    ...genColorMapToken(token, {
      generateColorPalettes,
      generateNeutralColorPalettes,
    }),
    // Font
    ...genFontMapToken(token.fontSize),
    // Size
    ...genSizeMapToken(token),
    // Height
    ...genControlHeight(token),
    // Others
    ...genCommonMapToken(token),
  };
}
