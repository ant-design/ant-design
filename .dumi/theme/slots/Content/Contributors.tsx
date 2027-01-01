import React, { Suspense, useState } from 'react';
import { Avatar, Button, Flex, Modal } from 'antd';
import { createStaticStyles } from 'antd-style';
import { clsx } from 'clsx';
import { useIntl } from 'dumi';
import useSWR from 'swr';
import type { SWRConfiguration } from 'swr';

import useIsPreviewSite from '../../../hooks/useIsPreviewSite';
import SiteContext from '../SiteContext';
import ContributorAvatar from './ContributorAvatar';
import type { AvatarListItem } from './ContributorAvatar';

const styles = createStaticStyles(({ cssVar, css }) => ({
  listMobile: css`
    margin: 1em 0 !important;
  `,
  title: css`
    font-size: ${cssVar.fontSizeSM};
    opacity: 0.5;
    margin-bottom: ${cssVar.marginXS};
  `,
  list: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 180px), 1fr));
    gap: ${cssVar.marginSM};
    margin: 0;
    padding: 0;
    list-style: none;
    .ant-avatar {
      flex-shrink: 0;
    }
  `,
  moreButton: css`
    margin: 0;
    padding-inline: ${cssVar.paddingXS};
  `,
}));

interface ContributorsProps {
  filename?: string;
}

const MODULE_PATTERNS: ReadonlyArray<[RegExp, string]> = [
  [/^components\/([^/]+)\/index\.(zh-CN|en-US)\.md$/, 'components'],
  [/^docs\/blog\/(.+)\.(zh-CN|en-US)\.md$/, 'blog'],
  [/^docs\/react\/(.+)\.(zh-CN|en-US)\.md$/, 'react'],
  [/^docs\/spec\/(.+)\.(zh-CN|en-US)\.md$/, 'spec'],
];

const fetcher = async (...args: Parameters<typeof fetch>): Promise<string[]> => {
  const response = await fetch(...args);
  if (response.status === 404) {
    return [];
  }
  if (!response.ok) {
    throw new Error(`Failed to fetch contributors: ${response.status}`);
  }
  return response.json();
};

const getContributorKey = (filename?: string): string | null => {
  for (const [pattern, module] of MODULE_PATTERNS) {
    const match = filename?.match(pattern);
    if (match) {
      const [, key] = match;
      return `${module}/${encodeURIComponent(key)}`;
    }
  }
  return null;
};

const swrConfig: SWRConfiguration<string[], Error> = {
  errorRetryCount: 3,
};

const Contributors: React.FC<ContributorsProps> = (props) => {
  const { filename } = props;
  const { formatMessage } = useIntl();
  const { isMobile } = React.use(SiteContext);
  const [open, setOpen] = useState(false);
  const dataKey = getContributorKey(filename);
  const isPreviewSite = useIsPreviewSite();

  const {
    data: logins,
    error,
    isLoading,
  } = useSWR<string[], Error>(
    process.env.NODE_ENV === 'production' && !isPreviewSite && dataKey
      ? [`/contributors/${dataKey}.json`]
      : null,
    fetcher,
    swrConfig,
  );

  if (error) {
    console.error('Failed to fetch contributors data:', error);
    return null;
  }

  if (!logins || !logins?.length || isLoading) {
    return null;
  }

  const contributors = logins.map<AvatarListItem>((login) => ({
    username: login,
    url: `https://github.com/${login}.png?size=24`,
  }));

  const title = formatMessage({ id: 'app.content.contributors' });
  const label = `${title} (${contributors.length})`;
  const remainingCount = Math.max(0, contributors.length - 5);

  return (
    <div className={clsx({ [styles.listMobile]: isMobile })}>
      <div className={styles.title}>{title}</div>
      <Flex gap={4} justify="flex-start" align="center">
        <Avatar.Group size="small">
          {contributors.slice(0, 5).map(({ username, url }) => (
            <Avatar key={username} src={url} alt={username}>
              {username}
            </Avatar>
          ))}
        </Avatar.Group>
        <Button
          type="text"
          className={styles.moreButton}
          aria-label={label}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          {remainingCount > 0
            ? `+${remainingCount}`
            : formatMessage({ id: 'app.content.contributors.all' })}
        </Button>
      </Flex>
      <Modal
        destroyOnHidden
        title={label}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={640}
        centered
        styles={{ body: { maxHeight: '60vh', overflowY: 'auto' } }}
      >
        <ul className={styles.list}>
          {contributors.map((item) => (
            <ContributorAvatar item={item} key={item.username} />
          ))}
        </ul>
      </Modal>
    </div>
  );
};

const SuspenseContributors: React.FC<ContributorsProps> = (props) => (
  <Suspense fallback={null}>
    <Contributors {...props} />
  </Suspense>
);

export default SuspenseContributors;
