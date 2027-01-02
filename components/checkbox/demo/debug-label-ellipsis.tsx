import React from 'react';
import { Checkbox, Flex, Typography } from 'antd';

const label = (
  <Typography.Text ellipsis>
    Ant Design, a design language for background applications, is refined by Ant UED Team
  </Typography.Text>
);

const App: React.FC = () => (
  <div style={{ width: 280, border: '1px solid #eee', padding: 16 }}>
    <Checkbox>{label}</Checkbox>
    <Checkbox.Group options={[{ label, value: 'a' }]} />
    <Flex>
      <Checkbox>{label}</Checkbox>
      <span style={{ flex: 'none' }}>Detail</span>
    </Flex>
  </div>
);

export default App;
