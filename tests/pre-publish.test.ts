/** @jest-environment node */
import { createHash } from 'node:crypto';
import type { Octokit } from '@octokit/rest';
import axios from 'axios';

import downloadBuildArtifact from '../scripts/download-build-artifact';

const bytes = Buffer.from('build');
const digest = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
const run = {
  id: 1,
  html_url: 'https://github.com/ant-design/ant-design/actions/runs/1',
  path: '.github/workflows/test.yml',
  event: 'push',
  head_branch: 'master',
  head_sha: 'release-sha',
  conclusion: 'success',
};

function setup() {
  const listWorkflowRuns = jest.fn().mockResolvedValue({ data: { workflow_runs: [run] } });
  const listWorkflowRunArtifacts = jest.fn().mockResolvedValue({
    data: { artifacts: [{ id: 42, name: 'antd.tgz', digest, size_in_bytes: bytes.length }] },
  });
  const actions = {
    listWorkflowRuns,
    listWorkflowRunArtifacts,
    downloadArtifact: { endpoint: () => ({ url: 'https://api.github.com/artifact' }) },
  } as unknown as Octokit['rest']['actions'];
  const get = jest.spyOn(axios, 'get').mockResolvedValue({ data: bytes });
  const download = () => downloadBuildArtifact(actions, run.head_sha, jest.fn());
  return { download, get, listWorkflowRuns, listWorkflowRunArtifacts };
}

afterEach(() => jest.restoreAllMocks());

const urls = [
  'https://api.github.com/artifact',
  'https://antd-visual-diff.oss-accelerate.aliyuncs.com/artifacts/42/antd.tgz',
  'https://pkg.pr.new/ant-design/ant-design/antd@release-sha',
];

it('races all three sources without sending GitHub credentials to mirrors', async () => {
  jest.replaceProperty(process, 'env', { ...process.env, GITHUB_ACCESS_TOKEN: 'test-token' });
  const { download, get, listWorkflowRuns, listWorkflowRunArtifacts } = setup();
  get.mockImplementation(async (url, options) => {
    if (url === urls[2]) {
      return { data: bytes };
    }
    return new Promise((_, reject) => {
      options?.signal?.addEventListener?.('abort', () => reject(new Error('cancelled')));
    });
  });
  await expect(download()).resolves.toEqual(bytes);
  expect(listWorkflowRuns).toHaveBeenCalledWith(
    expect.objectContaining({
      workflow_id: 'test.yml',
      branch: 'master',
      head_sha: run.head_sha,
      event: 'push',
      status: 'success',
    }),
  );
  expect(listWorkflowRunArtifacts).toHaveBeenCalledWith(
    expect.objectContaining({ run_id: run.id, name: 'antd.tgz' }),
  );
  expect(get.mock.calls.map(([url]) => url).sort()).toEqual([...urls].sort());
  for (const [url, options] of get.mock.calls) {
    expect(options?.headers?.Authorization).toBe(url === urls[0] ? 'token test-token' : undefined);
    expect(options?.signal?.aborted).toBe(true);
  }
});

it.each([
  { path: '.github/workflows/other.yml' },
  { event: 'pull_request' },
  { head_branch: 'feature' },
  { head_sha: 'another-sha' },
  { conclusion: 'failure' },
])('rejects a mismatched workflow run %j before downloading', async (override) => {
  const { download, get, listWorkflowRuns } = setup();
  listWorkflowRuns.mockResolvedValue({ data: { workflow_runs: [{ ...run, ...override }] } });
  await expect(download()).rejects.toThrow(/成功构建/);
  expect(get).not.toHaveBeenCalled();
});

it('requires a GitHub digest before downloading', async () => {
  const { download, get, listWorkflowRunArtifacts } = setup();
  listWorkflowRunArtifacts.mockResolvedValue({
    data: { artifacts: [{ id: 42, name: 'antd.tgz' }] },
  });
  await expect(download()).rejects.toThrow(/SHA-256/);
  expect(get).not.toHaveBeenCalled();
});

it.each(urls)('accepts %s when a faster source returns different bytes', async (winner) => {
  const { download, get } = setup();
  get.mockImplementation(async (url) => {
    if (url !== winner) {
      return { data: Buffer.from('other') };
    }
    await new Promise((resolve) => setImmediate(resolve));
    return { data: bytes };
  });
  await expect(download()).resolves.toEqual(bytes);
});

it('stops when no source provides a matching SHA-256', async () => {
  const { download, get } = setup();
  get.mockRejectedValueOnce(new Error('timeout')).mockResolvedValue({ data: Buffer.from('other') });
  await expect(download()).rejects.toThrow(/SHA-256/);
});
