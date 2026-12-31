import { execFileSync } from 'node:child_process';

import pkg from '../package.json' with { type: 'json' };

const baseRef = process.argv[2] ?? 'HEAD';
const baseDependencies = JSON.parse(
  execFileSync('git', ['show', `${baseRef}:package.json`], { encoding: 'utf8' }),
).dependencies;

for (const [name, range] of Object.entries(pkg.dependencies)) {
  const previous = baseDependencies[name];
  const prefix = previous?.[0];
  if ((prefix === '^' || prefix === '~') && !range.startsWith(prefix)) {
    console.error(
      `::error file=package.json::Keep the ${prefix} prefix for ${name} (${previous} -> ${range}).`,
    );
    process.exitCode = 1;
  }
}
