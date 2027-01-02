import React from 'react';
import { Flex, Image } from 'antd';

const photos = [
  'https://gw.alipayobjects.com/zos/antfincdn/LlvErxo8H9/photo-1503185912284-5271ff81b9a8.webp',
  'https://gw.alipayobjects.com/zos/antfincdn/cV16ZqzMjW/photo-1473091540282-9b846e7965e3.webp',
  'https://gw.alipayobjects.com/zos/antfincdn/x43I27A55%26/photo-1438109491414-7198515b166b.webp',
];

const App: React.FC = () => (
  <Image.PreviewGroup preview={{ viewTransition: true }}>
    <Flex gap={8} wrap>
      {photos.map((src, index) => (
        <Image
          key={src}
          src={src}
          alt={`Photo ${index + 1}`}
          width={100}
          height={100}
          styles={{ image: { objectFit: 'cover' } }}
        />
      ))}
    </Flex>
  </Image.PreviewGroup>
);

export default App;
