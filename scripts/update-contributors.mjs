import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

import { rank } from './contributor-ranking.mjs';

const now = new Date();
const [{ year, rows: current }, ...previous] = await rank(now);
for (const ranking of previous) {
  assert.equal(ranking.rows.length, 20, `Incomplete ranking for ${ranking.year}`);
}

function formatRow(row, index) {
  const { login, total } = row;
  assert.match(login, /^[\w-]+$/);
  const avatar = `<img src="https://avatars.githubusercontent.com/${login}?s=48" width="20" alt="" />`;
  const name = `[${avatar} ${login}](https://github.com/${login})`;
  const counts = [
    row.commits,
    row.prs,
    row.reviews,
    row.merges,
    row.prActivity,
    row.issues,
    row.issueActivity,
    row.discussions,
  ];
  return `| ${index + 1} | ${name} | **${total}** | ${counts.join(' | ')} |`;
}

const headers = {
  'README.md':
    '| # | Contributor | Total | Commits | PRs | Reviews | Merges | PR follow-ups | Issues | Issue follow-ups | Discussions |',
  'README-zh_CN.md':
    '| # | 贡献者 | 合计 | 提交 | PR | 评审 | 合并 | PR 处理 | Issue | Issue 处理 | 讨论 |',
};
const start = '<!-- contributors:start -->';
const end = '<!-- contributors:end -->';
const updates = Object.entries(headers).map(([file, header]) => {
  const source = readFileSync(file, 'utf8');
  const before = source.split(start);
  const after = source.split(end);
  assert(before.length === 2 && after.length === 2 && before[1].includes(end), file);
  const table = (rows) =>
    [
      header,
      '| --: | --- | --: | --: | --: | --: | --: | --: | --: | --: | --: |',
      ...rows.map(formatRow),
    ].join('\n');
  const zh = file === 'README-zh_CN.md';
  const asOf = now.toISOString().slice(0, 10);
  const sections = [
    `**${year} · ${zh ? '截至' : 'As of'} ${asOf} UTC**`,
    current.length ? table(current) : zh ? '今年暂无贡献记录。' : 'No contributions yet this year.',
    ...previous.flatMap((ranking) => [
      `<details>\n<summary>${ranking.year} · ${zh ? '全年榜单' : 'Full year'}</summary>`,
      table(ranking.rows),
      '</details>',
    ]),
  ].join('\n\n');
  return [file, `${before[0]}${start}\n\n${sections}\n\n${end}${after[1]}`];
});

for (const [file, content] of updates) {
  writeFileSync(file, content);
}
