/* eslint-disable no-restricted-globals */
// This is a alias proxy, which will use global `@ant-design/cssinjs` first.
// Use local if global not found.
let cssinjs: typeof import('./cssinjs-local');

if (typeof window !== 'undefined' && window.antdCssinjs) {
  // Use window UMD version
  cssinjs = window.antdCssinjs;
} else if (typeof global !== 'undefined' && global.antdCssinjs) {
  // Use global UMD version
  cssinjs = global.antdCssinjs;
} else {
  // Use local version.
  cssinjs = require('./cssinjs-local');
}

module.exports = cssinjs;
