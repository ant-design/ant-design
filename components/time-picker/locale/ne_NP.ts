import PickerLocale from '@rc-component/picker/locale/ne_NP';

import type { TimePickerLocale } from '..';
import enUS from './en_US';

const locale: TimePickerLocale = {
  ...enUS,
  placeholder: PickerLocale.timeSelect,
};

export default locale;
