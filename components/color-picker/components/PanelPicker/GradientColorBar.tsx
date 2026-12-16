import * as React from 'react';
import type { UnstableContext } from '@rc-component/slider';

import type { GetProp } from '../../../_util/type';
import { AggregationColor } from '../../color';
import type { GradientColor } from '../../color';
import type { PanelPickerContextProps } from '../../context';
import { genAlphaColor, getGradientPercentColor } from '../../util';
import { GradientColorSlider } from '../ColorSlider';

function sortColors(colors: { percent: number; color: string }[]) {
  return [...colors].sort((a, b) => a.percent - b.percent);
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

  // Record current colors
  const onDragStart: GetProp<typeof UnstableContext, 'onDragStart'> = ({
    rawValues,
    draggingIndex,
    draggingValue,
  }) => {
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
    onChange(new AggregationColor(sortColors(colorsRef.current)), true);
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

    onChange(new AggregationColor(nextColors), true);
  };

  // ============================== Key ===============================
  const onKeyDelete = (index: number) => {
    if (colorList.length <= 2) {
      return;
    }

    const nextColors = [...colorList];
    nextColors.splice(index, 1);

    if (activeIndex >= nextColors.length) {
      onActive(nextColors.length - 1);
    }

    const nextColor = new AggregationColor(nextColors);

    onChange(nextColor);
    onChangeComplete(nextColor);
  };

  // ============================= Change =============================
  const onInternalChangeComplete = (nextValues: number[]) => {
    onChangeComplete(new AggregationColor(colorList));

    // Reset `activeIndex` if out of range
    if (activeIndex >= nextValues.length) {
      onActive(nextValues.length - 1);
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
      onKeyDelete={onKeyDelete}
    />
  );
};

export default React.memo(GradientColorBar);
