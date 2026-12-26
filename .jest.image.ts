import type { Config } from 'jest';

import jestConfig from './.jest.ts';

const { moduleNameMapper, transform, transformIgnorePatterns, modulePathIgnorePatterns } =
  jestConfig;

const config: Config = {
  setupFiles: ['./tests/setup.ts'],
  setupFilesAfterEnv: ['./tests/setupImage.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'md'],
  moduleNameMapper,
  modulePathIgnorePatterns,
  transform,
  testRegex: 'image\\.test\\.(j|t)s$',
  transformIgnorePatterns,
  globals: {
    'ts-jest': {
      tsConfigFile: './tsconfig.test.json',
    },
  },
  preset: 'jest-puppeteer',
  maxWorkers: 2,
  testTimeout: 120000,
} satisfies Config;

export default config;
