import Pagination from '@rc-component/pagination/locale/tl_PH';
import type { Locale } from '.';
import Calendar from '../calendar/locale/tl_PH';
import DatePicker from '../date-picker/locale/tl_PH';
import TimePicker from '../time-picker/locale/tl_PH';

const typeTemplate = 'Hindi valid na ${type} ang ${label}';

const localeValues: Locale = {
  locale: 'tl-ph',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Pumili',
    close: 'Isara',
    sortable: 'Maaaring pagbukud-bukurin',
    show: 'Ipakita',
    hide: 'Itago',
    clear: 'I-clear',
  },
  Table: {
    filterTitle: 'Menu ng mga filter',
    filterConfirm: 'OK',
    filterReset: 'I-reset',
    filterEmptyText: 'Walang mga filter',
    filterCheckAll: 'Piliin ang lahat ng item',
    filterSearchPlaceholder: 'Maghanap sa mga filter',
    emptyText: 'Walang datos',
    selectAll: 'Piliin ang kasalukuyang pahina',
    selectInvert: 'Baligtarin ang pagpili sa kasalukuyang pahina',
    selectNone: 'I-clear ang lahat ng datos',
    selectionAll: 'Piliin ang lahat ng datos',
    selectRow: 'Piliin ang hilera',
    selectedRow: 'Napili ang hilera',
    selectionMenu: 'Menu ng pagpili',
    sortTitle: 'Pagbukud-bukurin',
    expand: 'Palawakin ang hilera',
    collapse: 'Paliitin ang hilera',
    expandAll: 'Palawakin ang lahat ng hilera',
    collapseAll: 'Paliitin ang lahat ng hilera',
    triggerDesc: 'I-click para ayusin nang pababa',
    triggerAsc: 'I-click para ayusin nang pataas',
    cancelSort: 'I-click para alisin ang pag-aayos',
  },
  Tour: {
    Next: 'Isunod',
    Previous: 'Ibalik',
    Finish: 'Tapusin',
  },
  Modal: {
    okText: 'OK',
    cancelText: 'Kanselahin',
    justOkText: 'OK',
  },
  Popconfirm: {
    okText: 'OK',
    cancelText: 'Kanselahin',
  },
  Splitter: {
    toggleStartPanel: 'Ipakita/Itago ang panimulang panel',
    toggleEndPanel: 'Ipakita/Itago ang panghuling panel',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Maghanap dito',
    itemUnit: 'Item',
    itemsUnit: 'Mga item',
    remove: 'Alisin',
    selectCurrent: 'Piliin ang kasalukuyang pahina',
    removeCurrent: 'Alisin ang mga item sa kasalukuyang pahina',
    selectAll: 'Piliin ang lahat ng datos',
    deselectAll: 'Alisin ang pagkakapili sa lahat ng datos',
    removeAll: 'Alisin ang lahat ng datos',
    selectInvert: 'Baligtarin ang pagpili sa kasalukuyang pahina',
  },
  Upload: {
    uploading: 'Ina-upload...',
    removeFile: 'Alisin ang file',
    uploadError: 'Nagkaroon ng error sa pag-upload',
    previewFile: 'Silipin ang file',
    downloadFile: 'I-download ang file',
  },
  Empty: {
    description: 'Walang datos',
  },
  Icon: {
    icon: 'Icon',
  },
  Text: {
    edit: 'I-edit',
    copy: 'Kopyahin',
    copied: 'Nakopya na',
    expand: 'Palawakin',
    collapse: 'Paliitin',
  },
  Breadcrumb: {
    label: 'Breadcrumb',
  },
  Carousel: {
    prevSlide: 'Nakaraang slide',
    nextSlide: 'Susunod na slide',
  },
  Form: {
    optional: '(opsyonal)',
    defaultValidateMessages: {
      default: 'May error sa validation ng field na ${label}',
      required: 'Pakilagay ang ${label}',
      enum: 'Ang ${label} ay dapat isa sa mga sumusunod: [${enum}]',
      whitespace: 'Hindi maaaring blangko ang ${label}',
      date: {
        format: 'Mali ang format ng petsa ng ${label}',
        parse: 'Hindi ma-convert sa petsa ang ${label}',
        invalid: 'Hindi valid ang petsa ng ${label}',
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
        len: 'Ang ${label} ay dapat may ${len} na character',
        min: 'Ang ${label} ay dapat may hindi bababa sa ${min} na character',
        max: 'Ang ${label} ay dapat may hanggang ${max} na character',
        range: 'Ang ${label} ay dapat may ${min} hanggang ${max} na character',
      },
      number: {
        len: 'Ang ${label} ay dapat katumbas ng ${len}',
        min: 'Ang ${label} ay dapat hindi bababa sa ${min}',
        max: 'Ang ${label} ay dapat hindi hihigit sa ${max}',
        range: 'Ang ${label} ay dapat nasa pagitan ng ${min} at ${max}',
      },
      array: {
        len: 'Dapat ay ${len} na ${label}',
        min: 'Hindi bababa sa ${min} na ${label}',
        max: 'Hindi hihigit sa ${max} na ${label}',
        range: 'Ang dami ng ${label} ay dapat nasa pagitan ng ${min} at ${max}',
      },
      pattern: {
        mismatch: 'Hindi tumutugma ang ${label} sa pattern na ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'Nag-expire na ang QR code',
    refresh: 'I-refresh',
    scanned: 'Na-scan na',
  },
  ColorPicker: {
    presetEmpty: 'Walang laman',
    transparent: 'Transparent',
    singleColor: 'Isa',
    gradientColor: 'Gradient',
  },
  Input: {
    otpCell: 'Character ${index} sa kabuuang ${total}',
  },
};

export default localeValues;
