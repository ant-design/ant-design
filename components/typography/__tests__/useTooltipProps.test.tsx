import React from 'react';
import { renderHook } from '@testing-library/react';

import useTooltipProps from '../hooks/useTooltipProps';

describe('Typography ellipsis tooltip', () => {
  it('retains node arrays across changes between title and config forms', () => {
    const title = [<strong key="label">Status</strong>, ' ready'];
    type Props = { tooltip: Parameters<typeof useTooltipProps>[0] };
    const initialProps: Props = { tooltip: title };
    const { result, rerender } = renderHook(
      ({ tooltip }: Props) => useTooltipProps(tooltip, 'edited', 'children'),
      { initialProps },
    );
    expect(result.current).toEqual({ title });
    rerender({ tooltip: { placement: 'bottom' } });
    expect(result.current).toEqual({ title: 'edited', placement: 'bottom' });
    rerender({ tooltip: { title, placement: 'top' } });
    expect(result.current).toEqual({ title, placement: 'top' });
    rerender({ tooltip: true });
    expect(result.current).toEqual({ title: 'edited' });
  });
});
