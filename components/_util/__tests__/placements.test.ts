import { getArrowOffsetToken } from '../../style/placementArrow';
import getPlacements, { getOverflowOptions } from '../placements';

describe('getOverflowOptions', () => {
  const arrowOffset = { arrowOffsetHorizontal: 12, arrowOffsetVertical: 8 };

  it('disables horizontal flipping on topLeft and keeps the vertical default', () => {
    const overflow = getOverflowOptions('topLeft', arrowOffset, 4, {
      adjustX: 0,
      adjustY: undefined,
    });
    expect(overflow).toEqual({ adjustX: false, adjustY: true });
  });

  it('allows both axes to override the defaults on top', () => {
    const overflow = getOverflowOptions('top', arrowOffset, 4, { adjustX: 1, adjustY: 0 });
    expect(overflow).toMatchObject({ adjustX: true, adjustY: false });
  });
});

describe('getPlacements with arrowPointAtCenter', () => {
  it.each([
    { borderRadius: 6, arrowWidth: 16 },
    { borderRadius: 16, arrowWidth: 16 },
    { borderRadius: 6, arrowWidth: 24 },
  ])('offsets the popup by its arrow center: %j', ({ borderRadius, arrowWidth }) => {
    const placements = getPlacements({
      arrowPointAtCenter: true,
      arrowWidth,
      borderRadius,
      offset: 0,
    });
    const { arrowOffsetHorizontal, arrowOffsetVertical } = getArrowOffsetToken({
      contentRadius: borderRadius,
      limitVerticalRadius: true,
    });
    const centerX = arrowOffsetHorizontal + arrowWidth / 2;
    const centerY = arrowOffsetVertical + arrowWidth / 2;

    expect(placements.topLeft.offset![0]).toBe(-centerX);
    expect(placements.bottomLeft.offset![0]).toBe(-centerX);
    expect(placements.topRight.offset![0]).toBe(centerX);
    expect(placements.bottomRight.offset![0]).toBe(centerX);
    expect(placements.leftTop.offset![1]).toBe(-centerY);
    expect(placements.rightTop.offset![1]).toBe(-centerY);
    expect(placements.leftBottom.offset![1]).toBe(centerY);
    expect(placements.rightBottom.offset![1]).toBe(centerY);
  });
});
