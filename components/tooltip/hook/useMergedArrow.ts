import React from 'react';

import type { AbstractTooltipProps } from '..';
import type { TooltipConfig } from '../../config-provider/context';

interface MergedArrow {
  show: boolean;
  pointAtCenter?: boolean;
}
const useMergedArrow = (
  providedArrow?: AbstractTooltipProps['arrow'],
  providedContextArrow?: TooltipConfig['arrow'],
): MergedArrow => {
  const toConfig = (arrow?: boolean | AbstractTooltipProps['arrow']): Partial<MergedArrow> =>
    typeof arrow === 'boolean' ? { show: arrow } : arrow || {};

  return React.useMemo(() => {
    const arrowConfig = toConfig(providedArrow);
    const contextArrowConfig = toConfig(providedContextArrow);

    return {
      ...contextArrowConfig,
      ...arrowConfig,
      show: arrowConfig.show ?? contextArrowConfig.show ?? true,
    };
  }, [providedArrow, providedContextArrow]);
};

/**
 * The merged `arrow` for semantic functions: a boolean, unless `pointAtCenter` is configured.
 */
export const getSemanticArrow = (arrow: MergedArrow): AbstractTooltipProps['arrow'] =>
  arrow.show && (arrow.pointAtCenter === undefined || arrow);

export default useMergedArrow;
