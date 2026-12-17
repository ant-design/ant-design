import React, { useState } from 'react';

import QRCode from '..';
import mountTest from '../../../tests/shared/mountTest';
import { fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import type { QRCodeProps } from '../interface';

describe('QRCode test', () => {
  mountTest(() => <QRCode value="test" />);

  it('should support nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof QRCode>>();
    const { container } = render(<QRCode ref={ref} value="Ant Design" />);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-qrcode'));
  });

  it('should correct render', () => {
    const { container } = render(<QRCode value="test" />);
    expect(container?.querySelector<HTMLCanvasElement>('.ant-qrcode canvas')).toBeTruthy();
    expect(container).toMatchSnapshot();
  });

  it.each(['', undefined])('warns and renders nothing for value %p', (value) => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const { container } = render(<QRCode value={value as string} />);
      expect(container).toBeEmptyDOMElement();
      expect(errSpy).toHaveBeenCalledWith('Warning: [antd: QRCode] need to receive `value` props');
    } finally {
      errSpy.mockRestore();
    }
  });

  it('support custom icon', () => {
    const { container } = render(<QRCode value="test" icon="test" />);
    expect(container?.querySelector<HTMLImageElement>('.ant-qrcode img')).toBeTruthy();
  });

  it('support custom size', () => {
    const { container } = render(<QRCode value="test" size={100} />);
    const canvas = container.querySelector<HTMLCanvasElement>('.ant-qrcode > canvas')!;
    expect(canvas.width).toBe(100);
    expect(canvas.height).toBe(100);
  });

  it('supports refreshing an expired code in RTL', () => {
    const refresh = jest.fn();
    const { getByRole } = render(
      <ConfigProvider direction="rtl">
        <QRCode value="test" status="expired" onRefresh={refresh} />
      </ConfigProvider>,
    );
    const button = getByRole('button');
    expect(button).toHaveClass('ant-btn-link', 'ant-btn-rtl');
    fireEvent.click(button);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('support click', () => {
    const handleClick = jest.fn();
    const { container } = render(<QRCode value="test" onClick={handleClick} />);
    fireEvent.click(container?.querySelector<HTMLDivElement>('.ant-qrcode')!);
    expect(handleClick).toHaveBeenCalled();
  });

  it('support loading', () => {
    const Demo: React.FC = () => {
      const [status, setStatus] = useState<QRCodeProps['status']>('active');
      return (
        <>
          <QRCode value="test" status={status} />
          <button type="button" onClick={() => setStatus('loading')}>
            set loading
          </button>
        </>
      );
    };
    const { container } = render(<Demo />);
    expect(container.querySelector<HTMLDivElement>('.ant-spin-spinning')).toBeFalsy();
    fireEvent.click(container?.querySelector<HTMLButtonElement>('button')!);
    expect(container.querySelector<HTMLDivElement>('.ant-spin-spinning')).toBeTruthy();
  });

  it('support bordered', () => {
    const { container } = render(<QRCode value="test" bordered={false} />);
    expect(container?.querySelector<HTMLDivElement>('.ant-qrcode')).toHaveClass(
      'ant-qrcode-borderless',
    );
  });

  it('should console Error when icon exist && errorLevel is `L`', () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<QRCode value="test" icon="test" errorLevel="L" />);
    expect(errSpy).toHaveBeenCalledWith(
      'Warning: [antd: QRCode] ErrorLevel `L` is not recommended to be used with `icon`, for scanning result would be affected by low level.',
    );
    errSpy.mockRestore();
  });

  it('correct style for wrapper & canvas', () => {
    const { container } = render(
      <QRCode value="test" size={60} style={{ width: '100%', height: '80%' }} />,
    );
    expect(container.querySelector<HTMLElement>('.ant-qrcode')).toHaveStyle(
      'width: 100%; height: 80%;',
    );
    expect(container.querySelector<HTMLElement>('.ant-qrcode canvas')).toHaveStyle(
      'width: 100%; height: 80%;',
    );
  });
  it('custom status render', () => {
    const refreshCb = jest.fn();
    const customStatusRender: QRCodeProps['statusRender'] = (info) => {
      switch (info.status) {
        case 'expired':
          return (
            <div className="custom-expired">
              <span>{info.locale?.expired}</span>
              <button id="refresh" onClick={info.onRefresh} type="button">
                refresh
              </button>
            </div>
          );
        case 'loading':
          return <div className="custom-loading">Loading</div>;
        case 'scanned':
          return <div className="custom-scanned">{info.locale?.scanned}</div>;
        default:
          return null;
      }
    };
    const { container } = render(
      <>
        <QRCode
          className="qrcode-expired"
          value="test"
          status="expired"
          statusRender={customStatusRender}
          onRefresh={refreshCb}
        />
        <QRCode
          className="qrcode-loading"
          value="test"
          status="loading"
          statusRender={customStatusRender}
        />
        <QRCode
          className="qrcode-scanned"
          value="test"
          status="scanned"
          statusRender={customStatusRender}
        />
      </>,
    );
    expect(
      container.querySelector<HTMLDivElement>('.qrcode-expired .custom-expired>span')?.textContent,
    ).toBe('QR code expired');
    fireEvent.click(container?.querySelector<HTMLButtonElement>('#refresh')!);
    expect(refreshCb).toHaveBeenCalled();
    expect(
      container.querySelector<HTMLDivElement>('.qrcode-loading .custom-loading')?.textContent,
    ).toBe('Loading');
    expect(
      container.querySelector<HTMLDivElement>('.qrcode-scanned .custom-scanned')?.textContent,
    ).toBe('Scanned');
    expect(container).toMatchSnapshot();
  });

  it.each(['canvas', 'svg'] as const)(
    'passes aria-label to %s and keeps title on the wrapper',
    (type) => {
      const { container } = render(
        <QRCode value="test" type={type} aria-label="Test QR Code" title="qr-title" />,
      );
      const element = container.querySelector(type);
      expect(element).toHaveAttribute('aria-label', 'Test QR Code');
      expect(element).not.toHaveAttribute('title');
      expect(container.firstChild).toHaveAttribute('title', 'qr-title');
    },
  );

  it('should respect custom marginSize for SVG', () => {
    const { container: base } = render(<QRCode value="ant-design" type="svg" />);
    const vbBase = base.querySelector('svg')?.getAttribute('viewBox');

    const margin = 10;
    const { container: custom } = render(
      <QRCode value="ant-design" type="svg" marginSize={margin} />,
    );
    const vbCustom = custom.querySelector('svg')?.getAttribute('viewBox');
    expect(vbCustom).toBeDefined();

    const nBase = Number(vbBase?.split(' ').pop());
    const nCustom = Number(vbCustom?.split(' ').pop());

    // viewBox side length increases by 2 * marginSize
    expect(nCustom - nBase).toBeGreaterThanOrEqual(2 * margin);
  });
});
