import * as React from 'react';

import { isPlainObject } from '../../_util/is';
import { isFragment } from '../../_util/reactNode';
import type { PanelProps } from '../interface';

export type ItemType = Omit<PanelProps, 'collapsible'> & {
  panelKey: string;
  collapsible: {
    start?: boolean;
    end?: boolean;
    showCollapsibleIcon: 'auto' | boolean;
  };
};

function getCollapsible(collapsible?: PanelProps['collapsible']): ItemType['collapsible'] {
  if (isPlainObject(collapsible)) {
    return {
      ...collapsible,
      showCollapsibleIcon:
        collapsible.showCollapsibleIcon === undefined ? 'auto' : collapsible.showCollapsibleIcon,
    };
  }

  const mergedCollapsible = !!collapsible;
  return {
    start: mergedCollapsible,
    end: mergedCollapsible,
    showCollapsibleIcon: 'auto',
  };
}

/**
 * Convert `children` into `items`.
 * `React.Children.toArray` gives a panel the same key when other panels are added or removed.
 */
function getItems(children: React.ReactNode, parentKey = ''): ItemType[] {
  // eslint-disable-next-line react/no-children-to-array
  return React.Children.toArray(children).flatMap((node) => {
    if (!React.isValidElement<React.PropsWithChildren<PanelProps>>(node)) {
      return [];
    }

    const panelKey = `${parentKey}${node.key}`;
    if (isFragment(node)) {
      return getItems(node.props.children, panelKey);
    }

    const { collapsible, ...restProps } = node.props;
    return [{ ...restProps, panelKey, collapsible: getCollapsible(collapsible) }];
  });
}

function useItems(children: React.ReactNode): ItemType[] {
  return React.useMemo(() => getItems(children), [children]);
}

export default useItems;
