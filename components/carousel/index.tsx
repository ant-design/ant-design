import * as React from 'react';
import type { Settings } from '@ant-design/react-slick';
import SlickCarousel from '@ant-design/react-slick';
import { toArray } from '@rc-component/util';
import { clsx } from 'clsx';

import { isPlainObject } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import { useLocale } from '../locale';
import defaultLocale from '../locale/en_US';
import useStyle, { DotDuration } from './style';

export type CarouselEffect = 'scrollx' | 'fade';

export type DotPlacement = 'top' | 'bottom' | 'start' | 'end';

// Carousel
export interface CarouselProps
  extends Omit<Settings, 'dots' | 'dotsClass' | 'autoplay' | 'verticalSwiping'> {
  effect?: CarouselEffect;
  style?: React.CSSProperties;
  prefixCls?: string;
  rootClassName?: string;
  id?: string;
  slickGoTo?: number;
  /** @deprecated Please use `dotPlacement` instead  */
  dotPosition?: DotPlacement | 'left' | 'right';
  dotPlacement?: DotPlacement;
  children?: React.ReactNode;
  dots?: boolean | { className?: string };
  waitForAnimate?: boolean;
  autoplay?: boolean | { dotDuration?: boolean };
}
export interface CarouselRef {
  nativeElement: HTMLDivElement;
  goTo: (slide: number, dontAnimate?: boolean) => void;
  next: () => void;
  prev: () => void;
  autoPlay: (playType?: 'update' | 'leave' | 'blur') => void;
  innerSlider: any;
}

const dotsClass = 'slick-dots';

interface ArrowType extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  currentSlide?: number;
  slideCount?: number;
}

const ArrowButton: React.FC<ArrowType> = ({ currentSlide, slideCount, ...rest }) => (
  <button type="button" {...rest} />
);

