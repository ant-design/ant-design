import assert from 'node:assert/strict';

import { rank } from './contributor-ranking.mjs';

const page = (...nodes) => ({ nodes, pageInfo: { hasNextPage: false } });
const author = { __typename: 'User', login: 'alex' };
const createdAt = '2026-01-01T00:00:00Z';
const comment = { author, createdAt };
const thread = { ...comment, updatedAt: createdAt };
const commit = { committedDate: createdAt, parents: { totalCount: 1 }, author: { user: author } };
const history = page(
  commit,
  { ...commit, committedDate: '2023-12-31T23:59:59Z' },
  { ...commit, committedDate: '2024-01-01T00:00:00Z' },
  { ...commit, committedDate: '2024-12-31T23:59:59Z' },
  { ...commit, committedDate: '2025-01-01T00:00:00.000Z' },
  { ...commit, committedDate: '2026-02-01T00:00:00Z' },
  { ...commit, parents: { totalCount: 2 } },
  { ...commit, author: { user: { ...author, login: 'renovate[bot]' } } },
);
const pullRequests = page({
  ...thread,
  id: 'pr',
  createdAt: '2025-12-31T23:59:59Z',
  mergedAt: createdAt,
  mergedBy: author,
  reviews: { nodes: [], pageInfo: { hasNextPage: true, endCursor: 'next' } },
  timelineItems: page(comment, {
    __typename: 'ClosedEvent',
    actor: author,
    createdAt: '2026-01-01T00:00:01Z',
  }),
});
const issues = page({
  ...thread,
  timelineItems: page({ __typename: 'ClosedEvent', actor: author, createdAt }),
});
const discussions = page({
  ...thread,
  author: { __typename: 'Bot', login: 'bot' },
  comments: page({ ...comment, replies: page(comment) }),
});
const repository = {
  defaultBranchRef: { target: { history } },
  pullRequests,
  issues,
  discussions,
};
const queryGitHub = async (query) => {
  if (query.includes('after: "next"')) {
    return { node: { reviews: page({ author, submittedAt: createdAt }) } };
  }
  return { repository };
};
const rankings = await rank(new Date('2026-01-01T03:17:00Z'), queryGitHub);
assert.deepEqual(
  rankings.map((item) => item.year),
  [2026, 2025, 2024],
);
const [current, previous, oldest] = rankings;
assert.deepEqual(current.rows, [
  {
    login: 'alex',
    commits: 1,
    prs: 0,
    reviews: 1,
    merges: 1,
    prActivity: 1,
    issues: 1,
    issueActivity: 1,
    discussions: 2,
    total: 8,
  },
]);
assert.equal(previous.rows.length, 1);
assert.equal(previous.rows[0].commits, 1);
assert.equal(previous.rows[0].prs, 1);
assert.equal(previous.rows[0].total, 2);
assert.equal(oldest.rows[0].commits, 2);

const next = await rank(new Date('2027-01-01T03:17:00Z'), queryGitHub);
assert.deepEqual(
  next.map((item) => item.year),
  [2027, 2026, 2025],
);
assert.deepEqual(next[0].rows, []);
assert.equal(next[1].rows[0].total, 9);
assert.deepEqual(next[2], previous);
