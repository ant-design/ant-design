import * as React from 'react';
import { Link } from 'dumi';
import type { LinkProps } from 'react-router-dom';

import useLocale from '../../../hooks/useLocale';

export type LocaleLinkProps =
  | ({ sourceType: 'a'; to?: never } & React.AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ sourceType: 'Link' } & LinkProps);

const LocaleLink: React.FC<React.PropsWithChildren<LocaleLinkProps>> = (props) => {
  const { sourceType, to, children, ...rest } = props;

  const [, localeType] = useLocale();

  const localeTo = React.useMemo(() => {
    if (!to || typeof to !== 'string') {
      return to;
    }

    // Auto locale switch
    const cells = to.match(/(\/[^#]*)(#.*)?/);
    if (cells) {
      let path = cells[1].replace(/\/$/, '');
      const hash = cells[2] || '';

      if (localeType === 'cn' && !path.endsWith('-cn')) {
        path = `${path}-cn`;
      } else if (localeType === 'en' && path.endsWith('-cn')) {
        path = path.replace(/-cn$/, '');
      }

      return `${path}${hash}`;
    }

    return to;
  }, [localeType, to]);

  if (sourceType === 'a') {
    return <a {...rest}>{children}</a>;
  }

  return (
    <Link {...rest} to={localeTo}>
      {children}
    </Link>
  );
};

export default LocaleLink;
