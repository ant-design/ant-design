import fs from 'node:fs';
import glob from 'fast-glob';
import ts from 'typescript';

const entry = 'es/index.js';
const icons = new Set<string>();
const iconImport = /^import \w+ from ['"]@ant-design\/icons\/es\/icons\/(\w+)['"]/gm;

for (const file of glob.sync('es/**/*.js', { ignore: [entry] })) {
  for (const [, icon] of fs.readFileSync(file, 'utf8').matchAll(iconImport)) {
    icons.add(icon);
  }
}

// Visit icons together in full bundles so gzip can reuse SVG path fragments.
// Bundlers skip unused imports before ordering modules, so reference them with
// a discardable expression. Leave component entries alone for deep imports.
const names = [...icons].sort();
const imports = names.map((name) => `import ${name} from '@ant-design/icons/es/icons/${name}';`);
let source = fs.readFileSync(entry, 'utf8');
if (names.length && !iconImport.test(source)) {
  // A local export would keep this entry (and all its icons) in named imports.
  // Split it only in ESM. A source-level re-export makes the CommonJS hook read-only.
  const ast = ts.createSourceFile(entry, source, ts.ScriptTarget.Latest);
  const hook = ast.statements.find(
    (node) =>
      ts.isVariableStatement(node) &&
      node.declarationList.declarations.length === 1 &&
      node.declarationList.declarations[0].name.getText(ast) === 'unstableSetRender',
  );
  if (hook) {
    fs.writeFileSync(
      'es/_util/unstableSetRender.js',
      `import warning from './warning';\n${hook.getText(ast)}\n`,
    );
    source = source.replace(
      hook.getText(ast),
      "export { unstableSetRender } from './_util/unstableSetRender';",
    );
  }

  const group = `${imports.join('\n')}\nvoid (${names.join(', ')});\n\n`;
  // Insert after the "use client" directive.
  fs.writeFileSync(entry, source.replace(/^import /m, `${group}import `));
}
