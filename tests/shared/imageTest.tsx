import path from 'node:path';
import React from 'react';
// Reference: https://github.com/ant-design/ant-design/pull/24003#discussion_r427267386
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { warning as rcWarning } from '@rc-component/util';
import { extractStaticStyle } from 'antd-style';
import dayjs from 'dayjs';
import fse from 'fs-extra';
import { globSync } from 'glob';
import { JSDOM } from 'jsdom';
import MockDate from 'mockdate';
import type { HTTPRequest, Page, Viewport } from 'puppeteer';
import ReactDOMServer from 'react-dom/server';

import { App, ConfigProvider, theme } from '../../components';
import type { ThemeConfig } from '../../components';
import { fillWindowEnv } from '../setup';
import { act, render } from '../utils';
import { TriggerMockContext } from './demoTestContext';

jest.mock('../../components/grid/hooks/useBreakpoint', () => () => ({}));

const snapshotPath = path.join(process.cwd(), 'imageSnapshots');
fse.ensureDirSync(snapshotPath);

const themes = {
  default: theme.defaultAlgorithm,
  dark: theme.darkAlgorithm,
  compact: theme.compactAlgorithm,
};

// 修复截图快照里面的中文是乱码的问题
const imageSnapshotFontFamily = [
  'Arial',
  '"PingFang SC"',
  '"Hiragino Sans GB"',
  '"Microsoft YaHei"',
  '"Noto Sans CJK SC"',
  '"Noto Sans SC"',
  '"Source Han Sans SC"',
  '"WenQuanYi Micro Hei"',
  'sans-serif',
].join(', ');

interface ImageTestOptions {
  beforeScreenshot?: (testPage: Page) => Promise<void>;
  onlyViewport?: boolean;
  ssr?: boolean | string[];
  openTriggerClassName?: string;
  hoverSelector?: string;
  mobile?: boolean;
  /** Wait for popups to be aligned, which happens asynchronously after render */
  waitForAlign?: boolean;
}

