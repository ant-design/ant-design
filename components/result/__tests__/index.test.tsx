import React from 'react';

import Result from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render } from '../../../tests/utils';
import Button from '../../button';

import type { AliasToken } from '../../theme/internal';
import type { ComponentToken } from '../style';
import { prepareComponentToken } from '../style';

type PrepareTokenFn = (token: Partial<AliasToken>) => ComponentToken;

describe('Result.prepareComponentToken', () => {
  const fn = prepareComponentToken as unknown as PrepareTokenFn;

  it('should calculate iconFontSize as number * 3 when fontSizeHeading3 is a number', () => {
    expect(fn({ fontSizeHeading3: 20, fontSize: 14, paddingLG: 24 }).iconFontSize).toBe(60);
  });

  it('should generate calc expression when fontSizeHeading3 is a CSS variable string', () => {
    expect(
      fn({ fontSizeHeading3: 'var(--ant-font-size-heading-3)', fontSize: 14, paddingLG: 24 })
        .iconFontSize,
    ).toBe('calc(var(--ant-font-size-heading-3) * 3)');
  });
});

describe('Result', () => {
  mountTest(Result);
  rtlTest(Result);

  it('should support nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Result>>();
    const { container } = render(<Result ref={ref} />);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-result'));
  });

  it('🙂  successPercent should decide the progress status when it exists', () => {
    const { container } = render(
      <Result
        status="success"
        title="Successfully Purchased Cloud Server ECS!"
        subTitle="Order number: 2017182818828182881 Cloud server configuration takes 1-5 minutes, please wait."
        extra={[
          <Button type="primary" key="console">
            Go Console
          </Button>,
          <Button key="buy">Buy Again</Button>,
        ]}
      />,
    );
    expect(container.querySelectorAll('.anticon-check-circle')).toHaveLength(1);
  });

  it('🙂  different status, different class', () => {
    const { container, rerender } = render(<Result status="warning" />);
    expect(container.querySelectorAll('.ant-result-warning')).toHaveLength(1);

    rerender(<Result status="error" />);

    expect(container.querySelectorAll('.ant-result-error')).toHaveLength(1);

    rerender(<Result status="500" />);

    expect(container.querySelectorAll('.ant-result-500')).toHaveLength(1);
  });

  it('renders the 404 image without empty title or extra elements', () => {
    const { container } = render(<Result status="404" />);
    expect(container.querySelectorAll('.ant-result-404 .ant-result-image')).toHaveLength(1);
    expect(container.querySelectorAll('.ant-result-title')).toHaveLength(0);
    expect(container.querySelectorAll('.ant-result-extra')).toHaveLength(0);
  });

  it.each([undefined, '   ', <React.Fragment key="empty" />, true])(
    'keeps the 404 illustration accessible with title %p and no subTitle',
    (title) => {
      const { container } = render(<Result status="404" title={title} />);

      expect(container.querySelector('.ant-result-image')).not.toHaveAttribute('aria-hidden');
      expect(container.querySelector('svg')).toHaveAccessibleName('No Found');
    },
  );

  it.each(['Page not found', 0])('hides the 404 illustration with only subTitle %p', (subTitle) => {
    const { container } = render(<Result status="404" subTitle={subTitle} />);

    expect(container.querySelector('.ant-result-image')).toHaveAttribute('aria-hidden', 'true');
  });

  describe.each(['403', '404', '500'] as const)('status %s', (status) => {
    it('hides the built-in illustration from assistive technology with a title', () => {
      const { container } = render(<Result status={status} title={status} />);

      expect(container.querySelector('.ant-result-image')).toHaveAttribute('aria-hidden', 'true');
    });

    it('keeps the standalone illustration accessible', () => {
      const Illustration = Result[`PRESENTED_IMAGE_${status}` as const];
      const { container } = render(<Illustration />);
      const svg = container.querySelector('svg');

      expect(svg).not.toHaveAttribute('aria-hidden');
      expect(svg).toHaveAccessibleName();
    });
  });

  it('should render extra when it is the number 0', () => {
    const { container } = render(<Result status="404" extra={0} />);
    const extraNode = container.querySelector('.ant-result-extra');
    expect(extraNode).not.toBe(null);
    expect(extraNode?.textContent).toBe('0');
  });

  it('🙂  result should support className', () => {
    const { container } = render(<Result status="404" title="404" className="my-result" />);
    expect(container.querySelectorAll('.ant-result.my-result')).toHaveLength(1);
  });

  it('should warning when pass a string as icon props', () => {
    const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<Result title="404" icon="ab" />);
    expect(warnSpy).not.toHaveBeenCalled();

    render(<Result title="404" icon="smile" />);
    expect(warnSpy).toHaveBeenCalledWith(
      `Warning: [antd: Result] \`icon\` is using ReactNode instead of string naming in v4. Please check \`smile\` at https://ant.design/components/icon`,
    );

    warnSpy.mockRestore();
  });

  it('should hide icon by setting icon to false or null', () => {
    const { container } = render(<Result title="404" icon={null} />);
    expect(container.querySelectorAll('.ant-result-icon')).toHaveLength(0);
    const { container: container2 } = render(<Result title="404" icon={false} />);
    expect(container2.querySelectorAll('.ant-result-icon')).toHaveLength(0);
  });

  it('should hide exception icon by setting icon to false or null', () => {
    (['403', '404', '500'] as const).forEach((status) => {
      ([null, false] as const).forEach((icon) => {
        const { container } = render(<Result status={status} icon={icon} />);
        expect(container.querySelectorAll('.ant-result-icon')).toHaveLength(0);
      });
    });
  });

  it('should pass data-* attributes to root element', () => {
    const { getByTestId } = render(
      <Result status="success" title="Success" data-testid="my-result" data-track-id="track-123" />,
    );

    const root = getByTestId('my-result');
    expect(root).toHaveAttribute('data-track-id', 'track-123');
  });

  it('should pass aria-* attributes to root element', () => {
    const { getByLabelText } = render(
      <Result
        status="error"
        title="Error"
        aria-label="操作结果"
        aria-describedby="result-description"
      />,
    );

    const root = getByLabelText('操作结果');
    expect(root).toHaveAttribute('aria-describedby', 'result-description');
  });

  it('should render numeric 0 icon', () => {
    const { container } = render(<Result status="success" icon={0} />);
    expect(container.querySelector('.ant-result-icon')?.textContent).toBe('0');
  });
});
