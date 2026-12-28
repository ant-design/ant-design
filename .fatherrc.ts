import path from 'node:path';
import { buildSync } from 'esbuild';
import { defineConfig } from 'father';

// Group only SVG definitions reachable from the public entry, keeping separate package versions apart.
function getIconGroups() {
  const { metafile } = buildSync({
    entryPoints: [path.resolve(__dirname, 'components/index.ts')],
    bundle: true,
    external: ['react', 'react-dom', 'dayjs'],
    define: { 'process.env.NODE_ENV': '"production"' },
    format: 'esm',
    metafile: true,
    write: false,
    logLevel: 'silent',
  });
  const groups: Record<string, string[]> = {};
  const { inputs } = Object.values(metafile.outputs)[0];
  for (const [file, { bytesInOutput }] of Object.entries(inputs)) {
    if (bytesInOutput && /\/@ant-design\/icons-svg\/es\/asn\/\w+\.js$/.test(file)) {
      const directory = path.resolve(path.dirname(file));
      groups[directory] ??= [];
      groups[directory].push(path.basename(file, '.js'));
    }
  }
  return groups;
}

const groupQuery = '?antd-umd-icons';
const iconLoaders = [
  {
    loader: path.resolve(__dirname, 'scripts/group-icon-definitions.cjs'),
    options: { groups: getIconGroups(), groupQuery },
  },
];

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
          '**/@ant-design/icons-svg/es/asn/*.js': { condition: 'production', loaders: iconLoaders },
          '**/@ant-design/icons-svg/es/index.js': {
            condition: { all: ['production', { query: groupQuery }] },
            loaders: iconLoaders,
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
