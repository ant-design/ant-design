import * as React from 'react';
import { FormProvider as RcFormProvider } from '@rc-component/form';
import type { FormInstance, FormProviderProps as RcFormProviderProps } from '@rc-component/form';
import { omit } from '@rc-component/util';

// Kept out of `./context` so components that only read form contexts
// don't import the whole `@rc-component/form` through it.

/** Form Provider */
export interface FormProviderProps extends Omit<RcFormProviderProps, 'validateMessages'> {
  prefixCls?: string;
}

// Schema submissions validate once through validateFields and bypass rc-form's submit callback.
interface FinishProvider {
  forms: Record<string, FormInstance>;
  onFormFinish: NonNullable<FormProviderProps['onFormFinish']>;
}

export const FormFinishContext = React.createContext<FinishProvider[]>([]);

export const FormProvider: React.FC<FormProviderProps> = (props) => {
  const providers = React.useContext(FormFinishContext);
  const { onFormFinish } = props;
  const value = React.useMemo(
    () => (onFormFinish ? [{ forms: Object.create(null), onFormFinish }, ...providers] : providers),
    [onFormFinish, providers],
  );
  return (
    <FormFinishContext.Provider value={value}>
      <RcFormProvider {...omit(props, ['prefixCls'])} />
    </FormFinishContext.Provider>
  );
};
