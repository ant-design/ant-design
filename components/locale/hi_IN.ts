import Pagination from '@rc-component/pagination/locale/hi_IN';

import type { Locale } from '.';
import Calendar from '../calendar/locale/hi_IN';
import DatePicker from '../date-picker/locale/hi_IN';
import TimePicker from '../time-picker/locale/hi_IN';

const typeTemplate = '${label} मान्य ${type} नहीं है';

const localeValues: Locale = {
  locale: 'hi',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  global: {
    placeholder: 'कृपया चुनें',
    close: 'बंद',
    show: 'दिखाएं',
    hide: 'छुपाएं',
    sortable: 'क्रमबद्ध',
    clear: 'साफ़ करें',
  },
  Table: {
    filterTitle: 'फ़िल्टर मेनू',
    filterConfirm: 'ठीक है',
    filterReset: 'रीसेट',
    filterEmptyText: 'कोई फ़िल्टर नहीं',
    emptyText: 'कोई जानकारी नहीं',
    selectAll: 'वर्तमान पृष्ठ का चयन करें',
    selectInvert: 'वर्तमान पृष्ठ का चयन उलटें',
    selectNone: 'सभी डेटा साफ़ करें',
    selectionAll: 'सभी डेटा का चयन करें',
    selectRow: 'पंक्ति चुनें',
    selectedRow: 'पंक्ति चुनी गई',
    selectionMenu: 'चयन मेनू',
    sortTitle: 'क्रमबद्ध करें',
    expand: 'पंक्ति का विस्तार करें',
    collapse: 'पंक्ति संक्षिप्त करें',
    expandAll: 'सभी पंक्तियों का विस्तार करें',
    collapseAll: 'सभी पंक्तियों को संक्षिप्त करें',
    triggerDesc: 'अवरोही क्रमित करने के लिए क्लिक करें',
    triggerAsc: 'आरोही क्रमित करने के लिए क्लिक करें',
    cancelSort: 'छँटाई रद्द करने के लिए क्लिक करें',
    filterCheckAll: 'सभी आइटम चुनें',
    filterSearchPlaceholder: 'फ़िल्टर में खोजें',
  },
  Tour: {
    Next: 'अगला',
    Previous: 'पिछला',
    Finish: 'समाप्त करें',
  },
  Modal: {
    okText: 'ठीक है',
    cancelText: 'रद्द करें',
    justOkText: 'ठीक है',
  },
  Popconfirm: {
    okText: 'ठीक है',
    cancelText: 'रद्द करें',
  },
  Splitter: {
    toggleStartPanel: 'आरंभ पैनल टॉगल करें',
    toggleEndPanel: 'अंत पैनल टॉगल करें',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'यहां खोजें',
    itemUnit: 'आइटम',
    itemsUnit: 'आइटम',
    remove: 'हटाएं',
    selectCurrent: 'वर्तमान पृष्ठ का चयन करें',
    removeCurrent: 'वर्तमान पृष्ठ हटाएं',
    selectAll: 'सभी डेटा का चयन करें',
    removeAll: 'सभी डेटा हटाएं',
    selectInvert: 'वर्तमान पृष्ठ का चयन उलटें',
    deselectAll: 'सभी डेटा का चयन रद्द करें',
  },
  Upload: {
    uploading: 'अपलोड हो रहा...',
    removeFile: 'फ़ाइल निकालें',
    uploadError: 'अपलोड में त्रुटि',
    previewFile: 'फ़ाइल पूर्वावलोकन',
    downloadFile: 'फ़ाइल डाउनलोड करें',
  },
  Empty: {
    description: 'कोई आकड़ा उपलब्ध नहीं है',
  },
  Icon: {
    icon: 'आइकन',
  },
  Text: {
    edit: 'संपादित करें',
    copy: 'कॉपी करें',
    copied: 'कॉपी किया गया',
    expand: 'विस्तार करें',
    collapse: 'संक्षिप्त करें',
  },
  Breadcrumb: {
    label: 'नेविगेशन पथ',
  },
  Carousel: {
    prevSlide: 'पिछली स्लाइड',
    nextSlide: 'अगली स्लाइड',
  },
  Form: {
    optional: '(ऐच्छिक)',
    defaultValidateMessages: {
      default: '${label} के लिए फील्ड सत्यापन त्रुटि',
      required: 'कृपया ${label} दर्ज करें',
      enum: '${label} [${enum}] में से एक होना चाहिए',
      whitespace: '${label} एक खाली अक्षर नहीं हो सकता',
      date: {
        format: '${label} तिथि प्रारूप अमान्य है',
        parse: '${label} को तारीख में नहीं बदला जा सकता',
        invalid: '${label} एक अमान्य तिथि है',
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
        len: '${label} ${len} अक्षर का होना चाहिए',
        min: '${label} कम से कम ${min} वर्णों का होना चाहिए',
        max: '${label} अधिकतम ${max} वर्णों का होना चाहिए',
        range: '${label} ${min}-${max} वर्णों के बीच होना चाहिए',
      },
      number: {
        len: '${label} ${len} के बराबर होना चाहिए',
        min: '${label} कम से कम ${min} होना चाहिए',
        max: '${label} अधिकतम ${max} होना चाहिए',
        range: '${label} ${min}-${max} के बीच होना चाहिए',
      },
      array: {
        len: '${len} ${label} होना चाहिए',
        min: 'कम से कम ${min} ${label}',
        max: 'ज्यादा से ज्यादा ${max} ${label}',
        range: '${label} की राशि ${min}-${max} के बीच होनी चाहिए',
      },
      pattern: {
        mismatch: '${label} ${pattern} पैटर्न से मेल नहीं खाता',
      },
    },
  },
  QRCode: {
    expired: 'QR कोड समाप्त हो गया',
    refresh: 'ताज़ा करें',
    scanned: 'स्कैन किया गया',
  },
  ColorPicker: {
    presetEmpty: 'ख़ाली',
    transparent: 'पारदर्शी',
    singleColor: 'एकल रंग',
    gradientColor: 'ग्रेडिएंट रंग',
    gradientAngle: 'ग्रेडिएंट का कोण',
  },
  Input: {
    otpCell: 'अक्षर ${index} / ${total}',
  },
};

export default localeValues;
