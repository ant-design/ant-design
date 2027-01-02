import CalendarLocale from '@rc-component/picker/locale/ar_EG';

import TimePickerLocale from '../../time-picker/locale/ar_EG';
import type { PickerLocale } from '../generatePicker';

// Merge into a locale object
const locale: PickerLocale = {
  lang: {
    placeholder: 'اختر التاريخ',
    yearPlaceholder: 'اختر السنة',
    quarterPlaceholder: 'اختر ربع السنة',
    monthPlaceholder: 'اختر الشهر',
    weekPlaceholder: 'اختر الأسبوع',
    rangePlaceholder: ['تاريخ البدء', 'تاريخ الانتهاء'],
    rangeYearPlaceholder: ['سنة البدء', 'سنة الانتهاء'],
    rangeQuarterPlaceholder: ['ربع البدء', 'ربع الانتهاء'],
    rangeMonthPlaceholder: ['شهر البدء', 'شهر الانتهاء'],
    rangeWeekPlaceholder: ['أسبوع البدء', 'أسبوع الانتهاء'],
    yearFormat: 'YYYY',
    monthFormat: 'MMMM',
    monthBeforeYear: true,
    shortWeekDays: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    shortMonths: [
      'يناير',
      'فبراير',
      'مارس',
      'إبريل',
      'مايو',
      'يونيو',
      'يوليو',
      'أغسطس',
      'سبتمبر',
      'أكتوبر',
      'نوفمبر',
      'ديسمبر',
    ],
    ...CalendarLocale,
  },
  timePickerLocale: {
    ...TimePickerLocale,
  },
};

// All settings at:
// https://github.com/ant-design/ant-design/blob/master/components/date-picker/locale/example.json

export default locale;
