import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import chalk from 'chalk';
import $ from 'dekko';
import { buildSync } from 'esbuild';

$('lib').isDirectory().hasFile('index.js').hasFile('index.d.ts');

$('lib/*')
  .filter(
    (filename: string) => !['index.js', 'index.d.ts', '.map'].some((ext) => filename.endsWith(ext)),
  )
  .isDirectory()
  .filter((filename: string) => !['style', '_util', 'locale'].some((ext) => filename.endsWith(ext)))
  .hasFile('index.js')
  .hasFile('index.d.ts');

// Consumers can replace the CommonJS compatibility hook and restore it after a test.
const lib = createRequire(__filename)('../../lib');
const original = lib.unstableSetRender;
const replacement = () => {};
assert.ok(Object.getOwnPropertyDescriptor(lib, 'unstableSetRender')?.configurable);
try {
  lib.unstableSetRender = replacement;
  assert.equal(lib.unstableSetRender, replacement);
} finally {
  lib.unstableSetRender = original;
}
assert.equal(lib.unstableSetRender, original);

console.log(chalk.green('✨ `lib` directory is valid.'));

$('es').isDirectory().hasFile('index.js').hasFile('index.d.ts');

$('es/*')
  .filter(
    (filename: string) => !['index.js', 'index.d.ts', '.map'].some((ext) => filename.endsWith(ext)),
  )
  .isDirectory()
  .filter((filename: string) => !['style', '_util', 'locale'].some((ext) => filename.endsWith(ext)))
  .hasFile('index.js')
  .hasFile('index.d.ts');

// Grouping the icon imports must not pull every SVG into a single-component bundle.
const { metafile } = buildSync({
  stdin: {
    contents: "export { Button, unstableSetRender } from './es';",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  minify: true,
  external: ['react', 'react-dom'],
  metafile: true,
  write: false,
});
const entryImports = metafile.inputs['es/index.js'].imports;
assert.match(entryImports[0].path, /@ant-design\/icons\/es\/icons\//);
const { inputs } = Object.values(metafile.outputs)[0];
assert.ok(!inputs['es/index.js']?.bytesInOutput, 'Named imports should skip the root module');
const svgFiles = Object.keys(inputs)
  .filter((file) => inputs[file].bytesInOutput && file.includes('@ant-design/icons-svg/'))
  .map((file) => file.split('/').pop());
assert.deepEqual(svgFiles, ['LoadingOutlined.js']);

console.log(chalk.green('✨ `es` directory is valid.'));
