import { createRef } from 'react';
import { renderHook } from '@testing-library/react';

import { useProxyImperativeHandle } from '../hooks/useProxyImperativeHandle';

describe('useProxyImperativeHandle', () => {
  it('gives explicit handle properties priority and forwards other native properties', () => {
    const element = document.createElement('button');
    element.disabled = true;
    element.tabIndex = 3;
    element.title = 'native';
    element.id = 'button';
    const ref = createRef<HTMLButtonElement & { nativeElement: HTMLButtonElement }>();
    const { unmount } = renderHook(() =>
      useProxyImperativeHandle(ref, () => ({
        nativeElement: element,
        disabled: false,
        tabIndex: 0,
        title: '',
      })),
    );
    expect(ref.current?.disabled).toBe(false);
    expect(ref.current?.tabIndex).toBe(0);
    expect(ref.current?.title).toBe('');
    expect(ref.current?.id).toBe('button');
    expect(ref.current?.nativeElement).toBe(element);
    unmount();
    expect(ref.current).toBeNull();
  });

  it('evaluates a handle getter once per access', () => {
    const getValue = jest.fn(() => 'current');
    const ref = createRef<{ value: string }>();
    renderHook(() =>
      useProxyImperativeHandle(ref, () => ({
        nativeElement: document.createElement('input'),
        get value() {
          return getValue();
        },
      })),
    );
    expect(ref.current?.value).toBe('current');
    expect(getValue).toHaveBeenCalledTimes(1);
  });
});
