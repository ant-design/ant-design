import React from 'react';
import type { TooltipProps } from 'antd';
import { Flex, Tooltip, Typography } from 'antd';

// The same right-anchored trigger inside a narrow clipped container. The
// tooltip is wide enough that flipping alone cannot bring it back into view,
// which makes the difference between flip-only, opt-in slide and disabled
// adjustment observable on the exact same anchor point.
const NarrowBlock: React.FC<TooltipProps> = (props) => (
  <div
    style={{
      position: 'relative',
      width: 320,
      height: 140,
      border: '1px dashed #999',
      overflow: 'hidden',
    }}
  >
    <div style={{ position: 'absolute', right: 8, top: 56 }}>
      <Tooltip
        {...props}
        placement="topLeft"
        title="A long tooltip text that overflows the narrow container edge"
        getPopupContainer={(trigger) => trigger.parentElement!}
      >
        <span>Hover me</span>
      </Tooltip>
    </div>
  </div>
);

const App: React.FC = () => (
  <Flex vertical gap={16}>
    <Flex vertical gap={8}>
      <Typography.Text strong>
        {'Default (flip only, the convention for angular placements)'}
      </Typography.Text>
      <NarrowBlock />
    </Flex>
    <Flex vertical gap={8}>
      <Typography.Text strong>{'Opt-in slide via autoAdjustOverflow={{ shiftX: true }}'}</Typography.Text>
      <NarrowBlock autoAdjustOverflow={{ shiftX: true }} />
    </Flex>
    <Flex vertical gap={8}>
      <Typography.Text strong>{'autoAdjustOverflow={false}'}</Typography.Text>
      <NarrowBlock autoAdjustOverflow={false} />
    </Flex>
  </Flex>
);

export default App;
