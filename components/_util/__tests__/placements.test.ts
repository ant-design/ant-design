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

describe('getPlacements', () => {
  it('does not change the overflow threshold with arrowRadius', () => {
    const config = { arrowWidth: 16, borderRadius: 12, offset: 0 };
    const placements = getPlacements(config);
    const placementsWithArrowRadius = getPlacements({ ...config, arrowRadius: 14 });

    expect(placements.top.overflow!.shiftX).toBe(40);
    expect(placementsWithArrowRadius).toEqual(placements);
  });
});
