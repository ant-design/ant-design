import React, { useRef } from 'react';
import { Button, Tour } from 'antd';

const App: React.FC = () => {
  const targetRef = useRef<HTMLButtonElement>(null);
  const [tour, contextHolder] = Tour.useTour();

  return (
    <>
      <Button
        ref={targetRef}
        onClick={() =>
          tour.open({
            steps: [
              {
                title: 'Welcome',
                description: 'This tour was opened through Tour.useTour.',
                target: () => targetRef.current!,
              },
            ],
          })
        }
      >
        Open tour
      </Button>
      {contextHolder}
    </>
  );
};

export default App;
