const { existsSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const preprocessor = require('@ant-design/tools/lib/jest/codePreprocessor');
const { browserslist, dependencies } = require('../package.json');

// Read optional project settings once per worker.
const configFiles = [
  resolve(__dirname, '../babel.config.json'),
  process.env.BROWSERSLIST_CONFIG,
].map((file) => (file && existsSync(file) ? readFileSync(file, 'utf8') : null));

module.exports = {
  ...preprocessor,
  getCacheKey(source, filename, options) {
    // The tools key only covers LIB_DIR and the tools version. Jest hashes our return value.
    return JSON.stringify([
      preprocessor.getCacheKey(source, filename, options),
      source,
      filename,
      options.configString,
      options.instrument,
      process.env.NODE_ENV,
      process.env.BABEL_ENV,
      process.env.BROWSERSLIST,
      process.env.BROWSERSLIST_ENV,
      configFiles,
      browserslist,
      dependencies['@babel/runtime'],
    ]);
  },
};
