import React from 'react';
import { Checkbox, Flex, Typography } from 'antd';

const text =
  'Ant Design, a design language for background applications, is refined by Ant UED Team';

const label = <Typography.Text ellipsis>{text}</Typography.Text>;

const App: React.FC = () => (
  <div style={{ width: 280, border: '1px solid #eee', padding: 16 }}>
    <Checkbox>{label}</Checkbox>
    <Checkbox.Group options={[{ label, value: 'a' }]} />
    <Flex>
      <Checkbox>{label}</Checkbox>
      <span style={{ flex: 'none' }}>Detail</span>
    </Flex>
    <Checkbox>
      <Typography.Text prefixCls="custom-typography" ellipsis>
        {text}
      </Typography.Text>
    </Checkbox>
  </div>
);

export default App;
