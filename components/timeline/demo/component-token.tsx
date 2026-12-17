import React from 'react';
import { ClockCircleOutlined } from '@ant-design/icons';
import { ConfigProvider, Flex, Timeline } from 'antd';
import type { TimelineProps } from 'antd';

const iconItems: TimelineProps['items'] = [
  { icon: <ClockCircleOutlined />, color: 'blue', content: 'Custom icon' },
  { loading: true, content: 'Loading' },
];

const App: React.FC = () => (
  <Flex wrap gap="large">
    <Timeline variant="filled" items={[{ content: 'Filled' }, ...iconItems]} />
    <ConfigProvider
      theme={{
        components: {
          Timeline: {
            tailColor: 'red',
            tailWidth: 10,
            dotBorderWidth: 1,
            dotBg: 'yellow',
            dotSize: 20,
            itemPaddingBottom: 10,
          },
        },
      }}
    >
      <Timeline variant="filled" items={[{ content: 'Filled with dotBg' }, ...iconItems]} />
      <Timeline variant="outlined" items={[{ content: 'Outlined with dotBg' }, ...iconItems]} />
    </ConfigProvider>
  </Flex>
);

export default App;
