import React from 'react';
import { render } from '@testing-library/react';

import ConfigProvider from '../../config-provider';
import Input from '../../input';
import arEG from '../ar_EG';
import azAZ from '../az_AZ';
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
import urPK from '../ur_PK';
import uzUZ from '../uz_UZ';
import viVN from '../vi_VN';
import zhHK from '../zh_HK';
import zhTW from '../zh_TW';

// Regression test: these locale files were missing `global.clear` and/or
// `Input.otpCell`, so screen readers got English fallbacks ("Clear",
// "Character 1 of 6") through useLocale's shallow en_US merge. Each touched
// locale module must export both keys itself (own properties, not fallbacks),
// and the otpCell label must keep the ${index} and ${total} placeholders.

const locales: Array<[string, Record<string, any>]> = [
  ['ar_EG', arEG],
  ['az_AZ', azAZ],
  ['bg_BG', bgBG],
  ['by_BY', byBY],
  ['ca_ES', caES],
  ['da_DK', daDK],
  ['el_GR', elGR],
  ['en_GB', enGB],
  ['es_ES', esES],
  ['fa_IR', faIR],
  ['fi_FI', fiFI],
  ['fr_BE', frBE],
  ['fr_CA', frCA],
  ['gl_ES', glES],
  ['he_IL', heIL],
  ['hi_IN', hiIN],
  ['hr_HR', hrHR],
  ['hu_HU', huHU],
  ['ja_JP', jaJP],
  ['lt_LT', ltLT],
  ['lv_LV', lvLV],
  ['mk_MK', mkMK],
  ['ms_MY', msMY],
  ['nb_NO', nbNO],
  ['nl_BE', nlBE],
  ['nl_NL', nlNL],
  ['pl_PL', plPL],
  ['pt_PT', ptPT],
  ['ro_RO', roRO],
  ['ru_RU', ruRU],
  ['sk_SK', skSK],
  ['sl_SI', slSI],
  ['sq_AL', sqAL],
  ['sr_RS', srRS],
  ['sv_SE', svSE],
  ['th_TH', thTH],
  ['tr_TR', trTR],
  ['uk_UA', ukUA],
  ['ur_PK', urPK],
  ['uz_UZ', uzUZ],
  ['vi_VN', viVN],
  ['zh_HK', zhHK],
  ['zh_TW', zhTW],
];

describe('locale missing keys regression', () => {
  it.each(locales)('%s exports its own global.clear and Input.otpCell', (_name, locale) => {
    const globalSection: Record<string, any> = locale.global ?? {};
    expect(Object.prototype.hasOwnProperty.call(globalSection, 'clear')).toBe(true);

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

  it('uses Urdu labels for the clear button and OTP cells', () => {
    const { container } = render(
      <ConfigProvider locale={urPK}>
        <Input allowClear defaultValue="test" />
        <Input.OTP length={4} />
      </ConfigProvider>,
    );
    expect(container.querySelector('.ant-input-clear-icon')?.getAttribute('aria-label')).toBe(
      'صاف کریں',
    );
    const cells = container.querySelectorAll('.ant-otp-input');
    expect(cells[0].getAttribute('aria-label')).toBe('4 حروف میں سے حرف نمبر 1');
    expect(cells[3].getAttribute('aria-label')).toBe('4 حروف میں سے حرف نمبر 4');
  });
});
