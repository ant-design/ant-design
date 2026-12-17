import CalendarLocale from '@rc-component/picker/locale/tl_PH';
import TimePickerLocale from '../../time-picker/locale/tl_PH';
import type { PickerLocale } from '../generatePicker';

const locale: PickerLocale = {
  lang: {
    placeholder: 'Pumili ng petsa',
    yearPlaceholder: 'Pumili ng taon',
    quarterPlaceholder: 'Pumili ng quarter',
    monthPlaceholder: 'Pumili ng buwan',
    weekPlaceholder: 'Pumili ng linggo',
    rangePlaceholder: [
      'Petsa ng pagsisimula',
      'Petsa ng pagtatapos',
    ],
    rangeYearPlaceholder: [
      'Taon ng pagsisimula',
      'Taon ng pagtatapos',
    ],
    rangeQuarterPlaceholder: [
      'Quarter ng pagsisimula',
      'Quarter ng pagtatapos',
    ],
    rangeMonthPlaceholder: [
      'Buwan ng pagsisimula',
      'Buwan ng pagtatapos',
    ],
    rangeWeekPlaceholder: [
      'Linggo ng pagsisimula',
      'Linggo ng pagtatapos',
    ],
    ...CalendarLocale,
  },
  timePickerLocale: {
    ...TimePickerLocale,
  },
};

export default locale;
