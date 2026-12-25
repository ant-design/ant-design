import React, { forwardRef } from 'react';
import { clsx } from 'clsx';

import getReactVersion from '../_util/getReactVersionCanDelMe';
import type { InternalPanelProps, PanelProps } from './interface';

// React 18 forwards `inert` as a string, while React 19 expects a boolean.
const [reactMajor] = getReactVersion();
const inertProps = { inert: reactMajor >= 19 ? true : '' } as React.HTMLAttributes<HTMLDivElement>;

export const InternalPanel = forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<InternalPanelProps>
>((props, ref) => {
  const {
    prefixCls,
    className,
    children,
    destroyOnHidden = false,
    size,
    style,
    supportMotion,
  } = props;

  const isCollapsed = size === 0 || (typeof size === 'string' && Number.parseFloat(size) === 0);

  const panelClassName = clsx(
    `${prefixCls}-panel`,
    {
      [`${prefixCls}-panel-hidden`]: isCollapsed,
      [`${prefixCls}-panel-transition`]: supportMotion,
    },
    className,
  );

  const hasSize = size !== undefined;

  return (
    <div
      ref={ref}
      {...(isCollapsed && inertProps)}
      className={panelClassName}
      style={{
        ...style,
        // Use auto when start from ssr
        flexBasis: hasSize ? size : 'auto',
        flexGrow: hasSize ? 0 : 1,
      }}
    >
      {!(destroyOnHidden && isCollapsed) && children}
    </div>
  );
});

if (process.env.NODE_ENV !== 'production') {
  InternalPanel.displayName = 'Panel';
}

const Panel: React.FC<React.PropsWithChildren<PanelProps>> = () => null;

export default Panel;
