import * as React from 'react';
import type { BaseSliderProps } from '@rc-component/color-picker';
import { UnstableContext } from '@rc-component/slider';
import { useEvent } from '@rc-component/util';
import { clsx } from 'clsx';

import type { GetProp } from '../../_util/type';
import Slider from '../../slider';
import SliderInternalContext from '../../slider/Context';
import type { SliderInternalContextProps } from '../../slider/Context';
import { getGradientPercentColor } from '../util';

export interface GradientColorSliderProps extends Omit<
  BaseSliderProps,
  'value' | 'onChange' | 'onChangeComplete' | 'type'
> {
  value: number[];
  onChange?: (value: number[]) => void;
  onChangeComplete: (value: number[]) => void;
  range?: boolean;
  className?: string;
  activeIndex?: number;
  onActive?: (index: number) => void;
  type: BaseSliderProps['type'] | 'gradient';

  // Drag events
  onDragStart?: GetProp<typeof UnstableContext, 'onDragStart'>;
  onDragChange?: GetProp<typeof UnstableContext, 'onDragChange'>;
  onDragCancel?: VoidFunction;

  // Key event
  onKeyDelete?: (index: number) => void;
}

export const GradientColorSlider = (props: GradientColorSliderProps) => {
  const {
    prefixCls,
    colors,
    type,
    color,
    range = false,
    className,
    activeIndex,
    onActive,

    onDragStart,
    onDragChange,
    onDragCancel,
    onKeyDelete,
    onChangeComplete,

    ...restProps
  } = props;

  const sliderProps = {
    ...restProps,
    track: false,
  };

  // ========================== Background ==========================
  const linearCss = React.useMemo(() => {
    const colorsStr = colors.map((c) => `${c.color} ${c.percent}%`).join(', ');
    return `linear-gradient(90deg, ${colorsStr})`;
  }, [colors]);

  const pointColor = React.useMemo(() => {
    if (!color || !type) {
      return null;
    }

    if (type === 'alpha') {
      return color.toRgbString();
    }

    return `hsl(${color.toHsb().h}, 100%, 50%)`;
  }, [color, type]);

  // ======================= Context: Slider ========================
  const gradientPointerActiveRef = React.useRef(false);
  const touchCancelListenerRef = React.useRef<{
    target: HTMLElement;
    listener: EventListener;
  } | null>(null);
  const [sliderKey, setSliderKey] = React.useState(0);
  const clearTouchCancelListener = useEvent(() => {
    const saved = touchCancelListenerRef.current;
    if (saved) {
      saved.target.removeEventListener('touchcancel', saved.listener);
      touchCancelListenerRef.current = null;
    }
  });
  const cancelGradientDrag = useEvent(() => {
    clearTouchCancelListener();
    if (!gradientPointerActiveRef.current) {
      return;
    }
    gradientPointerActiveRef.current = false;
    onDragCancel?.();
    setSliderKey((key) => key + 1);
  });
  React.useEffect(() => clearTouchCancelListener, [clearTouchCancelListener]);
  const onInternalDragStart: GetProp<typeof UnstableContext, 'onDragStart'> = useEvent((info) => {
    clearTouchCancelListener();
    gradientPointerActiveRef.current = type === 'gradient';
    onDragStart?.(info);
  });

  const onInternalDragChange: GetProp<typeof UnstableContext, 'onDragChange'> = useEvent((info) => {
    if (type !== 'gradient' || gradientPointerActiveRef.current) {
      onDragChange?.(info);
    }
  });

  const unstableContext = React.useMemo(
    () => ({
      onDragStart: onInternalDragStart,
      onDragChange: onInternalDragChange,
    }),
    [],
  );

  const onInternalChangeComplete = (nextValues: number[]) => {
    clearTouchCancelListener();
    gradientPointerActiveRef.current = false;
    onChangeComplete(nextValues);
  };

  // ======================= Context: Render ========================
  const handleRender: GetProp<SliderInternalContextProps, 'handleRender'> = useEvent(
    (ori, info) => {
      const { onFocus, style, className: handleCls, onKeyDown, onKeyUp, onTouchStart } = ori.props;

      // Point Color
      const mergedStyle = { ...style };
      if (type === 'gradient') {
        mergedStyle.background = getGradientPercentColor(colors, info.value);
      }

      return React.cloneElement(ori, {
        onFocus: (e: React.FocusEvent<HTMLDivElement>) => {
          onActive?.(info.index);
          onFocus?.(e);
        },
        style: mergedStyle,
        className: clsx(handleCls, {
          [`${prefixCls}-slider-handle-active`]: activeIndex === info.index,
        }),
        onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
          if (gradientPointerActiveRef.current && (e.key === 'Delete' || e.key === 'Backspace')) {
            return;
          }
          if ((e.key === 'Delete' || e.key === 'Backspace') && onKeyDelete) {
            onKeyDelete(info.index);
          }

          onKeyDown?.(e);
        },
        onKeyUp: (e: React.KeyboardEvent<HTMLDivElement>) => {
          if (!gradientPointerActiveRef.current) {
            onKeyUp?.(e);
          }
        },
        onTouchStart: (e: React.TouchEvent<HTMLDivElement>) => {
          const target = e.currentTarget;
          onTouchStart?.(e);
          if (onTouchStart && gradientPointerActiveRef.current) {
            const listener = () => cancelGradientDrag();
            target.addEventListener('touchcancel', listener);
            touchCancelListenerRef.current = { target, listener };
          }
        },
      });
    },
  );

  const sliderContext: SliderInternalContextProps = React.useMemo(
    () => ({
      direction: 'ltr',
      handleRender,
    }),
    [],
  );

  // ============================ Render ============================
  return (
    <SliderInternalContext.Provider value={sliderContext}>
      <UnstableContext.Provider value={unstableContext}>
        <Slider
          key={sliderKey}
          {...sliderProps}
          onChangeComplete={onInternalChangeComplete}
          className={clsx(className, `${prefixCls}-slider`)}
          tooltip={{ open: false }}
          range={{
            editable: range,
            minCount: 2,
          }}
          styles={{
            rail: {
              background: linearCss,
            },
            handle: pointColor
              ? {
                  background: pointColor,
                }
              : {},
          }}
          classNames={{
            rail: `${prefixCls}-slider-rail`,
            handle: `${prefixCls}-slider-handle`,
          }}
        />
      </UnstableContext.Provider>
    </SliderInternalContext.Provider>
  );
};

const SingleColorSlider = (props: BaseSliderProps) => {
  const { value, onChange, onChangeComplete } = props;

  const singleOnChange = (v: number[]) => onChange(v[0]);
  const singleOnChangeComplete = (v: number[]) => onChangeComplete(v[0]);

  return (
    <GradientColorSlider
      {...props}
      value={[value]}
      onChange={singleOnChange}
      onChangeComplete={singleOnChangeComplete}
    />
  );
};

export default SingleColorSlider;
