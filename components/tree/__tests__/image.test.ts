import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PNG } from 'pngjs';
import type { Page } from 'puppeteer';

import { imageDemoTest } from '../../../tests/shared/imageTest';

interface MotionHarnessConfig {
  initialExpandedKeys: string[];
  height?: number;
  virtual?: boolean;
}

interface MotionHarnessWindow extends Window {
  __mountTreeMotion?: (config: MotionHarnessConfig) => void;
  __setTreeExpandedKeys?: (keys: string[]) => void;
}

interface SampleBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface MotionSample {
  transitionProperties: string[];
  opacity: number;
  height: number;
  motionConnectorRGB: number | null;
  staticConnectorRGB: number | null;
}

const HARNESS_CODE = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import ConfigProvider from '../../config-provider';
import Tree from '..';

const nestedData = [
  {
    title: 'parent',
    key: 'parent',
    children: [
      {
        title: 'branch',
        key: 'branch',
        children: [
          { title: 'leaf-1', key: 'leaf-1' },
          { title: 'leaf-2', key: 'leaf-2' },
          { title: 'leaf-3', key: 'leaf-3' },
        ],
      },
      { title: 'sibling', key: 'sibling' },
    ],
  },
  { title: 'next-parent', key: 'next-parent' },
];

const virtualData = [
  {
    title: 'v-parent',
    key: 'v-parent',
    children: [
      {
        title: 'v-branch',
        key: 'v-branch',
        children: Array.from({ length: 6 }, (_, i) => ({
          title: 'v-leaf-' + i,
          key: 'v-leaf-' + i,
        })),
      },
      ...Array.from({ length: 20 }, (_, i) => ({
        title: 'v-sib-' + i,
        key: 'v-sib-' + i,
      })),
    ],
  },
  { title: 'v-next-parent', key: 'v-next-parent' },
];

function Harness({ config }) {
  const [expandedKeys, setExpandedKeys] = React.useState(config.initialExpandedKeys);
  React.useEffect(() => {
    window.__setTreeExpandedKeys = setExpandedKeys;
    return () => {
      delete window.__setTreeExpandedKeys;
    };
  }, []);

  return React.createElement(
    ConfigProvider,
    {
      theme: {
        token: {
          colorBorder: '#000000',
          colorBgContainer: '#ffffff',
          motionDurationMid: '0.4s',
          motionEaseInOut: 'linear',
        },
      },
    },
    React.createElement(
      'div',
      { style: { padding: 16, background: '#ffffff' } },
      React.createElement(Tree, {
        showLine: true,
        height: config.height,
        expandedKeys,
        onExpand: (keys) => setExpandedKeys(keys),
        treeData: config.virtual ? virtualData : nestedData,
      }),
    ),
  );
}

