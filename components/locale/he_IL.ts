import Pagination from '@rc-component/pagination/locale/he_IL';

import type { Locale } from '.';
import Calendar from '../calendar/locale/he_IL';
import DatePicker from '../date-picker/locale/he_IL';
import TimePicker from '../time-picker/locale/he_IL';

const typeTemplate = '${label} הוא לא ${type} תקין';

const localeValues: Locale = {
  locale: 'he',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'אנא בחר',
    close: 'סגור',
    show: 'הצג',
    hide: 'הסתר',
    sortable: 'ניתן למיין',
    clear: 'נקה',
  },
  Table: {
    filterTitle: 'תפריט סינון',
    filterConfirm: 'אישור',
    filterReset: 'איפוס',
    selectAll: 'בחר הכל',
    selectInvert: 'הפוך בחירה',
    selectionAll: 'בחר את כל הנתונים',
    selectRow: 'בחירת שורה',
    selectedRow: 'השורה נבחרה',
    selectionMenu: 'תפריט בחירה',
    sortTitle: 'מיון',
    expand: 'הרחב שורה',
    collapse: 'צמצם שורה',
    expandAll: 'הרחב את כל השורות',
    collapseAll: 'צמצם את כל השורות',
    triggerDesc: 'לחץ למיון לפי סדר יורד',
    triggerAsc: 'לחץ למיון לפי סדר עולה',
    cancelSort: 'לחץ כדי לבטל את המיון',
    filterEmptyText: 'אין מסננים',
    filterCheckAll: 'בחר את כל הפריטים',
    filterSearchPlaceholder: 'חפש במסננים',
    emptyText: 'אין נתונים',
    selectNone: 'נקה את כל הנתונים',
  },
  Tour: {
    Next: 'הבא',
    Previous: 'הקודם',
    Finish: 'סיום',
  },
  Modal: {
    okText: 'אישור',
    cancelText: 'ביטול',
    justOkText: 'אישור',
  },
  Popconfirm: {
    okText: 'אישור',
    cancelText: 'ביטול',
  },
  Splitter: {
    toggleStartPanel: 'החלפת מצב הלוח ההתחלתי',
    toggleEndPanel: 'החלפת מצב הלוח הסופי',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'חפש כאן',
    itemUnit: 'פריט',
    itemsUnit: 'פריטים',
    remove: 'הסר',
    selectCurrent: 'בחר את הדף הנוכחי',
    removeCurrent: 'הסר את הדף הנוכחי',
    selectAll: 'בחר את כל הנתונים',
    deselectAll: 'בטל את הבחירה בכל הנתונים',
    removeAll: 'הסר את כל הנתונים',
    selectInvert: 'הפוך את הדף הנוכחי',
  },
  Upload: {
    uploading: 'מעלה...',
    removeFile: 'הסר קובץ',
    uploadError: 'שגיאת העלאה',
    previewFile: 'הצג קובץ',
    downloadFile: 'הורד קובץ',
  },
  Empty: {
    description: 'אין מידע',
  },
  Icon: {
    icon: 'סמל',
  },
  Text: {
    edit: 'ערוך',
    copy: 'העתק',
    copied: 'הועתק',
    expand: 'הרחב',
    collapse: 'התמוטט',
  },
  Breadcrumb: {
    label: 'נתיב ניווט',
  },
  Carousel: {
    prevSlide: 'השקופית הקודמת',
    nextSlide: 'השקופית הבאה',
  },
  Form: {
    optional: '(אופציונלי)',
    defaultValidateMessages: {
      default: 'ערך השדה שגוי ${label}',
      required: 'בבקשה הזן ${label}',
      enum: '${label} חייב להיות אחד מערכים אלו [${enum}]',
      whitespace: '${label} לא יכול להיות ריק',
      date: {
        format: '${label} תאריך לא תקין',
        parse: '${label} לא ניתן להמיר לתאריך',
        invalid: '${label} הוא לא תאריך תקין',
      },
      types: {
        string: typeTemplate,
        method: typeTemplate,
        array: typeTemplate,
        object: typeTemplate,
        number: typeTemplate,
        date: typeTemplate,
        boolean: typeTemplate,
        integer: typeTemplate,
        float: typeTemplate,
        regexp: typeTemplate,
        email: typeTemplate,
        url: typeTemplate,
        hex: typeTemplate,
      },
      string: {
        len: '${label} חייב להיות ${len} תווים',
        min: '${label} חייב להיות ${min} תווים',
        max: '${label} מקסימום ${max} תווים',
        range: '${label} חייב להיות בין ${min}-${max} תווים',
      },
      number: {
        len: '${label} חייב להיות שווה ל ${len}',
        min: '${label} ערך מינימלי הוא ${min}',
        max: '${label} ערך מקסימלי הוא ${max}',
        range: '${label} חייב להיות בין ${min}-${max}',
      },
      array: {
        len: 'חייב להיות ${len} ${label}',
        min: 'מינימום ${min} ${label}',
        max: 'מקסימום ${max} ${label}',
        range: 'הסכום של ${label} חייב להיות בין ${min}-${max}',
      },
      pattern: {
        mismatch: '${label} לא תואם לתבנית ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'פג תוקפו של קוד QR',
    refresh: 'רענן',
    scanned: 'נסרק',
  },
  ColorPicker: {
    presetEmpty: 'ריק',
    transparent: 'שקוף',
    singleColor: 'צבע יחיד',
    gradientColor: 'צבע שיפוע',
    gradientAngle: 'זווית מעבר הצבעים',
  },
  Input: {
    otpCell: 'תו ${index} מתוך ${total}',
  },
};

export default localeValues;
