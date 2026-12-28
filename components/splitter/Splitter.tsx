import React, { useState } from 'react';
import ResizeObserver from '@rc-component/resize-observer';
import { useEvent, useLayoutEffect } from '@rc-component/util';
import { clsx } from 'clsx';

import { useOrientation } from '../_util/hooks';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import { isNumber } from '../_util/is';
import type { GetProp } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import useCSSVarCls from '../config-provider/hooks/useCSSVarCls';
import useItems from './hooks/useItems';
import useResizable from './hooks/useResizable';
import useResize from './hooks/useResize';
import useSizes from './hooks/useSizes';
import type { SplitterProps, SplitterSemanticAllType } from './interface';
import { InternalPanel } from './Panel';
import SplitBar from './SplitBar';
import useStyle from './style';

export interface SplitterRef {
  nativeElement: HTMLDivElement;
}

const InternalSplitter = (
  props: React.PropsWithChildren<SplitterProps>,
  ref: React.ForwardedRef<SplitterRef>,
) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    classNames,
    collapsible,
    style,
    styles,
    layout,
    orientation,
    vertical,
    children,
    destroyOnHidden,
    draggerIcon,
    collapsibleIcon,
    rootClassName,
    onDraggerDoubleClick,
    onResizeStart,
    onResize,
    onResizeEnd,
    lazy,
  } = props;

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('splitter');
  const prefixCls = getPrefixCls('splitter', customizePrefixCls);
  const rootPrefixCls = getPrefixCls();
  const rootCls = useCSSVarCls(prefixCls);
  const [hashId, cssVarCls] = useStyle(prefixCls, rootCls);

  // ======================== Direct ========================
  const [mergedOrientation, isVertical] = useOrientation(orientation, vertical, layout);

  const isRTL = direction === 'rtl';
  const reverse = !isVertical && isRTL;

  // ====================== Items Data ======================
  const items = useItems(children);

  // >>> Warning for uncontrolled
  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Splitter');

    const existSize = items.some((item) => item.size !== undefined);
    const existUndefinedSize = items.some((item) => item.size === undefined);

    if (existSize && existUndefinedSize && !onResize) {
      warning(
        false,
        'usage',
        'When part of `Splitter.Panel` has `size`, `onResize` is required or change `size` to `defaultSize`.',
      );
    }
    warning.deprecated(!layout, 'layout', 'orientation');
    warning.deprecated(!collapsibleIcon, 'collapsibleIcon', 'collapsible.icon');
  }

  // ====================== Container =======================
  const [containerSize, setContainerSize] = useState<number | undefined>();

  const onContainerResize: GetProp<typeof ResizeObserver, 'onResize'> = (size) => {
    const { offsetWidth, offsetHeight } = size;
    const containerSize = isVertical ? offsetHeight : offsetWidth;
    // Skip when container has no size, Such as nested in a hidden tab panel
    // to fix: https://github.com/ant-design/ant-design/issues/51106
    if (containerSize === 0) {
      return;
    }
    setContainerSize(containerSize);
  };

  // ========================= Size =========================
  const [panelSizes, itemPxSizes, itemPtgSizes, itemPtgMinSizes, itemPtgMaxSizes, updateSizes] =
    useSizes(items, containerSize);

  // ====================== Resizable =======================
  const resizableInfos = useResizable(items, itemPxSizes, reverse);

  const [onOffsetStart, onOffsetUpdate, onOffsetEnd, onCollapse, movingIndex] = useResize(
    items,
    resizableInfos,
    itemPtgSizes,
    containerSize,
    updateSizes,
    reverse,
  );

  // ======================== Events ========================
  const onInternalResizeStart = useEvent((index: number) => {
    onOffsetStart(index);
    onResizeStart?.(itemPxSizes);
  });

  const onInternalResizeUpdate = useEvent((index: number, offset: number, lazyEnd?: boolean) => {
    const nextSizes = onOffsetUpdate(index, offset);

    if (lazyEnd) {
      // End the drag first since `onResizeEnd` may change panels
      onOffsetEnd();
      onResizeEnd?.(nextSizes);
    } else {
      onResize?.(nextSizes);
    }
  });

  const onInternalResizeEnd = useEvent((lazyEnd?: boolean) => {
    onOffsetEnd();

    if (!lazyEnd) {
      onResizeEnd?.(itemPxSizes);
    }
  });

  // Indexes and cached sizes of the drag are outdated once panels are added, removed or reordered
  const panelsKey = items.map((item) => item.panelKey).join();

  useLayoutEffect(() => {
    if (isNumber(movingIndex)) {
      onInternalResizeEnd();
    }
  }, [panelsKey]);

  const onInternalCollapse = useEvent((index: number, type: 'start' | 'end') => {
    const nextSizes = onCollapse(index, type);
    onResize?.(nextSizes);
    onResizeEnd?.(nextSizes);
    const collapsed = nextSizes.map((size) => Math.abs(size) < Number.EPSILON);
    props.onCollapse?.(collapsed, nextSizes);
  });

  // =========== Merged Props for Semantic ==========
  const mergedProps: SplitterProps = {
    ...props,
    vertical: isVertical,
    orientation: mergedOrientation,
  };

  // ======================== Styles ========================
  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    SplitterSemanticAllType['classNames'],
    SplitterSemanticAllType['styles'],
    SplitterProps
  >(
    [contextClassNames, classNames],
    [contextStyles, contextStyleRoot, styles, styleRoot],
    { props: mergedProps },
    {
      // Convert `classNames.dragger: 'a'` to
      // `classNames.dragger: { default: 'a' }`
      dragger: {
        _default: 'default',
      },
    },
  );

  const containerClassName = clsx(
    prefixCls,
    className,
    `${prefixCls}-${mergedOrientation}`,
    {
      [`${prefixCls}-rtl`]: isRTL,
    },
    rootClassName,
    mergedClassNames.root,
    contextClassName,
    cssVarCls,
    rootCls,
    hashId,
  );

  const nativeElementRef = React.useRef<HTMLDivElement>(null);

  React.useImperativeHandle(ref, () => ({
    nativeElement: nativeElementRef.current!,
  }));

  // ======================== Render ========================
  const maskCls = `${prefixCls}-mask`;

  const stackSizes = React.useMemo(() => {
    const mergedSizes: number[] = [];

    let stack = 0;
    const len = items.length;
    for (let i = 0; i < len; i += 1) {
      stack += itemPtgSizes[i];
      mergedSizes.push(stack);
    }

    return mergedSizes;
  }, [itemPtgSizes, items.length]);

  return (
    <ResizeObserver onResize={onContainerResize}>
      <div ref={nativeElementRef} style={mergedStyles.root} className={containerClassName}>
        {items.map((item, idx) => {
          const panelProps = {
            ...item,
            className: clsx(mergedClassNames.panel, item.className),
            style: { ...mergedStyles.panel, ...item.style },
          };

          const panel = (
            <InternalPanel
              {...panelProps}
              prefixCls={prefixCls}
              size={panelSizes[idx]}
              supportMotion={collapsible?.motion && movingIndex === undefined}
              destroyOnHidden={item.destroyOnHidden ?? destroyOnHidden}
            />
          );

          // Split Bar
          let splitBar: React.ReactElement | null = null;

          const resizableInfo = resizableInfos[idx];
          if (resizableInfo) {
            const prevStackSize = Number.isFinite(stackSizes[idx - 1]) ? stackSizes[idx - 1] : 0;
            const nextStackSize = Number.isFinite(stackSizes[idx + 1]) ? stackSizes[idx + 1] : 1;
            const ariaMinStart = prevStackSize + itemPtgMinSizes[idx];
            const ariaMinEnd = nextStackSize - itemPtgMaxSizes[idx + 1];

            const ariaMaxStart = prevStackSize + itemPtgMaxSizes[idx];
            const ariaMaxEnd = nextStackSize - itemPtgMinSizes[idx + 1];

            splitBar = (
              <SplitBar
                panelsKey={panelsKey}
                lazy={lazy}
                index={idx}
                active={movingIndex === idx}
                prefixCls={prefixCls}
                rootPrefixCls={rootPrefixCls}
                vertical={isVertical}
                resizable={resizableInfo.resizable}
                draggerStyle={mergedStyles.dragger}
                draggerClassName={mergedClassNames.dragger}
                draggerIcon={draggerIcon}
                collapsibleIcon={collapsible?.icon || collapsibleIcon}
                ariaNow={stackSizes[idx] * 100}
                ariaMin={Math.max(ariaMinStart, ariaMinEnd) * 100}
                ariaMax={Math.min(ariaMaxStart, ariaMaxEnd) * 100}
                startCollapsible={resizableInfo.startCollapsible}
                endCollapsible={resizableInfo.endCollapsible}
                showStartCollapsibleIcon={resizableInfo.showStartCollapsibleIcon}
                showEndCollapsibleIcon={resizableInfo.showEndCollapsibleIcon}
                onDraggerDoubleClick={onDraggerDoubleClick}
                onOffsetStart={onInternalResizeStart}
                onOffsetUpdate={(index, offsetX, offsetY, lazyEnd) => {
                  let offset = isVertical ? offsetY : offsetX;
                  if (reverse) {
                    offset = -offset;
                  }
                  onInternalResizeUpdate(index, offset, lazyEnd);
                }}
                onOffsetEnd={onInternalResizeEnd}
                onCollapse={onInternalCollapse}
                containerSize={containerSize || 0}
              />
            );
          }

          return (
            <React.Fragment key={item.panelKey}>
              {panel}
              {splitBar}
            </React.Fragment>
          );
        })}

        {/* Fake mask for cursor */}
        {isNumber(movingIndex) && (
          <div aria-hidden className={clsx(maskCls, `${maskCls}-${mergedOrientation}`)} />
        )}
      </div>
    </ResizeObserver>
  );
};

const Splitter = React.forwardRef(InternalSplitter);

if (process.env.NODE_ENV !== 'production') {
  Splitter.displayName = 'Splitter';
}

export default Splitter;
