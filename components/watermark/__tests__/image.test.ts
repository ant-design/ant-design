import { getTextPosition } from '../utils';

/**
 * The unit tests draw on jest-canvas-mock, which records `fillText` calls but
 * rasterizes nothing. These cases draw the aligned line on a real canvas in
 * Chromium and look at the pixels, so a line that is drawn outside the canvas
 * is caught even when the coordinates look right.
 */
describe('Watermark aligned text pixels', () => {
  it.each([
    ['left', 'left'],
    ['start', 'left'],
    ['right', 'right'],
    ['end', 'right'],
  ] as const)('should keep %s aligned text inside the canvas', async (textAlign, edge) => {
    const ink = await page.evaluate(
      (align, positionSource) => {
        // eslint-disable-next-line no-new-func
        const resolvePosition = new Function(`return (${positionSource})`)() as (
          textAlign: CanvasTextAlign,
          width: number,
        ) => [CanvasTextAlign, number];

        const canvas = document.createElement('canvas');
        const text = 'Ant Design Watermark';
        const font = '16px sans-serif';
        const height = 32;

        const measureCtx = canvas.getContext('2d')!;
        measureCtx.font = font;
        const width = Math.ceil(measureCtx.measureText(text).width);

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d')!;
        ctx.font = font;
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#000';
        // The canvas the watermark draws on is detached, so the browser decides
        // its direction. Draw as if it were RTL to show `start` / `end` do not
        // depend on that choice.
        ctx.direction = 'rtl';
        const [resolvedAlign, x] = resolvePosition(align, width);
        ctx.textAlign = resolvedAlign;
        ctx.fillText(text, x, 0);

        const { data } = ctx.getImageData(0, 0, width, height);
        let minX = width;
        let maxX = -1;
        for (let px = 0; px < width; px += 1) {
          for (let py = 0; py < height; py += 1) {
            if (data[(py * width + px) * 4 + 3] > 0) {
              minX = Math.min(minX, px);
              maxX = Math.max(maxX, px);
            }
          }
        }

        return { width, minX, maxX };
      },
      textAlign,
      getTextPosition.toString(),
    );

    // Nothing was cut off: the inked columns cover the whole advance width.
    expect(ink.maxX - ink.minX + 1).toBeGreaterThan(ink.width * 0.9);

    if (edge === 'left') {
      expect(ink.minX).toBeLessThan(ink.width * 0.1);
    } else {
      expect(ink.maxX).toBeGreaterThan(ink.width * 0.9);
    }
  });
});
