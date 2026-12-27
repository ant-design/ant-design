// Proxy the dom ref with `{ nativeElement, otherFn }` type
// ref: https://github.com/ant-design/ant-design/discussions/45242

import { useImperativeHandle } from 'react';
import type { Ref } from 'react';

export const useProxyImperativeHandle = <
  NativeELementType extends HTMLElement,
  ReturnRefType extends { nativeElement: NativeELementType },
>(
  ref: Ref<any> | undefined,
  init: () => ReturnRefType,
) => {
  return useImperativeHandle(ref, () => {
    const refObj = init();
    const { nativeElement } = refObj;

    return new Proxy(nativeElement, {
      get(obj: any, prop: any) {
        if (Object.prototype.hasOwnProperty.call(refObj, prop)) {
          return Reflect.get(refObj, prop);
        }

        return Reflect.get(obj, prop);
      },
    });
  });
};
