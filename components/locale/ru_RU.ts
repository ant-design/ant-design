import Pagination from '@rc-component/pagination/locale/ru_RU';

import type { Locale } from '.';
import Calendar from '../calendar/locale/ru_RU';
import DatePicker from '../date-picker/locale/ru_RU';
import TimePicker from '../time-picker/locale/ru_RU';

const typeTemplate: string = '${label} не является типом ${type}';

const localeValues: Locale = {
  locale: 'ru',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'Пожалуйста, выберите',
    close: 'Закрыть',
    show: 'Показать',
    hide: 'Скрыть',
    sortable: 'сортируемый',
    clear: 'Очистить',
  },
  Table: {
    filterTitle: 'Фильтр',
    filterConfirm: 'OK',
    filterReset: 'Сбросить',
    filterEmptyText: 'Без фильтров',
    filterCheckAll: 'Выбрать все элементы',
    filterSearchPlaceholder: 'Поиск в фильтрах',
    emptyText: 'Нет данных',
    selectAll: 'Выбрать всё',
    selectInvert: 'Инвертировать выбор',
    selectNone: 'Очистить все данные',
    selectionAll: 'Выбрать все данные',
    selectRow: 'Выбрать строку',
    selectedRow: 'Строка выбрана',
    selectionMenu: 'Меню выбора',
    sortTitle: 'Сортировка',
    expand: 'Развернуть строку',
    collapse: 'Свернуть строку',
    expandAll: 'Развернуть все строки',
    collapseAll: 'Свернуть все строки',
    triggerDesc: 'Нажмите для сортировки по убыванию',
    triggerAsc: 'Нажмите для сортировки по возрастанию',
    cancelSort: 'Нажмите, чтобы отменить сортировку',
  },
  Tour: {
    Next: 'Далее',
    Previous: 'Назад',
    Finish: 'Завершить',
  },
  Modal: {
    okText: 'OK',
    cancelText: 'Отмена',
    justOkText: 'OK',
  },
  Popconfirm: {
    okText: 'OK',
    cancelText: 'Отмена',
  },
  Splitter: {
    toggleStartPanel: 'Переключить начальную панель',
    toggleEndPanel: 'Переключить конечную панель',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'Поиск',
    itemUnit: 'элем.',
    itemsUnit: 'элем.',
    remove: 'Удалить',
    selectAll: 'Выбрать все данные',
    deselectAll: 'Очистить все данные',
    selectCurrent: 'Выбрать текущую страницу',
    selectInvert: 'Инвертировать выбор',
    removeAll: 'Удалить все данные',
    removeCurrent: 'Удалить текущую страницу',
  },
  Upload: {
    uploading: 'Загрузка...',
    removeFile: 'Удалить файл',
    uploadError: 'При загрузке произошла ошибка',
    previewFile: 'Предпросмотр файла',
    downloadFile: 'Загрузить файл',
  },
  Empty: {
    description: 'Нет данных',
  },
  Icon: {
    icon: 'иконка',
  },
  Text: {
    edit: 'Редактировать',
    copy: 'Копировать',
    copied: 'Скопировано',
    expand: 'Раскрыть',
    collapse: 'Свернуть',
  },
  Breadcrumb: {
    label: 'Навигационная цепочка',
  },
  Carousel: {
    prevSlide: 'Предыдущий слайд',
    nextSlide: 'Следующий слайд',
  },
  Form: {
    optional: '(необязательно)',
    defaultValidateMessages: {
      default: 'Ошибка проверки поля ${label}',
      required: 'Пожалуйста, введите ${label}',
      enum: 'Значение поля ${label} должно быть одним из [${enum}]',
      whitespace: '${label} не может быть пустым',
      date: {
        format: 'Неверный формат даты в поле ${label}',
        parse: 'Значение поля ${label} не может быть преобразовано в дату',
        invalid: '${label} не является корректной датой',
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
        len: 'Количество символов в поле ${label} должно быть равно ${len}',
        min: 'Количество символов в поле ${label} должно быть не меньше ${min}',
        max: 'Количество символов в поле ${label} должно быть не больше ${max}',
        range: 'Количество символов в поле ${label} должно быть от ${min} до ${max}',
      },
      number: {
        len: 'Значение поля ${label} должно быть равно ${len}',
        min: 'Значение поля ${label} должно быть не меньше ${min}',
        max: 'Значение поля ${label} должно быть не больше ${max}',
        range: 'Значение поля ${label} должно быть от ${min} до ${max}',
      },
      array: {
        len: 'Количество элементов ${label} должно быть равно ${len}',
        min: 'Количество элементов ${label} должно быть больше или равно ${min}',
        max: 'Количество элементов ${label} должно быть меньше или равно ${max}',
        range: 'Количество элементов ${label} должно быть между ${min} и ${max}',
      },
      pattern: {
        mismatch: '${label} не соответствует шаблону ${pattern}',
      },
    },
  },
  QRCode: {
    expired: 'QR-код устарел',
    refresh: 'Обновить',
    scanned: 'Отсканировано',
  },
  ColorPicker: {
    presetEmpty: 'Пустой',
    transparent: 'Прозрачный',
    singleColor: 'Один цвет',
    gradientColor: 'Градиент',
    gradientAngle: 'Угол градиента',
  },
  Input: {
    otpCell: 'Символ ${index} из ${total}',
  },
};

export default localeValues;
