import assert from 'node:assert/strict';
import fs from 'node:fs';
import chalk from 'chalk';
import $ from 'dekko';
import ts from 'typescript';

import * as localCSSinJS from '../../alias/cssinjs-local';

$('dist')
  .isDirectory()
  .hasFile('antd-with-locales.js')
  .hasFile('antd-with-locales.js.map')
  .hasFile('antd-with-locales.min.js')
  .hasFile('antd-with-locales.min.js.map')
  .hasFile('antd.js')
  .hasFile('antd.js.map')
  .hasFile('antd.min.js')
  .hasFile('antd.min.js.map')
  .hasFile('antd.css')
  .hasFile('reset.css');

// The UMD proxy uses require(), so a new named import missing from its fallback
// would otherwise fail only at runtime. Check transitive imports in the bundle too.
// Use the minified map for its flat sourcesContent array. Utoopack splits the
// unminified map into sections, each with its own source indices.
const { sources, sourcesContent } = JSON.parse(fs.readFileSync('dist/antd.min.js.map', 'utf8'));
sourcesContent.forEach((source: string | null, index: number) => {
  if (!source?.includes('@ant-design/cssinjs')) {
    return;
  }
  const file = ts.createSourceFile(sources[index], source, ts.ScriptTarget.Latest);
  for (const node of file.statements) {
    if (
      !ts.isImportDeclaration(node) ||
      !ts.isStringLiteral(node.moduleSpecifier) ||
      node.moduleSpecifier.text !== '@ant-design/cssinjs' ||
      !node.importClause ||
      node.importClause.isTypeOnly
    ) {
      continue;
    }
    const { namedBindings } = node.importClause;
    assert(
      namedBindings && ts.isNamedImports(namedBindings) && !node.importClause.name,
      file.fileName,
    );
    for (const specifier of namedBindings.elements) {
      if (!specifier.isTypeOnly) {
        const name = (specifier.propertyName ?? specifier.name).text;
        assert(
          name in localCSSinJS,
          `Missing ${name} in alias/cssinjs-local.ts for ${file.fileName}`,
        );
      }
    }
  }
});

console.log(chalk.green('✨ `dist` directory is valid.'));
