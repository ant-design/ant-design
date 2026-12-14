import { relative, sep } from 'node:path';
import TestSequencer from '@jest/test-sequencer';

// Approximate seconds for DOM suites over a minute in master run 49255339482.
// The remaining suites averaged about two seconds each.
const durations = {
  'components/locale/__tests__/index.test.tsx': 383,
  'components/table/__tests__/demo-extend.test.ts': 262,
  'components/config-provider/__tests__/components.test.tsx': 226,
  'components/table/__tests__/a11y.test.ts': 202,
  'components/_util/__tests__/useZIndex.test.tsx': 184,
  'components/form/__tests__/a11y.test.ts': 168,
  'components/form/__tests__/demo-extend.test.ts': 136,
  'components/table/__tests__/Table.filter.test.tsx': 90,
  'components/transfer/__tests__/demo-extend.test.ts': 77,
  'components/form/__tests__/index.test.tsx': 68,
};

export default class DomSequencer extends TestSequencer {
  shard(tests, { shardCount, shardIndex }) {
    const shards = Array.from({ length: shardCount }, () => ({ tests: [], seconds: 0 }));
    const suites = tests.map((test) => {
      const file = relative(test.context.config.rootDir, test.path).split(sep).join('/');
      return { test, file, seconds: durations[file] ?? 2 };
    });
    // All runners must break ties identically, regardless of discovery order.
    suites.sort((a, b) => b.seconds - a.seconds || a.file.localeCompare(b.file, 'en'));
    for (const { test, seconds } of suites) {
      const shard = shards.reduce((a, b) => (a.seconds <= b.seconds ? a : b));
      shard.tests.push(test);
      shard.seconds += seconds;
    }
    return shards[shardIndex - 1].tests;
  }

  sort(tests) {
    // Keep the longest suites first so both workers stay busy.
    return tests;
  }
}
