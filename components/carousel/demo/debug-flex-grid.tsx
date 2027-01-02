import React from 'react';
import { Carousel } from 'antd';

const contentStyle: React.CSSProperties = {
  margin: 0,
  height: 160,
  color: '#fff',
  lineHeight: '160px',
  textAlign: 'center',
  background: '#364d79',
};

const sideStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 160,
  color: '#333',
  background: '#f5f5f5',
};

const DemoCarousel: React.FC = () => (
  <Carousel>
    <div>
      <h3 style={contentStyle}>1</h3>
    </div>
    <div>
      <h3 style={contentStyle}>2</h3>
    </div>
    <div>
      <h3 style={contentStyle}>3</h3>
    </div>
    <div>
      <h3 style={contentStyle}>4</h3>
    </div>
  </Carousel>
);

const App: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: 700 }}>
      <DemoCarousel />
      <div style={sideStyle}>Grid sibling</div>
    </div>
    <div style={{ display: 'flex', width: 700 }}>
      <div style={{ flex: 1 }}>
        <DemoCarousel />
      </div>
      <div style={{ ...sideStyle, flex: 1 }}>Flex sibling</div>
    </div>
  </div>
);

export default App;
