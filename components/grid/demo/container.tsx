import React from 'react';
import { Col, Row } from 'antd';

const App: React.FC = () => (
  <div style={{ resize: 'horizontal', overflow: 'auto', maxWidth: '100%', paddingBottom: 12 }}>
    <Row responsiveMode="container" gutter={[0, { xs: 8, sm: 16 }]}>
      {[1, 2, 3, 4].map((item) => (
        <Col key={item} xs={24} sm={12} md={6}>
          {`Col ${item}`}
        </Col>
      ))}
    </Row>
  </div>
);

export default App;
