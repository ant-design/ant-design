import Pagination from '@rc-component/pagination/locale/my_MM';

import type { Locale } from '.';
import Calendar from '../calendar/locale/my_MM';
import DatePicker from '../date-picker/locale/my_MM';
import TimePicker from '../time-picker/locale/my_MM';

const typeTemplate = '${label} သည် တရားဝင် ${type} မဟုတ်ပါ';

const localeValues: Locale = {
  locale: 'my',
  Pagination,
  DatePicker,
  TimePicker,
  Calendar,
  // locales for all components
  global: {
    placeholder: 'ကျေးဇူးပြု၍ ရွေးချယ်ပါ။',
    close: 'ပိတ်ပါ',
    show: 'ပြပါ',
    hide: 'ဖျောက်ပါ',
    sortable: 'အမျိုးအစားခွဲနိုင်သည်။',
  },
  Table: {
    filterTitle: 'စစ်ထုတ်ခြင်း မီနူ',
    filterConfirm: 'အိုကေ',
    filterReset: 'ပြန်လည်သတ်မှတ်ပါ။',
    filterEmptyText: 'စစ်ထုတ်မှုများမရှိပါ။',
    filterCheckAll: 'ပစ္စည်းအားလုံးကို ရွေးပါ။',
    filterSearchPlaceholder: 'စစ်ထုတ်မှုများတွင် ရှာဖွေပါ။',
    selectAll: 'လက်ရှိစာမျက်နှာကို ရွေးပါ။',
    selectInvert: 'လက်ရှိစာမျက်နှာကို ပြောင်းလိုက်ပါ။',
    selectNone: 'ဒေတာအားလုံးကို ရှင်းလင်းပါ။',
    selectionAll: 'ဒေတာအားလုံးကို ရွေးပါ။',
    selectRow: 'အတန်းကို ရွေးချယ်ပါ',
    selectedRow: 'အတန်းကို ရွေးချယ်ပြီး',
    selectionMenu: 'ရွေးချယ်မှု မီနူး',
    sortTitle: 'မျိုးတူစု',
    expand: 'အတန်းချဲ့ပါ။',
    collapse: 'အတန်းကို ခေါက်သိမ်းပါ။',
    expandAll: 'အတန်းအားလုံးကို ချဲ့ပါ။',
    collapseAll: 'အတန်းအားလုံးကို ခေါက်သိမ်းပါ။',
    cancelSort: 'အမျိုးအစားခွဲခြင်းကို ပယ်ဖျက်ရန် နှိပ်ပါ။',
    emptyText: 'ဒေတာမရှိပါ။',
    triggerDesc: 'ကြီးစဉ်ငယ်လိုက် စီရန် နှိပ်ပါ။',
    triggerAsc: 'ကြီးကြီးလိုက် စီရန် နှိပ်ပါ။',
  },
  Tour: {
    Next: 'နောက်တစ်ခု',
    Previous: 'အရင်',
    Finish: 'ပြီးအောင်',
  },
  Modal: {
    okText: 'အိုကေ',
    cancelText: 'မလုပ်တော့',
    justOkText: 'အိုကေ',
  },
  Popconfirm: {
    cancelText: 'မလုပ်တော့',
    okText: 'အိုကေ',
  },
  Splitter: {
    toggleStartPanel: 'အစပြုအကန့်ကို ပြောင်းရန်',
    toggleEndPanel: 'အဆုံးအကန့်ကို ပြောင်းရန်',
  },
  Transfer: {
    titles: ['', ''],
    searchPlaceholder: 'ဒီမှာရှာပါ။',
    itemUnit: 'ပစ္စည်း',
    itemsUnit: 'ပစ္စည်းများ',
    remove: 'ဖယ်ရှားပါ။',
    selectCurrent: 'လက်ရှိစာမျက်နှာကို ရွေးပါ။',
    removeCurrent: 'လက်ရှိစာမျက်နှာကို ဖယ်ရှားပါ။',
    selectAll: 'ဒေတာအားလုံးကို ရွေးပါ။',
    removeAll: 'ဒေတာအားလုံးကို ဖယ်ရှားပါ။',
    selectInvert: 'လက်ရှိစာမျက်နှာကို ပြောင်းလိုက်ပါ။',
    deselectAll: 'ဒေတာအားလုံးကို မရွေးပါ။',
  },
  Upload: {
    uploading: 'တင်ခြင်း။...',
    removeFile: 'ဖိုင်ကို ဖယ်ရှားပါ။',
    uploadError: 'အပ်လုဒ်အမှား',
    previewFile: 'ဖိုင်ကို အစမ်းကြည့်ပါ။',
    downloadFile: 'ဖိုင်ကိုဒေါင်းလုဒ်လုပ်ပါ။',
  },
  Empty: {
    description: 'ဒေတာမရှိပါ။',
  },
  Icon: {
    icon: 'အိုင်ကွန်',
  },
  Text: {
    edit: 'တည်းဖြတ်ပါ။',
    copy: 'ကော်ပီ',
    copied: 'ကူးယူသည်။',
    expand: 'ချဲ့ထွင်ပါ။',
    collapse: 'ပြိုကျသည်။',
  },
  Breadcrumb: {
    label: 'လမ်းညွှန်လမ်းကြောင်း',
  },
  Carousel: {
    prevSlide: 'ယခင် ဆလိုက်',
    nextSlide: 'နောက် ဆလိုက်',
  },
  Form: {
    optional: '(ချန်လှပ်ထားနိုင်သည်)',
    defaultValidateMessages: {
      default: '${label} အတွက် အကွက်အတည်ပြုခြင်း အမှား',
      required: '${label} ကို ထည့်ပါ',
      enum: '${label} သည် [${enum}] မှ တစ်ခု ဖြစ်ရမည်',
      whitespace: '${label} သည် အလွတ်စာလုံးမဖြစ်ရပါ။',
      date: {
        format: '${label} ရက်စွဲဖော်မတ်သည် မမှန်ကန်ပါ။',
        parse: '${label} ကို ရက်စွဲအဖြစ် ပြောင်းလဲ၍မရပါ။',
        invalid: '${label} သည် မမှန်ကန်သော ရက်စွဲတစ်ခုဖြစ်သည်။',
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
        len: '${label} သည် ${len} စာလုံးဖြစ်ရမည်။',
        min: '${label} သည် အနည်းဆုံး စာလုံး ${min} ရှိရမည်။',
        max: '${label} သည် ${max} စာလုံးအထိ ရှိရပါမည်။',
        range: '${label} သည် ${min}-${max} စာလုံးကြားရှိရမည်။',
      },
      number: {
        len: '${label} သည် ${len} နှင့် ညီရမည်',
        min: '${label} သည် အနည်းဆုံး ${min} ဖြစ်ရမည်',
        max: '${label} သည် အများဆုံး ${max} ဖြစ်ရမည်',
        range: '${label} သည် ${min}-${max} ကြားရှိရမည်',
      },
      array: {
        len: '${len} ${label} ဖြစ်ရမည်',
        min: 'အနည်းဆုံး ${min} ${label}',
        max: 'အများဆုံး ${max} ${label}',
        range: '${label} ၏ ပမာဏသည် ${min}-${max} အကြား ဖြစ်ရမည်',
      },
      pattern: {
        mismatch: '${label} သည် ပုံစံ ${pattern} နှင့် မကိုက်ညီပါ',
      },
    },
  },
  QRCode: {
    expired: 'QR ကုဒ် သက်တမ်းကုန်သွားပါပြီ။',
    refresh: 'ပြန်လည်စတင်ပါ။',
    scanned: 'စကင်န်ဖတ်သည်။',
  },
  ColorPicker: {
    presetEmpty: 'ဗလာ',
    transparent: 'ပွင့်လင်းသည်။',
    singleColor: 'တစ်ရောင်တည်း',
    gradientColor: 'Gradient အရောင်',
    gradientAngle: 'အရောင်ပြေးထောင့်',
  },
};

export default localeValues;
