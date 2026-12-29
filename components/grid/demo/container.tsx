import React from 'react';
import { Col, Row, theme } from 'antd';

const App: React.FC = () => {
  const { token } = theme.useToken();

  return (
    <div style={{ resize: 'horizontal', overflow: 'auto', maxWidth: '100%', paddingBottom: 12 }}>
      <Row responsiveMode="container" gutter={[0, { xs: 8, sm: 16 }]}>
        {[1, 2, 3, 4].map((item) => (
          <Col
            key={item}
            xs={24}
            sm={12}
            md={6}
            style={{
              paddingBlock: token.paddingSM,
              textAlign: 'center',
              color: token.colorText,
              background: item % 2 ? token.colorPrimaryBg : token.colorPrimaryBgHover,
            }}
          >
            {`Col ${item}`}
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default App;
