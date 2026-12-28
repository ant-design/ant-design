import React from 'react';
import { CheckOutlined } from '@ant-design/icons';
import { ConfigProvider, Flex, Progress } from 'antd';

// Up to 20px, the icon is shown in a Tooltip instead of the ring
const sizes = [20, 21, 22, 23, 24, 32, 60, 120];

const icons = (
  <Flex align="center" gap="medium" wrap>
    {sizes.map((size) => (
      <Progress key={size} type="circle" status="exception" percent={30} size={size} />
    ))}
    {sizes.map((size) => (
      <Progress key={size} type="dashboard" percent={100} size={size} />
    ))}
  </Flex>
);

const App: React.FC = () => (
  <Flex vertical gap="large">
    {icons}
    <ConfigProvider direction="rtl">
      <div dir="rtl">{icons}</div>
    </ConfigProvider>
    <Flex align="center" gap="large" wrap>
      <ConfigProvider theme={{ components: { Progress: { circleIconFontSize: '40px' } } }}>
        <Progress type="circle" status="exception" percent={30} size={21} />
        <Progress type="circle" status="exception" percent={30} size={60} />
      </ConfigProvider>
      <ConfigProvider theme={{ components: { Progress: { circleIconFontSize: '12px' } } }}>
        <Progress type="circle" percent={100} />
      </ConfigProvider>
      <ConfigProvider theme={{ components: { Progress: { circleIconFontSize: '1lh' } } }}>
        <Progress type="circle" percent={100} size={60} />
      </ConfigProvider>
      <Progress
        type="circle"
        percent={100}
        size={60}
        styles={{ indicator: { background: '#fffbe6', color: '#722ed1', fontSize: 24 } }}
      />
      <Progress type="circle" percent={100} size={60} styles={{ indicator: { top: '40%' } }} />
      <Progress type="circle" percent={100} size={60} styles={{ body: { padding: 8 } }} />
      <Progress type="circle" percent={100} size={60} format={() => 'Done'} />
      <Progress type="circle" percent={100} size={60} format={() => <CheckOutlined />} />
      <Progress
        type="circle"
        percent={100}
        format={() => (
          <>
            <CheckOutlined />
            <span>Done</span>
          </>
        )}
      />
    </Flex>
  </Flex>
);

export default App;
