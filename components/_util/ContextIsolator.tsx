import React from 'react';
import { isReactRenderable } from '@rc-component/util';

import { NoFormStyle } from '../form/context';
import { SiderContext } from '../layout/context';
import { NoCompactStyle } from '../space/CompactContext';

const emptySiderContext = {};

const ContextIsolator: React.FC<
  Readonly<React.PropsWithChildren<Partial<Record<'space' | 'form', boolean>>>>
> = (props) => {
  const { space, form, children } = props;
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
    // A Menu here is not the Sider's own, so it does not collapse with the Sider.
    result = (
      <SiderContext.Provider value={emptySiderContext}>
        <NoCompactStyle>{result}</NoCompactStyle>
      </SiderContext.Provider>
    );
  }
  return result;
};

export default ContextIsolator;