const Carousel = React.forwardRef<CarouselRef, CarouselProps>((props, ref) => {
  const {
    dots = true,
    arrows = false,
    prevArrow,
    nextArrow,
    draggable = false,
    waitForAnimate = false,
    dotPosition,
    dotPlacement,
    vertical,
    rootClassName,
    className: customClassName,
    style,
    id,
    autoplay = false,
    autoplaySpeed = 3000,
    rtl,
    ...otherProps
  } = props;

  const mergedDotPlacement = React.useMemo(() => {
    const placement: DotPlacement | 'left' | 'right' = dotPlacement ?? dotPosition ?? 'bottom';
    switch (placement) {
      case 'left':
        return 'start';
      case 'right':
        return 'end';
      default:
        return placement;
    }
  }, [dotPosition, dotPlacement]);

  const mergedVertical =
    vertical ?? (mergedDotPlacement === 'start' || mergedDotPlacement === 'end');

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
  } = useComponentConfig('carousel');
  const [contextLocale] = useLocale('Carousel', defaultLocale.Carousel);
  const slickRef = React.useRef<any>(null);
  const nativeElementRef = React.useRef<HTMLDivElement>(null);
  const explicitNavigationCountRef = React.useRef(0);

  const goTo = (slide: number, dontAnimate = false) => {
    explicitNavigationCountRef.current += 1;
    slickRef.current?.innerSlider?.slickGoTo(slide, dontAnimate);
  };

  const prev = () => {
    explicitNavigationCountRef.current += 1;
    slickRef.current?.innerSlider?.slickPrev();
  };

  const next = () => {
    explicitNavigationCountRef.current += 1;
    slickRef.current?.innerSlider?.slickNext();
  };

  React.useImperativeHandle(
    ref,
    () => ({
      goTo,
      autoPlay: slickRef.current.innerSlider.autoPlay,
      innerSlider: slickRef.current.innerSlider,
      prev,
      next,
      nativeElement: nativeElementRef.current!,
    }),
    [slickRef.current],
  );
  const { children, initialSlide = 0 } = props;
  const childNodes: React.ReactNode[] = toArray(children);
  const count = childNodes.length;
  const isRTL = (rtl ?? direction === 'rtl') && !mergedVertical;

  const prevStateRef = React.useRef({
    count,
    initialSlide,
    isRTL,
    navigationCount: explicitNavigationCountRef.current,
    mounted: false,
  });
  const explicitNavigationCount = explicitNavigationCountRef.current;

  React.useEffect(() => {
    const prevState = prevStateRef.current;
    const currentNavigationCount = explicitNavigationCountRef.current;
    prevStateRef.current = {
      count,
      initialSlide,
      isRTL,
      navigationCount: currentNavigationCount,
      mounted: true,
    };

    const isInitialOrPropChange =
      !prevState.mounted || prevState.initialSlide !== initialSlide || prevState.isRTL !== isRTL;
    const shouldSync =
      isInitialOrPropChange ||
      // Slides can arrive asynchronously after mount; in LTR, slick
      // already applies `initialSlide`, and syncing here would override
      // an explicit navigation from a parent layout effect.
      (isRTL && prevState.count === 0 && count > 0);
    const hasExplicitNavigation =
      // Explicit navigation made after this render, e.g. from a layout effect.
      explicitNavigationCount !== currentNavigationCount ||
      // Explicit navigation made before this render, while waiting for slides.
      (!isInitialOrPropChange && prevState.navigationCount !== currentNavigationCount);

    if (
      count > 0 &&
      shouldSync &&
      !hasExplicitNavigation &&
      // A responsive `unslick` breakpoint unmounts the inner slider.
      slickRef.current?.innerSlider
    ) {
      const newIndex = isRTL ? count - initialSlide - 1 : initialSlide;
      slickRef.current.innerSlider.slickGoTo(newIndex, false);
    }
  }, [count, initialSlide, isRTL]);

  // ========================== Warn ==========================
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Carousel');

    warning.deprecated(!dotPosition, 'dotPosition', 'dotPlacement');
  }

  const newProps = {
    vertical: mergedVertical,
    className: clsx(customClassName, contextClassName),
    style: { ...contextStyle, ...style },
    autoplay: !!autoplay,
    ...otherProps,
  };

  if (newProps.effect === 'fade') {
    newProps.fade = true;
  }

  const prefixCls = getPrefixCls('carousel', newProps.prefixCls);

  const enableDots = !!dots;
  const dsClass = clsx(
    dotsClass,
    `${dotsClass}-${mergedDotPlacement}`,
    typeof dots === 'boolean' ? false : dots?.className,
  );

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const className = clsx(
    prefixCls,
    {
      [`${prefixCls}-rtl`]: isRTL,
      [`${prefixCls}-vertical`]: newProps.vertical,
    },
    hashId,
    cssVarCls,
    rootClassName,
  );

  const mergedShowDuration = autoplay && (isPlainObject(autoplay) ? autoplay.dotDuration : false);

  const dotDurationStyle: React.CSSProperties = mergedShowDuration
    ? { [DotDuration]: `${autoplaySpeed}ms` }
    : {};

  return (
    <div ref={nativeElementRef} className={className} id={id} style={dotDurationStyle}>
      <SlickCarousel
        ref={slickRef}
        {...newProps}
        dots={enableDots}
        dotsClass={dsClass}
        arrows={arrows}
        prevArrow={
          prevArrow ?? (
            <ArrowButton aria-label={isRTL ? contextLocale.nextSlide : contextLocale.prevSlide} />
          )
        }
        nextArrow={
          nextArrow ?? (
            <ArrowButton aria-label={isRTL ? contextLocale.prevSlide : contextLocale.nextSlide} />
          )
        }
        draggable={draggable}
        verticalSwiping={mergedVertical}
        autoplaySpeed={autoplaySpeed}
        waitForAnimate={waitForAnimate}
        rtl={isRTL}
      />
    </div>
  );
});

if (process.env.NODE_ENV !== 'production') {
  Carousel.displayName = 'Carousel';
}

export default Carousel;
