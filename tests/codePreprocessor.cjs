const preprocessor = require('@ant-design/tools/lib/jest/codePreprocessor');
const { browserslist, dependencies } = require('../package.json');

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
      browserslist,
      dependencies['@babel/runtime'],
    ]);
  },
};
