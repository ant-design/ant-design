import Pagination from '@rc-component/pagination/locale/ar_EG';

import type { Locale } from '.';
import Calendar from '../calendar/locale/ar_EG';
import DatePicker from '../date-picker/locale/ar_EG';
import TimePicker from '../time-picker/locale/ar_EG';

const typeTemplate = '${label} لا يطابق النوع ${type}';

const localeValues: Locale = {
  locale: 'ar',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'يرجى الاختيار',
    close: 'إغلاق',
    show: 'إظهار',
    hide: 'إخفاء',
    sortable: 'قابل للفرز',
    clear: 'مسح',
  },
  Table: {
    filterTitle: 'قائمة عوامل التصفية',
    filterConfirm: 'تأكيد',
    filterReset: 'إعادة ضبط',
    selectAll: 'تحديد الصفحة الحالية',
    selectInvert: 'عكس تحديد الصفحة الحالية',
    selectionAll: 'تحديد جميع البيانات',
    selectRow: 'تحديد الصف',
    selectedRow: 'تم تحديد الصف',
    selectionMenu: 'قائمة التحديد',
    sortTitle: 'الفرز',
    expand: 'توسيع الصف',
    collapse: 'طي الصف',
    expandAll: 'توسيع كل الصفوف',
    collapseAll: 'طي كل الصفوف',
    triggerDesc: 'انقر للفرز تنازليًا',
    triggerAsc: 'انقر للفرز تصاعديًا',
    cancelSort: 'انقر لإلغاء الفرز',
    filterEmptyText: 'لا توجد عوامل تصفية',
    filterCheckAll: 'تحديد جميع العناصر',
    filterSearchPlaceholder: 'البحث في عوامل التصفية',
    emptyText: 'لا توجد بيانات',
    selectNone: 'إلغاء تحديد جميع البيانات',
  },
  Tour: {
    Next: 'التالي',
    Previous: 'السابق',
    Finish: 'إنهاء',
  },
  Modal: {
    okText: 'تأكيد',
    cancelText: 'إلغاء',
    justOkText: 'تأكيد',
  },
  Popconfirm: {
    okText: 'تأكيد',
    cancelText: 'إلغاء',
  },
  Splitter: {
    toggleStartPanel: 'تبديل حالة لوحة البداية',
    toggleEndPanel: 'تبديل حالة لوحة النهاية',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'ابحث هنا',
    itemUnit: 'عنصر',
    itemsUnit: 'عناصر',
    remove: 'إزالة',
    selectCurrent: 'تحديد عناصر الصفحة الحالية',
    removeCurrent: 'إزالة عناصر الصفحة الحالية',
    selectAll: 'تحديد جميع البيانات',
    deselectAll: 'إلغاء تحديد جميع البيانات',
    removeAll: 'إزالة جميع البيانات',
    selectInvert: 'عكس تحديد الصفحة الحالية',
  },
  Upload: {
    uploading: 'جاري الرفع...',
    removeFile: 'إزالة الملف',
    uploadError: 'خطأ في الرفع',
    previewFile: 'معاينة الملف',
    downloadFile: 'تنزيل الملف',
  },
  Empty: {
    description: 'لا توجد بيانات',
  },
  Icon: {
    icon: 'أيقونة',
  },
  Text: {
    edit: 'تعديل',
    copy: 'نسخ',
    copied: 'تم النسخ',
    expand: 'توسيع',
    collapse: 'طي',
  },
  Carousel: {
    prevSlide: 'الشريحة السابقة',
    nextSlide: 'الشريحة التالية',
  },
  Form: {
    optional: '(اختياري)',
    defaultValidateMessages: {
      default: 'خطأ في التحقق من ${label}',
      required: 'يرجى إدخال ${label}',
      enum: 'يجب أن يكون ${label} واحدًا من [${enum}]',
      whitespace: 'لا يجوز أن يكون ${label} فارغًا',
      date: {
        format: 'تنسيق تاريخ ${label} غير صالح',
        parse: 'لا يمكن تحويل ${label} إلى تاريخ',
        invalid: '${label} ليس تاريخًا صالحًا',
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
        len: 'يجب أن يتكون ${label} من ${len} حرفًا',
        min: 'يجب ألا يقل ${label} عن ${min} حرفًا',
        max: 'يجب ألا يتجاوز ${label} ${max} حرفًا',
        range: 'يجب أن يتراوح ${label} بين ${min} و${max} حرفًا',
      },
      number: {
        len: 'يجب أن تساوي قيمة ${label} ${len}',
        min: 'يجب ألا تقل قيمة ${label} عن ${min}',
        max: 'يجب ألا تزيد قيمة ${label} عن ${max}',
        range: 'يجب أن تتراوح قيمة ${label} بين ${min} و${max}',
      },
      array: {
        len: 'يجب أن يحتوي ${label} على ${len} عنصرًا',
        min: 'يجب أن يحتوي ${label} على ${min} عنصرًا على الأقل',
        max: 'يجب أن يحتوي ${label} على ${max} عنصرًا كحد أقصى',
        range: 'يجب أن يتراوح عدد عناصر ${label} بين ${min} و${max}',
      },
      pattern: {
        mismatch: 'لا يطابق ${label} النمط ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'انتهت صلاحية رمز الاستجابة السريعة',
    refresh: 'تحديث',
    scanned: 'تم مسح الرمز',
  },
  ColorPicker: {
    presetEmpty: 'فارغ',
    transparent: 'شفاف',
    singleColor: 'لون مفرد',
    gradientColor: 'تدرّج',
  },
  Input: {
    otpCell: 'الحرف ${index} من ${total}',
  },
};

export default localeValues;
