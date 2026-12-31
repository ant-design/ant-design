import * as React from 'react';
import { isReactRenderable, pickAttrs } from '@rc-component/util';
import { clsx } from 'clsx';

import { isPlainObject } from '../_util/is';
import type { BreadcrumbProps, InternalRouteType, ItemType } from './Breadcrumb';

type AddParameters<TFunction extends (...args: any) => any, TParameters extends [...args: any]> = (
  ...args: [...Parameters<TFunction>, ...TParameters]
) => ReturnType<TFunction>;

type ItemRender = NonNullable<BreadcrumbProps['itemRender']>;
type InternalItemRenderParams = AddParameters<ItemRender, [href?: string]>;

function getBreadcrumbName(route: InternalRouteType, params: any) {
  if (!isReactRenderable(route.title)) {
    return null;
  }
  const paramsKeys = Object.keys(params).join('|');
  return isPlainObject(route.title)
    ? route.title
    : String(route.title).replace(
        new RegExp(`:(${paramsKeys})`, 'g'),
        (replacement, key) => params[key] || replacement,
      );
}

export function renderItem(
  prefixCls: string,
  item: ItemType,
  children: React.ReactNode,
  href?: string,
) {
  if (!isReactRenderable(children)) {
    return null;
  }

  const { className, style, onClick, ...restItem } = item;

  const passedProps = {
    ...pickAttrs(restItem, { data: true, aria: true }),
    style,
    onClick,
  };

  if (href !== undefined) {
    return (
      <a {...passedProps} className={clsx(`${prefixCls}-link`, className)} href={href}>
        {children}
      </a>
    );
  }

  return (
    <span {...passedProps} className={clsx(`${prefixCls}-link`, className)}>
      {children}
    </span>
  );
}

export default function useItemRender(prefixCls: string, itemRender?: ItemRender) {
  const mergedItemRender: InternalItemRenderParams = (item, params, routes, path, href) => {
    if (itemRender) {
      return itemRender(item, params, routes, path);
    }

    const name = getBreadcrumbName(item, params);

    return renderItem(prefixCls, item, name, href);
  };

  return mergedItemRender;
}
