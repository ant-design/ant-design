import { renderToPipeableStream as render } from 'react-dom/server.node';

export * from 'react-dom/server.node';

// Wait for lazy routes and keep large, completed Suspense boundaries inline in static HTML.
export const renderToPipeableStream: typeof render = (
  children,
  { onShellReady, onAllReady, ...options } = {},
) =>
  render(children, {
    ...options,
    progressiveChunkSize: Infinity,
    onAllReady() {
      onShellReady?.();
      onAllReady?.();
    },
  });
