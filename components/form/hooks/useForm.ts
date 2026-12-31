import * as React from 'react';
import type { FormInstance as RcFormInstance, ValidateErrorEntity } from '@rc-component/form';
import { useForm as useRcForm } from '@rc-component/form';
import { getDOM, isVisible } from '@rc-component/util';
import scrollIntoView from 'scroll-into-view-if-needed';

import { isFunction } from '../../_util/is';
import type { InternalNamePath, NamePath, ScrollOptions } from '../interface';
import { getFieldId, toArray, toNamePathStr } from '../util';
import createSchemaValidation from './schemaValidation';

export { toNamePathStr };

export interface FormInstance<Values = any> extends RcFormInstance<Values> {
  scrollToField: (name: NamePath, options?: ScrollOptions) => void;
  focusField: (name: NamePath) => void;
  /** @internal: This is an internal usage. Do not use in your prod */
  __INTERNAL__: {
    schemaValidation: ReturnType<typeof createSchemaValidation>;
    /** No! Do not use this in your code! */
    name?: string;
    /** No! Do not use this in your code! */
    itemRef: (name: InternalNamePath) => (node: React.ReactElement) => void;
  };
  getFieldInstance: (name: NamePath) => any;
}

function getFieldDOMNode(name: NamePath, wrapForm: FormInstance) {
  const field = wrapForm.getFieldInstance(name);
  const fieldDom = getDOM(field);

  if (fieldDom) {
    return fieldDom;
  }

  const fieldId = getFieldId(toArray(name), wrapForm.__INTERNAL__.name);
  if (fieldId) {
    return document.getElementById(fieldId);
  }
}

export function getFirstErrorFieldName(
  form: FormInstance,
  errorFields: ValidateErrorEntity['errorFields'],
) {
  let first = errorFields[0];
  if (errorFields.length === 1) {
    return first.name;
  }

  // Dynamic fields can be registered in a different order from their DOM nodes.
  let firstNode: Element | undefined;
  let firstVisible = false;
  for (const field of errorFields) {
    const node = getFieldDOMNode(field.name, form);
    if (!node?.isConnected) {
      continue;
    }

    // Keep DOM order as a fallback when every invalid field is hidden.
    const visible =
      node.checkVisibility?.({ visibilityProperty: true }) ??
      (isVisible(node) && getComputedStyle(node).visibility === 'visible');
    const position = firstNode?.compareDocumentPosition(node) ?? 0;
    const comesBefore =
      !(position & Node.DOCUMENT_POSITION_DISCONNECTED) &&
      !!(position & Node.DOCUMENT_POSITION_PRECEDING);
    if (!firstNode || (visible === firstVisible ? comesBefore : visible)) {
      first = field;
      firstNode = node;
      firstVisible = visible;
    }
  }
  return first.name;
}

export default function useForm<Values = any>(form?: FormInstance<Values>): [FormInstance<Values>] {
  const [rcForm] = useRcForm();
  const schemaValidation = React.useMemo(
    () => form?.__INTERNAL__.schemaValidation ?? createSchemaValidation(rcForm),
    [form, rcForm],
  );
  const itemsRef = React.useRef<Record<string, React.ReactElement>>({});

  const wrapForm: FormInstance<Values> = React.useMemo(
    () =>
      form ?? {
        ...rcForm,
        validateFields: schemaValidation.validateFields,
        submit: schemaValidation.submit,
        __INTERNAL__: {
          schemaValidation,
          itemRef: (name: InternalNamePath) => (node: React.ReactElement) => {
            const namePathStr = toNamePathStr(name);
            if (node) {
              itemsRef.current[namePathStr] = node;
            } else {
              delete itemsRef.current[namePathStr];
            }
          },
        },
        scrollToField: (name: NamePath, options: ScrollOptions = {}) => {
          const { focus, ...restOpt } = options;
          const node = getFieldDOMNode(name, wrapForm);

          if (node) {
            scrollIntoView(node, {
              scrollMode: 'if-needed',
              block: 'nearest',
              ...restOpt,
            } as any);

            // Focus if scroll success
            if (focus) {
              wrapForm.focusField(name);
            }
          }
        },
        focusField: (name: NamePath) => {
          const itemRef = wrapForm.getFieldInstance(name);
          if (isFunction(itemRef?.focus)) {
            itemRef.focus();
          } else {
            getFieldDOMNode(name, wrapForm)?.focus?.();
          }
        },
        getFieldInstance: (name: NamePath) => {
          const namePathStr = toNamePathStr(name);
          return itemsRef.current[namePathStr];
        },
      },
    [form, rcForm, schemaValidation],
  );

  return [wrapForm];
}
