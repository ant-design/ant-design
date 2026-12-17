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
const VIEW_BOX_SIZE = 100;
const HALF_VIEW_BOX_SIZE = VIEW_BOX_SIZE / 2;
const STEP_TRANSITION =
  'stroke-dashoffset .3s ease 0s, stroke-dasharray .3s ease 0s, stroke .3s, stroke-width .06s ease .3s, opacity .3s ease 0s';

const GAP_POSITION_DEGREE: Record<GapPosition, number> = {
  bottom: 0,
  top: 180,
  left: 90,
  right: -90,
};

const getMinPercent = (width: number): number => (CIRCLE_MIN_STROKE_WIDTH / width) * 100;

const OMIT_SEMANTIC_NAMES = ['root', 'body', 'indicator'] as const;

interface SteppedCircleProps {
  prefixCls: string;
  stepCount: number;
  stepGap: number;
  percent: number;
  successPercent: number;
  strokeWidth: number;
  gapDegree?: number;
  gapPosition?: GapPosition;
  successColor?: string;
  activeColor?: string;
  railColor?: string;
  classNames?: RcProgressProps['classNames'];
  styles?: RcProgressProps['styles'];
}

// Render each step once with its final color because @rc-component/progress
// currently only uses the first segment when `steps` is set.
const SteppedCircle: React.FC<SteppedCircleProps> = ({
  prefixCls,
  stepCount,
  stepGap,
  percent,
  successPercent,
  strokeWidth,
  gapDegree = 0,
  gapPosition = 'bottom',
  successColor,
  activeColor,
  railColor,
  classNames,
  styles,
}) => {
  const radius = HALF_VIEW_BOX_SIZE - strokeWidth / 2;
  const perimeter = Math.PI * 2 * radius;
  const rotateDeg = gapDegree > 0 ? 90 + gapDegree / 2 : -90;
  const perimeterWithoutGap = perimeter * ((360 - gapDegree) / 360);
  const positionDeg = gapDegree === 0 ? 0 : (GAP_POSITION_DEGREE[gapPosition] ?? 0);

  const activeSteps = Math.round(stepCount * (percent / 100));
  const successSteps = Math.round(stepCount * (successPercent / 100));
  const stepPtg = 100 / stepCount;
  const strokeDashoffset = ((100 - stepPtg) / 100) * perimeterWithoutGap + stepGap;

  let stackPtg = 0;

  return (
    <svg
      className={clsx(`${prefixCls}-circle`, classNames?.root)}
      viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
      style={styles?.root}
      role="presentation"
    >
      {Array.from({ length: stepCount }, (_, index) => {
        const offsetDeg = (stackPtg / 100) * 360 * ((360 - gapDegree) / 360);
        stackPtg +=
          perimeterWithoutGap > 0
            ? ((perimeterWithoutGap - strokeDashoffset + stepGap) * 100) / perimeterWithoutGap
            : stepPtg;

        let color: string | undefined;
        if (index < successSteps) {
          color = successColor;
        } else if (index < activeSteps) {
          color = activeColor;
        } else {
          color = railColor;
        }

        const stepStyle: React.CSSProperties = {
          stroke: color,
          strokeDasharray: `${perimeterWithoutGap}px ${perimeter}`,
          strokeDashoffset,
          transform: `rotate(${rotateDeg + offsetDeg + positionDeg}deg)`,
          transformOrigin: `${HALF_VIEW_BOX_SIZE}px ${HALF_VIEW_BOX_SIZE}px`,
          transition: STEP_TRANSITION,
          fillOpacity: 0,
        };

        return (
          <circle
            key={index}
            className={clsx(`${prefixCls}-circle-path`, classNames?.track)}
            r={radius}
            cx={HALF_VIEW_BOX_SIZE}
            cy={HALF_VIEW_BOX_SIZE}
            strokeWidth={strokeWidth}
            opacity={1}
            style={{
              ...stepStyle,
              ...styles?.track,
            }}
          />
        );
      })}
    </svg>
  );
};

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

  const { count: stepCount, gap: stepGap = 2 } = isPlainObject(steps)
    ? steps
    : { count: steps ?? 0, gap: 2 };
  const hasSteps = stepCount > 0;

  // Stepped circles use the track class for the remaining steps too.
  const mergedRailColor =
    railColor ?? trailColor ?? (hasSteps ? `var(${CircleRailColorVar})` : undefined);

  const [width, height] = getSize(size, 'circle');

  let { strokeWidth } = props;
  if (strokeWidth === undefined) {
    strokeWidth = Math.max(getMinPercent(width), 6);
  }

  const percent = validProgress(props.percent);
  const stepSuccessPercent = hasSteps ? Math.min(percent, validProgress(success?.percent)) : 0;
  const circleStyle: React.CSSProperties = {
    width,
    height,
    fontSize: width * 0.15 + 6,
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

  const circleClassNames = omit(classNames, OMIT_SEMANTIC_NAMES);
  const circleStyles = omit(styles, OMIT_SEMANTIC_NAMES);

  const smallCircle = width <= 20;
  const node = (
    <div className={wrapperClassName} style={{ ...circleStyle, ...styles.body }}>
      {stepSuccessPercent > 0 ? (
        <SteppedCircle
          prefixCls={prefixCls}
          stepCount={stepCount}
          stepGap={stepGap}
          percent={percent}
          successPercent={stepSuccessPercent}
          strokeWidth={strokeWidth}
          gapDegree={realGapDegree}
          gapPosition={gapPos}
          successColor={typeof strokeColor[0] === 'string' ? strokeColor[0] : undefined}
          activeColor={typeof strokeColor[1] === 'string' ? strokeColor[1] : undefined}
          railColor={mergedRailColor}
          classNames={circleClassNames}
          styles={circleStyles}
        />
      ) : (
        <RCCircle
          steps={steps}
          percent={hasSteps ? percent : getPercentage(props)}
          strokeWidth={strokeWidth}
          railWidth={strokeWidth}
          strokeColor={hasSteps ? strokeColor[1] : strokeColor}
          strokeLinecap={strokeLinecap}
          railColor={mergedRailColor}
          prefixCls={prefixCls}
          gapDegree={realGapDegree}
          gapPosition={gapPos}
          classNames={circleClassNames}
          styles={circleStyles}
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
