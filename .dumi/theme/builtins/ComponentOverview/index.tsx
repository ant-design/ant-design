import React, { memo, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { SearchOutlined } from '@ant-design/icons';
import {
  Affix,
  Badge,
  BorderBeam,
  Card,
  Col,
  Divider,
  Flex,
  Input,
  Row,
  Tag,
  Typography,
} from 'antd';
import { createStaticStyles, useTheme } from 'antd-style';
import { clsx } from 'clsx';
import { useIntl, useLocation, useSidebarData } from 'dumi';
import debounce from 'lodash/debounce';
import scrollIntoView from 'scroll-into-view-if-needed';
import semver from 'semver';

import Link from '../../common/Link';
import SiteContext from '../../slots/SiteContext';
import type { Component } from './ProComponentsList';
import proComponentsList from './ProComponentsList';

const styles = createStaticStyles(({ cssVar, css }) => ({
  componentsOverviewGroupTitle: css`
    margin-bottom: ${cssVar.marginLG} !important;
  `,
  componentsOverviewTitle: css`
    overflow: hidden;
    color: ${cssVar.colorTextHeading};
    text-overflow: ellipsis;
  `,
  componentsOverviewImg: css`
    display: flex;
    align-items: center;
    justify-content: center;
    height: 152px;
  `,
  coverDarkImgFallback: css`
    box-sizing: border-box;
    max-width: 100%;
    max-height: 100%;
    padding: ${cssVar.paddingSM};
    background-color: #fff;
    border-radius: ${cssVar.borderRadiusLG};
  `,
  componentsOverviewCard: css`
    cursor: pointer;
    transition: all 0.5s;
    &:hover {
      box-shadow:
        0 6px 16px -8px #00000014,
        0 9px 28px #0000000d,
        0 12px 48px 16px #00000008;
    }
  `,
  componentsOverviewAffix: css`
    display: flex;
    transition: all ${cssVar.motionDurationSlow};
    justify-content: space-between;
  `,
  componentsOverviewSearch: css`
    padding: 0;
    box-shadow: none !important;
    .anticon-search {
      color: ${cssVar.colorTextDisabled};
    }
    &:focus-visible,
    &:has(input:focus-visible) {
      outline: none !important;
    }
  `,
  componentsOverviewContent: css`
    &:empty:after {
      display: block;
      padding: ${cssVar.padding} 0 calc(${cssVar.paddingMD} * 2);
      color: ${cssVar.colorTextDisabled};
      text-align: center;
      border-bottom: 1px solid ${cssVar.colorSplit};
      content: 'Not Found';
    }
  `,
}));

const onClickCard = (pathname: string) => {
  window.gtag?.('event', '点击', {
    event_category: '组件总览卡片',
    event_label: pathname,
  });
};

const reportSearch = debounce<(value: string) => void>((value) => {
  window.gtag?.('event', '搜索', {
    event_category: '组件总览卡片',
    event_label: value,
  });
}, 2000);

const { Title } = Typography;

const Overview: React.FC = () => {
  const { isDark } = React.use(SiteContext);

  const data = useSidebarData();
  const [searchBarAffixed, setSearchBarAffixed] = useState<boolean>(false);

  const token = useTheme();
  const { borderRadius, colorBgContainer, fontSizeXL, anchorTop } = token;

  const affixedStyle: CSSProperties = {
    boxShadow: 'rgba(50, 50, 93, 0.25) 0 6px 12px -2px, rgba(0, 0, 0, 0.3) 0 3px 7px -3px',
    padding: 8,
    margin: -8,
    borderRadius,
    backgroundColor: colorBgContainer,
  };

  const { search: urlSearch } = useLocation();
  const { locale, formatMessage } = useIntl();

  const deprecatedText = formatMessage({ id: 'app.components.overview.deprecated' });

  const [search, setSearch] = useState<string>(() => {
    const params = new URLSearchParams(urlSearch);
    if (params.has('s')) {
      return params.get('s') || '';
    }
    return '';
  });

  const sectionRef = useRef<HTMLElement>(null);

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (event.keyCode === 13 && search.trim().length) {
      sectionRef.current?.querySelector<HTMLElement>(`.${styles.componentsOverviewCard}`)?.click();
    }
  };

  const groups = useMemo<{ title: string; children: Component[] }[]>(
    () =>
      data
        .filter((item) => item?.title)
        .map<{ title: string; children: Component[] }>((item) => ({
          title: item?.title || '',
          children: item.children.map((child) => ({
            title: child.frontmatter?.title || '',
            subtitle: child.frontmatter?.subtitle,
            cover: child.frontmatter?.cover,
            coverDark: child.frontmatter?.coverDark,
            tag: child.frontmatter?.tag,
            link: child.link,
          })),
        }))
        .concat([
          {
            title: locale === 'zh-CN' ? '重型组件' : 'Others',
            children:
              locale === 'zh-CN'
                ? proComponentsList
                : proComponentsList.map((component) => ({ ...component, subtitle: '' })),
          },
        ]),
    [data, locale],
  );
  return (
    <section className="markdown" ref={sectionRef}>
      <Divider />
      <Affix offsetTop={anchorTop} onChange={(affixed) => setSearchBarAffixed(!!affixed)}>
        <div
          className={styles.componentsOverviewAffix}
          style={searchBarAffixed ? affixedStyle : {}}
        >
          <Input
            autoFocus
            value={search}
            placeholder={formatMessage({ id: 'app.components.overview.search' })}
            className={styles.componentsOverviewSearch}
            onChange={(e) => {
              setSearch(e.target.value);
              reportSearch(e.target.value);
              if (sectionRef.current && searchBarAffixed) {
                scrollIntoView(sectionRef.current, {
                  scrollMode: 'if-needed',
                  block: 'start',
                  behavior: (actions) =>
                    actions.forEach(({ el, top }) => {
                      el.scrollTop = top - 64;
                    }),
                });
              }
            }}
            onKeyDown={onKeyDown}
            variant="borderless"
            suffix={<SearchOutlined />}
            style={{ fontSize: searchBarAffixed ? fontSizeXL - 2 : fontSizeXL }}
          />
        </div>
      </Affix>
      <Divider />
      <div className={styles.componentsOverviewContent}>
        {groups
          .filter((i) => i?.title)
          .map((group) => {
            const children = group?.children ?? [];
            const keyword = search.trim().toLowerCase();
            const components = keyword
              ? children.filter((component) => {
                  const title = component?.title?.toLowerCase() ?? '';
                  const subtitle = component?.subtitle?.toLowerCase() ?? '';
                  return title.includes(keyword) || subtitle.includes(keyword);
                })
              : children;
            return components?.length ? (
              <div key={group?.title}>
                <Title level={2} className={styles.componentsOverviewGroupTitle}>
                  <Flex gap="small" align="center">
                    <span style={{ fontSize: 24 }}>{group?.title}</span>
                    <Tag style={{ display: 'block' }}>{components.length}</Tag>
                  </Flex>
                </Title>
                <Row gutter={[24, 24]}>
                  {components.map((component) => {
                    let url = component.link;
                    let src = component.cover;

                    /** 是否是外链 */
                    const isExternalLink = url.startsWith('http');

                    /** BorderBeam 组件需要特殊处理 */
                    const isBorderBeam = component.title === 'BorderBeam';

                    /** 是否是已废弃组件 */
                    const isDeprecated = component.tag?.toUpperCase() === 'DEPRECATED';

                    /** 是否是 v6.0.0 及以上版本新增的组件 */
                    const isNewComponent =
                      component.tag &&
                      semver.valid(component.tag) !== null &&
                      semver.gte(component.tag, '6.0.0');

                    if (!isExternalLink) {
                      url += urlSearch;
                    }

                    if (isDark && component.coverDark) {
                      src = component.coverDark;
                    }

                    // BorderBeam draws at z-index 1 inside the card,
                    // so the ribbon needs a higher one to stay above the beam
                    const ribbonStyles = isBorderBeam ? { indicator: { zIndex: 2 } } : undefined;

                    const cardContent = (
                      <Card
                        key={component.title}
                        onClick={() => onClickCard(url)}
                        styles={{
                          body: {
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'bottom right',
                            backgroundSize: '32px 32px',
                            backgroundColor: 'transparent',
                            backgroundImage: component.backgroundImage
                              ? `url(${component.backgroundImage})`
                              : undefined,
                          },
                        }}
                        size="small"
                        className={styles.componentsOverviewCard}
                        title={
                          <div className={styles.componentsOverviewTitle}>
                            {component.title} {component.subtitle}
                          </div>
                        }
                      >
                        <div className={styles.componentsOverviewImg}>
                          {src && (
                            <img
                              src={src}
                              alt={component.title}
                              title={component.title}
                              draggable={false}
                              className={clsx({
                                [styles.coverDarkImgFallback]: isDark && !component.coverDark,
                              })}
                            />
                          )}
                        </div>
                      </Card>
                    );

                    let decoratedCardContent = cardContent;

                    if (isBorderBeam) {
                      decoratedCardContent = (
                        <BorderBeam duration={6} lineWidth={2}>
                          {decoratedCardContent}
                        </BorderBeam>
                      );
                    }

                    if (isDeprecated) {
                      decoratedCardContent = (
                        <Badge.Ribbon color="orange" styles={ribbonStyles} text={deprecatedText}>
                          {decoratedCardContent}
                        </Badge.Ribbon>
                      );
                    }

                    if (isNewComponent) {
                      decoratedCardContent = (
                        <Badge.Ribbon color="green" styles={ribbonStyles} text={component.tag}>
                          {decoratedCardContent}
                        </Badge.Ribbon>
                      );
                    }

                    const linkContent = isExternalLink ? (
                      <a
                        href={url}
                        key={`${component.title}-external-link`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {decoratedCardContent}
                      </a>
                    ) : (
                      <Link to={url} key={`${component.title}-internal-link`}>
                        {decoratedCardContent}
                      </Link>
                    );
                    return (
                      <Col xs={24} sm={12} lg={8} xl={6} key={component.title}>
                        {linkContent}
                      </Col>
                    );
                  })}
                </Row>
              </div>
            ) : null;
          })}
      </div>
    </section>
  );
};

export default memo(Overview);
