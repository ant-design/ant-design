import getPlacements, { getOverflowOptions } from '../placements';
import { getArrowOffsetToken } from '../../style/placementArrow';

// arrowOffsetHorizontal / arrowOffsetVertical are intentionally DIFFERENT so
// that a regression which shares one offset for both axes changes the numeric
// result and breaks the assertion.
const arrowOffset = {
  arrowOffsetHorizontal: 4,
  arrowOffsetVertical: 7,
} as unknown as Parameters<typeof getOverflowOptions>[1];
const arrowWidth = 8;
const horizontalShift = 4 * 2 + 8; // = 16
const verticalShift = 7 * 2 + 8; // = 22

describe('getOverflowOptions angular placements', () => {
  it('angular placements only flip by default', () => {
    ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'].forEach((p) => {
      const r = getOverflowOptions(p, arrowOffset, arrowWidth, true);
      expect(r).toEqual({ adjustX: true, adjustY: true });
    });
    ['leftTop', 'leftBottom', 'rightTop', 'rightBottom'].forEach((p) => {
      const r = getOverflowOptions(p, arrowOffset, arrowWidth, true);
      expect(r).toEqual({ adjustX: true, adjustY: true });
    });
  });

  it("opting in via `shiftX: true` slides top angle placements within the arrow-safe range", () => {
    ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'].forEach((p) => {
      const r = getOverflowOptions(p, arrowOffset, arrowWidth, { shiftX: true });
      expect(r.shiftX).toBe(horizontalShift);
      expect(r.adjustX).toBe(true);
      expect(r.adjustY).toBe(true);
    });
  });

  it("opting in via `shiftY: true` slides left angle placements within the arrow-safe range", () => {
    ['leftTop', 'leftBottom', 'rightTop', 'rightBottom'].forEach((p) => {
      const r = getOverflowOptions(p, arrowOffset, arrowWidth, { shiftY: true });
      expect(r.shiftY).toBe(verticalShift);
      expect(r.adjustX).toBe(true);
      expect(r.adjustY).toBe(true);
    });
  });

  it('4 cardinal directions keep original behaviour', () => {
    const top = getOverflowOptions('top', arrowOffset, arrowWidth, true);
    expect(top.adjustY).toBe(true);
    expect(top.shiftX).toBe(horizontalShift);
    expect(top.shiftY).toBe(true);

    const left = getOverflowOptions('left', arrowOffset, arrowWidth, true);
    expect(left.adjustX).toBe(true);
    expect(left.shiftY).toBe(verticalShift);
    expect(left.shiftX).toBe(true);
  });

  it('cardinal placements keep the unrestricted shift from the config (Slider behaviour)', () => {
    const top = getOverflowOptions('top', arrowOffset, arrowWidth, { shiftX: true, shiftY: true });
    expect(top.shiftX).toBe(true);
    expect(top.shiftY).toBe(true);
  });

  it('autoAdjustOverflow false disables both axes', () => {
    const r = getOverflowOptions('topLeft', arrowOffset, arrowWidth, false);
    expect(r.adjustX).toBe(false);
    expect(r.adjustY).toBe(false);
  });

  it('getPlacements keeps angular placements flip-only by default', () => {
    const placements = getPlacements({
      arrowWidth,
      autoAdjustOverflow: true,
      offset: 0,
      borderRadius: 6,
    });
    expect(placements.topLeft!.overflow).toEqual({ adjustX: true, adjustY: true });
    expect(placements.rightBottom!.overflow).toEqual({ adjustX: true, adjustY: true });
  });

  it('getPlacements applies the opt-in slide to all angular placements', () => {
    const borderRadius = 6;
    const realArrowOffset = getArrowOffsetToken({
      contentRadius: borderRadius,
      limitVerticalRadius: true,
    });
    const placements = getPlacements({
      arrowWidth,
      autoAdjustOverflow: { shiftX: true, shiftY: true },
      offset: 0,
      borderRadius,
    });
    expect(placements.topLeft!.overflow).toMatchObject({
      shiftX: realArrowOffset.arrowOffsetHorizontal * 2 + arrowWidth,
    });
    expect(placements.leftTop!.overflow).toMatchObject({
      shiftY: realArrowOffset.arrowOffsetVertical * 2 + arrowWidth,
    });
    // Cardinal placements keep the unrestricted shift from the config.
    expect(placements.top!.overflow!.shiftX).toBe(true);
  });
});