let currentRoot = null;
window.__mountTreeMotion = (config) => {
  const container = document.getElementById('root');
  if (currentRoot) {
    currentRoot.unmount();
  }
  delete window.__setTreeExpandedKeys;
  container.innerHTML = '';
  currentRoot = createRoot(container);
  currentRoot.render(React.createElement(Harness, { config }));
};
`;

const bundleMotionHarness = (): string => {
  const virtualEntryPath = path.join(
    process.cwd(),
    'components/tree/__tests__/__motion_harness__.tsx',
  );
  const buildScript = `
    import fs from 'node:fs';
    import { build } from 'vite';
    const entry = ${JSON.stringify(virtualEntryPath)};
    const code = fs.readFileSync(0, 'utf8');
    const result = await build({
      root: process.cwd(),
      configFile: false,
      logLevel: 'silent',
      define: { 'process.env.NODE_ENV': '"production"' },
      plugins: [{
        name: 'virtual-tree-motion-harness',
        resolveId(id) { return id === entry ? entry : null; },
        load(id) { return id === entry ? code : null; },
      }],
      build: {
        write: false,
        minify: false,
        lib: { entry, formats: ['iife'], name: 'TreeMotionHarness' },
      },
    });
    const output = Array.isArray(result) ? result[0] : result;
    process.stdout.write(output.output[0].code);
  `;

  return execFileSync(process.execPath, ['--input-type=module', '-e', buildScript], {
    cwd: process.cwd(),
    input: HARNESS_CODE,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
};

const sampleDarkestPixelInBox = (png: PNG, box: SampleBox | null): number | null => {
  if (!box || box.right - box.left < 2 || box.bottom - box.top < 2) {
    return null;
  }
  const x0 = Math.max(0, Math.floor(box.left));
  const x1 = Math.min(png.width - 1, Math.ceil(box.right));
  const y = Math.min(png.height - 1, Math.max(0, Math.floor((box.top + box.bottom) / 2)));
  let minChannel = 255;
  for (let x = x0; x <= x1; x += 1) {
    const idx = (y * png.width + x) * 4;
    const red = png.data[idx];
    if (red < minChannel) {
      minChannel = red;
    }
  }
  return minChannel;
};

const waitForMotion = async (testPage: Page, className: string) => {
  await testPage.waitForFunction(
    (activeClassName) => {
      const el = document.querySelector(`.ant-tree-treenode-motion.${activeClassName}`);
      return !!el?.getAnimations().length;
    },
    { timeout: 5000 },
    className,
  );
};

const pauseMotionAtMidpoint = async (testPage: Page, className: string) => {
  await waitForMotion(testPage, className);
  return testPage.evaluate(async () => {
    const el = document.querySelector<HTMLElement>('.ant-tree-treenode-motion')!;
    const anims = el.getAnimations();
    const transitionProperties: string[] = [];

    for (const anim of anims) {
      const timing = anim.effect?.getComputedTiming();
      const duration = Number(timing?.duration) || 400;
      anim.pause();
      anim.currentTime = duration * 0.5;
      if ('transitionProperty' in anim && typeof anim.transitionProperty === 'string') {
        transitionProperties.push(anim.transitionProperty);
      }
    }

    await new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });

    return transitionProperties;
  });
};

const sampleMidpointMotion = async (
  testPage: Page,
  requiredClassName: string,
): Promise<MotionSample> => {
  const transitionProperties = await pauseMotionAtMidpoint(testPage, requiredClassName);
  const metrics = await testPage.evaluate(() => {
    const el = document.querySelector<HTMLElement>('.ant-tree-treenode-motion')!;
    const motionRect = el.getBoundingClientRect();
    const motionUnit = el.querySelector<HTMLElement>(
      '.ant-tree-indent-unit:first-child:not(.ant-tree-indent-unit-end)',
    );
    const motionUnitRect = motionUnit?.getBoundingClientRect();

    const staticUnit = Array.from(document.querySelectorAll<HTMLElement>('.ant-tree-treenode'))
      .filter(
        (node) => !node.hasAttribute('aria-hidden') && !node.closest('.ant-tree-treenode-motion'),
      )
      .map((node) =>
        node.querySelector<HTMLElement>(
          '.ant-tree-indent-unit:first-child:not(.ant-tree-indent-unit-end)',
        ),
      )
      .find(Boolean);
    const staticUnitRect = staticUnit?.getBoundingClientRect();

    return {
      opacity: Number(getComputedStyle(el).opacity),
      height: Number.parseFloat(getComputedStyle(el).height),
      motionConnectorBox: motionUnitRect
        ? {
            left: motionUnitRect.left,
            right: motionUnitRect.right,
            top: Math.max(motionRect.top, motionUnitRect.top),
            bottom: Math.min(motionRect.bottom, motionUnitRect.bottom),
          }
        : null,
      staticConnectorBox: staticUnitRect
        ? {
            left: staticUnitRect.left,
            right: staticUnitRect.right,
            top: staticUnitRect.top,
            bottom: staticUnitRect.bottom,
          }
        : null,
    };
  });

  const screenshot = await testPage.screenshot({ type: 'png' });
  const png = PNG.sync.read(Buffer.from(screenshot));

  return {
    transitionProperties,
    opacity: metrics.opacity,
    height: metrics.height,
    motionConnectorRGB: sampleDarkestPixelInBox(png, metrics.motionConnectorBox),
    staticConnectorRGB: sampleDarkestPixelInBox(png, metrics.staticConnectorBox),
  };
};

describe('Tree image', () => {
  imageDemoTest('tree', { skip: ['virtual-scroll.tsx', 'big-data.tsx', 'scroll-to.tsx'] });

  describe('showLine motion visual regression', () => {
    let motionPage: Page;

    beforeAll(async () => {
      const bundleCode = bundleMotionHarness();
      motionPage = await browser.newPage();
      await motionPage.setViewport({ width: 600, height: 400, deviceScaleFactor: 1 });
      await motionPage.setContent(
        '<!doctype html><html><body style="margin:0;background:#ffffff"><div id="root"></div></body></html>',
      );
      await motionPage.addScriptTag({ content: bundleCode });
    });

    afterAll(async () => {
      await motionPage?.close();
    });

    const mountScenario = async (config: MotionHarnessConfig) => {
      const hasStaleSetter = await motionPage.evaluate((cfg) => {
        const harness = window as MotionHarnessWindow;
        const previousSetter = harness.__setTreeExpandedKeys;
        harness.__mountTreeMotion!(cfg);
        return !!previousSetter && harness.__setTreeExpandedKeys === previousSetter;
      }, config);
      expect(hasStaleSetter).toBe(false);
      await motionPage.waitForSelector('.ant-tree-treenode:not([aria-hidden="true"])');
      await motionPage.waitForFunction(
        () => !!(window as MotionHarnessWindow).__setTreeExpandedKeys,
      );
    };

    const setExpandedKeys = async (keys: string[]) => {
      await motionPage.evaluate((nextKeys) => {
        (window as MotionHarnessWindow).__setTreeExpandedKeys!(nextKeys);
      }, keys);
    };

    const finishMotion = async () => {
      await motionPage.evaluate(() => {
        document
          .querySelector<HTMLElement>('.ant-tree-treenode-motion')
          ?.getAnimations()
          .forEach((anim) => {
            anim.play();
          });
      });
      await motionPage.waitForFunction(() => !document.querySelector('.ant-tree-treenode-motion'), {
        timeout: 5000,
      });
    };

    it('keeps painted outer connector opaque during nested expand and collapse', async () => {
      await mountScenario({ initialExpandedKeys: ['parent'] });
      await setExpandedKeys(['parent', 'branch']);

      const expandSample = await sampleMidpointMotion(
        motionPage,
        'ant-motion-collapse-appear-active',
      );
      expect(expandSample.transitionProperties).toEqual(['height']);
      expect(expandSample.opacity).toBe(1);
      expect(expandSample.height).toBeGreaterThan(0);
      expect(expandSample.staticConnectorRGB).toBe(0);
      expect(expandSample.motionConnectorRGB).toBe(expandSample.staticConnectorRGB);

      await finishMotion();

      await setExpandedKeys(['parent']);
      const collapseSample = await sampleMidpointMotion(
        motionPage,
        'ant-motion-collapse-leave-active',
      );
      expect(collapseSample.transitionProperties).toEqual(['height']);
      expect(collapseSample.opacity).toBe(1);
      expect(collapseSample.height).toBeGreaterThan(0);
      expect(collapseSample.staticConnectorRGB).toBe(0);
      expect(collapseSample.motionConnectorRGB).toBe(collapseSample.staticConnectorRGB);

      await finishMotion();
    });

    it('settles after reversing an in-progress expansion', async () => {
      await mountScenario({ initialExpandedKeys: ['parent'] });
      await setExpandedKeys(['parent', 'branch']);
      await pauseMotionAtMidpoint(motionPage, 'ant-motion-collapse-appear-active');

      await setExpandedKeys(['parent']);
      await waitForMotion(motionPage, 'ant-motion-collapse-leave-active');
      await finishMotion();

      const settled = await motionPage.evaluate(() => ({
        hasLeaf: document.body.textContent?.includes('leaf-1') ?? false,
        hasSibling: document.body.textContent?.includes('sibling') ?? false,
      }));
      expect(settled).toEqual({ hasLeaf: false, hasSibling: true });
    });

    it('keeps painted outer connector opaque in a virtualized showLine tree', async () => {
      await mountScenario({
        height: 180,
        virtual: true,
        initialExpandedKeys: ['v-parent'],
      });
      await setExpandedKeys(['v-parent', 'v-branch']);

      const expandSample = await sampleMidpointMotion(
        motionPage,
        'ant-motion-collapse-appear-active',
      );
      expect(expandSample.transitionProperties).toEqual(['height']);
      expect(expandSample.opacity).toBe(1);
      expect(expandSample.staticConnectorRGB).toBe(0);
      expect(expandSample.motionConnectorRGB).toBe(expandSample.staticConnectorRGB);

      await finishMotion();

      await setExpandedKeys(['v-parent']);
      const collapseSample = await sampleMidpointMotion(
        motionPage,
        'ant-motion-collapse-leave-active',
      );
      expect(collapseSample.transitionProperties).toEqual(['height']);
      expect(collapseSample.opacity).toBe(1);
      expect(collapseSample.staticConnectorRGB).toBe(0);
      expect(collapseSample.motionConnectorRGB).toBe(collapseSample.staticConnectorRGB);

      await finishMotion();
    });
  });
});
