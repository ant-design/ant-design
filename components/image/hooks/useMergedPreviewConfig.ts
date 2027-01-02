import React from 'react';
import { clsx } from 'clsx';

import type { PreviewConfig } from '..';
import { useMergedMask, useZIndex } from '../../_util/hooks';
import type { MaskType } from '../../_util/hooks';
import { getTransitionName } from '../../_util/motion';
import type { GroupPreviewConfig } from '../PreviewGroup';
import { useViewTransitionName } from '../style/viewTransition';

const useMergedPreviewConfig = <T extends PreviewConfig | GroupPreviewConfig>(
  previewConfig: T,
  contextPreviewConfig: T,
  prefixCls: string,
  mergedRootClassName: string,
  getContextPopupContainer: PreviewConfig['getContainer'],
  icons: PreviewConfig['icons'],
  defaultCover?: React.ReactNode,
): T & { blurClassName?: string; maskClosable?: boolean; viewTransitionName?: string } => {
  const [zIndex] = useZIndex('ImagePreview', previewConfig?.zIndex);
  const [mergedPreviewMask, blurClassName, mergedMaskClosable] = useMergedMask(
    previewConfig?.mask as MaskType,
    contextPreviewConfig?.mask as MaskType,
    `${prefixCls}-preview`,
  );

  const viewTransitionName = useViewTransitionName(
    previewConfig && (previewConfig.viewTransition ?? contextPreviewConfig?.viewTransition),
  );

  return React.useMemo(() => {
    if (!previewConfig) {
      return previewConfig;
    }
    const {
      cover,
      getContainer,
      closeIcon,
      rootClassName: previewRootClassName,
    } = previewConfig as PreviewConfig;
    const { closeIcon: contextCloseIcon } = contextPreviewConfig ?? {};

    return {
      motionName: getTransitionName(`${prefixCls}-preview`, 'fade'),
      ...previewConfig,
      viewTransition: !!viewTransitionName,
      viewTransitionName,
      ...(defaultCover ? { cover: cover ?? defaultCover } : {}),
      icons,
      getContainer: getContainer ?? getContextPopupContainer,
      zIndex,
      closeIcon: closeIcon ?? contextCloseIcon,
      rootClassName: clsx(mergedRootClassName, previewRootClassName),
      mask: mergedPreviewMask,
      maskClosable: mergedMaskClosable,
      blurClassName: blurClassName.mask,
    };
  }, [
    previewConfig,
    contextPreviewConfig,
    viewTransitionName,
    prefixCls,
    mergedRootClassName,
    getContextPopupContainer,
    defaultCover,
    icons,
    zIndex,
    mergedPreviewMask,
    mergedMaskClosable,
    blurClassName,
  ]);
};

export default useMergedPreviewConfig;
