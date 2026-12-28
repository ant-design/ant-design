import * as React from 'react';
import { clsx } from 'clsx';

import type { ProgressProps, ProgressSemanticAllType } from './progress';
import { getSize } from './utils';

interface ProgressStepsProps extends Omit<ProgressProps, 'classNames' | 'styles'> {
  steps: number;
  strokeColor?: string | string[];
  railColor?: string;
  /** @deprecated Please use `railColor` instead */
  trailColor?: string;
  classNames: NonNullable<ProgressSemanticAllType['classNames']>;
  styles: NonNullable<ProgressSemanticAllType['styles']>;
}

const Steps: React.FC<ProgressStepsProps> = (props) => {
  const {
    classNames,
    styles,
    size,
    steps,
    rounding: customRounding = Math.round,
    percent = 0,
    strokeWidth = 8,
    strokeColor,
    railColor,
    trailColor,
    prefixCls,
    children,
  } = props;
  // For integer percentages, multiply before dividing to avoid `percent / 100` precision loss
  // (e.g. 50 * (29/100) = 14.499... rounds to 14 instead of 15). For non-integer percentages,
  // keep the original order to preserve existing rounding behaviour.
  const current = Number.isInteger(percent)
    ? customRounding((steps * percent) / 100)
    : customRounding(steps * (percent / 100));
  const stepWidth = size === 'small' ? 2 : 14;
  const mergedSize = size ?? [stepWidth, strokeWidth];
  const [width, height] = getSize(mergedSize, 'step', { steps, strokeWidth });
  const unitWidth = width / steps;
  const styledSteps = Array.from<React.ReactNode>({ length: steps });

  const mergedRailColor = railColor ?? trailColor;

  for (let i = 0; i < steps; i++) {
    const color = Array.isArray(strokeColor) ? strokeColor[i] : strokeColor;
    styledSteps[i] = (
      <div
        key={i}
        className={clsx(
          `${prefixCls}-steps-item`,
          { [`${prefixCls}-steps-item-active`]: i <= current - 1 },
          classNames.track,
        )}
        style={{
          backgroundColor: i <= current - 1 ? color : mergedRailColor,
          width: unitWidth,
          height,
          ...styles.track,
        }}
      />
    );
  }
  return (
    <div className={clsx(`${prefixCls}-steps-body`, classNames.body)} style={styles.body}>
      {styledSteps}
      {children}
    </div>
  );
};

export default Steps;
