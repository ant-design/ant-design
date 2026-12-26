import React from 'react';
import { ClockCircleOutlined } from '@ant-design/icons';
import { Flex, Steps } from 'antd';
import type { StepsProps } from 'antd';

const App: React.FC = () => {
  const [current, setCurrent] = React.useState(1);

  const sharedProps: StepsProps = {
    current,
    onChange: setCurrent,
    variant: 'filled',
    items: [
      { title: 'Start' },
      { title: 'Review', icon: <ClockCircleOutlined /> },
      { title: 'Done' },
    ],
    iconRender: (node) => <div>{node}</div>,
  };

  return (
    <Flex vertical gap="medium">
      <Steps {...sharedProps} type="dot" />
      <Flex wrap gap="large">
        <Steps {...sharedProps} type="inline" />
        <Steps {...sharedProps} type="inline" variant="outlined" />
      </Flex>
    </Flex>
  );
};

export default App;
