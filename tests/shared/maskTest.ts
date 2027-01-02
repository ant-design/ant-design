import type { ReactElement } from 'react';

import type { MaskType } from '../../components/_util/hooks';
import { render } from '../utils';

const cases: [
  mask: MaskType | undefined,
  contextMask: MaskType | undefined,
  expected: 'hidden' | 'plain' | 'blurred',
][] = [
  [undefined, undefined, 'plain'],
  [undefined, true, 'plain'],
  [true, undefined, 'plain'],
  [undefined, false, 'hidden'],
  [false, true, 'hidden'],
  [true, false, 'plain'],
  [{ blur: true }, undefined, 'blurred'],
  [undefined, { blur: true }, 'blurred'],
  [{ enabled: true }, { blur: true }, 'blurred'],
  [{ enabled: false }, { blur: true }, 'hidden'],
  [{ enabled: true }, { blur: false }, 'plain'],
  [{ blur: true }, { enabled: false }, 'hidden'],
  [{ blur: false }, { enabled: true, blur: true }, 'plain'],
  [{ blur: true, enabled: false }, { enabled: true, blur: false }, 'hidden'],
];

// eslint-disable-next-line jest/no-export
export default function maskTest(
  prefixCls: string,
  renderComponent: (mask?: MaskType, contextMask?: MaskType) => ReactElement,
) {
  it.each(cases)(
    'mask=%j and ConfigProvider mask=%j yield a %s mask',
    (mask, contextMask, expected) => {
      const { baseElement } = render(renderComponent(mask, contextMask));
      expect(baseElement.querySelector('[role="dialog"]')).toBeInTheDocument();
      const element = baseElement.querySelector(`.${prefixCls}-mask`);
      if (expected === 'hidden') {
        expect(element).toBeNull();
      } else if (expected === 'blurred') {
        expect(element).toHaveClass(`${prefixCls}-mask-blur`);
      } else {
        expect(element).toBeInTheDocument();
        expect(element).not.toHaveClass(`${prefixCls}-mask-blur`);
      }
    },
  );
}
