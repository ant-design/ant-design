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
        ctx.font = getCanvasFont(font, ratio, height);
        ctx.fillStyle = font.color;
        ctx.textAlign = font.textAlign;
        ctx.fillText(text, contentWidth / 2, top);

        top += getFontSize(font, ratio) + FontGap * ratio;
      });
    }

    // ==================== Rotate ====================
    const angle = (Math.PI / 180) * Number(rotate);
    let clipCanvas = canvas;
    let centerX = contentWidth / 2;
    let centerY = contentHeight / 2;

    // Without rotation, use the content canvas directly since another copy may blur it
    if (angle !== 0) {
      // Use the diagonal as the canvas size so the rotated corners are not cut off.
      // Multiples of 90 degrees don't need it, and the longer side keeps them sharp.
      const rotateSize =
        Number(rotate) % 90 === 0
          ? Math.max(contentWidth, contentHeight)
          : Math.ceil(Math.hypot(contentWidth, contentHeight));
      const [rCtx, rCanvas, realMaxSize] = prepareCanvas(rotateSize, rotateSize);

      clipCanvas = rCanvas;
      centerX = realMaxSize / 2;
      centerY = realMaxSize / 2;

      // Copy from `ctx` and rotate
      rCtx.translate(centerX, centerY);
      rCtx.rotate(angle);
      if (contentWidth > 0 && contentHeight > 0) {
        rCtx.drawImage(canvas, -contentWidth / 2, -contentHeight / 2);
      }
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

    const cutLeft = left + centerX;
    const cutTop = top + centerY;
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
        clipCanvas,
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
