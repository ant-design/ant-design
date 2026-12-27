import React from 'react';
import { act, renderHook } from '@testing-library/react';

import { usePatchElement } from '../hooks/usePatchElement';

describe('usePatchElement', () => {
  it('retains later elements when an earlier cleanup runs twice', () => {
    const { result } = renderHook(usePatchElement);
    const first = <div key="first" />;
    const second = <div key="second" />;
    const third = <div key="third" />;
    let removeFirst: () => void;
    let removeSecond: () => void;
    act(() => {
      removeFirst = result.current[1](first);
      removeSecond = result.current[1](second);
    });
    expect(result.current[0]).toEqual([first, second]);
    act(() => {
      removeFirst();
    });
    expect(result.current[0]).toEqual([second]);
    act(() => {
      result.current[1](third);
      removeFirst();
    });
    expect(result.current[0]).toEqual([second, third]);
    act(() => {
      removeSecond();
    });
    expect(result.current[0]).toEqual([third]);
  });
});
