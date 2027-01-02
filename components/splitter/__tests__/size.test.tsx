import { useState } from 'react';

import { act, renderHook } from '../../../tests/utils';
import type { ItemType } from '../hooks/useItems';
import useResizable from '../hooks/useResizable';
import useResize from '../hooks/useResize';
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

  it('should respect pixel limits when percentage sizes total 100%', () => {
    const items = [{ defaultSize: '25%', min: 200, max: 300 }, { defaultSize: '75%' }];

    const { result: small } = renderHook(() => useSizes(items, 400));
    const { result: large } = renderHook(() => useSizes(items, 1600));

    expect(small.current[1]).toEqual([200, 200]);
    expect(large.current[1]).toEqual([300, 1300]);
  });

  it.each([
    {
      name: 'maximum',
      items: [
        { defaultSize: '20%', max: 60 },
        { defaultSize: '30%', max: 570 },
        { defaultSize: '50%', max: 370 },
      ],
      expected: [60, 570, 370],
    },
    {
      name: 'minimum',
      items: [
        { defaultSize: '20%', min: 330 },
        { defaultSize: '30%', min: 560 },
        { defaultSize: '50%', min: 110 },
      ],
      expected: [330, 560, 110],
    },
    {
      name: 'fixed',
      items: [
        { defaultSize: '20%', min: 60, max: 60 },
        { defaultSize: '30%', min: 570, max: 570 },
        { defaultSize: '50%', min: 370, max: 370 },
      ],
      expected: [60, 570, 370],
    },
  ])('should respect $name limits that exactly fill the container', ({ items, expected }) => {
    const { result } = renderHook(() => useSizes(items, containerSize));
    const [, postPxSizes] = result.current;

    expected.forEach((size, index) => {
      expect(postPxSizes[index]).toBeCloseTo(size);
    });
  });

  it.each([
    {
      name: 'maximum',
      items: [
        { defaultSize: '20%', max: 60 },
        { defaultSize: '30%', max: 570 },
        { defaultSize: '50%', max: 369 },
      ],
    },
    {
      name: 'minimum',
      items: [
        { defaultSize: '20%', min: 330 },
        { defaultSize: '30%', min: 560 },
        { defaultSize: '50%', min: 111 },
      ],
    },
  ])('should preserve percentage sizes for impossible $name limits', ({ items }) => {
    const { result } = renderHook(() => useSizes(items, containerSize));

    expect(result.current[1]).toEqual([200, 300, 500]);
  });

  it('should keep percentage sizes before the container is measured', () => {
    const items = [{ size: '25%' }, { size: '75%' }];
    const { result } = renderHook(() => useSizes(items));
    const [, , postPercentSizes] = result.current;

    expect(postPercentSizes).toEqual([0.25, 0.75]);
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

  it.each<[string, string, number]>([
    ['24%', '75%', 307.258064516129],
    ['20%', '79%', 319.5],
  ])(
    'should preserve rendered sizes after collapsing a percentage panel (%s, %s)',
    (second, third, expectedThird) => {
      const items: ItemType[] = [
        { defaultSize: '1%', collapsible: { end: true, showCollapsibleIcon: 'auto' } },
        { defaultSize: second, max: 60, collapsible: { showCollapsibleIcon: 'auto' } },
        { defaultSize: third, collapsible: { showCollapsibleIcon: 'auto' } },
      ];
      const { result } = renderHook(() => {
        const [panelSizes, pxSizes, percentSizes, , , updateSizes] = useSizes(items, 400);
        const resizableInfos = useResizable(items, pxSizes, false);
        const [, , , collapse] = useResize(
          items,
          resizableInfos,
          percentSizes,
          400,
          updateSizes,
          false,
        );
        return { panelSizes, pxSizes, collapse };
      });

      expect(result.current.pxSizes[1]).toBeCloseTo(60);
      expect(result.current.pxSizes[2]).toBeCloseTo(expectedThird);

      let collapsedSizes: number[] = [];
      act(() => {
        collapsedSizes = result.current.collapse(0, 'start');
      });

      expect(collapsedSizes[0]).toBe(0);
      expect(collapsedSizes[1]).toBeCloseTo(400 - expectedThird);
      expect(collapsedSizes[2]).toBeCloseTo(expectedThird);
      const expectedSizes = collapsedSizes.map((size) => expect.closeTo(size));
      expect(result.current.pxSizes).toEqual(expectedSizes);
      expect(result.current.panelSizes).toEqual(expectedSizes);
    },
  );

  it.each<[number, number[]]>([
    [400, [37, 60, 303]],
    [400, [37, 60, 304]],
    [474, [240, 223, 11]],
  ])('should reopen a collapsed percentage panel at width %i with limits %j', (width, max) => {
    const items: ItemType[] = ['1%', '1%', '98%'].map((defaultSize, index) => ({
      defaultSize,
      max: max[index],
      collapsible: { end: index === 0, showCollapsibleIcon: 'auto' },
    }));
    const { result } = renderHook(() => {
      const [, pxSizes, percentSizes, , , updateSizes] = useSizes(items, width);
      const resizableInfos = useResizable(items, pxSizes, false);
      const [start, drag, end, collapse] = useResize(
        items,
        resizableInfos,
        percentSizes,
        width,
        updateSizes,
        false,
      );
      return { pxSizes, percentSizes, resizableInfos, start, drag, end, collapse };
    });

    const initial = result.current.pxSizes;
    const initialPercent = result.current.percentSizes;
    expect(result.current.resizableInfos[0].startCollapsible).toBe(true);

    act(() => {
      result.current.collapse(0, 'start');
    });
    expect(result.current.pxSizes[0]).toBe(0);
    expect(result.current.resizableInfos[0].endCollapsible).toBe(true);

    let reopened: number[] = [];
    act(() => {
      reopened = result.current.collapse(0, 'end');
    });

    const expectedSizes = initial.map((size) => expect.closeTo(size));
    expect(reopened).toEqual(expectedSizes);
    expect(reopened.reduce((sum, size) => sum + size, 0)).toBeCloseTo(width);
    expect(result.current.pxSizes).toEqual(expectedSizes);
    expect(result.current.resizableInfos[0].startCollapsible).toBe(true);
    expect(result.current.resizableInfos[0].endCollapsible).toBe(false);
    initialPercent.forEach((size, index) => {
      expect(size).toBeLessThanOrEqual(max[index] / width);
      expect(reopened[index]).toBeLessThanOrEqual(max[index]);
    });

    // Dragging after reopening still respects the panel limits.
    act(() => {
      result.current.start(0);
    });
    let dragged: number[] = [];
    act(() => {
      dragged = result.current.drag(0, 5);
    });
    act(() => {
      result.current.end();
    });
    dragged.forEach((size, index) => {
      expect(size).toBeGreaterThanOrEqual(0);
      expect(size).toBeLessThanOrEqual(max[index]);
    });
    expect(dragged.reduce((sum, size) => sum + size, 0)).toBeCloseTo(width);
    expect(result.current.pxSizes).toEqual(dragged.map((size) => expect.closeTo(size)));
  });

  it('should not restore a collapsed size that no longer fits the limits', () => {
    const { result } = renderHook(() => {
      const [max, setMax] = useState([37, 60, 303]);
      const items: ItemType[] = ['1%', '1%', '98%'].map((defaultSize, index) => ({
        defaultSize,
        max: max[index],
        collapsible: { end: index === 0, showCollapsibleIcon: 'auto' },
      }));
      const [, pxSizes, percentSizes, , , updateSizes] = useSizes(items, 400);
      const resizableInfos = useResizable(items, pxSizes, false);
      const [, , , collapse] = useResize(
        items,
        resizableInfos,
        percentSizes,
        400,
        updateSizes,
        false,
      );
      return { pxSizes, collapse, setMax };
    });

    act(() => {
      result.current.collapse(0, 'start');
    });
    act(() => {
      result.current.setMax([20, 100, 303]);
    });
    let reopened: number[] = [];
    act(() => {
      reopened = result.current.collapse(0, 'end');
    });

    expect(reopened).toEqual([expect.closeTo(10), expect.closeTo(87), expect.closeTo(303)]);
    expect(result.current.pxSizes).toEqual(reopened.map((size) => expect.closeTo(size)));
  });

  it('should keep exact pixel sizes from a collapse when they fill the container', () => {
    const items = [{ size: 0, min: 200 }, { size: 500, max: 300 }, { size: 500 }];

    const { result } = renderHook(() => useSizes(items, containerSize));

    expect(result.current[1]).toEqual([0, 500, 500]);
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
});
