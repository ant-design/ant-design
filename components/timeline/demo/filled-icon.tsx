import React from 'react';
import { ClockCircleOutlined } from '@ant-design/icons';
import { ConfigProvider, Flex, Timeline } from 'antd';
import type { TimelineProps } from 'antd';

const iconItems: TimelineProps['items'] = [
  { color: 'blue', icon: <ClockCircleOutlined />, content: 'Blue clock' },
  { color: 'red', icon: <ClockCircleOutlined />, content: 'Red clock' },
  { loading: true, content: 'Loading' },
];

const App: React.FC = () => (
  <Flex wrap gap="large">
    <Timeline variant="filled" items={[{ content: 'Filled' }, ...iconItems]} />
    <ConfigProvider theme={{ components: { Timeline: { dotBg: 'yellow' } } }}>
      <Timeline variant="filled" items={[{ content: 'Filled with dotBg' }, ...iconItems]} />
      <Timeline variant="outlined" items={[{ content: 'Outlined with dotBg' }, ...iconItems]} />
    </ConfigProvider>
  </Flex>
);

export default App;
