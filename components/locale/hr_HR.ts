import Pagination from '@rc-component/pagination/locale/hr_HR';

import type { Locale } from '.';
import Calendar from '../calendar/locale/hr_HR';
import DatePicker from '../date-picker/locale/hr_HR';
import TimePicker from '../time-picker/locale/hr_HR';

const typeTemplate = '${label} nije valjan ${type}';

const localeValues: Locale = {
  locale: 'hr',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Molimo označite',
    close: 'Zatvori',
    show: 'Prikaži',
    hide: 'Sakrij',
    sortable: 'sortibilan',
    clear: 'Očisti',
  },
  Table: {
    filterTitle: 'Filter meni',
    filterConfirm: 'OK',
    filterReset: 'Reset',
    filterEmptyText: 'Nema filtera',
    emptyText: 'Nema podataka',
    selectAll: 'Označi trenutnu stranicu',
    selectInvert: 'Invertiraj trenutnu stranicu',
    selectionAll: 'Odaberite sve podatke',
    selectRow: 'Odaberi redak',
    selectedRow: 'Redak je odabran',
    selectionMenu: 'Izbornik odabira',
    sortTitle: 'Sortiraj',
    expand: 'Proširi redak',
    collapse: 'Sažmi redak',
    expandAll: 'Proširi sve retke',
    collapseAll: 'Sažmi sve retke',
    triggerDesc: 'Kliknite za sortiranje silazno',
    triggerAsc: 'Kliknite za sortiranje uzlazno',
    cancelSort: 'Kliknite da biste otkazali sortiranje',
    filterCheckAll: 'Odaberite sve stavke',
    filterSearchPlaceholder: 'Traži u filterima',
    selectNone: 'Izbriši sve podatke',
  },
  Tour: {
    Next: 'Slijedeći',
    Previous: 'Prethodni',
    Finish: 'Završi',
  },
  Modal: {
    okText: 'OK',
    cancelText: 'Odustani',
    justOkText: 'OK',
  },
  Popconfirm: {
    okText: 'OK',
    cancelText: 'Odustani',
  },
  Splitter: {
    toggleStartPanel: 'Prebaci početnu ploču',
    toggleEndPanel: 'Prebaci završnu ploču',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Pretraži ovdje',
    itemUnit: 'stavka',
    itemsUnit: 'stavke',
    remove: 'Ukloniti',
    selectCurrent: 'Odaberite trenutnu stranicu',
    removeCurrent: 'Ukloni trenutnu stranicu',
    selectAll: 'Odaberite sve podatke',
    removeAll: 'Uklonite sve podatke',
    selectInvert: 'Obrni trenutnu stranicu',
    deselectAll: 'Poništi odabir svih podataka',
  },
  Upload: {
    uploading: 'Upload u tijeku...',
    removeFile: 'Makni datoteku',
    uploadError: 'Greška kod uploada',
    previewFile: 'Pogledaj datoteku',
    downloadFile: 'Preuzmi datoteku',
  },
  Empty: {
    description: 'Nema podataka',
  },
  Icon: {
    icon: 'ikona',
  },
  Text: {
    edit: 'Uredi',
    copy: 'Kopiraj',
    copied: 'Kopiranje uspješno',
    expand: 'Proširi',
    collapse: 'Sažimanje',
  },
  Breadcrumb: {
    label: 'Navigacijska putanja',
  },
  Carousel: {
    prevSlide: 'Prethodni slajd',
    nextSlide: 'Sljedeći slajd',
  },
  Form: {
    optional: '(neobavezno)',
    defaultValidateMessages: {
      default: 'Pogreška provjere valjanosti polja za ${label}',
      required: 'Molimo unesite ${label}',
      enum: '${label} mora biti jedan od [${enum}]',
      whitespace: '${label} ne može biti prazan znak',
      date: {
        format: '${label} format datuma je nevažeći',
        parse: '${label} ne može se pretvoriti u datum',
        invalid: '${label} je nevažeći datum',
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
        len: '${label} mora biti ${len} slova',
        min: '${label} mora biti najmanje ${min} slova',
        max: '${label} mora biti do ${max} slova',
        range: '${label} mora biti između ${min}-${max} slova',
      },
      number: {
        len: '${label} mora biti jednak ${len}',
        min: '${label} mora biti minimalano ${min}',
        max: '${label} mora biti maksimalano ${max}',
        range: '${label} mora biti između ${min}-${max}',
      },
      array: {
        len: 'Mora biti ${len} ${label}',
        min: 'Najmanje ${min} ${label}',
        max: 'Najviše ${max} ${label}',
        range: 'Količina ${label} mora biti između ${min}-${max}',
      },
      pattern: {
        mismatch: '${label} ne odgovara obrascu ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'QR kod je istekao',
    refresh: 'Osvježi',
    scanned: 'Skenirano',
  },
  ColorPicker: {
    presetEmpty: 'Prazna',
    transparent: 'Prozirno',
    singleColor: 'Jedna boja',
    gradientColor: 'Gradijent boje',
    gradientAngle: 'Kut gradijenta',
  },
  Input: {
    otpCell: 'Znak ${index} od ${total}',
  },
};

export default localeValues;
