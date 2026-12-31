import CalendarLocale from '@rc-component/picker/locale/uz_Cyrl_UZ';

import TimePickerLocale from '../../time-picker/locale/uz_Cyrl_UZ';
import type { PickerLocale } from '../generatePicker';

// Merge into a locale object
const locale: PickerLocale = {
  lang: {
    placeholder: 'Санани танланг',
    yearPlaceholder: 'Йилни танланг',
    quarterPlaceholder: 'Чоракни танланг',
    monthPlaceholder: 'Ойни танланг',
    weekPlaceholder: 'Ҳафтани танланг',
    rangePlaceholder: ['Бошланиш санаси', 'Тугаш санаси'],
    rangeYearPlaceholder: ['Бошланиш йили', 'Тугаш йили'],
    rangeQuarterPlaceholder: ['Бошланиш чораги', 'Тугаш чораги'],
    rangeMonthPlaceholder: ['Бошланиш ойи', 'Тугаш ойи'],
    rangeWeekPlaceholder: ['Бошланиш ҳафтаси', 'Тугаш ҳафтаси'],
    ...CalendarLocale,
  },
  timePickerLocale: {
    ...TimePickerLocale,
  },
};

// All settings at:
// https://github.com/ant-design/ant-design/blob/master/components/date-picker/locale/example.json

export default locale;
