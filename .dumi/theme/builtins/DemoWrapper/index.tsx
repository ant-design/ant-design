import React, { Suspense } from 'react';
import { BugOutlined, CodeOutlined } from '@ant-design/icons';
import { css, Global } from '@emotion/react';
import { Button, Flex, Tooltip } from 'antd';
import { DumiDemo, FormattedMessage, useRouteMeta } from 'dumi';
import type { DumiDemoGrid } from 'dumi';

import useIsMobile from '../../../hooks/useIsMobile';
import useLayoutState from '../../../hooks/useLayoutState';
import DemoContext from '../../slots/DemoContext';
import DemoFallback from '../Previewer/DemoFallback';

const multiColumnMinWidth = 1025;

const DemoWrapper: typeof DumiDemoGrid = ({ items }) => {
  const { showDebug, setShowDebug } = React.use(DemoContext);
  const { frontmatter } = useRouteMeta();
  const defaultCols = frontmatter.demo?.cols || 1;
  const narrow = useIsMobile(defaultCols > 1 ? multiColumnMinWidth : null);
  const cols = React.useDeferredValue(narrow) ? 1 : defaultCols;

  const [expandAll, setExpandAll] = useLayoutState(false);

  const handleVisibleToggle = () => {
    setShowDebug?.(!showDebug);
  };

  const handleExpandToggle = () => {
    setExpandAll(!expandAll);
  };

  const demos = React.useMemo(
    () =>
      items.reduce<typeof items>((acc, item) => {
        const { previewerProps } = item;
        const { debug } = previewerProps;
        if (debug && !showDebug) {
          return acc;
        }
        return acc.concat({
          ...item,
          previewerProps: {
            ...previewerProps,
            expand: expandAll,
            // always override debug property, because dumi will hide debug demo in production
            debug: false,
            /**
             * antd extra marker for the original debug
             * @see https://github.com/ant-design/ant-design/pull/40130#issuecomment-1380208762
             */
            originDebug: debug,
          },
        });
      }, []),
    [expandAll, items, showDebug],
  );

  // Keep the Suspense boundaries intact until the deferred column count changes.
  const demoGrid = React.useMemo(
    () => (
      <Flex data-dumi-demo-grid style={{ columnGap: 16 }}>
        {Array.from({ length: Math.min(cols, demos.length) }, (_, column) => (
          <section key={column} style={{ flex: 1, minWidth: 0 }}>
            {demos.map((item, index) =>
              index % cols === column ? (
                <div key={item.demo.id} style={{ order: index }}>
                  <Suspense fallback={<DemoFallback />}>
                    <DumiDemo {...item} />
                  </Suspense>
                </div>
              ) : null,
            )}
          </section>
        ))}
      </Flex>
    ),
    [cols, demos],
  );

  return (
    <div className="demo-wrapper">
      <Global
        styles={css`
          :root {
            --antd-site-api-deprecated-display: ${showDebug ? 'table-row' : 'none'};
          }

          /* Keep the same visual order and anchor positions before hydration. */
          @media not all and (min-width: ${multiColumnMinWidth}px) {
            [data-dumi-demo-grid] {
              flex-direction: column;
            }

            [data-dumi-demo-grid] > section {
              display: contents;
            }
          }
        `}
      />
      <span className="all-code-box-controls">
        <Tooltip
          title={
            <FormattedMessage id={`app.component.examples.${expandAll ? 'collapse' : 'expand'}`} />
          }
        >
          <Button
            type="text"
            size="small"
            icon={<CodeOutlined />}
            onClick={handleExpandToggle}
            className={expandAll ? 'icon-enabled' : ''}
          />
        </Tooltip>
        <Tooltip
          title={
            <FormattedMessage id={`app.component.examples.${showDebug ? 'hide' : 'visible'}`} />
          }
        >
          <Button
            type="text"
            size="small"
            icon={<BugOutlined />}
            onClick={handleVisibleToggle}
            className={showDebug ? 'icon-enabled' : ''}
          />
        </Tooltip>
      </span>
      {demoGrid}
    </div>
  );
};

export default DemoWrapper;