// eslint-disable-next-line jest/no-export
export default function imageTest(
  component: React.ReactElement<any>,
  identifier: string,
  filename: string,
  options: ImageTestOptions,
) {
  let doc: Document;
  let container: HTMLDivElement;

  beforeAll(async () => {
    const dom = new JSDOM('<!DOCTYPE html><body></body></html>', { url: 'http://localhost/' });
    const win = dom.window;
    doc = win.document;

    (global as any).window = win;

    // Fill env
    const keys = Object.getOwnPropertyNames(win).filter((key) => !(key in global));

    keys.forEach((key) => {
      (global as any)[key] = win[key];
    });

    // Fake Resize Observer
    global.ResizeObserver = function FakeResizeObserver() {
      return {
        observe() {},
        unobserve() {},
        disconnect() {},
      };
    } as unknown as typeof ResizeObserver;

    // Fake promise not called
    global.fetch = function mockFetch() {
      return {
        then() {
          return this;
        },
        catch() {
          return this;
        },
        finally() {
          return this;
        },
      };
    } as unknown as typeof fetch;

    // Fake matchMedia
    win.matchMedia = (() => ({
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    })) as unknown as typeof matchMedia;

    // Fill window
    fillWindowEnv(win);

    await page.setRequestInterception(true);
  });

  beforeEach(() => {
    page.removeAllListeners('request'); // 保证没有历史残留
    doc.body.innerHTML = `<div id="root"></div>`;
    container = doc.querySelector<HTMLDivElement>('#root')!;
  });

  afterEach(() => {
    page.removeAllListeners('request'); // 保证没有历史残留
    MockDate.reset();
  });

  afterAll(async () => {
    await page.setRequestInterception(false);
  });

  const test = (
    name: string,
    suffix: string,
    themedComponent: React.ReactElement<any>,
    mobile = false,
  ) => {
    it(name, async () => {
      const sharedViewportConfig: Partial<Viewport> = {
        isMobile: mobile,
        hasTouch: mobile,
      };

      await page.setViewport({ width: 800, height: 600, ...sharedViewportConfig });

      const onRequestHandle = (request: HTTPRequest) => {
        if (request.isInterceptResolutionHandled?.()) {
          return;
        }
        if (['image'].includes(request.resourceType())) {
          request.abort();
        } else {
          request.continue();
        }
      };

      const { openTriggerClassName } = options;

      const requestListener = (request: any) => onRequestHandle(request as HTTPRequest);

      MockDate.set(dayjs('2016-11-22').valueOf());
      page.on('request', requestListener);

      await page.goto(`file://${process.cwd()}/tests/index.html`, {
        waitUntil: 'domcontentloaded',
      });
      await page.addStyleTag({ path: `${process.cwd()}/components/style/reset.css` });
      // Disable animation & transition (including pseudo-elements like
      // `::before`/`::after`, used by Menu/Tabs/Carousel active bars) to avoid
      // capturing intermediate frames, which makes the rendered width/content
      // flaky across runs.
      await page.addStyleTag({
        content: '*,*::before,*::after{animation: none!important; transition: none!important;}',
      });

      const cache = createCache();

      const emptyStyleHolder = doc.createElement('div');

      let element = (
        <StyleProvider cache={cache} container={emptyStyleHolder}>
          <App>{themedComponent}</App>
        </StyleProvider>
      );

      // Do inject open trigger
      if (openTriggerClassName) {
        element = (
          <TriggerMockContext.Provider value={{ popupVisible: true }}>
            {element}
          </TriggerMockContext.Provider>
        );
      }

      let html: string;
      let styleStr: string;

      if (
        options.ssr &&
        (options.ssr === true || options.ssr.some((demoName) => filename.includes(demoName)))
      ) {
        html = ReactDOMServer.renderToString(element);
        styleStr = extractStyle(cache) + extractStaticStyle(html).map((item) => item.tag);
      } else {
        const { unmount } = render(element, { container });
        if (options.waitForAlign) {
          await act(async () => {});
        }
        html = container.innerHTML;
        styleStr = extractStyle(cache) + extractStaticStyle(html).map((item) => item.tag);
        // We should extract style before unmount
        unmount();
      }

      // Remove mobile css for hardcode since CI will always think as mobile
      if (!mobile) {
        styleStr = styleStr.replace(/@media\(hover:\s*none\)/g, '@media(hover:not-valid)');
      }

      if (openTriggerClassName) {
        styleStr += `<style>
          .${openTriggerClassName} {
            position: relative !important;
            left: 0 !important;
            top: 0 !important;
            opacity: 1 !important;
            display: inline-block !important;
            vertical-align: top !important;
          }
        </style>`;
      }

      await page.evaluate(
        (innerHTML: string, ssrStyle: string, triggerClassName?: string) => {
          const root = document.querySelector<HTMLDivElement>('#root')!;
          root.innerHTML = innerHTML;
          const head = document.querySelector<HTMLElement>('head')!;
          head.innerHTML += ssrStyle;
          // Inject open trigger with block style
          if (triggerClassName) {
            document.querySelectorAll<HTMLElement>(`.${triggerClassName}`).forEach((node) => {
              const blockStart = document.createElement('div');
              const blockEnd = document.createElement('div');
              node.parentNode?.insertBefore(blockStart, node);
              node.parentNode?.insertBefore(blockEnd, node.nextSibling);
            });
          }
        },
        html,
        styleStr,
        openTriggerClassName || '',
      );

      if (options.hoverSelector) {
        await page.hover(options.hoverSelector);
      }

      // Wait for fonts to be ready and the layout to settle BEFORE measuring
      // the page size. Otherwise the rendered width/height may shift after the
      // screenshot is taken, making the visual diff flaky.
      await page.evaluate(async () => {
        // Wait fonts ready, but cap it at 1000ms as a safety net so a stuck
        // font load can never hang the screenshot.
        await Promise.race([
          document.fonts?.ready ?? Promise.resolve(),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ]);
        // Always settle the layout with raf * 2, regardless of which branch
        // above resolved first.
        await new Promise((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve(true);
            });
          });
        });
      });

      await options.beforeScreenshot?.(page);

      if (!options.onlyViewport) {
        // Get scroll height of the rendered page and set viewport
        const bodyHeight = await page.evaluate(() => document.body.scrollHeight);
        // loooooong image
        rcWarning(
          bodyHeight < 4096, // Expected height
          `[IMAGE TEST] [${identifier}] may cause screenshots to be very long and unacceptable.
            Please consider using \`onlyViewport: ["filename.tsx"]\`, read more: https://github.com/ant-design/ant-design/pull/52053`,
        );
        await page.setViewport({ width: 800, height: bodyHeight, ...sharedViewportConfig });
      }

      const image = await page.screenshot({ fullPage: !options.onlyViewport });
      await fse.writeFile(path.join(snapshotPath, `${identifier}${suffix}.png`), image);
      MockDate.reset();
      page.off('request', requestListener);
    });
  };

  if (!options.mobile) {
    Object.entries(themes).forEach(([key, algorithm]) => {
      const configTheme: ThemeConfig = {
        algorithm,
        token: {
          fontFamily: imageSnapshotFontFamily,
        },
      };

      test(
        `component image screenshot should correct ${key}`,
        `.${key}`,
        <div
          key={`theme-${key}`}
          style={{
            padding: '24px 12px',
            backgroundColor: key === 'dark' ? '#000' : undefined,
            fontFamily: imageSnapshotFontFamily,
          }}
        >
          <ConfigProvider theme={configTheme}>{component}</ConfigProvider>
        </div>,
      );
    });
  } else {
    // Mobile Snapshot
    test(
      identifier,
      `.mobile`,
      <div style={{ fontFamily: imageSnapshotFontFamily }} key={`mobile-${identifier}`}>
        {component}
      </div>,
      true,
    );
  }
}

