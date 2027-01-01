import '@testing-library/jest-dom';

import format, { plugins } from 'pretty-format';

import { isFunction } from '../components/_util/is';
import { defaultConfig } from '../components/theme/internal';

// Not use dynamic hashed for test env since version will change hash dynamically.
defaultConfig.hashed = false;

if (process.env.LIB_DIR === 'dist') {
  jest.mock('antd', () => jest.requireActual('../dist/antd'));
} else if (process.env.LIB_DIR === 'dist-min') {
  jest.mock('antd', () => jest.requireActual('../dist/antd.min'));
} else if (process.env.LIB_DIR === 'es') {
  jest.mock('antd', () => jest.requireActual('../es'));
  jest.mock('../es/theme/internal', () => {
    const esTheme = jest.requireActual('../es/theme/internal');
    if (esTheme.defaultConfig) {
      esTheme.defaultConfig.hashed = false;
    }

    return esTheme;
  });
}

type SnapshotTarget = HTMLElement | DocumentFragment | HTMLCollection | NodeList | Node[];

function cleanup(node: Node) {
  // Normalize React 18 & 19 diff: React 18 always renders `value=""` on
  // checkbox/radio inputs without a value prop, while React 19 omits it.
  // Remove it so snapshots match across both versions.
  if (
    node instanceof HTMLInputElement &&
    (node.type === 'checkbox' || node.type === 'radio') &&
    node.getAttribute('value') === ''
  ) {
    node.removeAttribute('value');
  }

  // Walk the tree once without rebuilding each subtree or merging adjacent text.
  let child = node.firstChild;
  while (child) {
    const next = child.nextSibling;
    if (child instanceof Text) {
      if (!child.data) {
        child.remove();
      }
    } else {
      cleanup(child);
    }
    child = next;
  }
}

function formatHTML(nodes: Node | Node[]) {
  const roots = Array.isArray(nodes) ? nodes : [nodes];
  roots.forEach((root) => {
    cleanup(root);
    const rootEl = root as HTMLElement;
    if (!isFunction(rootEl.querySelectorAll)) {
      return;
    }
    if (/segmented-item-input/.test(rootEl.className)) {
      rootEl.removeAttribute('checked');
    }
    rootEl.querySelectorAll('input[type="radio"]').forEach((input) => {
      if (/segmented-item-input/.test(input.className)) {
        input.removeAttribute('checked');
      }
    });
  });

  const htmlContent = format(nodes, {
    plugins: [plugins.DOMCollection, plugins.DOMElement],
  });

  const filtered = htmlContent
    .split('\n')
    .filter((line) => line.trim())
    .join('\n');

  return filtered.replace(/(Dnd(?:LiveRegion|DescribedBy))-\d+/g, '$1');
}

/**
 * React 17 & 18 will have different behavior in some special cases:
 *
 * React 17:
 *
 * ```html
 * <span> Hello World </span>
 * ```
 *
 * React 18:
 *
 * ```html
 * <span> Hello World </span>
 * ```
 *
 * These diff is nothing important in front end but will break in snapshot diff.
 */
expect.addSnapshotSerializer({
  test: (element) =>
    typeof HTMLElement !== 'undefined' &&
    (element instanceof HTMLElement ||
      element instanceof DocumentFragment ||
      element instanceof HTMLCollection ||
      (Array.isArray(element) && element[0] instanceof HTMLElement)),
  print: (element) => {
    // Only live DOM needs a copy. Demo HTML is parsed into a temporary container.
    const nodes = element as SnapshotTarget;
    return formatHTML(
      nodes instanceof Node
        ? nodes.cloneNode(true)
        : Array.from(nodes, (node) => node.cloneNode(true)),
    );
  },
});

/** Demo Test only accept render as SSR to make sure align with both `server` & `client` side */
expect.addSnapshotSerializer({
  test: (node) => node && typeof node === 'object' && node.type === 'demo' && node.html,
  // @ts-ignore
  print: ({ html }) => {
    // Create a temporary container to parse HTML
    const container = document.createElement('div');
    container.innerHTML = html;

    const children = Array.from(container.childNodes).filter(
      // Ignore `link` node since React 18 or below not support this
      (node) => node.nodeName !== 'LINK',
    );

    // Clean up `data-reactroot` since React 18 do not have this
    // @ts-ignore
    children.forEach((ele: HTMLElement) => {
      if (typeof ele.removeAttribute === 'function') {
        ele.removeAttribute('data-reactroot');
      }
    });

    return formatHTML(children.length > 1 ? children : children[0]);
  },
});
