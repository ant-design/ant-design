const fs = require('node:fs');
const path = require('node:path');
const glob = require('fast-glob');

// Keep related SVG paths and style hooks close enough to share gzip's 32 KiB window.
// Reuse the imports in each build (icons use different paths in components and es).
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

// Only the full UMD build may reference every binding. Utoopack drops empty imports.
module.exports = function groupImports(source) {
  if (this.context !== path.resolve(__dirname, '../components')) {
    return source;
  }
  const imports = collectImports(this.context);
  const names = imports.map((_, i) => `__group${i}`);
  const header = imports.map((request, i) => `import ${names[i]} from '${request}';`);
  return [...header, `void [${names.join(', ')}];`, source].join('\n');
};

if (require.main === module) {
  const root = path.resolve(__dirname, '../es');
  const entry = path.join(root, 'index.js');
  const source = fs.readFileSync(entry, 'utf8');
  // Keep "use client" first. Empty bindings let consumers drop every unused module,
  // including when a local export like unstableSetRender keeps the entry alive.
  // Visit shared form contexts before the style hooks to avoid spreading their
  // dependencies through the style group in small component bundles.
  const header = ['./form/context', ...collectImports(root)]
    .map((request) => `import {} from '${request}';`)
    .join('\n');
  if (!source.includes(header)) {
    fs.writeFileSync(entry, source.replace(/^import /m, `${header}\nimport `));
  }
}
