import { isPlainObject } from '../../_util/is';
import { devUseWarning } from '../../_util/warning';
import type { MultipleObject } from '../index';

interface MultiplePropsInput {
  multiple?: boolean | MultipleObject;
  checkStrictly?: boolean;
  showCheckedStrategy?: unknown;
}

export default function useMultiple(props: MultiplePropsInput) {
  const { multiple, checkStrictly: topCheckStrictly } = props;

  const multipleObj = isPlainObject(multiple) ? (multiple as MultipleObject) : undefined;
  const mergedMultiple = !!multiple;
  const checkStrictly = multipleObj?.checkStrictly ?? topCheckStrictly;

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Cascader');

    warning(
      !(props.showCheckedStrategy !== undefined && mergedMultiple && checkStrictly),
      'usage',
      '`showCheckedStrategy` is ignored when `checkStrictly` is enabled.',
    );
  }

  return { mergedMultiple, checkStrictly };
}
