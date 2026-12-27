import React from 'react';

import QRCode from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('QRCode.Semantic', () => {
  it('should apply custom styles to QRCode', () => {
    const customClassNames = {
      root: 'custom-root',
      cover: 'custom-cover',
    };

    const customStyles = {
      root: { color: 'rgb(255, 0, 0)' },
      cover: { color: 'rgb(0, 0, 255)' },
    };

    const { container } = render(
      <QRCode classNames={customClassNames} styles={customStyles} value="antd" status="loading" />,
    );

    const QRCodeElement = container.querySelector<HTMLElement>('.ant-qrcode');
    const QRCodeCoverElement = container.querySelector<HTMLElement>('.ant-qrcode-cover');

    // check classNames
    expect(QRCodeElement).toHaveClass('custom-root');
    expect(QRCodeCoverElement).toHaveClass('custom-cover');

    // check styles
    expect(QRCodeElement).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    expect(QRCodeCoverElement).toHaveStyle({ color: 'rgb(0, 0, 255)' });
  });

  it('support classNames and styles as functions', () => {
    const { container } = render(
      <QRCode
        value="test"
        size={160}
        type="svg"
        bordered
        status="expired"
        onRefresh={() => {}}
        classNames={(info) => ({
          root: info.props.type === 'svg' ? 'svg-qrcode' : 'canvas-qrcode',
          cover: `cover-${info.props.status}`,
        })}
        styles={(info) => ({
          root: {
            backgroundColor: info.props.type === 'svg' ? 'lightgreen' : 'lightcoral',
            borderRadius: info.props.size && info.props.size > 120 ? '8px' : '4px',
          },
          cover: {
            backgroundColor:
              info.props.status === 'expired' ? 'rgba(255, 0, 0, 0.8)' : 'rgba(0, 255, 0, 0.8)',
            color: 'white',
          },
        })}
      />,
    );

    const qrcode = container.querySelector('.ant-qrcode');
    const cover = container.querySelector('.ant-qrcode-cover');

    expect(qrcode).toHaveClass('svg-qrcode');
    expect(cover).toHaveClass('cover-expired');

    expect(qrcode).toHaveAttribute('style');
    const rootStyle = qrcode?.getAttribute('style');
    expect(rootStyle).toContain('background-color: lightgreen');
    expect(rootStyle).toContain('border-radius: 8px');

    expect(cover).toHaveAttribute('style');
    const coverStyle = cover?.getAttribute('style');
    expect(coverStyle).toContain('background-color: rgba(255, 0, 0, 0.8)');
    expect(coverStyle).toContain('color: white');
  });

  it('should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        qrcode={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <QRCode
          value="antd"
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-qrcode'));
  });

  it.each(['canvas', 'svg'] as const)(
    'applies width and height from styles.root to wrapper and %s',
    (type) => {
      const { container } = render(
        <QRCode
          value="test"
          type={type}
          size={60}
          styles={{ root: { width: '100%', height: '80%' } }}
        />,
      );

      expect(container.querySelector('.ant-qrcode')).toHaveStyle('width: 100%; height: 80%;');
      expect(container.querySelector(`.ant-qrcode ${type}`)).toHaveStyle(
        'width: 100%; height: 80%;',
      );
    },
  );

  it('applies width and height from ConfigProvider and respects root style priority', () => {
    const { container: fromContextStyles } = render(
      <ConfigProvider qrcode={{ styles: { root: { width: 240, height: 120 } } }}>
        <QRCode value="test" size={60} />
      </ConfigProvider>,
    );
    expect(fromContextStyles.querySelector<HTMLElement>('.ant-qrcode')).toHaveStyle(
      'width: 240px; height: 120px;',
    );
    expect(fromContextStyles.querySelector<HTMLElement>('.ant-qrcode canvas')).toHaveStyle(
      'width: 240px; height: 120px;',
    );

    const { container: fromContextStyle } = render(
      <ConfigProvider
        qrcode={{
          styles: { root: { width: 240, height: 120 } },
          style: { width: 220, height: 140 },
        }}
      >
        <QRCode value="test" size={60} />
      </ConfigProvider>,
    );
    expect(fromContextStyle.querySelector<HTMLElement>('.ant-qrcode')).toHaveStyle(
      'width: 220px; height: 140px;',
    );
    expect(fromContextStyle.querySelector<HTMLElement>('.ant-qrcode canvas')).toHaveStyle(
      'width: 220px; height: 140px;',
    );

    const { container: fromPriority } = render(
      <ConfigProvider
        qrcode={{
          styles: { root: { width: 240, height: 120 } },
          style: { width: 220, height: 140 },
        }}
      >
        <QRCode
          value="test"
          size={60}
          styles={() => ({ root: { width: 200, height: 160 } })}
          style={{ height: 180 }}
        />
      </ConfigProvider>,
    );
    expect(fromPriority.querySelector<HTMLElement>('.ant-qrcode')).toHaveStyle(
      'width: 200px; height: 180px;',
    );
    expect(fromPriority.querySelector<HTMLElement>('.ant-qrcode canvas')).toHaveStyle(
      'width: 200px; height: 180px;',
    );
  });
});
