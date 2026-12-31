import Pagination from '@rc-component/pagination/locale/ar_EG';

import type { Locale } from '.';
import Calendar from '../calendar/locale/ar_EG';
import DatePicker from '../date-picker/locale/ar_EG';
import TimePicker from '../time-picker/locale/ar_EG';

const typeTemplate = 'ليس ${label} من نوع ${type} صالحًا';

const localeValues: Locale = {
  locale: 'ar',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'يرجى التحديد',
    close: 'إغلاق',
    show: 'إظهار',
    hide: 'إخفاء',
    sortable: 'قابل للفرز',
    clear: 'مسح',
  },
  Table: {
    filterTitle: 'الفلاتر',
    filterConfirm: 'تأكيد',
    filterReset: 'إعادة ضبط',
    selectAll: 'تحديد صفوف الصفحة الحالية',
    selectInvert: 'عكس التحديد في الصفحة الحالية',
    selectionAll: 'حدد جميع البيانات',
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
    filterEmptyText: 'لا مرشحات',
    filterCheckAll: 'حدد كافة العناصر',
    filterSearchPlaceholder: 'البحث في المرشحات',
    emptyText: 'لا توجد بيانات',
    selectNone: 'إلغاء تحديد كافة البيانات',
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
    toggleStartPanel: 'تبديل لوحة البداية',
    toggleEndPanel: 'تبديل لوحة النهاية',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'ابحث هنا',
    itemUnit: 'عنصر',
    itemsUnit: 'عناصر',
    remove: 'إزالة',
    selectCurrent: 'تحديد عناصر الصفحة الحالية',
    removeCurrent: 'إزالة عناصر الصفحة الحالية',
    selectAll: 'حدد كافة البيانات',
    deselectAll: 'إلغاء تحديد كافة البيانات',
    removeAll: 'إزالة كافة البيانات',
    selectInvert: 'عكس التحديد في الصفحة الحالية',
  },
  Upload: {
    uploading: 'جاري الرفع...',
    removeFile: 'احذف الملف',
    uploadError: 'مشكلة في الرفع',
    previewFile: 'استعرض الملف',
    downloadFile: 'تحميل الملف',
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
  Breadcrumb: {
    label: 'مسار التنقل',
  },
  Carousel: {
    prevSlide: 'الشريحة السابقة',
    nextSlide: 'الشريحة التالية',
  },
  Form: {
    optional: '(اختياري)',
    defaultValidateMessages: {
      default: 'خطأ في حقل الإدخال ${label}',
      required: 'يرجى إدخال ${label}',
      enum: '${label} يجب أن يكون واحدا من [${enum}]',
      whitespace: '${label} لا يمكن أن يكون حرفًا فارغًا',
      date: {
        format: 'تنسيق التاريخ في ${label} غير صحيح',
        parse: '${label} لا يمكن تحويلها إلى تاريخ',
        invalid: 'تاريخ ${label} غير صحيح',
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
        len: 'يجب أن يكون ${label} ${len} أحرف',
        min: 'يجب أن يكون ${label} ${min} أحرف على الأقل',
        max: 'يجب ألا يزيد ${label} عن ${max} أحرف',
        range: 'يجب أن يكون ${label} بين ${min} و${max} أحرف',
      },
      number: {
        len: '${label} يجب أن يساوي ${len}',
        min: 'الحد الأدنى لـ${label} هو ${min}',
        max: 'الحد الأقصى لـ${label} هو ${max}',
        range: 'يجب أن يكون ${label} بين ${min} و${max}',
      },
      array: {
        len: 'يجب أن يكون ${label} طوله ${len}',
        min: 'يجب أن يكون ${label} طوله الأدنى ${min}',
        max: 'يجب أن يكون ${label} طوله الأقصى ${max}',
        range: 'يجب أن يكون ${label} طوله مابين ${min}-${max}',
      },
      pattern: {
        mismatch: 'لا يتطابق ${label} مع ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'انتهت صلاحية رمز الاستجابة السريعة',
    refresh: 'انقر للتحديث',
    scanned: 'تم المسح',
  },
  ColorPicker: {
    presetEmpty: 'لا يوجد',
    transparent: 'شفاف',
    singleColor: 'لون واحد',
    gradientColor: 'تدرج لوني',
    gradientAngle: 'زاوية التدرج اللوني',
  },
  Input: {
    otpCell: 'الحرف ${index} من ${total}',
  },
};

export default localeValues;
