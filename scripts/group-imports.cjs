const fs = require('node:fs');
const path = require('node:path');
const glob = require('fast-glob');

// Keep related SVG paths and style hooks close enough to share gzip's 32 KiB window.
// These extra imports are ordering hints. Components must still import and call
// their own style hooks so styles work when the entry is tree-shaken or bypassed.
function collectImports(root) {
  const icons = new Set();
  const styles = new Set();
  const files = glob.sync('**/*.{ts,tsx,js}', {
    cwd: root,
    ignore: ['**/__tests__/**', '**/demo/**', '**/style/**', '**/*.d.ts', 'index.*'],
  });

  for (const file of files) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const pattern =
      /^import \w+(?:, \{.*\})? from ['"](\.\/style(?:\/[\w-]+)?|@ant-design\/icons\/(?:es\/icons\/)?\w+)['"]/gm;
    for (const [, request] of source.matchAll(pattern)) {
      if (request.startsWith('.')) {
        styles.add(`./${path.posix.join(path.posix.dirname(file), request)}`);
      } else {
        icons.add(request);
      }
    }
  }
  return [...[...icons].sort(), ...[...styles].sort()];
}

// Utoopack drops empty imports, so the full UMD build references every binding.
// Copying the void expression to ESM would keep unused icons in webpack bundles
// when consumers import a local export such as unstableSetRender.
module.exports = function groupImports(source) {
  if (this.context !== path.resolve(__dirname, '../components')) {
    return source;
  }
  const imports = collectImports(this.context);
  const names = imports.map((_, i) => `__group${i}`);
  const header = imports.map((request, i) => `import ${names[i]} from '${request}';`);
  return [...header, `void [${names.join(', ')}];`, source].join('\n');
};

// Run after compile completes. The finalize hook can fire before all files in es/
// have been written, and the compiled icon paths differ from the source paths.
if (require.main === module) {
  const root = path.resolve(__dirname, '../es');
  const entry = path.join(root, 'index.js');
  const source = fs.readFileSync(entry, 'utf8');
  // Keep "use client" first. Use empty imports so consumers can tree-shake the entry.
  // Visiting form/context before the style hooks improves gzip for small bundles
  // like Divider and Tooltip even when esbuild includes the same modules. Rebuild
  // and run `ut run size-limit` for both individual and full bundles if this order changes.
  const header = ['./form/context', ...collectImports(root)]
    .map((request) => `import {} from '${request}';`)
    .join('\n');
  if (!source.includes(header)) {
    fs.writeFileSync(entry, source.replace(/^import /m, `${header}\nimport `));
  }
}
