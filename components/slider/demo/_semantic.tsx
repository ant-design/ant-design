import React from 'react';
import { Slider } from 'antd';

import useLocale from '../../../.dumi/hooks/useLocale';
import SemanticPreview from '../../../.dumi/theme/common/SemanticPreview';

const locales = {
  cn: {
    marks: '包含所有刻度标签的容器',
    mark: '单个刻度标签',
    root: '根元素，设置相对定位、高度、边距、内边距、光标样式和触摸事件控制',
    track: '轨道选取条元素，设置绝对定位、背景色、圆角和过渡动画样式',
    tracks: '多段轨道容器元素，设置绝对定位和过渡动画样式',
    rail: '背景轨道元素，设置绝对定位、背景色、圆角和过渡动画样式',
    handle:
      '滑块控制点元素，设置绝对定位、尺寸、轮廓线、用户选择、背景色、边框阴影、圆角、光标样式和过渡动画',
  },
  en: {
    marks: 'Container for all mark labels',
    mark: 'Individual mark label',
    root: 'Root element with relative positioning, height, margin, padding, cursor style and touch action control',
    track:
      'Track selection bar element with absolute positioning, background color, border radius and transition animation styles',
    tracks:
      'Multi-segment track container element with absolute positioning and transition animation styles',
    rail: 'Background rail element with absolute positioning, background color, border radius and transition animation styles',
    handle:
      'Slider handle control element with absolute positioning, size, outline, user selection, background color, border shadow, border radius, cursor style and transition animation',
  },
};

const App: React.FC = () => {
  const [locale] = useLocale(locales);
  return (
    <SemanticPreview
      componentName="Slider"
      semantics={[
        { name: 'root', desc: locale.root, version: '5.23.0' },
        { name: 'track', desc: locale.track, version: '5.10.0' },
        { name: 'tracks', desc: locale.tracks, version: '5.10.0' },
        { name: 'rail', desc: locale.rail, version: '5.10.0' },
        { name: 'handle', desc: locale.handle, version: '5.10.0' },
        { name: 'marks', desc: locale.marks, version: '6.8.0' },
        { name: 'mark', desc: locale.mark, version: '6.8.0' },
      ]}
    >
      <Slider
        range
        marks={{ 0: '0%', 50: '50%', 100: '100%' }}
        defaultValue={[20, 30, 50]}
        style={{ width: '100%' }}
      />
    </SemanticPreview>
  );
};

export default App;
