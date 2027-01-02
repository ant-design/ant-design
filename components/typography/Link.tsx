import * as React from 'react';

import { isPlainObject } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import type { BlockProps } from './Base';
import Base from './Base';

export interface LinkProps
  extends BlockProps<'a'>,
    Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'type' | keyof BlockProps<'a'>> {
  ellipsis?: boolean;
}

const Link = React.forwardRef<HTMLElement, LinkProps>((props, ref) => {
  const {
    ellipsis,
    rel,
    children,
    // @ts-expect-error: https://github.com/ant-design/ant-design/issues/26622
    navigate: _navigate,
    ...restProps
  } = props;

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Typography.Link');
    warning(!isPlainObject(ellipsis), 'usage', '`ellipsis` only supports boolean value.');
  }

  const mergedProps: LinkProps = {
    ...restProps,
    rel: rel === undefined && restProps.target === '_blank' ? 'noopener noreferrer' : rel,
  };

  if (restProps.disabled) {
    mergedProps.href = undefined;
    mergedProps.role ??= 'link';
    mergedProps['aria-disabled'] = true;
    mergedProps.onClick = undefined;
  }

  return (
    <Base {...mergedProps} ref={ref} ellipsis={!!ellipsis} component="a">
      {children}
    </Base>
  );
});

export default Link;
