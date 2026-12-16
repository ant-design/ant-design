import * as React from 'react';
import type { UnstableContext } from '@rc-component/slider';
import { useLayoutEffect } from '@rc-component/util';

import type { GetProp } from '../../../_util/type';
import { AggregationColor } from '../../color';
import type { GradientColor } from '../../color';
import type { PanelPickerContextProps } from '../../context';
import { genAlphaColor, getGradientPercentColor } from '../../util';
import { GradientColorSlider } from '../ColorSlider';

function sortColors(colors: { percent: number; color: string }[]) {
  return [...colors].sort((a, b) => a.percent - b.percent);
}

function isSameColor(left: AggregationColor, right: AggregationColor) {
  return left.cleared === right.cleared && left.toCssString() === right.toCssString();
}

export interface GradientColorBarProps extends PanelPickerContextProps {
  colors: GradientColor;
}

/**
 * GradientColorBar will auto show when the mode is `gradient`.
 */
const GradientColorBar = (props: GradientColorBarProps) => {
  const {
    prefixCls,
    mode,
    onChange,
    onChangeComplete,
    onActive,
    activeIndex,
    onGradientDragging,
    value,
    colors,
  } = props;

  const isGradient = mode === 'gradient';

  // ============================= Colors =============================
  const colorList = React.useMemo(
    () =>
      colors.map((info) => ({
        percent: info.percent,
        color: info.color.toRgbString(),
      })),
    [colors],
  );

  const values = React.useMemo(() => colorList.map((info) => info.percent), [colorList]);

  // ============================== Drag ==============================
  const colorsRef = React.useRef(colorList);
  const pendingColorRef = React.useRef<{
    color: AggregationColor | null;
    values: AggregationColor[];
    invalidated: boolean;
  } | null>(null);

  const startInteraction = () => {
    pendingColorRef.current = {
      color: null,
      values: [new AggregationColor(value)],
      invalidated: false,
    };
  };

  const triggerChange = (nextColor: AggregationColor, fromDrag?: boolean) => {
    const pending = pendingColorRef.current;
    if (pending && !pending.invalidated) {
      if (!pending.values.some((knownColor) => isSameColor(knownColor, nextColor))) {
        pending.values.push(new AggregationColor(nextColor));
      }
      pending.color = nextColor;
    }
    onChange(nextColor, fromDrag);
  };

  useLayoutEffect(() => {
    const pending = pendingColorRef.current;
    if (
      pending &&
      !pending.invalidated &&
      !pending.values.some((knownColor) => isSameColor(knownColor, value))
    ) {
      pendingColorRef.current = { color: null, values: [], invalidated: true };
    }
  }, [value]);

  const triggerComplete = () => {
    const pending = pendingColorRef.current;
    const nextColor =
      pending &&
      !pending.invalidated &&
      pending.color &&
      pending.values.some((knownColor) => isSameColor(knownColor, value))
        ? pending.color
        : new AggregationColor(value);
    pendingColorRef.current = null;
    onChangeComplete(nextColor);
    return nextColor;
  };

  // Record current colors
  const onDragStart: GetProp<typeof UnstableContext, 'onDragStart'> = ({
    rawValues,
    draggingIndex,
    draggingValue,
  }) => {
    startInteraction();
    const dragColors = value.cleared
      ? colorList.map((info) => ({
          ...info,
          color: genAlphaColor(new AggregationColor(info.color)).toRgbString(),
        }))
      : colorList;

    if (rawValues.length > dragColors.length) {
      // Add new node
      const newPointColor = getGradientPercentColor(dragColors, draggingValue);
      const nextColors = [...dragColors];
      nextColors.splice(draggingIndex, 0, {
        percent: draggingValue,
        color: newPointColor,
      });

      colorsRef.current = nextColors;
    } else {
      colorsRef.current = dragColors;
    }

    onGradientDragging(true);
    triggerChange(new AggregationColor(sortColors(colorsRef.current)), true);
  };

  // Adjust color when dragging
  const onDragChange: GetProp<typeof UnstableContext, 'onDragChange'> = ({
    deleteIndex,
    draggingIndex,
    draggingValue,
  }) => {
    let nextColors = [...colorsRef.current];

    if (deleteIndex !== -1) {
      nextColors.splice(deleteIndex, 1);
    } else {
      nextColors[draggingIndex] = {
        ...nextColors[draggingIndex],
        percent: draggingValue,
      };

      nextColors = sortColors(nextColors);
    }

    triggerChange(new AggregationColor(nextColors), true);
  };

  // ============================== Key ===============================
  const onKeyDelete = (index: number) => {
    if (colorList.length <= 2) {
      return;
    }

    startInteraction();
    const nextColors = [...colorList];
    nextColors.splice(index, 1);

    if (activeIndex >= nextColors.length) {
      onActive(nextColors.length - 1);
    }

    const nextColor = new AggregationColor(nextColors);

    triggerChange(nextColor);
    triggerComplete();
  };

  // ============================= Change =============================
  const onInternalChangeComplete = () => {
    const nextColor = triggerComplete();
    const colorCount = nextColor.cleared ? 2 : nextColor.getColors().length;

    // Reset `activeIndex` if out of range
    if (activeIndex >= colorCount) {
      onActive(colorCount - 1);
    }

    onGradientDragging(false);
  };

  const onDragCancel = () => {
    pendingColorRef.current = null;
    if (activeIndex >= colors.length) {
      onActive(colors.length - 1);
    }
    onGradientDragging(false);
  };

  // ============================= Render =============================
  if (!isGradient) {
    return null;
  }

  return (
    <GradientColorSlider
      min={0}
      max={100}
      prefixCls={prefixCls}
      className={`${prefixCls}-gradient-slider`}
      colors={colorList}
      color={null!}
      value={values}
      range
      onChangeComplete={onInternalChangeComplete}
      disabled={false}
      type="gradient"
      // Active
      activeIndex={activeIndex}
      onActive={onActive}
      // Drag
      onDragStart={onDragStart}
      onDragChange={onDragChange}
      onDragCancel={onDragCancel}
      onKeyDelete={onKeyDelete}
    />
  );
};

export default React.memo(GradientColorBar);
