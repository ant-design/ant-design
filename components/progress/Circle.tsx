import * as React from 'react';
import type { ProgressProps as RcProgressProps } from '@rc-component/progress';
import { Circle as RCCircle } from '@rc-component/progress';
import { omit } from '@rc-component/util';
import { clsx } from 'clsx';

import { isPlainObject } from '../_util/is';
import { useComponentConfig } from '../config-provider/context';
import Tooltip from '../tooltip';
import type {
  GapPosition,
  ProgressGradient,
  ProgressProps,
  ProgressSemanticAllType,
} from './progress';
import { CircleRailColorVar } from './style';
import { getPercentage, getSize, getStrokeColor, validProgress } from './utils';

const CIRCLE_MIN_STROKE_WIDTH = 3;

const getMinPercent = (width: number): number => (CIRCLE_MIN_STROKE_WIDTH / width) * 100;

const OMIT_SEMANTIC_NAMES = ['root', 'body', 'indicator'] as const;

export interface CircleProps extends Omit<ProgressProps, 'classNames' | 'styles'> {
  prefixCls: string;
  children: React.ReactNode;
  progressStatus: string;
  strokeColor?: string | ProgressGradient;
  classNames: NonNullable<ProgressSemanticAllType['classNames']>;
  styles: NonNullable<ProgressSemanticAllType['styles']>;
}

const Circle: React.FC<CircleProps> = (props) => {
  const {
    prefixCls,
    classNames,
    styles,
    railColor,
    trailColor,
    strokeLinecap = 'round',
    gapPosition,
    gapPlacement,
    gapDegree,
    width: originWidth = 120,
    type,
    children,
    success,
    size = originWidth,
    steps,
  } = props;

  const { direction } = useComponentConfig('progress');

  // Stepped circles use the track class for the remaining steps too.
  const mergedRailColor =
    railColor ?? trailColor ?? (steps ? `var(${CircleRailColorVar})` : undefined);

  const [width, height] = getSize(size, 'circle');

  let { strokeWidth } = props;
  if (strokeWidth === undefined) {
    strokeWidth = Math.max(getMinPercent(width), 6);
  }

  const percent = validProgress(props.percent);
  const stepSuccessPercent = steps ? Math.min(percent, validProgress(success?.percent)) : 0;
  const circleStyle: React.CSSProperties = {
    width,
    height,
    fontSize: width * 0.15 + 6,
    display: stepSuccessPercent > 0 ? 'grid' : undefined,
  };

  const realGapDegree = React.useMemo<RcProgressProps['gapDegree']>(() => {
    // Support gapDeg = 0 when type = 'dashboard'
    if (gapDegree || gapDegree === 0) {
      return gapDegree;
    }
    if (type === 'dashboard') {
      return 75;
    }
    return undefined;
  }, [gapDegree, type]);

  const gapPos: GapPosition | undefined = React.useMemo(() => {
    const mergedPlacement =
      (gapPlacement ?? gapPosition) || (type === 'dashboard' && 'bottom') || undefined;
    const isRTL = direction === 'rtl';
    switch (mergedPlacement) {
      case 'start':
        return isRTL ? 'right' : 'left';
      case 'end':
        return isRTL ? 'left' : 'right';
      default:
        return mergedPlacement;
    }
  }, [direction, gapPlacement, gapPosition, type]);

  // using className to style stroke color
  const isGradient = isPlainObject<ProgressGradient>(props.strokeColor);
  const strokeColor = getStrokeColor({ success, strokeColor: props.strokeColor });

  const wrapperClassName = clsx(
    `${prefixCls}-body`,
    { [`${prefixCls}-circle-gradient`]: isGradient },
    classNames.body,
  );

  const circleProps = {
    steps,
    style: stepSuccessPercent > 0 ? { gridArea: '1 / 1' } : undefined,
    strokeWidth,
    railWidth: strokeWidth,
    strokeLinecap,
    prefixCls,
    gapDegree: realGapDegree,
    gapPosition: gapPos,
    classNames: omit(classNames, OMIT_SEMANTIC_NAMES),
    styles: omit(styles, OMIT_SEMANTIC_NAMES),
  };

  const smallCircle = width <= 20;
  const node = (
    <div className={wrapperClassName} style={{ ...circleStyle, ...styles.body }}>
      <RCCircle
        {...circleProps}
        percent={steps ? percent : getPercentage(props)}
        strokeColor={steps ? strokeColor[1] : strokeColor}
        railColor={mergedRailColor}
      />
      {/* RCCircle supports one active color per stepped circle. */}
      {stepSuccessPercent > 0 && (
        <RCCircle
          {...circleProps}
          percent={stepSuccessPercent}
          strokeColor={strokeColor[0]}
          railColor="transparent"
        />
      )}
      {!smallCircle && children}
    </div>
  );

  if (smallCircle) {
    return <Tooltip title={children}>{node}</Tooltip>;
  }

  return node;
};

export default Circle;
