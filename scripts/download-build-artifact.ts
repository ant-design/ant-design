/// <reference lib="es2021.promise" />
import { createHash } from 'node:crypto';
import type { Octokit } from '@octokit/rest';
import axios from 'axios';

export const repository = { owner: 'ant-design', repo: 'ant-design' };

const toMB = (bytes: number) => (bytes / 1024 / 1024).toFixed(2);

export default async function downloadBuildArtifact(
  actions: Octokit['rest']['actions'],
  sha: string,
  showMessage: (message: string, status: true | 'succeed' | 'fail') => void,
) {
  const { data } = await actions.listWorkflowRuns({
    ...repository,
    workflow_id: 'test.yml',
    branch: 'master',
    head_sha: sha,
    event: 'push',
    status: 'success',
  });
  const run = data.workflow_runs.find(
    (item) =>
      item.path === '.github/workflows/test.yml' &&
      item.head_branch === 'master' &&
      item.head_sha === sha &&
      item.event === 'push' &&
      item.conclusion === 'success',
  );
  if (!run) {
    throw new Error(`找不到 master 上 ${sha} 对应的成功构建`);
  }

  const { data: result } = await actions.listWorkflowRunArtifacts({
    ...repository,
    run_id: run.id,
    name: 'antd.tgz',
  });
  const artifact = result.artifacts.find((item) => item.name === 'antd.tgz' && !item.expired);
  if (!artifact) {
    throw new Error('找不到有效的 GitHub 构建产物');
  }
  if (!artifact.digest || !/^sha256:[a-f0-9]{64}$/.test(artifact.digest)) {
    throw new Error('GitHub 构建产物缺少有效的 SHA-256 摘要');
  }
  showMessage(`GitHub 构建产物 ${run.html_url}/artifacts/${artifact.id}`, 'succeed');

  // The REST endpoint is named /zip even for an unarchived artifact.
  const { url } = actions.downloadArtifact.endpoint({
    ...repository,
    artifact_id: artifact.id,
    archive_format: 'zip',
  });
  const controller = new AbortController();
  let progress = 0;
  const download = async (source: string, location: string, token?: string) => {
    const { data: buffer } = await axios.get<Buffer>(location, {
      headers: token ? { Authorization: `token ${token}` } : undefined,
      responseType: 'arraybuffer',
      signal: controller.signal,
      timeout: 120_000,
      maxContentLength: artifact.size_in_bytes,
      onDownloadProgress: ({ loaded }) => {
        if (!controller.signal.aborted && loaded > progress) {
          progress = loaded;
          showMessage(
            `${source} 下载进度 ${toMB(loaded)}MB/${toMB(artifact.size_in_bytes)}MB`,
            true,
          );
        }
      },
    });
    const digest = createHash('sha256').update(buffer).digest('hex');
    if (`sha256:${digest}` !== artifact.digest) {
      const message = `${source} 构建产物的 SHA-256 与 GitHub 摘要不一致，已丢弃`;
      showMessage(message, 'fail');
      throw new Error(message);
    }
    return { source, buffer };
  };

  const oss = `https://antd-visual-diff.oss-accelerate.aliyuncs.com/artifacts/${artifact.id}/antd.tgz`;
  const preview = `https://pkg.pr.new/ant-design/ant-design/antd@${sha}`;
  try {
    const { source, buffer } = await Promise.any([
      download('GitHub', url, process.env.GITHUB_ACCESS_TOKEN),
      download('OSS', oss),
      download('pkg.pr.new', preview),
    ]);
    showMessage(`${source} 构建产物校验通过 ${artifact.digest}`, 'succeed');
    return buffer;
  } catch (error) {
    if (error instanceof AggregateError) {
      throw new Error(error.errors.map((err) => err.message).join('，'));
    }
    throw error;
  } finally {
    controller.abort();
  }
}