type Options = {
  skip?: boolean | string[];
  // 方便调试单个 demo 用
  only?: string[];
  onlyViewport?: boolean | string[];
  /** Use SSR render instead. Only used when the third part deps component */
  ssr?: boolean | string[];
  /** Open Trigger to check the popup render */
  openTriggerClassName?: string;
  mobile?: string[];
};

// eslint-disable-next-line jest/no-export
export function imageDemoTest(component: string, options: Options = {}) {
  let describeMethod = options.skip === true ? describe.skip : describe;
  const files = options.only
    ? options.only.map((file) => `./components/${component}/demo/${file}`)
    : globSync(`./components/${component}/demo/*.tsx`).filter(
        (file) => !file.includes('_semantic'),
      );

  const mobileDemos: [file: string, node: React.ReactElement<any>][] = [];

  const getTestOption = (file: string) => ({
    onlyViewport:
      options.onlyViewport === true ||
      (Array.isArray(options.onlyViewport) && options.onlyViewport.includes(path.basename(file))),
    ssr: options.ssr,
    openTriggerClassName: options.openTriggerClassName,
  });

  files.forEach((file) => {
    const shouldSkip = Array.isArray(options.skip) && options.skip.includes(path.basename(file));
    describeMethod = shouldSkip ? describe.skip : describe;

    describeMethod(`Test ${file} image`, () => {
      // Only require the demo file if it's not skipped to avoid dependency issues
      if (!shouldSkip) {
        let Demo = jest.requireActual(`../../${file}`).default;
        if (typeof Demo === 'function') {
          Demo = <Demo />;
        }
        imageTest(Demo, `${component}-${path.basename(file, '.tsx')}`, file, getTestOption(file));

        // Check if need mobile test
        if ((options.mobile || []).includes(path.basename(file))) {
          mobileDemos.push([file, Demo]);
        }
      }
    });
  });

  if (mobileDemos.length) {
    describeMethod(`Test mobile image`, () => {
      beforeAll(async () => {
        await jestPuppeteer.resetPage();
      });

      mobileDemos.forEach(([file, Demo]) => {
        imageTest(Demo, `${component}-${path.basename(file, '.tsx')}`, file, {
          ...getTestOption(file),
          mobile: true,
        });
      });
    });
  }
}
