import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const repo = 'repository(owner: "ant-design", name: "ant-design")';
const actor = '{ __typename login }';
const pageInfo = 'pageInfo { hasNextPage endCursor }';
const comment = `createdAt author ${actor}`;

async function graphql(query) {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
      body: JSON.stringify({ query: `{ ${query} }` }),
      signal: AbortSignal.timeout(60000),
    });
    if (response.status >= 500 && attempt < 2) {
      await delay(2000);
      continue;
    }
    assert(response.ok, `GitHub API returned ${response.status}`);
    const { data, errors } = await response.json();
    assert(!errors, JSON.stringify(errors));
    return data;
  }
}

async function* paginate(load, page = null) {
  page ??= await load('null');
  for (;;) {
    yield* page.nodes;
    if (!page.pageInfo.hasNextPage) {
      return;
    }
    page = await load(JSON.stringify(page.pageInfo.endCursor));
  }
}

function top20(totals) {
  return [...totals.values()]
    .sort((a, b) => b.total - a.total || a.login.localeCompare(b.login, 'en'))
    .slice(0, 20);
}

export async function rank(now, query = graphql) {
  const year = now.getUTCFullYear();
  const years = [year, year - 1, year - 2];
  const start = new Date(Date.UTC(years.at(-1), 0)).toISOString();
  const end = now.toISOString();
  const byYear = new Map(years.map((y) => [y, new Map()]));

  function count(user, date, key) {
    const timestamp = new Date(date);
    const totals = byYear.get(timestamp.getUTCFullYear());
    if (
      !totals ||
      timestamp > now ||
      user?.__typename !== 'User' ||
      user.login.endsWith('[bot]') ||
      ['ant-design-bot', 'copilot', 'copilot-swe-agent', 'ghost'].includes(user.login.toLowerCase())
    ) {
      return;
    }
    if (!totals.has(user.login)) {
      totals.set(user.login, {
        login: user.login,
        commits: 0,
        prs: 0,
        reviews: 0,
        merges: 0,
        prActivity: 0,
        issues: 0,
        issueActivity: 0,
        discussions: 0,
        total: 0,
      });
    }
    const row = totals.get(user.login);
    row[key] += 1;
    row.total += 1;
  }

  const commits = paginate(async (after) => {
    const data = await query(`${repo} { defaultBranchRef { target { ... on Commit {
      history(first: 100, after: ${after}, since: "${start}", until: "${end}") {
        ${pageInfo} nodes { committedDate parents { totalCount } author { user ${actor} } }
      }
    } } } }`);
    return data.repository.defaultBranchRef.target.history;
  });
  for await (const commit of commits) {
    if (commit.parents.totalCount < 2) {
      count(commit.author?.user, commit.committedDate, 'commits');
    }
  }

  // Include activity on threads opened before the reporting period.
  async function* threads(field, details) {
    const seen = new Set();
    const items = paginate(async (after) => {
      const data = await query(`${repo} {
        ${field}(first: 50, after: ${after}, orderBy: { field: UPDATED_AT, direction: DESC }) {
          ${pageInfo} nodes { id updatedAt ${comment} ${details} }
        }
      }`);
      return data.repository[field];
    });
    for await (const item of items) {
      if (item.updatedAt < start) {
        break;
      }
      if (!seen.has(item.id)) {
        seen.add(item.id);
        yield item;
      }
    }
  }

  function children(parent, type, field, selection) {
    return paginate(async (after) => {
      const data = await query(
        `node(id: "${parent.id}") { ... on ${type} { ${selection(after)} } }`,
      );
      return data.node[field];
    }, parent[field]);
  }

  // The timeline omits some submitted reviews that reply to inline comments.
  const reviews = (after) => `reviews(first: 100, after: ${after}) {
    ${pageInfo} nodes { submittedAt author ${actor} }
  }`;
  const timeline = (after) => `timelineItems(first: 100, after: ${after}, since: "${start}",
    itemTypes: [ISSUE_COMMENT, CLOSED_EVENT, REOPENED_EVENT]) {
      ${pageInfo} nodes { __typename
        ... on IssueComment { ${comment} }
        ... on ClosedEvent { createdAt actor ${actor} }
        ... on ReopenedEvent { createdAt actor ${actor} }
      }
    }`;
  for (const isPR of [true, false]) {
    const details = isPR ? `mergedAt mergedBy ${actor} ${reviews(null)}` : '';
    const field = isPR ? 'pullRequests' : 'issues';
    for await (const item of threads(field, `${details} ${timeline(null)}`)) {
      count(item.author, item.createdAt, isPR ? 'prs' : 'issues');
      if (isPR) {
        count(item.mergedBy, item.mergedAt, 'merges');
        for await (const review of children(item, 'PullRequest', 'reviews', reviews)) {
          count(review.author, review.submittedAt, 'reviews');
        }
      }
      const events = children(item, isPR ? 'PullRequest' : 'Issue', 'timelineItems', timeline);
      for await (const event of events) {
        // A merge also closes the PR, sometimes a second later.
        if (
          event.__typename === 'ClosedEvent' &&
          item.mergedAt &&
          event.createdAt >= item.mergedAt
        ) {
          continue;
        }
        count(event.author ?? event.actor, event.createdAt, isPR ? 'prActivity' : 'issueActivity');
      }
    }
  }

  const replies = (after) =>
    `replies(first: 20, after: ${after}) { ${pageInfo} nodes { ${comment} } }`;
  const comments = (after) => `comments(first: 10, after: ${after}) {
    ${pageInfo} nodes { id ${comment} ${replies(null)} }
  }`;
  for await (const item of threads(
    'discussions',
    `answerChosenAt answerChosenBy ${actor} ${comments(null)}`,
  )) {
    count(item.author, item.createdAt, 'discussions');
    count(item.answerChosenBy, item.answerChosenAt, 'discussions');
    for await (const post of children(item, 'Discussion', 'comments', comments)) {
      count(post.author, post.createdAt, 'discussions');
      for await (const reply of children(post, 'DiscussionComment', 'replies', replies)) {
        count(reply.author, reply.createdAt, 'discussions');
      }
    }
  }

  return years.map((y) => ({ year: y, rows: top20(byYear.get(y)) }));
}
