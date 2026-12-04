import * as React from 'react';
import type { FormInstance as RcFormInstance } from '@rc-component/form';
import { useForm as useRcForm } from '@rc-component/form';
import scrollIntoView from 'scroll-into-view-if-needed';

import { isFunction } from '../../_util/is';
import type { InternalNamePath, NamePath, ScrollOptions } from '../interface';
import { getFieldId, toArray } from '../util';
import scrollInFrame from './scrollInFrame';

export interface FormInstance<Values = any> extends RcFormInstance<Values> {
  scrollToField: (name: NamePath, options?: ScrollOptions) => void;
  focusField: (name: NamePath) => void;
  /** @internal: This is an internal usage. Do not use in your prod */
  __INTERNAL__: {
    /** No! Do not use this in your code! */
    name?: string;
    nativeElement?: HTMLElement;
    /** No! Do not use this in your code! */
    itemRef: (name: InternalNamePath) => (node: React.ReactElement) => void;
  };
  getFieldInstance: (name: NamePath) => any;
}

export function toNamePathStr(name: NamePath) {
  const namePath = toArray(name);
  return namePath.join('_');
}

// Not `instanceof HTMLElement`, which fails for nodes from another realm (e.g. an iframe)
const isElement = (node: any): node is HTMLElement =>
  !!node && typeof node === 'object' && node.nodeType === Node.ELEMENT_NODE;

/** Resolve field refs and look up ref-less controls in the form's document. */
function getFieldDOMNode(name: NamePath, wrapForm: FormInstance) {
  const field = wrapForm.getFieldInstance(name);

  if (isElement(field?.nativeElement)) {
    return field.nativeElement;
  }
  if (isElement(field)) {
    return field;
  }

  const fieldId = getFieldId(toArray(name), wrapForm.__INTERNAL__.name);
  if (fieldId) {
    const ownerDocument = wrapForm.__INTERNAL__.nativeElement?.ownerDocument ?? document;
    return ownerDocument.getElementById(fieldId);
  }
}

export default function useForm<Values = any>(form?: FormInstance<Values>): [FormInstance<Values>] {
  const [rcForm] = useRcForm();
  const itemsRef = React.useRef<Record<string, React.ReactElement>>({});

  const wrapForm: FormInstance<Values> = React.useMemo(
    () =>
      form ?? {
        ...rcForm,
        __INTERNAL__: {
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
            const scrollOptions: ScrollOptions = {
              scrollMode: 'if-needed',
              block: 'nearest',
              ...restOpt,
            };
            const nodeWindow = node.ownerDocument?.defaultView;

            // The existing helper checks connectivity against the global document.
            if (nodeWindow && nodeWindow !== window) {
              if (node.isConnected) {
                scrollInFrame(node, nodeWindow, scrollOptions);
              }
            } else {
              scrollIntoView(node, scrollOptions as any);
            }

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
    [form, rcForm],
  );

  return [wrapForm];
}
