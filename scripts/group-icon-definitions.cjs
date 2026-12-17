const path = require('node:path');
const { buildSync } = require('esbuild');

module.exports = function groupIconDefinitions(source) {
  const { groups, groupQuery } = this.getOptions();
  if (this.resourceQuery !== groupQuery) {
    const name = path.basename(this.resourcePath, '.js');
    return groups[path.resolve(this.context)]?.includes(name)
      ? `export { ${name} as default } from '../index.js${groupQuery}';`
      : source;
  }

  const icons = groups[path.resolve(this.context, 'asn')].toSorted();
  const reexports = icons.map((name) => `export { default as ${name} } from './asn/${name}.js';`);
  const { outputFiles } = buildSync({
    stdin: { contents: reexports.join('\n'), resolveDir: this.context },
    bundle: true,
    format: 'esm',
    outfile: this.resourcePath,
    sourcemap: 'external',
    write: false,
  });
  const js = outputFiles.find((file) => file.path === this.resourcePath);
  const map = JSON.parse(outputFiles.find((file) => file.path === `${this.resourcePath}.map`).text);
  for (const file of map.sources) {
    if (file !== '<stdin>') {
      this.addDependency(path.resolve(this.context, file));
    }
  }
  this.callback(null, js.text, map);
};
