import React from 'react';

import type { WatermarkContentLine } from './utils';
import { getCanvasFont, getFontSize } from './utils';

export const FontGap = 3;

const prepareCanvas = (
  width: number,
  height: number,
  ratio = 1,
): [
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  realWidth: number,
  realHeight: number,
] => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const realWidth = width * ratio;
  const realHeight = height * ratio;
  canvas.setAttribute('width', `${realWidth}px`);
  canvas.setAttribute('height', `${realHeight}px`);
  ctx.save();
  return [ctx, canvas, realWidth, realHeight];
};

// Get boundary of rotated text
const getRotatePos = (x: number, y: number, angle: number) => {
  const targetX = x * Math.cos(angle) - y * Math.sin(angle);
  const targetY = x * Math.sin(angle) + y * Math.cos(angle);
  return [targetX, targetY] as const;
};

// Anchor the text at the edge that matches `textAlign` so it stays inside the canvas.
// `start` / `end` are drawn as `left` / `right` so the result does not depend on
// how the browser resolves the text direction of the detached canvas.
const getTextPosition = (
  textAlign: CanvasTextAlign,
  width: number,
): [align: CanvasTextAlign, x: number] => {
  switch (textAlign) {
    case 'left':
    case 'start':
      return ['left', 0];
    case 'right':
    case 'end':
      return ['right', width];
    default:
      return ['center', width / 2];
  }
};

/**
 * Get the clips of text content.
 * This is a lazy hook function since SSR no need this
 */
const useClips = () => {
  // Get single clips
  const getClips = (
    content: WatermarkContentLine[] | HTMLImageElement,
    rotate: number,
    ratio: number,
    width: number,
    height: number,
    gapX: number,
    gapY: number,
  ): [dataURL: string, finalWidth: number, finalHeight: number] => {
    // ================= Text / Image =================
    const [ctx, canvas, contentWidth, contentHeight] = prepareCanvas(width, height, ratio);

    if (content instanceof HTMLImageElement) {
      // Image
      ctx.drawImage(content, 0, 0, contentWidth, contentHeight);
    } else {
      // Text
      ctx.textBaseline = 'top';
      let top = 0;

      content.forEach(({ text, font }) => {
        const [textAlign, textX] = getTextPosition(font.textAlign, contentWidth);
        ctx.font = getCanvasFont(font, ratio, height);
        ctx.fillStyle = font.color;
        ctx.textAlign = textAlign;
        ctx.fillText(text, textX, top);

        top += getFontSize(font, ratio) + FontGap * ratio;
      });
    }

    // ==================== Rotate ====================
    const angle = (Math.PI / 180) * Number(rotate);
    const maxSize = Math.max(width, height);
    const [rCtx, rCanvas, realMaxSize] = prepareCanvas(maxSize, maxSize, ratio);

    // Copy from `ctx` and rotate
    rCtx.translate(realMaxSize / 2, realMaxSize / 2);
    rCtx.rotate(angle);
    if (contentWidth > 0 && contentHeight > 0) {
      rCtx.drawImage(canvas, -contentWidth / 2, -contentHeight / 2);
    }

    let left = 0;
    let right = 0;
    let top = 0;
    let bottom = 0;

    const halfWidth = contentWidth / 2;
    const halfHeight = contentHeight / 2;
    const points = [
      [0 - halfWidth, 0 - halfHeight],
      [0 + halfWidth, 0 - halfHeight],
      [0 + halfWidth, 0 + halfHeight],
      [0 - halfWidth, 0 + halfHeight],
    ];
    points.forEach(([x, y]) => {
      const [targetX, targetY] = getRotatePos(x, y, angle);
      left = Math.min(left, targetX);
      right = Math.max(right, targetX);
      top = Math.min(top, targetY);
      bottom = Math.max(bottom, targetY);
    });

    const cutLeft = left + realMaxSize / 2;
    const cutTop = top + realMaxSize / 2;
    const cutWidth = right - left;
    const cutHeight = bottom - top;

    // ================ Fill Alternate ================
    const realGapX = gapX * ratio;
    const realGapY = gapY * ratio;
    const filledWidth = (cutWidth + realGapX) * 2;
    const filledHeight = cutHeight + realGapY;

    const [fCtx, fCanvas] = prepareCanvas(filledWidth, filledHeight);

    const drawImg = (targetX = 0, targetY = 0) => {
      if (cutWidth <= 0 || cutHeight <= 0) {
        return;
      }

      fCtx.drawImage(
        rCanvas,
        cutLeft,
        cutTop,
        cutWidth,
        cutHeight,
        targetX,
        targetY,
        cutWidth,
        cutHeight,
      );
    };
    drawImg();
    drawImg(cutWidth + realGapX, -cutHeight / 2 - realGapY / 2);
    drawImg(cutWidth + realGapX, +cutHeight / 2 + realGapY / 2);

    return [fCanvas.toDataURL(), filledWidth / ratio, filledHeight / ratio];
  };

  return React.useCallback(getClips, []);
};

export default useClips;
