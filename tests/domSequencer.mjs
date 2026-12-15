import { relative, sep } from 'node:path';
import TestSequencer from '@jest/test-sequencer';

// Keep estimates identical across runners. When shards drift, refresh the slow suites
// from a successful run (in seconds, rounded), leaving the rest at two seconds:
// gh run view 49287121428 --log | grep '^test-react-latest (dom,.* PASS ' |
//   awk '{s = substr($(NF-1), 2) + 0; if (s >= 60) print s, $(NF-2)}' | sort -nr
const durations = {
  'components/locale/__tests__/index.test.tsx': 282,
  'components/table/__tests__/demo-extend.test.ts': 271,
  'components/table/__tests__/a11y.test.ts': 207,
  'components/config-provider/__tests__/components.test.tsx': 192,
  'components/_util/__tests__/useZIndex.test.tsx': 189,
  'components/form/__tests__/a11y.test.ts': 185,
  'components/form/__tests__/demo-extend.test.ts': 156,
  'components/table/__tests__/Table.filter.test.tsx': 97,
  'components/transfer/__tests__/demo-extend.test.ts': 69,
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
