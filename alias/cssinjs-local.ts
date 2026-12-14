// Bypass the UMD alias and keep only the exports used by antd and cssinjs-utils.
// When upgrading dependencies, check new cssinjs uses against this list.
// tests/dekko/dist.test.ts checks named imports, but misses require() and re-exports.
export {
  createTheme,
  getComputedToken,
  Keyframes,
  StyleContext,
  token2CSSVar,
  unit,
  useCacheToken,
  useCSSVarRegister,
  useStyleRegister,
} from '../node_modules/@ant-design/cssinjs';
