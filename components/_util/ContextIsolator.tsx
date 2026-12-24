import React from 'react';
import { isReactRenderable } from '@rc-component/util';

import { NoFormStyle } from '../form/context';
import { SiderContext } from '../layout/context';
import { NoCompactStyle } from '../space/CompactContext';

const emptySiderContext = {};

export interface ContextIsolatorProps {
  /** Leave the Space.Compact or Space.Addon around it. */
  space?: boolean;
  /** Leave the Form.Item around it. */
  form?: boolean;
  /** Leave the Layout.Sider around it, so that a Menu inside does not collapse with the Sider. */
  sider?: boolean;
}

const ContextIsolator: React.FC<Readonly<React.PropsWithChildren<ContextIsolatorProps>>> = (
  props,
) => {
  const { space, form, sider, children } = props;
  if (!isReactRenderable(children)) {
    return null;
  }
  let result: React.ReactNode = children;
  if (form) {
    result = (
      <NoFormStyle override status>
        {result}
      </NoFormStyle>
    );
  }
  if (space) {
    result = <NoCompactStyle>{result}</NoCompactStyle>;
  }
  if (sider) {
    result = <SiderContext.Provider value={emptySiderContext}>{result}</SiderContext.Provider>;
  }
  return result;
};

export default ContextIsolator;
