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
import type {
  TourHookAPI,
  TourHookProps,
  TourProps,
  TourSemanticAllType,
  TourStepProps,
} from './interface';
import TourPanel from './panelRender';
import PurePanel from './PurePanel';
import useStyle from './style';

export type { TourHookAPI, TourHookProps, TourProps, TourStepProps };

const Tour: React.FC<TourProps> & {
  useTour: typeof useTour;
  _InternalPanelDoNotUseOrYouWillBeFired: typeof PurePanel;
} = (props) => {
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
    ...restProps
  } = props;

  const {
    getPrefixCls,
    direction,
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
        rootClassName={mergedRootClassName}
        prefixCls={prefixCls}
        animated
        renderPanel={mergedRenderPanel}
        builtinPlacements={builtinPlacements}
        steps={mergedSteps}
      />
    </ZIndexContext.Provider>
  );
};

if (process.env.NODE_ENV !== 'production') {
  Tour.displayName = 'Tour';
}

function useTour(): readonly [TourHookAPI, React.ReactElement] {
  const [tourProps, setTourProps] = React.useState<TourHookProps | null>(null);

  const open = React.useCallback((props: TourHookProps) => {
    setTourProps(props);
  }, []);

  const close = React.useCallback(() => {
    setTourProps(null);
  }, []);

  const api = React.useMemo<TourHookAPI>(() => ({ open, close }), [open, close]);

  const contextHolder = (
    <>
      {tourProps ? (
        <Tour
          {...tourProps}
          open
          onClose={(current) => {
            close();
            tourProps.onClose?.(current);
          }}
        />
      ) : null}
    </>
  );

  return [api, contextHolder];
}

Tour.useTour = useTour;
Tour._InternalPanelDoNotUseOrYouWillBeFired = PurePanel;

export default Tour;
