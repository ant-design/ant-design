import React from 'react';
import RCTour from '@rc-component/tour';
import type { TourProps as RcTourProps } from '@rc-component/tour';
import { clsx } from 'clsx';

import { useZIndex } from '../_util/hooks';
import {
  resolveStyleOrClass,
  useMergeSemantic,
  useSemanticRootStyle,
} from '../_util/hooks/useMergeSemantic';
import getPlacements from '../_util/placements';
import ZIndexContext from '../_util/zindexContext';
import { useComponentConfig } from '../config-provider/context';
import { useToken } from '../theme/internal';
import type { TourProps, TourSemanticAllType, TourStepProps } from './interface';
import TourPanel from './panelRender';
import PurePanel from './PurePanel';
import useStyle from './style';

export type { TourProps, TourStepProps };

const Tour: React.FC<TourProps> & { _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel } = (
  props,
) => {
  const {
    prefixCls: customizePrefixCls,
    type,
    rootClassName,
    indicatorsRender,
    actionsRender,
    steps,
    closeIcon,
    keyboard = true,
    classNames,
    styles,
    className,
    style,
    getPopupContainer,
    ...restProps
  } = props;

  const {
    getPrefixCls,
    direction,
    getPopupContainer: getContextPopupContainer,
    closeIcon: contextCloseIcon,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('tour');

  const prefixCls = getPrefixCls('tour', customizePrefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls);
  const [, token] = useToken();

  const mergedSteps = React.useMemo<TourProps['steps']>(
    () =>
      steps?.map((step) => ({
        ...step,
        className: clsx(step.className, {
          [`${prefixCls}-primary`]: (step.type ?? type) === 'primary',
        }),
      })),
    [prefixCls, steps, type],
  );

  // =========== Merged Props for Semantic ===========
  const mergedProps: TourProps = {
    ...props,
    steps: mergedSteps,
  };

  const resolvedContextStyles = resolveStyleOrClass<TourSemanticAllType['styles'] | undefined>(
    contextStyles,
    { props: mergedProps },
  );
  const contextStylesRootMask = useSemanticRootStyle(resolvedContextStyles?.root, 'mask');
  const contextStyleMask = useSemanticRootStyle(contextStyle, 'mask');
  const resolvedStyles = resolveStyleOrClass<TourSemanticAllType['styles'] | undefined>(styles, {
    props: mergedProps,
  });
  const stylesRootMask = useSemanticRootStyle(resolvedStyles?.root, 'mask');
  const styleMask = useSemanticRootStyle(style, 'mask');

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    TourSemanticAllType['classNames'],
    TourSemanticAllType['styles'],
    TourProps
  >(
    [contextClassNames, classNames],
    [contextStylesRootMask, contextStyles, contextStyleMask, stylesRootMask, styles, styleMask],
    {
      props: mergedProps,
    },
  );

  const builtinPlacements: TourProps['builtinPlacements'] = (config) =>
    getPlacements({
      arrowPointAtCenter: config?.arrowPointAtCenter ?? true,
      autoAdjustOverflow: true,
      offset: token.marginXXS,
      arrowWidth: token.sizePopupArrow,
      borderRadius: token.borderRadius,
    });

  const mergedRootClassName = clsx(
    { [`${prefixCls}-rtl`]: direction === 'rtl' },
    hashId,
    cssVarCls,
    rootClassName,
    contextClassName,
    mergedClassNames.root,
    className,
  );

  const mergedRenderPanel: RcTourProps['renderPanel'] = (stepProps, stepCurrent) => (
    <TourPanel
      styles={mergedStyles}
      classNames={mergedClassNames}
      type={type}
      stepProps={stepProps}
      current={stepCurrent}
      indicatorsRender={indicatorsRender}
      actionsRender={actionsRender}
    />
  );

  // ======================= Popup Container ========================
  // `getPopupContainer` can be `false` (inline mode), so only fall back on `undefined`
  const useContextContainer = getPopupContainer === undefined && !!getContextPopupContainer;

  // `RCTour` only resolves the target of the current step, so record it from there
  const currentTargetRef = React.useRef<HTMLElement | null>(null);

  const rcSteps = React.useMemo<TourProps['steps']>(() => {
    if (!useContextContainer) {
      return mergedSteps;
    }
    return mergedSteps?.map((step) => ({
      ...step,
      target: () => {
        const { target } = step;
        currentTargetRef.current = (typeof target === 'function' ? target() : target) || null;
        return currentTargetRef.current!;
      },
    }));
  }, [mergedSteps, useContextContainer]);

  const getTourContainer = () => {
    const container = getContextPopupContainer!(currentTargetRef.current || document.body);
    // A step without target passes `body`, whose parent is not a valid container
    return !container || container === document.documentElement ? document.body : container;
  };

  // ============================ zIndex ============================
  const [zIndex, contextZIndex] = useZIndex('Tour', restProps.zIndex);

  return (
    <ZIndexContext.Provider value={contextZIndex}>
      <RCTour
        {...restProps}
        styles={mergedStyles}
        classNames={mergedClassNames}
        closeIcon={closeIcon ?? contextCloseIcon}
        keyboard={keyboard}
        zIndex={zIndex}
        getPopupContainer={useContextContainer ? getTourContainer : getPopupContainer}
        rootClassName={mergedRootClassName}
        prefixCls={prefixCls}
        animated
        renderPanel={mergedRenderPanel}
        builtinPlacements={builtinPlacements}
        steps={rcSteps}
      />
    </ZIndexContext.Provider>
  );
};

if (process.env.NODE_ENV !== 'production') {
  Tour.displayName = 'Tour';
}

Tour._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

export default Tour;
