import * as React from 'react';
import { FormProvider as RcFormProvider } from '@rc-component/form';
import { omit } from '@rc-component/util';

import type { FormProviderProps } from './context';

const FormProvider: React.FC<FormProviderProps> = (props) => {
  const providerProps = omit(props, ['prefixCls']);
  return <RcFormProvider {...providerProps} />;
};

export default FormProvider;
