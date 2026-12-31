import * as React from 'react';
import FieldForm, { Field, List, useWatch } from '@rc-component/form';
import type { FormRef, FormProps as RcFormProps, ValidateErrorEntity } from '@rc-component/form';
import { isEqual, useLayoutEffect } from '@rc-component/util';
import type { StandardSchemaV1 } from '@standard-schema/spec';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction, isPlainObject } from '../_util/is';
import type { Variant } from '../config-provider';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext, { DisabledContextProvider } from '../config-provider/DisabledContext';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import useSize from '../config-provider/hooks/useSize';
import type { SizeType } from '../config-provider/SizeContext';
import SizeContext from '../config-provider/SizeContext';
import type { ColProps } from '../grid/col';
import type { FormContextProps } from './context';
import { FormContext, NoFormStyle, VariantContext } from './context';
import type { FeedbackIcons } from './FormItem';
import type { FormTooltipProps } from './FormItemLabel';
import { FormFinishContext, FormProvider } from './FormProvider';
import useForm, { getFirstErrorFieldName } from './hooks/useForm';
import type { FormInstance } from './hooks/useForm';
import useFormWarning from './hooks/useFormWarning';
import type { FormLabelAlign, ScrollFocusOptions } from './interface';
import useStyle from './style';
import ValidateMessagesContext from './validateMessagesContext';

export type RequiredMark =
  | boolean
  | 'optional'
  | ((labelNode: React.ReactNode, info: { required: boolean }) => React.ReactNode);
export type FormLayout = 'horizontal' | 'inline' | 'vertical';
export type FormItemLayout = 'horizontal' | 'vertical';

export type { ScrollFocusOptions };

export type FormSemanticType = {
  classNames?: {
    root?: string;
    label?: string;
    content?: string;
    help?: string;
    helpItem?: string;
    extra?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    label?: React.CSSProperties;
    content?: React.CSSProperties;
    help?: React.CSSProperties;
    helpItem?: React.CSSProperties;
    extra?: React.CSSProperties;
  };
};

export type FormSemanticAllType = GenerateSemantic<FormSemanticType, FormProps>;

export interface FormProps<Values = any> extends Omit<RcFormProps<Values>, 'form'> {
  classNames?: FormSemanticAllType['classNamesAndFn'];
  styles?: FormSemanticAllType['stylesAndFn'];
  prefixCls?: string;
  colon?: boolean;
  name?: string;
  layout?: FormLayout;
  labelAlign?: FormLabelAlign;
  labelWrap?: boolean;
  labelCol?: ColProps;
  wrapperCol?: ColProps;
  form?: FormInstance<Values>;
  feedbackIcons?: FeedbackIcons;
  size?: SizeType;
  disabled?: boolean;
  schema?: StandardSchemaV1;
  scrollToFirstError?: ScrollFocusOptions | boolean;
  requiredMark?: RequiredMark;
  rootClassName?: string;
  variant?: Variant;
  tooltip?: FormTooltipProps;
}

