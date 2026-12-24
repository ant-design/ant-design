import Pagination from '@rc-component/pagination/locale/tr_TR';

import type { Locale } from '.';
import Calendar from '../calendar/locale/tr_TR';
import DatePicker from '../date-picker/locale/tr_TR';
import TimePicker from '../time-picker/locale/tr_TR';

const typeTemplate = '${label} geçerli bir ${type} değil';

const localeValues: Locale = {
  locale: 'tr',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Lütfen seçiniz',
    close: 'Kapat',
    show: 'Göster',
    hide: 'Gizle',
    sortable: 'sıralanabilir',
    clear: 'Temizle',
  },
  Table: {
    filterTitle: 'Filtre menüsü',
    filterConfirm: 'Tamam',
    filterReset: 'Sıfırla',
    filterEmptyText: 'Filtre yok',
    filterCheckAll: 'Tümünü seç',
    selectAll: 'Tüm sayfayı seç',
    selectInvert: 'Tersini seç',
    selectionAll: 'Tümünü seç',
    selectRow: 'Satırı seç',
    selectedRow: 'Satır seçildi',
    selectionMenu: 'Seçim menüsü',
    sortTitle: 'Sırala',
    expand: 'Satırı genişlet',
    collapse: 'Satırı daralt',
    expandAll: 'Tüm satırları genişlet',
    collapseAll: 'Tüm satırları daralt',
    triggerDesc: 'Azalan düzende sırala',
    triggerAsc: 'Artan düzende sırala',
    cancelSort: 'Sıralamayı kaldır',
    filterSearchPlaceholder: 'Filtrelerde ara',
    emptyText: 'Veri yok',
    selectNone: 'Seçimi kaldır',
  },
  Tour: {
    Next: 'Sonraki',
    Previous: 'Önceki',
    Finish: 'Bitir',
  },
  Modal: {
    okText: 'Tamam',
    cancelText: 'İptal',
    justOkText: 'Tamam',
  },
  Popconfirm: {
    okText: 'Tamam',
    cancelText: 'İptal',
  },
  Splitter: {
    toggleStartPanel: 'Başlangıç panelini değiştir',
    toggleEndPanel: 'Bitiş panelini değiştir',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Arama',
    itemUnit: 'Öğe',
    itemsUnit: 'Öğeler',
    remove: 'Kaldır',
    selectCurrent: 'Tüm sayfayı seç',
    removeCurrent: 'Bu sayfadaki öğeleri kaldır',
    selectAll: 'Tümünü seç',
    deselectAll: 'Tümünün seçimini kaldır',
    removeAll: 'Tümünü kaldır',
    selectInvert: 'Tersini seç',
  },
  Upload: {
    uploading: 'Yükleniyor...',
    removeFile: 'Dosyayı kaldır',
    uploadError: 'Yükleme hatası',
    previewFile: 'Dosyayı önizle',
    downloadFile: 'Dosyayı indir',
  },
  Empty: {
    description: 'Veri Yok',
  },
  Icon: {
    icon: 'ikon',
  },
  Text: {
    edit: 'Düzenle',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    expand: 'Genişlet',
    collapse: 'Daralt',
  },
  Breadcrumb: {
    label: 'Gezinti yolu',
  },
  Carousel: {
    prevSlide: 'Önceki slayt',
    nextSlide: 'Sonraki slayt',
  },
  Form: {
    optional: '(opsiyonel)',
    defaultValidateMessages: {
      default: 'Alan doğrulama hatası ${label}',
      required: '${label} gerekli bir alan',
      enum: '${label} şunlardan biri olmalı: [${enum}]',
      whitespace: '${label} sadece boşluk olamaz',
      date: {
        format: '${label} tarih biçimi geçersiz',
        parse: '${label} bir tarihe dönüştürülemedi',
        invalid: '${label} geçersiz bir tarih',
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
        len: '${label} ${len} karakter olmalı',
        min: '${label} en az ${min} karakter olmalı',
        max: '${label} en çok ${max} karakter olmalı',
        range: '${label} ${min}-${max} karakter arası olmalı',
      },
      number: {
        len: '${label} ${len} olmalı',
        min: '${label} en az ${min} olmalı',
        max: '${label} en çok ${max} olmalı',
        range: '${label} ${min}-${max} arası olmalı',
      },
      array: {
        len: '${label} sayısı ${len} olmalı',
        min: '${label} sayısı en az ${min} olmalı',
        max: '${label} sayısı en çok ${max} olmalı',
        range: '${label} sayısı ${min}-${max} arası olmalı',
      },
      pattern: {
        mismatch: '${label} şu kalıpla eşleşmeli: ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'QR kodunun süresi doldu',
    refresh: 'Yenile',
    scanned: 'Tarandı',
  },
  ColorPicker: {
    presetEmpty: 'Boş',
    transparent: 'Şeffaf',
    singleColor: 'Tek renk',
    gradientColor: 'Gradyan rengi',
    gradientAngle: 'Gradyan açısı',
  },
  Input: {
    otpCell: 'Karakter ${index} / ${total}',
  },
};

export default localeValues;
