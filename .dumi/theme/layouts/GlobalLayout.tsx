import React, { useCallback, useEffect, useLayoutEffect } from 'react';
import {
  createCache,
  extractStyle,
  legacyNotSelectorLinter,
  NaNLinter,
  parentSelectorLinter,
  StyleProvider,
} from '@ant-design/cssinjs';
import { HappyProvider } from '@ant-design/happy-work-theme';
import { theme as antdTheme, App, ConfigProvider } from 'antd';
import type { MappingAlgorithm } from 'antd';
import type { DirectionType, ThemeConfig } from 'antd/es/config-provider';
import dayjs from 'dayjs';
import {
  createSearchParams,
  useLocation,
  useOutlet,
  usePrefersColor,
  useSearchParams,
  useServerInsertedHTML,
} from 'dumi';

import { DarkContext } from '../../hooks/useDark';
import useIsMobile from '../../hooks/useIsMobile';
import useLayoutState from '../../hooks/useLayoutState';
import useLocalStorage from '../../hooks/useLocalStorage';
import useTheme, { isThemePreference, useColorPreference } from '../../hooks/useTheme';
import type { Theme } from '../../hooks/useTheme';
import { getBannerData } from '../../pages/index/components/util';
import type { ThemeName } from '../common/ThemeSwitch';
import SiteThemeProvider from '../SiteThemeProvider';
import type { SimpleComponentClassNames, SiteContextProps, SiteState } from '../slots/SiteContext';
import SiteContext from '../slots/SiteContext';

export const ANT_DESIGN_NOT_SHOW_BANNER = 'ANT_DESIGN_NOT_SHOW_BANNER';

// Compatible with old anchors
if (typeof window !== 'undefined') {
  const hashId = location.hash.slice(1);
  if (hashId.startsWith('components-')) {
    if (!document.querySelector<HTMLElement>(`#${hashId}`)) {
      location.hash = `#${hashId.replace(/^components-/, '')}`;
    }
  }
}

// 暗色算法由 resolvedTheme 决定，已包含 auto 跟随系统的情况。
const getAlgorithm = (themes: ThemeName[], resolvedTheme: Theme) => {
  const algorithms: MappingAlgorithm[] = [];
  if (themes.includes('compact')) {
    algorithms.push(antdTheme.compactAlgorithm);
  }
  if (resolvedTheme === 'dark') {
    algorithms.push(antdTheme.darkAlgorithm);
  }
  return algorithms;
};