const InternalForm: React.ForwardRefRenderFunction<FormRef, FormProps> = (props, ref) => {
  const contextDisabled = React.useContext(DisabledContext);
  const {
    getPrefixCls,
    direction,
    requiredMark: contextRequiredMark,
    colon: contextColon,
    scrollToFirstError: contextScrollToFirstError,
    className: contextClassName,
    style: contextStyle,
    styles: contextStyles,
    classNames: contextClassNames,
    tooltip: contextTooltip,
    labelAlign: contextLabelAlign,
    labelWrap: contextLabelWrap,
    variant: contextVariant,
  } = useComponentConfig('form');

  const {
    prefixCls: customizePrefixCls,
    className,
    rootClassName,
    size,
    disabled = contextDisabled,
    form,
    children,
    colon,
    labelAlign,
    labelWrap,
    labelCol,
    wrapperCol,
    layout = 'horizontal',
    schema,
    scrollToFirstError = contextScrollToFirstError,
    requiredMark,
    onFinishFailed,
    name,
    style,
    feedbackIcons,
    variant,
    classNames,
    styles,
    tooltip,
    ...restFormProps
  } = props;

  const mergedSize = useSize(size);

  const contextValidateMessages = React.useContext(ValidateMessagesContext);

  if (process.env.NODE_ENV !== 'production') {
    useFormWarning({ name, labelAlign: labelAlign ?? contextLabelAlign });
  }

  const mergedRequiredMark = React.useMemo(() => {
    if (requiredMark !== undefined) {
      return requiredMark;
    }

    if (contextRequiredMark !== undefined) {
      return contextRequiredMark;
    }

    return true;
  }, [requiredMark, contextRequiredMark]);

  const mergedColon = colon ?? contextColon;

  const mergedLabelAlign = labelAlign ?? contextLabelAlign;

  const mergedLabelWrap = labelWrap ?? contextLabelWrap;

  const mergedVariant = variant ?? contextVariant;

  const mergedTooltip = { ...contextTooltip, ...tooltip };

  const prefixCls = getPrefixCls('form', customizePrefixCls);

  // Style
  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls, rootCls);

  // =========== Merged Props for Semantic ===========
  const mergedProps: FormProps = {
    ...props,
    size: mergedSize,
    disabled,
    layout,
    colon: mergedColon,
    requiredMark: mergedRequiredMark,
    labelAlign: mergedLabelAlign,
    labelWrap: mergedLabelWrap,
    variant: mergedVariant,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    FormSemanticAllType['classNames'],
    FormSemanticAllType['styles'],
    FormProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const formClassName = clsx(
    prefixCls,
    `${prefixCls}-${layout}`,
    {
      [`${prefixCls}-hide-required-mark`]: mergedRequiredMark === false, // todo: remove in next major version
      [`${prefixCls}-rtl`]: direction === 'rtl',
      [`${prefixCls}-large`]: mergedSize === 'large',
      [`${prefixCls}-small`]: mergedSize === 'small',
    },
    cssVarCls,
    rootCls,
    hashId,
    contextClassName,
    className,
    rootClassName,
    mergedClassNames.root,
  );

  const [wrapForm] = useForm(form);
  const { __INTERNAL__ } = wrapForm;
  __INTERNAL__.name = name;

  const formContextValue: FormContextProps = {
    name,
    labelAlign: mergedLabelAlign,
    labelCol,
    labelWrap: mergedLabelWrap,
    wrapperCol,
    layout,
    colon: mergedColon,
    requiredMark: mergedRequiredMark,
    itemRef: __INTERNAL__.itemRef,
    form: wrapForm,
    feedbackIcons,
    tooltip: mergedTooltip,
    classNames: mergedClassNames,
    styles: mergedStyles,
  };

  const nativeElementRef = React.useRef<FormRef>(null);
  React.useImperativeHandle(ref, () => ({
    ...wrapForm,
    nativeElement: nativeElementRef.current?.nativeElement,
  }));

  const onInternalFinishFailed = (errorInfo: ValidateErrorEntity) => {
    onFinishFailed?.(errorInfo);
    if (scrollToFirstError && errorInfo.errorFields.length) {
      const fieldName = getFirstErrorFieldName(wrapForm, errorInfo.errorFields);
      wrapForm.scrollToField(fieldName, {
        block: 'nearest',
        ...(isPlainObject(scrollToFirstError) ? scrollToFirstError : {}),
      });
    }
  };

  const { schemaValidation } = __INTERNAL__;
  if (schema && !schemaValidation) {
    throw new Error('[antd: Form] Use a form instance that supports schema validation.');
  }
  const providers = React.useContext(FormFinishContext);
  useLayoutEffect(() => {
    if (name && providers.length) {
      providers.forEach(({ forms }) => {
        forms[name] = wrapForm;
      });
      return () => {
        providers.forEach(({ forms }) => {
          delete forms[name];
        });
      };
    }
  }, [providers, name, wrapForm]);
  // Bind before ref callbacks and descendant layout effects can submit the form.
  React.useInsertionEffect(() => {
    schemaValidation?.configure(
      schema && {
        schema,
        onFinishFailed: onInternalFinishFailed,
        onFinish: (values) => {
          providers.forEach(({ forms, onFormFinish }) => {
            onFormFinish(name!, { forms: { ...forms }, values });
          });
          restFormProps.onFinish?.(values);
        },
      },
    );
  });
  React.useInsertionEffect(() => () => schemaValidation?.configure(), [schemaValidation]);
  useLayoutEffect(() => {
    if (!schema) {
      schemaValidation?.clear();
    }
  }, [schemaValidation, schema]);

  // Applying our own field snapshot again would invalidate the submission and erase schema errors.
  const { fields, onFieldsChange } = restFormProps;
  const emittedFields = React.useRef<FormProps['fields']>(undefined);
  const controlled = schema && fields && onFieldsChange;
  const echoed = controlled && isEqual(fields, emittedFields.current, true);
  let formChildren = children;
  if (isFunction(children)) {
    // Leave ordinary render props on rc-form's root subscription, including during reset.
    const renderChildren = () => (
      <Field shouldUpdate>{() => children(wrapForm.getFieldsValue(true), wrapForm)}</Field>
    );
    formChildren = schema ? renderChildren() : renderChildren;
  }

  return (
    <VariantContext.Provider value={mergedVariant}>
      <DisabledContextProvider disabled={disabled}>
        <SizeContext.Provider value={mergedSize}>
          <FormProvider
            {...{
              // This is not list in API, we pass with spread
              validateMessages: contextValidateMessages,
            }}
          >
            <FormContext.Provider value={formContextValue}>
              <NoFormStyle status>
                <FieldForm
                  id={name}
                  {...restFormProps}
                  fields={echoed ? undefined : fields}
                  onFieldsChange={
                    controlled
                      ? (changed, all) => {
                          emittedFields.current = all;
                          onFieldsChange(changed, all);
                        }
                      : onFieldsChange
                  }
                  name={name}
                  onFinishFailed={onInternalFinishFailed}
                  form={wrapForm}
                  ref={nativeElementRef}
                  style={mergedStyles?.root}
                  className={formClassName}
                >
                  {formChildren}
                </FieldForm>
              </NoFormStyle>
            </FormContext.Provider>
          </FormProvider>
        </SizeContext.Provider>
      </DisabledContextProvider>
    </VariantContext.Provider>
  );
};

const Form = React.forwardRef<FormRef, FormProps>(InternalForm) as (<Values = any>(
  props: FormProps<Values> & React.RefAttributes<FormRef<Values>>,
) => React.ReactElement) &
  Pick<React.FC, 'displayName'>;

if (process.env.NODE_ENV !== 'production') {
  Form.displayName = 'Form';
}

export { type FormInstance, List, useForm, useWatch };

export default Form;
