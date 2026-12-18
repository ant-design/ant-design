import Pagination from '@rc-component/pagination/locale/uz_UZ';

import type { Locale } from '.';
import Calendar from '../calendar/locale/uz_UZ';
import DatePicker from '../date-picker/locale/uz_UZ';
import TimePicker from '../time-picker/locale/uz_UZ';

const typeTemplate: string = '${label} ${type} turi emas';

const localeValues: Locale = {
  // NOTE: In
  // https://github.com/react-component/picker/blob/master/src/locale/uz_UZ.ts
  // and
  // https://github.com/react-component/pagination/blob/master/src/locale/uz_UZ.ts
  // both implemented as uz-latn Uzbek
  locale: 'uz-latn',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Iltimos tanlang',
    close: 'Yopish',
    show: "Ko'rsat",
    hide: 'Yashir',
    sortable: 'saralanadigan',
  },
  Table: {
    filterTitle: 'Filtr',
    filterConfirm: 'OK',
    filterReset: 'Bekor qilish',
    filterEmptyText: 'Filtrlarsiz',
    filterCheckAll: 'Barcha elementlarni tanlash',
    filterSearchPlaceholder: 'Filtrlarda qidiruv',
    emptyText: "Ma'lumotlar topilmadi",
    selectAll: 'Barchasini tanlash',
    selectInvert: 'Tanlovni aylantirish',
    selectNone: "Barcha ma'lumotlarni tozalang",
    selectionAll: 'Barchasini tanlash',
    selectRow: 'Qatorni tanlash',
    selectedRow: 'Qator tanlandi',
    selectionMenu: 'Tanlash menyusi',
    sortTitle: 'Tartiblash',
    expand: 'Qatorni yoyish',
    collapse: "Qatorni yig'ish",
    expandAll: 'Barcha qatorlarni yoyish',
    collapseAll: "Barcha qatorlarni yig'ish",
    triggerDesc: 'Kamayish tartibida tartiblash uchun bosing',
    triggerAsc: "O'sish tartibida tartiblash uchun bosing",
    cancelSort: 'Tartiblashni bekor qilish uchun bosing',
  },
  Tour: {
    Next: 'Keyingi',
    Previous: 'Ortga',
    Finish: 'Tugatish',
  },
  Modal: {
    okText: 'OK',
    cancelText: 'Yopish',
    justOkText: 'OK',
  },
  Popconfirm: {
    okText: 'OK',
    cancelText: 'Bekor qilish',
  },
  Splitter: {
    toggleStartPanel: 'Boshlang‘ich panelni almashtirish',
    toggleEndPanel: 'Yakuniy panelni almashtirish',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Qidiruv',
    itemUnit: 'elem.',
    itemsUnit: 'elem.',
    remove: 'Oʻchirish',
    selectAll: "Barcha ma'lumotlarni tanlash",
    selectCurrent: 'Joriy sahifani tanlash',
    selectInvert: 'Tanlovni aylantirish',
    removeAll: "Barcha ma'lumotlarni o'chirish",
    removeCurrent: "Joriy sahifani o'chirish",
    deselectAll: "Barcha ma'lumotlarni bekor qiling",
  },
  Upload: {
    uploading: 'Yuklanmoqda...',
    removeFile: "Faylni o'chirish",
    uploadError: 'Yuklashda xatolik yuz berdi',
    previewFile: "Faylni oldindan ko'rish",
    downloadFile: 'Faylni yuklash',
  },
  Empty: {
    description: 'Maʼlumot topilmadi',
  },
  Icon: {
    icon: 'ikonka',
  },
  Text: {
    edit: 'Tahrirlash',
    copy: 'Nusxalash',
    copied: 'Nusxalandi',
    expand: 'Yoyish',
    collapse: 'Yigʻish',
  },
  Breadcrumb: {
    label: 'Navigatsiya yoʻli',
  },
  Carousel: {
    prevSlide: 'Oldingi slayd',
    nextSlide: 'Keyingi slayd',
  },
  Form: {
    optional: '(shart emas)',
    defaultValidateMessages: {
      default: '${label} maydonini tekshirishda xatolik yuz berdi',
      required: 'Iltimos, ${label} kiriting',
      enum: '${label}, [${enum}] dan biri boʻlishi kerak',
      whitespace: '${label} boʻsh boʻlishi mumkin emas',
      date: {
        format: '${label} toʻgʻri sana formatida emas',
        parse: '${label} sanaga aylantirilmaydi',
        invalid: '${label} toʻgʻri sana emas',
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
        len: '${label}, ${len} ta belgidan iborat boʻlishi kerak',
        min: '${label} kamida ${min} ta belgidan iborat boʻlishi kerak',
        max: '${label} koʻpi bilan ${max} ta belgidan iborat boʻlishi kerak',
        range: '${label} uzunligi ${min}-${max} belgilar orasida boʻlishi kerak',
      },
      number: {
        len: '${label}, ${len} ga teng boʻlishi kerak',
        min: '${label}, ${min} dan katta yoki teng boʻlishi kerak',
        max: '${label}, ${max} dan kichik yoki teng boʻlishi kerak',
        range: '${label}, ${min}-${max} orasida boʻlishi kerak',
      },
      array: {
        len: '${label} elementlari soni ${len} ga teng boʻlishi kerak',
        min: '${label} elementlari soni ${min} dan katta yoki teng boʻlishi kerak',
        max: '${label} elementlari soni ${max} dan kam yoki teng boʻlishi kerak',
        range: '${label} elementlari soni ${min} va ${max} orasida boʻlishi kerak',
      },
      pattern: {
        mismatch: '${label}, ${pattern} andazasiga mos emas',
      },
    },
  },
  QRCode: {
    expired: 'QR-kod eskirgan',
    refresh: 'Yangilash',
    scanned: 'Skanerlangan',
  },
  ColorPicker: {
    presetEmpty: "Bo'sh",
    transparent: 'Shaffof',
    singleColor: 'Yagona rang',
    gradientColor: 'Gradient rangi',
    gradientAngle: 'Gradient burchagi',
  },
};

export default localeValues;
