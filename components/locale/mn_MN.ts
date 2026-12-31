import Pagination from '@rc-component/pagination/locale/mn_MN';

import type { Locale } from '.';
import Calendar from '../calendar/locale/mn_MN';
import DatePicker from '../date-picker/locale/mn_MN';
import TimePicker from '../time-picker/locale/mn_MN';

const typeTemplate = '${label} нь хүчинтэй ${type} биш';

const localeValues: Locale = {
  locale: 'mn-mn',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Сонгоно уу',
    close: 'Хаах',
    show: 'Харуулах',
    hide: 'Нуух',
    sortable: 'ангилах боломжтой',
  },
  Table: {
    filterTitle: 'Хайх цэс',
    filterConfirm: 'Тийм',
    filterReset: 'Цэвэрлэх',
    filterEmptyText: 'Шүүлтүүр байхгүй',
    filterCheckAll: 'Бүх зүйлийг сонгоно уу',
    filterSearchPlaceholder: 'Шүүлтүүрээс хайх',
    emptyText: 'Өгөгдөл алга',
    selectAll: 'Бүгдийг сонгох',
    selectInvert: 'Бусдыг сонгох',
    selectNone: 'Бүх өгөгдлийг арилгах',
    selectionAll: 'Бүх өгөгдлийг сонгоно уу',
    selectRow: 'Мөр сонгох',
    selectedRow: 'Мөр сонгогдсон',
    selectionMenu: 'Сонголтын цэс',
    sortTitle: 'Эрэмбэлэх',
    expand: 'Мөрийг өргөжүүлэх',
    collapse: 'Мөрийг буулгах',
    expandAll: 'Бүх мөрийг өргөжүүлэх',
    collapseAll: 'Бүх мөрийг хумих',
    triggerDesc: 'Буурах байдлаар эрэмбэлэхийн тулд товшино уу',
    triggerAsc: 'Өсөхөөр эрэмбэлэхийн тулд товшино уу',
    cancelSort: 'Эрэмбэлэхийг цуцлахын тулд товшино уу',
  },
  Tour: {
    Next: 'Дараах',
    Previous: 'Урд',
    Finish: 'Төгсгөх',
  },
  Modal: {
    okText: 'Тийм',
    cancelText: 'Цуцлах',
    justOkText: 'Тийм',
  },
  Popconfirm: {
    okText: 'Тийм',
    cancelText: 'Цуцлах',
  },
  Splitter: {
    toggleStartPanel: 'Эхлэх самбарыг сэлгэх',
    toggleEndPanel: 'Төгсгөлийн самбарыг сэлгэх',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Хайх',
    itemUnit: 'Зүйл',
    itemsUnit: 'Зүйлүүд',
    remove: 'Устгах',
    selectCurrent: 'Одоогийн хуудсыг сонгоно уу',
    removeCurrent: 'Одоогийн хуудсыг устгана уу',
    selectAll: 'Бүх өгөгдлийг сонгоно уу',
    removeAll: 'Бүх өгөгдлийг устгана уу',
    selectInvert: 'Одоогийн хуудсыг эргүүлэх',
    deselectAll: 'Бүх өгөгдлийн сонголтыг цуцлах',
  },
  Upload: {
    uploading: 'Хуулж байна...',
    removeFile: 'Файл устгах',
    uploadError: 'Хуулахад алдаа гарлаа',
    previewFile: 'Файлыг түргэн үзэх',
    downloadFile: 'Файлыг татах',
  },
  Empty: {
    description: 'Мэдээлэл байхгүй байна',
  },
  Icon: {
    icon: 'дүрс',
  },
  Text: {
    edit: 'Засварлах',
    copy: 'Хуулбарлах',
    copied: 'Хуулсан',
    expand: 'Өргөтгөх',
    collapse: 'Нурах',
  },
  Breadcrumb: {
    label: 'Навигацийн зам',
  },
  Carousel: {
    prevSlide: 'Өмнөх слайд',
    nextSlide: 'Дараагийн слайд',
  },
  Form: {
    optional: '(сонголттой)',
    defaultValidateMessages: {
      default: '${label}-ийн талбарын баталгаажуулалтын алдаа',
      required: '${label} оруулна уу',
      enum: '${label} нь [${enum}]-ийн нэг байх ёстой',
      whitespace: '${label} нь хоосон тэмдэгт байж болохгүй',
      date: {
        format: '${label} огнооны формат буруу байна',
        parse: '${label}-г огноо руу хөрвүүлэх боломжгүй',
        invalid: '${label} нь хүчингүй огноо юм',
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
        len: '${label} ${len} тэмдэгттэй байх ёстой',
        min: '${label} хамгийн багадаа ${min} тэмдэгттэй байх ёстой',
        max: '${label} нь ${max} хүртэлх тэмдэгттэй байх ёстой',
        range: '${label} ${min}-${max} тэмдэгтийн хооронд байх ёстой',
      },
      number: {
        len: '${label} нь ${len}-тэй тэнцүү байх ёстой',
        min: '${label} хамгийн багадаа ${min} байх ёстой',
        max: '${label} дээд тал нь ${max} байх ёстой',
        range: '${label} ${min}-${max} хооронд байх ёстой',
      },
      array: {
        len: '${len} ${label} байх ёстой',
        min: 'Дор хаяж ${min} ${label}',
        max: 'Хамгийн ихдээ ${max} ${label}',
        range: '${label}-н хэмжээ ${min}-${max} хооронд байх ёстой',
      },
      pattern: {
        mismatch: '${label} нь ${pattern} загвартай тохирохгүй байна',
      },
    },
  },
  QRCode: {
    expired: 'QR кодын хугацаа дууссан',
    refresh: 'Сэргээх',
    scanned: 'Сканнердсан',
  },
  ColorPicker: {
    presetEmpty: 'Хоосон',
    transparent: 'Ил тод',
    singleColor: 'Ганц өнгө',
    gradientColor: 'Градиент өнгө',
    gradientAngle: 'Градиентын өнцөг',
  },
};

export default localeValues;
