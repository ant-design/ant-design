import { getOverflowOptions } from '../placements';

describe('getOverflowOptions', () => {
  const arrowOffset = { arrowOffsetHorizontal: 12, arrowOffsetVertical: 8 };

  it('disables adjustX when explicitly set to 0 on non-cardinal placements', () => {
    expect(getOverflowOptions('topLeft', arrowOffset, 4, { adjustX: 0 })).toEqual(
      expect.objectContaining({ adjustX: false, adjustY: true }),
    );
  });

  it('disables adjustY when explicitly set to 0 on non-cardinal placements', () => {
    expect(getOverflowOptions('topLeft', arrowOffset, 4, { adjustY: 0 })).toEqual(
      expect.objectContaining({ adjustX: true, adjustY: false }),
    );
  });

  it('enables both adjustments by default on non-cardinal placements', () => {
    expect(getOverflowOptions('topLeft', arrowOffset, 4)).toEqual(
      expect.objectContaining({ adjustX: true, adjustY: true }),
    );
  });

  it('keeps the default when an adjustment is omitted or undefined', () => {
    expect(getOverflowOptions('topLeft', arrowOffset, 4, { adjustX: undefined })).toEqual(
      expect.objectContaining({ adjustX: true, adjustY: true }),
    );
    expect(getOverflowOptions('topLeft', arrowOffset, 4, { adjustY: 0 })).toEqual(
      expect.objectContaining({ adjustX: true, adjustY: false }),
    );
  });

  it('treats 1 as enabled and 0 as disabled for cardinal placements', () => {
    expect(getOverflowOptions('top', arrowOffset, 4, { adjustX: 0 })).toEqual(
      expect.objectContaining({ adjustX: false, adjustY: true }),
    );
    expect(getOverflowOptions('top', arrowOffset, 4, { adjustY: 1 })).toEqual(
      expect.objectContaining({ adjustY: true }),
    );
  });
});
