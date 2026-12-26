import path from 'node:path';
import * as React from 'react';
import { createCache, StyleProvider } from '@ant-design/cssinjs';
import { ConfigProvider } from 'antd';
import { globSync } from 'glob';

import 'isomorphic-fetch';

import kebabCase from 'lodash/kebabCase';
import { renderToString } from 'react-dom/server';

import { resetWarned } from '../../components/_util/warning';
import { act, fireEvent, render } from '../utils';
import { TriggerMockContext } from './demoTestContext';
import rootPropsTest from './rootPropsTest';

export { rootPropsTest };

const mockNow = Date.parse('2016-11-22');

export type Options = {
  skip?: boolean | string[];
  /** Inject component styles for extended demos that measure computed styles. */
  injectStyles?: boolean;
  testingLib?: boolean;
  testRootProps?: false | object;
  /**
   * Not check component `displayName`, check path only
   */
  nameCheckPathOnly?: boolean;
  /**
   * Post-render function for semantic demo test
   * Called after rendering and before snapshot
   */
  postRenderFn?: (container: HTMLElement) => Promise<void>;
};

function baseTest(doInject: boolean, component: string, options: Options = {}) {
  let errSpy: jest.SpyInstance | undefined;
  afterEach(() => {
    jest.useRealTimers();
    errSpy?.mockRestore();
    errSpy = undefined;
  });

  const files = globSync(`./components/${component}/demo/*.tsx`).filter(
    (file) => !file.includes('_semantic'),
  );
  files.forEach((file) => {
    // to compatible windows path
    file = file.split(path.sep).join('/');
    const testMethod =
      options.skip === true ||
      (Array.isArray(options.skip) && options.skip.includes(path.basename(file)))
        ? test.skip
        : test;

    testMethod(
      doInject ? `renders ${file} extend context correctly` : `renders ${file} correctly`,
      () => {
        resetWarned();

        errSpy = doInject ? jest.spyOn(console, 'error') : undefined;

        jest.useFakeTimers({ now: mockNow });

        let Demo = jest.requireActual(`../../${file}`).default;
        // Inject Trigger status unless skipped
        Demo = typeof Demo === 'function' ? <Demo /> : Demo;
        if (doInject) {
          Demo = (
            <TriggerMockContext.Provider value={{ popupVisible: true }}>
              {Demo}
            </TriggerMockContext.Provider>
          );
        }

        // Most extended demos only snapshot popup markup.
        const mock = doInject && !options.injectStyles ? 'server' : undefined;
        Demo = (
          <ConfigProvider theme={{ hashed: false }}>
            <StyleProvider cache={createCache()} mock={mock}>
              {Demo}
            </StyleProvider>
          </ConfigProvider>
        );

        // Demo Test also include `dist` test which is already uglified.
        // We need test this as SSR instead.
        if (doInject) {
          const { container } = render(Demo);
          expect({ type: 'demo', html: container.innerHTML }).toMatchSnapshot();
        } else {
          const originalConsoleError = console.error;
          const ssrErrorSpy = React.version.startsWith('18.')
            ? jest.spyOn(console, 'error').mockImplementation((message, ...args) => {
                if (!String(message).includes('useLayoutEffect does nothing on the server')) {
                  originalConsoleError(message, ...args);
                }
              })
            : undefined;
          try {
            const html = renderToString(Demo);
            expect({ type: 'demo', html }).toMatchSnapshot();
          } finally {
            ssrErrorSpy?.mockRestore();
          }
        }

        // Snapshot of warning info
        if (errSpy) {
          const errorMessageSet = new Set(errSpy.mock.calls.map((args) => args[0]));
          const errorMessages = Array.from(errorMessageSet).sort();

          // Console log the error messages for debugging
          if (errorMessages.length) {
            console.log(errSpy.mock.calls);
          }

          expect(errorMessages).toMatchSnapshot();
        }
      },
    );
  });
}

/**
 * Inject Trigger to force open in test snapshots
 */
export function extendTest(component: string, options: Options = {}) {
  baseTest(true, component, options);
}

/**
 * Test all the demo snapshots
 */
export default function demoTest(component: string, options: Options = {}) {
  baseTest(false, component, options);

  // Test component name is match the kebab-case
  const testName = test;
  testName('component name is match the kebab-case', () => {
    const kebabName = kebabCase(component);

    // Path should exist

    const Component: React.ComponentType<any> = jest.requireActual(
      `../../components/${kebabName}`,
    ).default;

    if (options.nameCheckPathOnly !== true && Component.displayName) {
      expect(kebabCase(Component.displayName).replace(/^deprecated-/, '')).toBe(kebabName);
    }
  });

  if (options?.testRootProps !== false) {
    rootPropsTest(component, null!, {
      props: options?.testRootProps,
    });
  }
}

/**
 * Helper function to create a post-processing function that clicks buttons by title
 * @param titles Array of button titles to click
 */
export function createPostFn(titles: string[]): (container: HTMLElement) => Promise<void> {
  return async (container: HTMLElement) => {
    for (const title of titles) {
      const button = container.querySelector(`[title="${title}"]`);
      if (button) {
        await act(async () => {
          fireEvent.click(button);
          jest.advanceTimersByTime(100);
        });
      }
    }
  };
}

/**
 * Test semantic demo snapshots (for _semantic.tsx files)
 * Uses render instead of renderToString to get semantic classes
 */
export function semanticDemoTest(component: string, options: Options = {}) {
  // Mock useLocale hook for _semantic.tsx files
  jest.mock('../../.dumi/hooks/useLocale', () => {
    return jest.fn((locales) => {
      return [locales.cn || {}];
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const files = globSync(`./components/${component}/demo/_semantic*.tsx`);
  files.forEach((file) => {
    // to compatible windows path
    file = file.split(path.sep).join('/');
    const testMethod =
      options.skip === true ||
      (Array.isArray(options.skip) && options.skip.includes(path.basename(file)))
        ? test.skip
        : test;

    testMethod(`renders ${file} correctly`, async () => {
      resetWarned();

      jest.useFakeTimers({ now: mockNow });

      let Demo = jest.requireActual(`../../${file}`).default;
      Demo = typeof Demo === 'function' ? <Demo /> : Demo;

      // Inject cssinjs cache to avoid create <style /> element
      Demo = (
        <ConfigProvider theme={{ hashed: false }}>
          <StyleProvider cache={createCache()}>{Demo}</StyleProvider>
        </ConfigProvider>
      );

      // Use render to get container with semantic classes
      const { container } = render(Demo);

      // Run post-render function if provided
      if (options.postRenderFn) {
        await options.postRenderFn(container);
      }

      expect({ type: 'demo', html: container.innerHTML }).toMatchSnapshot();
    });
  });
}
