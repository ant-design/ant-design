import Pagination from '@rc-component/pagination/locale/ga_IE';

import type { Locale } from '.';
import Calendar from '../calendar/locale/ga_IE';
import DatePicker from '../date-picker/locale/ga_IE';
import TimePicker from '../time-picker/locale/ga_IE';

const typeTemplate = '${label} is not a valid ${type}';

const localeValues: Locale = {
  locale: 'ga',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Roghnaigh le do thoil',
    close: 'Dún',
    show: 'Taispeáin',
    hide: 'Folaigh',
    sortable: 'insocraithe',
  },
  Table: {
    filterTitle: 'Filter menu',
    filterConfirm: 'OK',
    filterReset: 'Reset',
    selectAll: 'Select current page',
    selectInvert: 'Invert current page',
    selectionAll: 'Select all data',
    selectRow: 'Roghnaigh ró',
    selectedRow: 'Ró roghnaithe',
    selectionMenu: 'Roghchlár roghnúcháin',
    sortTitle: 'Sort',
    expand: 'Expand row',
    collapse: 'Collapse row',
    expandAll: 'Leathnaigh gach ró',
    collapseAll: 'Laghdaigh gach ró',
    triggerDesc: 'Click to sort descending',
    triggerAsc: 'Click to sort ascending',
    cancelSort: 'Click to cancel sorting',
    filterEmptyText: 'Gan scagairí',
    filterCheckAll: 'Roghnaigh gach mír',
    filterSearchPlaceholder: 'Cuardaigh i scagairí',
    emptyText: 'Gan sonraí',
    selectNone: 'Glan na sonraí go léir',
  },
  Tour: {
    Next: 'Aghaidh',
    Previous: 'Roimh',
    Finish: 'Dhéanamh',
  },
  Modal: {
    okText: 'OK',
    cancelText: 'Cancel',
    justOkText: 'OK',
  },
  Popconfirm: {
    okText: 'OK',
    cancelText: 'Cancel',
  },
  Splitter: {
    toggleStartPanel: 'Scoránaigh an painéal tosaigh',
    toggleEndPanel: 'Scoránaigh an painéal deiridh',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Search here',
    itemUnit: 'item',
    itemsUnit: 'items',
    remove: 'Remove',
    selectCurrent: 'Select current page',
    removeCurrent: 'Remove current page',
    selectAll: 'Select all data',
    removeAll: 'Remove all data',
    selectInvert: 'Invert current page',
    deselectAll: 'Díroghnaigh na sonraí go léir',
  },
  Upload: {
    uploading: 'Uploading...',
    removeFile: 'Remove file',
    uploadError: 'Upload error',
    previewFile: 'Preview file',
    downloadFile: 'Download file',
  },
  Empty: {
    description: 'No Data',
  },
  Icon: {
    icon: 'icon',
  },
  Text: {
    edit: 'Edit',
    copy: 'Copy',
    copied: 'Copied',
    expand: 'Expand',
    collapse: 'Laghdaigh',
  },
  Breadcrumb: {
    label: 'Conair nascleanúna',
  },
  Carousel: {
    prevSlide: 'An sleamhnán roimhe seo',
    nextSlide: 'An chéad sleamhnán eile',
  },
  Form: {
    optional: '(roghnach)',
    defaultValidateMessages: {
      default: 'Field validation error for ${label}',
      required: 'Please enter ${label}',
      enum: '${label} must be one of [${enum}]',
      whitespace: '${label} cannot be a blank character',
      date: {
        format: '${label} date format is invalid',
        parse: '${label} cannot be converted to a date',
        invalid: '${label} is an invalid date',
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
        len: '${label} must be ${len} characters',
        min: '${label} must be at least ${min} characters',
        max: '${label} must be up to ${max} characters',
        range: '${label} must be between ${min}-${max} characters',
      },
      number: {
        len: '${label} must be equal to ${len}',
        min: '${label} must be minimum ${min}',
        max: '${label} must be maximum ${max}',
        range: '${label} must be between ${min}-${max}',
      },
      array: {
        len: 'Must be ${len} ${label}',
        min: 'At least ${min} ${label}',
        max: 'At most ${max} ${label}',
        range: 'The amount of ${label} must be between ${min}-${max}',
      },
      pattern: {
        mismatch: '${label} does not match the pattern ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'Chuaigh an cód QR in éag',
    refresh: 'Athnuaigh',
    scanned: 'Scanta',
  },
  ColorPicker: {
    presetEmpty: 'Folamh',
    transparent: 'Trédhearcach',
    singleColor: 'Dath aonair',
    gradientColor: 'Dath grádán',
    gradientAngle: 'Uillinn an ghrádáin',
  },
};

export default localeValues;
