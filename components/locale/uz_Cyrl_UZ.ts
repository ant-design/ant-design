import Pagination from '@rc-component/pagination/locale/uz_Cyrl_UZ';

import type { Locale } from '.';
import Calendar from '../calendar/locale/uz_Cyrl_UZ';
import DatePicker from '../date-picker/locale/uz_Cyrl_UZ';
import TimePicker from '../time-picker/locale/uz_Cyrl_UZ';

const typeTemplate = '${label} ${type} турига мос эмас';

const localeValues: Locale = {
  locale: 'uz-cyrl',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Илтимос, танланг',
    close: 'Ёпиш',
    sortable: 'сараланадиган',
    show: 'Кўрсатиш',
    hide: 'Яшириш',
    clear: 'Тозалаш',
  },
  Table: {
    filterTitle: 'Фильтр',
    filterConfirm: 'ОК',
    filterReset: 'Тозалаш',
    filterEmptyText: 'Фильтрлар йўқ',
    filterCheckAll: 'Барча элементларни танлаш',
    filterSearchPlaceholder: 'Фильтрлардан қидириш',
    emptyText: 'Маълумот топилмади',
    selectAll: 'Жорий саҳифани танлаш',
    selectInvert: 'Жорий саҳифада танловни тескарисига ўзгартириш',
    selectNone: 'Барча маълумотларни тозалаш',
    selectionAll: 'Барча маълумотларни танлаш',
    selectRow: 'Қаторни танлаш',
    selectedRow: 'Қатор танланди',
    selectionMenu: 'Танлаш менюси',
    sortTitle: 'Саралаш',
    expand: 'Қаторни ёйиш',
    collapse: 'Қаторни йиғиш',
    expandAll: 'Барча қаторларни ёйиш',
    collapseAll: 'Барча қаторларни йиғиш',
    triggerDesc: 'Камайиш тартибида саралаш учун босинг',
    triggerAsc: 'Ўсиш тартибида саралаш учун босинг',
    cancelSort: 'Саралашни бекор қилиш учун босинг',
  },
  Tour: {
    Next: 'Кейинги',
    Previous: 'Олдинги',
    Finish: 'Якунлаш',
  },
  Modal: {
    okText: 'ОК',
    cancelText: 'Бекор қилиш',
    justOkText: 'ОК',
  },
  Popconfirm: {
    okText: 'ОК',
    cancelText: 'Бекор қилиш',
  },
  Splitter: {
    toggleStartPanel: 'Бошланғич панелни очиш/ёпиш',
    toggleEndPanel: 'Якуний панелни очиш/ёпиш',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Қидириш',
    itemUnit: 'элемент',
    itemsUnit: 'элемент',
    remove: 'Ўчириш',
    selectCurrent: 'Жорий саҳифани танлаш',
    removeCurrent: 'Жорий саҳифани ўчириш',
    selectAll: 'Барча маълумотларни танлаш',
    deselectAll: 'Барча маълумотлар танловини бекор қилиш',
    removeAll: 'Барча маълумотларни ўчириш',
    selectInvert: 'Жорий саҳифада танловни тескарисига ўзгартириш',
  },
  Upload: {
    uploading: 'Юкланмоқда...',
    removeFile: 'Файлни ўчириш',
    uploadError: 'Юклашда хатолик юз берди',
    previewFile: 'Файлни олдиндан кўриш',
    downloadFile: 'Файлни юклаб олиш',
  },
  Empty: {
    description: 'Маълумот топилмади',
  },
  Icon: {
    icon: 'белги',
  },
  Text: {
    edit: 'Таҳрирлаш',
    copy: 'Нусхалаш',
    copied: 'Нусхаланди',
    expand: 'Ёйиш',
    collapse: 'Йиғиш',
  },
  Breadcrumb: {
    label: 'Навигация занжири',
  },
  Carousel: {
    prevSlide: 'Олдинги слайд',
    nextSlide: 'Кейинги слайд',
  },
  Form: {
    optional: '(мажбурий эмас)',
    defaultValidateMessages: {
      default: '${label} майдонини текширишда хатолик юз берди',
      required: 'Илтимос, ${label} майдонини тўлдиринг',
      enum: '${label} [${enum}] қийматларидан бири бўлиши керак',
      whitespace: '${label} бўш бўлиши мумкин эмас',
      date: {
        format: '${label} сана формати нотўғри',
        parse: '${label} қийматини санага айлантириб бўлмайди',
        invalid: '${label} нотўғри сана',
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
        len: '${label} ${len} та белгидан иборат бўлиши керак',
        min: '${label} камида ${min} та белгидан иборат бўлиши керак',
        max: '${label} кўпи билан ${max} та белгидан иборат бўлиши керак',
        range: '${label} узунлиги ${min} дан ${max} гача белги бўлиши керак',
      },
      number: {
        len: '${label} ${len} га тенг бўлиши керак',
        min: '${label} ${min} дан катта ёки тенг бўлиши керак',
        max: '${label} ${max} дан кичик ёки тенг бўлиши керак',
        range: '${label} ${min} дан ${max} гача бўлиши керак',
      },
      array: {
        len: '${label} элементлари сони ${len} та бўлиши керак',
        min: '${label} элементлари сони камида ${min} та бўлиши керак',
        max: '${label} элементлари сони кўпи билан ${max} та бўлиши керак',
        range: '${label} элементлари сони ${min} дан ${max} гача бўлиши керак',
      },
      pattern: {
        mismatch: '${label} ${pattern} андозасига мос эмас',
      },
    },
  },
  QRCode: {
    expired: 'QR-код эскирган',
    refresh: 'Янгилаш',
    scanned: 'Сканерланди',
  },
  ColorPicker: {
    presetEmpty: 'Бўш',
    transparent: 'Шаффоф',
    singleColor: 'Ягона ранг',
    gradientColor: 'Градиент ранг',
  },
  Input: {
    otpCell: '${total} тадан ${index}-белги',
  },
};

export default localeValues;
