import { renderHook } from '../../../tests/utils';
import { autoPtgSizes } from '../hooks/sizeUtil';
import useSizes from '../hooks/useSizes';

describe('useSizes', () => {
  const containerSize = 1000;

  it('case 1: mixed size, min, max values', () => {
    const items = [
      {
        size: 100,
        min: 100,
        max: 200,
      },
      {
        min: 100,
        max: 200,
      },
      {
        min: '20%',
      },
    ];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    // Check post pixel sizes
    expect(postPxSizes).toEqual([100, 200, 700]);
  });

  it('case 2: all items with min values', () => {
    const items = [
      {
        min: 300,
      },
      {
        min: 100,
        max: 200,
      },
      {
        min: 600,
      },
    ];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    // Check post pixel sizes
    expect(postPxSizes).toEqual([300, 100, 600]);
  });

  it('case 3: items with min and max values', () => {
    const items = [{ min: 100, max: 200 }, { min: 100, max: 200 }, { min: 400 }];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    // Check post pixel sizes
    expect(postPxSizes).toEqual([200, 200, 600]);
  });

  it('case 4: impossible case, just average fill', () => {
    // This case triggers the impossible condition where sumMin > 1 and sumMax < 1
    // sumMin = 0.6 + 0.4 + 0.6 = 1.6 > 1
    // sumMax = 0.3 + 0.2 + 0.3 = 0.8 < 1
    const items = [
      { min: 600, max: 300 }, // min=0.6, max=0.3
      { min: 400, max: 200 }, // min=0.4, max=0.2
      { min: 600, max: 300 }, // min=0.6, max=0.3
    ];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    // In impossible case, should average fill (1000 / 3 = 333.33... for each)
    expect(postPxSizes).toEqual([1000 / 3, 1000 / 3, 1000 / 3]);
  });

  it('should average if size total is not 100%', () => {
    const items = [
      {
        size: '20%',
      },
      {
        size: '30%',
      },
    ];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [sizes] = result.current;

    // Check sizes
    expect(sizes).toEqual([400, 600]);
  });

  it('should respect min when container shrinks', () => {
    const items = [
      {
        size: 200,
        min: 200,
      },
      {
        size: 800,
      },
    ];

    const { result } = renderHook(() => useSizes(items, 600));
    const [, postPxSizes] = result.current;

    expect(postPxSizes[0]).toBeCloseTo(200);
    expect(postPxSizes[1]).toBeCloseTo(400);
  });

  it('should respect percentage min when container shrinks', () => {
    const items = [
      {
        size: 200,
        min: '40%',
      },
      {
        size: 800,
      },
    ];

    const { result } = renderHook(() => useSizes(items, 600));
    const [, postPxSizes] = result.current;

    expect(postPxSizes[0]).toBeCloseTo(240);
    expect(postPxSizes[1]).toBeCloseTo(360);
  });

  it('should respect max when container grows', () => {
    const items = [
      {
        size: 100,
        max: 200,
      },
      {
        size: 100,
      },
    ];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    expect(postPxSizes).toEqual([200, 800]);
  });

  it('should keep collapsed panel at zero when container changes', () => {
    const items = [
      {
        size: 0,
        min: 200,
      },
      {
        size: 1000,
      },
    ];

    const { result } = renderHook(() => useSizes(items, 600));
    const [, postPxSizes] = result.current;

    expect(postPxSizes).toEqual([0, 600]);
  });

  it('should preserve proportions when limits cannot fit the container', () => {
    const items = [
      {
        size: 200,
        min: 400,
      },
      {
        size: 800,
        min: 400,
      },
    ];

    const { result } = renderHook(() => useSizes(items, 600));
    const [, postPxSizes] = result.current;

    expect(postPxSizes).toEqual([120, 480]);
  });

  it('should correct when all size is 0', () => {
    const items = [
      {
        size: 0,
      },
      {
        size: 0,
      },
    ];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    expect(postPxSizes).toEqual([500, 500]);
  });

  it('should set defined panel sizes correctly when some panels have undefined `size`', () => {
    const items = [
      {
        size: '60%',
      },
      {
        size: undefined,
        defaultSize: 700, // This sets the second panel's value in innerSizes
      },
    ];

    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    // Check if the `size` of the first panel gets priority.
    expect(postPxSizes).toEqual([600, 400]);
  });

  it.each([0, '0%'])('honors a zero max threshold %s during auto allocation', (max) => {
    const { result } = renderHook(() => useSizes([{ max }, {}], 1000));
    expect(result.current[1]).toEqual([0, 1000]);
  });

  it.each([0, '0%'])('honors a zero max %s when all default sizes are zero', (max) => {
    const { result } = renderHook(() =>
      useSizes([{ defaultSize: 0, max }, { defaultSize: 0 }], containerSize),
    );
    expect(result.current[1]).toEqual([0, 1000]);
  });

  it('preserves equal sizes when zero defaults have impossible limits', () => {
    const { result } = renderHook(() =>
      useSizes(
        [
          { defaultSize: 0, max: 200 },
          { defaultSize: 0, max: 200 },
        ],
        containerSize,
      ),
    );
    expect(result.current[1]).toEqual([500, 500]);
  });

  it('preserves equal proportions for zero percentage defaults before measurement', () => {
    const { result } = renderHook(() => useSizes([{ defaultSize: '0%' }, { defaultSize: '0%' }]));
    expect(result.current[2]).toEqual([0.5, 0.5]);
  });

  it('allocates zero percentage defaults with mixed max units before measurement', () => {
    const { result } = renderHook(() =>
      useSizes([
        { defaultSize: '0%', max: 500 },
        { defaultSize: '0%', max: '0%' },
      ]),
    );
    expect(result.current[2]).toEqual([1, 0]);
    expect(result.current[4]).toEqual([Infinity, 0]);
  });

  it.each([
    [0, 0],
    [0.1, 0.1],
  ])('fits sizes %j with an unbounded maximum', (...sizes) => {
    expect(autoPtgSizes(sizes, [0, 0], [Infinity, 0])).toEqual([1, 0]);
  });

  it('preserves a numeric zero maximum before the container is measured', () => {
    const { result } = renderHook(() =>
      useSizes([{ defaultSize: '0%', max: 0 }, { defaultSize: '0%' }]),
    );
    expect(result.current[2]).toEqual([0, 1]);
  });

  it('falls back to the container size for a NaN maximum', () => {
    const { result } = renderHook(() =>
      useSizes([{ defaultSize: 300, max: NaN }, { defaultSize: 500 }], 1000),
    );
    expect(result.current[2]).toEqual([0.375, 0.625]);
  });

  it('falls back to the container size for an empty string maximum', () => {
    const { result } = renderHook(() => useSizes([{ max: '' }, {}], 1000));
    expect(result.current[2]).toEqual([0.5, 0.5]);
  });

  it('preserves the allocation order when all maximums are nonzero', () => {
    expect(autoPtgSizes([undefined, undefined, undefined], [0, 0, 0], [0.2, 1, 1])).toEqual([
      0.2, 0.8, 0,
    ]);
  });

  it('preserves equal proportions for all-zero defaults without a zero maximum', () => {
    expect(autoPtgSizes([0, 0], [0, 0], [0.2, 1])).toEqual([0.5, 0.5]);
  });

  it('keeps the other panels growing when one panel has a zero maximum', () => {
    expect(autoPtgSizes([undefined, undefined, undefined], [0, 0, 0], [1, 0, 1])).toEqual([
      0.5, 0, 0.5,
    ]);
  });

  it.each([0, '0%'])(
    'redistributes the share after settling max %s before applying minimums',
    (max) => {
      const { result } = renderHook(() => useSizes([{ max }, { min: 400 }, {}], 1000));
      expect(result.current[2]).toEqual([0, 0.5, 0.5]);
    },
  );

  it.each([
    [
      [undefined, undefined, undefined],
      [0.4, 0, 0],
      [1, 0, 1],
      [0.5, 0, 0.5],
    ],
    [
      [0.2, undefined, undefined, undefined],
      [0, 0, 0.3, 0],
      [1, 0, 1, 1],
      [0.2, 0, 0.4, 0.4],
    ],
    [
      [undefined, undefined, undefined, undefined],
      [0, 0, 0.4, 0],
      [0, 0, 1, 1],
      [0, 0, 0.5, 0.5],
    ],
    [
      [undefined, undefined, undefined, undefined],
      [0, 0, 0.5, 0],
      [0, 0.2, 1, 1],
      [0, 0.2, 0.5, 0.3],
    ],
    [
      [undefined, undefined, undefined, undefined],
      [0, 0, 0.8, 0],
      [0, 0.3, 1, 1],
      [0, 0.1, 0.8, 0.1],
    ],
  ])(
    'distributes undefined sizes with zero caps while preserving minimums',
    (sizes, mins, maxes, expected) => {
      const result = autoPtgSizes(sizes, mins, maxes);
      result.forEach((size, index) => expect(size).toBeCloseTo(expected[index]));
    },
  );
});
