import path from 'node:path';
import { defineConfig } from 'father';

const externalsConfig = {
  react: {
    root: 'React',
    commonjs: 'react',
    commonjs2: 'react',
  },
  dayjs: {
    root: 'dayjs',
    commonjs: 'dayjs',
    commonjs2: 'dayjs',
  },
  'react-dom': {
    root: 'ReactDOM',
    commonjs: 'react-dom',
    commonjs2: 'react-dom',
  },
};

const resolveAliasConfig = {
  '@ant-design/cssinjs': path.resolve(__dirname, 'alias/cssinjs'),
};

// const restCssPath = path.join(process.cwd(), 'components', 'style', 'reset.css');
// const outputResetCssPath = path.join(process.cwd(), 'dist', 'reset.css');

export default defineConfig({
  umd: {
    entry: {
      './index.ts': {
        name: 'antd',
        sourcemap: true,
        generateUnminified: true,
        externals: externalsConfig,
        output: {
          path: './dist',
          filename: 'antd.js',
        },
        alias: {
          ...resolveAliasConfig,
        },
      },
      './index-with-locales.ts': {
        name: 'antd',
        sourcemap: true,
        generateUnminified: true,
        externals: externalsConfig,
        output: {
          path: './dist',
          filename: 'antd-with-locales.js',
        },
        alias: {
          ...resolveAliasConfig,
        },
      },
    },
    bundler: 'utoopack',
    utoopack: {
      module: {
        rules: {
          '**/components/index.ts': {
            condition: 'production',
            loaders: [path.resolve(__dirname, 'scripts/group-imports.cjs')],
          },
        },
      },
      optimization: {
        concatenateModules: true,
      },
    },
    copy: [
      {
        from: './components/style/reset.css',
        to: './reset.css',
      },
      {
        from: './components/style/antd.css',
        to: './antd.css',
      },
    ],
  },
});
