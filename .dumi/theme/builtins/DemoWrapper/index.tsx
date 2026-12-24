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

const DemoWrapper: typeof DumiDemoGrid = ({ items }) => {
  const { showDebug, setShowDebug } = React.use(DemoContext);
  const { frontmatter } = useRouteMeta();
  // DumiDemoGrid reads innerWidth on first render, which mismatches the server columns.
  const singleColumn = useIsMobile(1025);
  const cols = singleColumn ? 1 : frontmatter.demo?.cols || 1;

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

  return (
    <div className="demo-wrapper">
      <Global
        styles={css`
          :root {
            --antd-site-api-deprecated-display: ${showDebug ? 'table-row' : 'none'};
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
      <Flex data-dumi-demo-grid gap={16}>
        {Array.from({ length: Math.min(cols, demos.length) }, (_, column) => (
          <section key={column} style={{ flex: 1, minWidth: 0 }}>
            {demos.map((item, index) =>
              index % cols === column ? (
                <Suspense key={item.demo.id} fallback={<DemoFallback />}>
                  <DumiDemo {...item} />
                </Suspense>
              ) : null,
            )}
          </section>
        ))}
      </Flex>
    </div>
  );
};

export default DemoWrapper;
