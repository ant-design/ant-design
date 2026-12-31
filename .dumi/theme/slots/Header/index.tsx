import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { GithubOutlined, MenuOutlined } from '@ant-design/icons';
import { Alert, Button, Col, ConfigProvider, Popover, Row, Select, Tooltip } from 'antd';
import { createStyles } from 'antd-style';
import type { DefaultOptionType } from 'antd/es/select';
import { clsx } from 'clsx';
import dayjs from 'dayjs';
import { useLocation, useSiteData } from 'dumi';
import DumiSearchBar from 'dumi/theme-default/slots/SearchBar';
import useSWR from 'swr';

import versionsFile from '../../../../public/versions.json';
import useIsMobile from '../../../hooks/useIsMobile';
import useLocale from '../../../hooks/useLocale';
import useLocalStorage from '../../../hooks/useLocalStorage';
import { getBannerData } from '../../../pages/index/components/util';
import ThemeSwitch from '../../common/ThemeSwitch';
import DirectionIcon from '../../icons/DirectionIcon';
import { ANT_DESIGN_NOT_SHOW_BANNER } from '../../layouts/GlobalLayout';
import * as utils from '../../utils';
import SiteContext from '../SiteContext';
import type { SharedProps } from './interface';
import Logo from './Logo';
import Navigation from './Navigation';
import SponsorsNav from './SponsorsNav';
import SwitchBtn from './SwitchBtn';

const toolbarQuery = '(min-width: 1120px)';

export const ANT_LOCAL_TYPE_KEY = 'ANT_LOCAL_TYPE_KEY';

const useStyle = createStyles(({ cssVar, token, css }) => {
  const searchIconColor = '#ced4d9';
  return {
    header: css`
      position: sticky;
      top: 0;
      z-index: 1000;
      max-width: 100%;
      background: ${cssVar.colorBgContainer};
      box-shadow: ${cssVar.boxShadowTertiary};
      backdrop-filter: blur(8px);

      @media only screen and (max-width: ${token.mobileMaxWidth}px) {
        text-align: center;
        border: none;
      }

      .dumi-default-search-bar {
        display: inline-flex;
        align-items: center;
        flex: auto;
        min-width: 0;
        max-width: 220px;
        height: 32px;
        margin: 0;
        margin-inline-end: 16px !important;
        background: ${cssVar.colorBgContainer};
        border-radius: ${cssVar.borderRadiusSM};
        transition: background ${cssVar.motionDurationSlow};

        > svg {
          width: 14px;
          fill: ${searchIconColor};
          flex-shrink: 0;
          margin-inline-start: -6px;
        }

        > input {
          flex: 1;
          min-width: 0;
          height: 100%;
          border: 0;
          background: transparent;
          padding-inline-start: 32px;

          &:focus {
            box-shadow: none;
            background: transparent;
          }

          &::placeholder {
            color: ${searchIconColor};
          }
        }

        &:hover,
        &:focus-within {
          background: ${cssVar.colorFillSecondary};
        }

        .dumi-default-search-shortcut {
          display: none;
        }

        .dumi-default-search-popover {
          inset-inline-start: ${cssVar.paddingSM};
          inset-inline-end: unset;
          z-index: 1;
          &::before {
            inset-inline-start: 100px;
            inset-inline-end: unset;
          }
          & > section {
            scrollbar-width: thin;
            scrollbar-gutter: stable;
          }
        }
      }
    `,
    menuRow: css`
      display: flex;
      align-items: center;
      justify-content: flex-end;
      margin: 0;
      column-gap: 2px;
      padding-inline-end: ${cssVar.paddingMD};

      > * {
        flex: none;
      }

      @media not all and ${toolbarQuery} {
        > ${token.antCls}-menu ~ * {
          display: none;
        }
      }

      .ant-btn {
        font-family: sans-serif;
      }
    `,
    moreMenu: css`
      @media ${toolbarQuery} {
        display: none;
      }
    `,
    dataDirectionIcon: css`
      width: 20px;
    `,
    popoverMenu: {
      width: 300,
      [`${token.antCls}-popover-inner-content`]: {
        padding: 0,
      },
    },
    banner: css`
      width: 100%;
      text-align: center;
      word-break: keep-all;
      user-select: none;
    `,
    link: css`
      margin-inline-start: 10px;
      @media only screen and (max-width: ${token.mobileMaxWidth}px) {
        margin-inline-start: 0;
      }
    `,
    versionSelect: css`
      width: 88px;
      min-width: 88px; // 这个宽度需要和 Empty 状态的宽度保持一致
      margin-inline-end: 6px;
      input {
        scroll-margin-top: 0;
      }
      .rc-virtual-list {
        .rc-virtual-list-holder {
          scrollbar-width: thin;
          scrollbar-gutter: stable;
        }
      }
    `,
  };
});

