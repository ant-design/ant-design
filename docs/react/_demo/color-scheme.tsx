import React from 'react';
import { Button, Card, ConfigProvider, Input, Segmented, Space } from 'antd';
import type { ThemeConfig } from 'antd';

const App: React.FC = () => {
  const [colorScheme, setColorScheme] = React.useState<ThemeConfig['colorScheme']>('system');

  return (
    <ConfigProvider theme={{ colorScheme }}>
      <Card>
        <Space orientation="vertical">
          <Segmented
            options={['system', 'light', 'dark']}
            value={colorScheme}
            onChange={setColorScheme}
          />
          <Space.Compact>
            <Input placeholder="Email" />
            <Button type="primary">Subscribe</Button>
          </Space.Compact>
        </Space>
      </Card>
    </ConfigProvider>
  );
};

export default App;
