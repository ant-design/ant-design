import React from 'react';
import { render } from '@testing-library/react';

import ConfigProvider from '../../config-provider';
import Input from '../../input';
import arEG from '../ar_EG';
import bgBG from '../bg_BG';
import byBY from '../by_BY';
import caES from '../ca_ES';
import daDK from '../da_DK';
import elGR from '../el_GR';
import enGB from '../en_GB';
import esES from '../es_ES';
import faIR from '../fa_IR';
import fiFI from '../fi_FI';
import frBE from '../fr_BE';
import frCA from '../fr_CA';
import glES from '../gl_ES';
import heIL from '../he_IL';
import hiIN from '../hi_IN';
import hrHR from '../hr_HR';
import huHU from '../hu_HU';
import jaJP from '../ja_JP';
import ltLT from '../lt_LT';
import lvLV from '../lv_LV';
import mkMK from '../mk_MK';
import msMY from '../ms_MY';
import nbNO from '../nb_NO';
import nlBE from '../nl_BE';
import nlNL from '../nl_NL';
import plPL from '../pl_PL';
import ptPT from '../pt_PT';
import roRO from '../ro_RO';
import ruRU from '../ru_RU';
import skSK from '../sk_SK';
import slSI from '../sl_SI';
import sqAL from '../sq_AL';
import srRS from '../sr_RS';
import svSE from '../sv_SE';
import thTH from '../th_TH';
import trTR from '../tr_TR';
import ukUA from '../uk_UA';
import viVN from '../vi_VN';
import zhHK from '../zh_HK';
import zhTW from '../zh_TW';

// Regression test: these locale files were missing `global.clear` and/or
// `Input.otpCell`, so screen readers got English fallbacks ("Clear",
// "Character 1 of 6") through useLocale's shallow en_US merge. Each touched
// locale module must export both keys itself (own properties, not fallbacks),
// and the otpCell label must keep the ${index} and ${total} placeholders.
//
// fi_FI, hi_IN and tr_TR already export `global.clear`, but their OTP cell
// wording is still omitted here: it needs a native review before it can land,
// so only the clear label is asserted for those three locales.

const locales: Array<[string, Record<string, any>, { expectOtp: boolean }]> = [
  ['ar_EG', arEG, { expectOtp: true }],
  ['bg_BG', bgBG, { expectOtp: true }],
  ['by_BY', byBY, { expectOtp: true }],
  ['ca_ES', caES, { expectOtp: true }],
  ['da_DK', daDK, { expectOtp: true }],
  ['el_GR', elGR, { expectOtp: true }],
  ['en_GB', enGB, { expectOtp: true }],
  ['es_ES', esES, { expectOtp: true }],
  ['fa_IR', faIR, { expectOtp: true }],
  // OTP wording awaits a native review.
  ['fi_FI', fiFI, { expectOtp: false }],
  ['fr_BE', frBE, { expectOtp: true }],
  ['fr_CA', frCA, { expectOtp: true }],
  ['gl_ES', glES, { expectOtp: true }],
  ['he_IL', heIL, { expectOtp: true }],
  // OTP wording awaits a native review.
  ['hi_IN', hiIN, { expectOtp: false }],
  ['hr_HR', hrHR, { expectOtp: true }],
  ['hu_HU', huHU, { expectOtp: true }],
  ['ja_JP', jaJP, { expectOtp: true }],
  ['lt_LT', ltLT, { expectOtp: true }],
  ['lv_LV', lvLV, { expectOtp: true }],
  ['mk_MK', mkMK, { expectOtp: true }],
  ['ms_MY', msMY, { expectOtp: true }],
  ['nb_NO', nbNO, { expectOtp: true }],
  ['nl_BE', nlBE, { expectOtp: true }],
  ['nl_NL', nlNL, { expectOtp: true }],
  ['pl_PL', plPL, { expectOtp: true }],
  ['pt_PT', ptPT, { expectOtp: true }],
  ['ro_RO', roRO, { expectOtp: true }],
  ['ru_RU', ruRU, { expectOtp: true }],
  ['sk_SK', skSK, { expectOtp: true }],
  ['sl_SI', slSI, { expectOtp: true }],
  ['sq_AL', sqAL, { expectOtp: true }],
  ['sr_RS', srRS, { expectOtp: true }],
  ['sv_SE', svSE, { expectOtp: true }],
  ['th_TH', thTH, { expectOtp: true }],
  // OTP wording awaits a native review.
  ['tr_TR', trTR, { expectOtp: false }],
  ['uk_UA', ukUA, { expectOtp: true }],
  ['vi_VN', viVN, { expectOtp: true }],
  ['zh_HK', zhHK, { expectOtp: true }],
  ['zh_TW', zhTW, { expectOtp: true }],
];

describe('locale missing keys regression', () => {
  it.each(locales)('%s exports its own global.clear and Input.otpCell', (_name, locale, { expectOtp }) => {
    const globalSection: Record<string, any> = locale.global ?? {};
    expect(Object.prototype.hasOwnProperty.call(globalSection, 'clear')).toBe(true);

    if (!expectOtp) {
      // fi_FI, hi_IN and tr_TR: OTP cell wording awaits a native review,
      // so only the `global.clear` label is asserted for them.
      return;
    }

    expect(Object.prototype.hasOwnProperty.call(locale.Input, 'otpCell')).toBe(true);
    const otpCell: string = locale.Input.otpCell;
    expect(otpCell).toMatch(/\$\{index\}/);
    expect(otpCell).toMatch(/\$\{total\}/);
  });

  it('ru_RU OTP cell aria-label should be localized', () => {
    const { container } = render(
      <ConfigProvider locale={ruRU}>
        <Input.OTP length={6} />
      </ConfigProvider>,
    );
    const first = container.querySelector('input');
    expect(first?.getAttribute('aria-label')).toBe('Символ 1 из 6');
  });
});