interface VersionItem {
  version: string;
  url: string;
  chineseMirrorUrl?: string;
}

const fetcher = (...args: Parameters<typeof fetch>) => {
  return fetch(...args).then((res) => res.json());
};

// ================================= Header =================================
const Header: React.FC = () => {
  const [, lang] = useLocale();

  const { pkg } = useSiteData();

  const isChineseMirror =
    typeof window !== 'undefined' && typeof window.location !== 'undefined'
      ? window.location.hostname.includes('.antgroup.com')
      : false;

  const { data: versions = [], isLoading } = useSWR<VersionItem[]>(
    process.env.NODE_ENV === 'production' && typeof window !== 'undefined'
      ? `${window.location.origin}/versions.json`
      : null,
    fetcher,
    {
      fallbackData: versionsFile,
      errorRetryCount: 3,
    },
  );

  const versionOptions = useMemo(() => {
    if (isLoading) {
      return [];
    }
    return versions.map<DefaultOptionType>((item) => {
      const isMatch = item.version.startsWith(pkg.version[0]);
      const label = isMatch ? pkg.version : item.version;
      const value = isChineseMirror && item.chineseMirrorUrl ? item.chineseMirrorUrl : item.url;
      return { value, label };
    });
  }, [versions, isLoading, pkg.version, isChineseMirror]);

  const [menuVisible, setMenuVisible] = useState(false);
  const [showToolbar, setShowToolbar] = useState<boolean>();

  // The mobile menu must be usable while the page demos are still hydrating.
  const isMobile = useIsMobile();
  const { direction, bannerVisible, updateSiteConfig } = React.use(SiteContext);
  const location = useLocation();
  const { pathname, search } = location;

  const { styles } = useStyle();

  const [, setTopBannerDay] = useLocalStorage<string | undefined>(ANT_DESIGN_NOT_SHOW_BANNER, {
    initialValue: undefined,
  });

  const [, setLocalType] = useLocalStorage<string | undefined>(ANT_LOCAL_TYPE_KEY, {
    initialValue: undefined,
  });

  const onDirectionChange = () => {
    updateSiteConfig({ direction: direction !== 'rtl' ? 'rtl' : 'ltr' });
  };

  const onBannerClose = () => {
    updateSiteConfig({ bannerVisible: false });
    setTopBannerDay(dayjs().toISOString());
  };

  useEffect(() => {
    setMenuVisible(false);
  }, [location, isMobile]);

  // CSS picks the initial layout. Unmount hidden triggers to close their popup portals on resize.
  useEffect(() => {
    const media = window.matchMedia(toolbarQuery);
    const update = () => setShowToolbar(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const handleVersionChange = useCallback((url: string) => {
    const currentUrl = window.location.href;
    const currentPathname = window.location.pathname;
    if (/overview/.test(currentPathname) && /0?[1-39][0-3]?x/.test(url)) {
      window.location.href = currentUrl
        .replace(window.location.origin, url)
        .replace(/\/components\/overview/, `/docs${/0(9|10)x/.test(url) ? '' : '/react'}/introduce`)
        .replace(/\/$/, '');
      return;
    }
    // Mirror url must have `/`, we add this for compatible
    const urlObj = new URL(currentUrl.replace(window.location.origin, url));
    if (urlObj.host.includes('antgroup')) {
      urlObj.pathname = `${urlObj.pathname.replace(/\/$/, '')}/`;
      window.location.href = urlObj.toString();
    } else {
      window.location.href = urlObj.href.replace(/\/$/, '');
    }
  }, []);

  const onLangChange = useCallback(() => {
    const currentProtocol = `${window.location.protocol}//`;
    const currentHref = window.location.href.slice(currentProtocol.length);

    setLocalType(utils.isZhCN(pathname) ? 'en-US' : 'zh-CN');

    window.location.href =
      currentProtocol +
      currentHref.replace(
        window.location.pathname,
        utils.getLocalizedPathname(pathname, !utils.isZhCN(pathname), search).pathname,
      );
  }, [pathname, search, setLocalType]);

  const nextDirectionText = useMemo<string>(
    () => (direction !== 'rtl' ? 'RTL' : 'LTR'),
    [direction],
  );

  const getPopupStyle = useMemo<React.CSSProperties>(
    () => (direction === 'rtl' ? { direction: 'ltr', textAlign: 'end' } : {}),
    [direction],
  );

  const isHome = ['', 'index', 'index-cn'].includes(pathname);
  const isZhCN = lang === 'cn';
  const isRTL = direction === 'rtl';

  // Get banner data from site config
  const bannerData = getBannerData();
  const bannerTitle = bannerData?.title || '';
  const bannerHref = bannerData?.href || '';

  const headerClassName = clsx(styles.header, 'clearfix', { 'home-header': isHome });

  const sharedProps: SharedProps = {
    isZhCN,
    isRTL,
  };

  const navigationNode = (
    <Navigation
      key="nav"
      {...sharedProps}
      moreMenuClassName={showToolbar ? undefined : styles.moreMenu}
      isMobile={isMobile}
      directionText={nextDirectionText}
      onLangChange={onLangChange}
      onDirectionChange={onDirectionChange}
    />
  );

  const toolbar = [
    <SponsorsNav key="sponsors" />,
    <Select
      key="version"
      size="small"
      variant="filled"
      loading={isLoading}
      className={styles.versionSelect}
      defaultValue={pkg.version}
      onChange={handleVersionChange}
      styles={{ popup: { root: getPopupStyle } }}
      popupMatchSelectWidth={false}
      getPopupContainer={(trigger) => trigger.parentNode}
      options={versionOptions}
    />,
    <SwitchBtn
      key="lang"
      onClick={onLangChange}
      value={utils.isZhCN(pathname) ? 1 : 2}
      label1="中"
      label2="En"
      tooltip1="中文 / English"
      tooltip2="English / 中文"
    />,
    <SwitchBtn
      key="direction"
      onClick={onDirectionChange}
      value={direction === 'rtl' ? 2 : 1}
      label1={<DirectionIcon className={styles.dataDirectionIcon} direction="ltr" />}
      tooltip1="LTR"
      label2={<DirectionIcon className={styles.dataDirectionIcon} direction="rtl" />}
      tooltip2="RTL"
      pure
      aria-label="RTL Switch Button"
    />,
    <ThemeSwitch key="theme" />,
    <a
      key="github"
      href="https://github.com/ant-design/ant-design"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Tooltip title="GitHub" destroyOnHidden>
        <Button type="text" icon={<GithubOutlined />} style={{ fontSize: 16 }} />
      </Tooltip>
    </a>,
  ];

  const colProps = isHome
    ? [{ flex: 'none' }, { flex: 'auto' }]
    : [
        { xxl: 4, xl: 5, lg: 6, md: 6, sm: 24, xs: 24 },
        { xxl: 20, xl: 19, lg: 18, md: 18, sm: 0, xs: 0 },
      ];

  return (
    <header className={headerClassName}>
      <Popover
        classNames={{ root: styles.popoverMenu }}
        placement="bottomRight"
        content={navigationNode}
        trigger="click"
        open={isMobile && menuVisible}
        arrow={{ pointAtCenter: true }}
        onOpenChange={setMenuVisible}
      >
        <MenuOutlined className="nav-phone-icon" />
      </Popover>
      {isZhCN && bannerVisible && bannerTitle && bannerHref && (
        <ConfigProvider
          theme={{
            token: {
              colorInfoBg: 'linear-gradient(90deg, #84fab0, #8fd3f4)',
              colorTextBase: '#000',
            },
          }}
        >
          <Alert
            className={styles.banner}
            title={
              bannerTitle && bannerHref ? (
                <>
                  <span>{bannerTitle}</span>
                  <a
                    className={styles.link}
                    href={bannerHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      window.gtag?.('event', '点击', {
                        event_category: 'top_banner',
                        event_label: bannerHref,
                      });
                    }}
                  >
                    前往了解
                  </a>
                </>
              ) : null
            }
            type="info"
            banner
            showIcon={false}
            closable={{ closeIcon: true, onClose: onBannerClose }}
          />
        </ConfigProvider>
      )}
      <Row style={{ flexFlow: 'nowrap', height: 64 }}>
        <Col {...colProps[0]}>
          <Logo {...sharedProps} location={location} />
        </Col>
        <Col {...colProps[1]}>
          <div className={styles.menuRow}>
            <DumiSearchBar />
            {!isMobile && navigationNode}
            {!isMobile && showToolbar !== false && toolbar}
          </div>
        </Col>
      </Row>
    </header>
  );
};

export default Header;
