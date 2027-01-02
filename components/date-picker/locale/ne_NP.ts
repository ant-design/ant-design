import CalendarLocale from '@rc-component/picker/locale/ne_NP';

import TimePickerLocale from '../../time-picker/locale/ne_NP';
import type { PickerLocale } from '../generatePicker';
import enUS from './en_US';

const locale: PickerLocale = {
  lang: {
    ...enUS.lang,
    ...CalendarLocale,
    // date-fns has no Nepali locale, and Day.js cannot parse the Nepali text of the `Do` token
    locale: 'en_US',
    placeholder: CalendarLocale.dateSelect,
    yearPlaceholder: CalendarLocale.yearSelect,
    monthPlaceholder: CalendarLocale.monthSelect,
    weekPlaceholder: CalendarLocale.weekSelect,
  },
  timePickerLocale: {
    ...TimePickerLocale,
  },
};

export default locale;