const GlobalLayout: React.FC = () => {
  const location = useLocation();
  const outlet = useOutlet();
  const [searchParams, setSearchParams] = useSearchParams();
  const isMobile = useIsMobile();
  const [{ theme = [], direction, bannerVisible = false, dynamicTheme }, setSiteState] =
    useLayoutState<SiteState>({
      direction: 'ltr',
      theme: [],
      bannerVisible: false,
      dynamicTheme: undefined,
    });

  const [bannerLastTime] = useLocalStorage<string | undefined>(ANT_DESIGN_NOT_SHOW_BANNER, {
    initialValue: undefined,
  });

  const [, , setDumiPrefersColor] = usePrefersColor();

  const colorTheme = useColorPreference();

  // 初始化时 theme 尚未同步颜色模式，回退到 colorTheme，避免首次渲染总是 light。
  const activeColor = theme.find(isThemePreference);
  const resolvedTheme = useTheme(activeColor ?? colorTheme);

  const isDark = resolvedTheme === 'dark';

  const bannerData = getBannerData();

  const updateSiteConfig = useCallback(
    (props: SiteState) => {
      setSiteState((prev) => ({ ...prev, ...props }));

      const oldSearchStr = searchParams.toString();

      let nextSearchParams: URLSearchParams = searchParams;
      Object.entries(props).forEach((kv) => {
        const [key, value] = kv as [string, string];

        if (key === 'direction') {
          if (value === 'rtl') {
            nextSearchParams.set('direction', 'rtl');
          } else {
            nextSearchParams.delete('direction');
          }
        }
        if (key === 'theme') {
          const arr = Array.isArray(value) ? value : [value];
          const base = arr.filter((t) => !['light', 'dark', 'auto'].includes(t));
          const color = arr.find((t) => t === 'light' || t === 'dark');
          if (color) {
            nextSearchParams = createSearchParams({ ...nextSearchParams, theme: [...base, color] });
          } else {
            nextSearchParams.delete('theme');
          }
        }
      });

      if (nextSearchParams.toString() !== oldSearchStr) {
        setSearchParams(nextSearchParams);
      }
    },
    [searchParams, setSearchParams],
  );

  // 设置 data-prefers-color 属性，在绘制前执行以避免闪烁
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-prefers-color', resolvedTheme);
    // Hydration 首次渲染仍使用服务端的亮色快照，等颜色偏好同步后再移除首屏样式。
    if (activeColor) {
      document.documentElement.removeAttribute('data-antd-initial-dark');
    }
  }, [resolvedTheme, activeColor]);

  // 同步颜色模式给 dumi，代码高亮主题会跟随站点亮暗模式切换
  useEffect(() => {
    try {
      setDumiPrefersColor(resolvedTheme);
    } catch {
      // dumi 会先写入 localStorage 再更新内部状态，存储不可用时忽略这次同步
    }
  }, [resolvedTheme, setDumiPrefersColor]);

  // 主题初始化
  useEffect(() => {
    const urlTheme = searchParams.getAll('theme') as ThemeName[];
    const _direction = searchParams.get('direction') as DirectionType;

    const storedBannerVisible = bannerLastTime && dayjs().diff(dayjs(bannerLastTime), 'day') >= 1;

    const isZhCN = typeof window !== 'undefined' && window.location.pathname.includes('-cn');

    const hasBannerContent = isZhCN && !!bannerData;

    setSiteState((prev) => ({
      ...prev,
      theme: [
        ...urlTheme.filter((t) => !['light', 'dark', 'auto'].includes(t)),
        ...(prev.theme || []).filter((t) => ['light', 'dark', 'auto'].includes(t)),
      ],
      direction: _direction === 'rtl' ? 'rtl' : 'ltr',
      bannerVisible: hasBannerContent && (bannerLastTime ? !!storedBannerVisible : true),
    }));

    // 配合 dumi 的 mirror-notify 脚本使用
    const retrieveMirrorNotification = (window as any)[Symbol.for('antd.mirror-notify')];
    if (typeof retrieveMirrorNotification === 'function') {
      retrieveMirrorNotification();
    }
  }, [bannerData, bannerLastTime, searchParams]);

  // 颜色偏好变化只更新颜色模式，保留动态主题和当前的其他主题设置。
  useEffect(() => {
    setSiteState((prev) => ({
      ...prev,
      theme: [
        ...(prev.theme || []).filter((t) => !['light', 'dark', 'auto'].includes(t)),
        colorTheme,
      ],
    }));
  }, [colorTheme]);

  const siteContextValue = React.useMemo<SiteContextProps>(
    () => ({
      direction,
      updateSiteConfig,
      theme: theme!,
      isDark: isDark!,
      isMobile,
      bannerVisible,
      dynamicTheme,
    }),
    [isMobile, direction, updateSiteConfig, theme, isDark, bannerVisible, dynamicTheme],
  );

  const [themeConfig, componentsClassNames] = React.useMemo<
    [ThemeConfig, SimpleComponentClassNames]
  >(() => {
    const mergedTheme = theme;

    // Ignore `algorithm` from AI-generated theme to preserve user's dark/light preference
    const {
      algorithm: _dynamicAlgorithm,
      token: dynamicToken,
      ...rawComponentsClassNames
    } = dynamicTheme || {};

    // Convert rawComponentsClassNames to nextComponentsClassNames
    const nextComponentsClassNames: any = {};
    Object.keys(rawComponentsClassNames).forEach((key) => {
      nextComponentsClassNames[key] = {
        classNames: (rawComponentsClassNames as any)[key],
      };
    });

    return [
      {
        algorithm: getAlgorithm(mergedTheme, resolvedTheme),
        token: {
          motion: !theme.includes('motion-off'),
          ...dynamicToken,
          // colorBgContainer: 'rgba(255,0,0,0.1)',
        },
        zeroRuntime: process.env.NODE_ENV === 'production',
      },
      nextComponentsClassNames,
    ];
  }, [theme, dynamicTheme, resolvedTheme]);

  const styleCache = React.useMemo(() => createCache(), []);

  useServerInsertedHTML(() => {
    const styleText = extractStyle(styleCache, {
      plain: true,
      types: 'style',
    });
    return <style data-type="antd-cssinjs" dangerouslySetInnerHTML={{ __html: styleText }} />;
  });

  useServerInsertedHTML(() => {
    const styleText = extractStyle(styleCache, {
      plain: true,
      types: ['cssVar', 'token'],
    });
    return (
      <style
        data-type="antd-css-var"
        data-rc-order="prepend"
        data-rc-priority="-9999"
        dangerouslySetInnerHTML={{ __html: styleText }}
      />
    );
  });

  const layout = (
    <DarkContext value={isDark}>
      <StyleProvider
        cache={styleCache}
        layer
        linters={[legacyNotSelectorLinter, parentSelectorLinter, NaNLinter]}
      >
        <SiteContext value={siteContextValue}>
          <SiteThemeProvider theme={themeConfig}>
            <HappyProvider disabled={!theme.includes('happy-work')}>
              <ConfigProvider {...componentsClassNames}>
                <App>{outlet}</App>
              </ConfigProvider>
            </HappyProvider>
          </SiteThemeProvider>
        </SiteContext>
      </StyleProvider>
    </DarkContext>
  );

  // Keep prerendered content during hydration only while we're on the same route.
  const initial = React.useDeferredValue(activeColor ? null : { location, layout });
  return initial?.location === location ? initial.layout : layout;
};

export default GlobalLayout;
