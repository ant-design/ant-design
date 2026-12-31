import React from 'react';
import { LikeOutlined, SmileOutlined } from '@ant-design/icons';

import * as copyObj from '../../_util/copy';
import {
  act,
  fireEvent,
  render,
  renderHook,
  sleep,
  waitFakeTimer,
  waitFor,
} from '../../../tests/utils';
import Base from '../Base';
import useCopyClick from '../hooks/useCopyClick';

jest.mock('../../_util/copy');

describe('Typography copy', () => {
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  beforeEach(() => {
    jest.mocked(copyObj.default).mockReset().mockResolvedValue(true);
  });

  afterEach(() => {
    errorSpy.mockReset();
  });

  describe('Base', () => {
    describe('copyable', () => {
      function copyTest({
        name,
        icon,
        tooltips,
        iconClassNames = [],
        iconTexts = [],
        tooltipTexts = [],
        tooltipLength,
      }: {
        name: string;
        icon?: React.ReactNode;
        tooltips?: React.ReactNode;
        iconClassNames?: string[];
        iconTexts?: string[];
        tooltipTexts?: string[];
        tooltipLength?: number;
      }) {
        it(name, async () => {
          jest.useFakeTimers();
          const { container, unmount } = render(
            <Base component="p" copyable={{ icon, tooltips }}>
              test copy
            </Base>,
          );

          if (iconClassNames[0] !== undefined) {
            expect(container.querySelector(iconClassNames[0])).not.toBeNull();
          }
          if (iconTexts[0] !== undefined) {
            expect(container.querySelectorAll('.ant-typography-copy')[0].textContent).toBe(
              iconTexts[0],
            );
          }

          fireEvent.mouseEnter(container.querySelectorAll('.ant-typography-copy')[0]);
          await waitFakeTimer();

          if (tooltipTexts[0] !== undefined) {
            await waitFor(() => {
              expect(container.querySelector('.ant-tooltip-container')?.textContent).toBe(
                tooltipTexts[0],
              );
            });
          }

          if (tooltipLength !== undefined) {
            await waitFor(() => {
              expect(container.querySelectorAll('.ant-tooltip-container').length).toBe(
                tooltipLength,
              );
            });
          }

          fireEvent.click(container.querySelectorAll('.ant-typography-copy')[0]);
          await sleep(0);

          jest.useRealTimers();
          if (iconClassNames[1] !== undefined) {
            expect(container.querySelector(iconClassNames[1])).not.toBeNull();
          }
          fireEvent.mouseEnter(container.querySelectorAll('.ant-typography-copy')[0]);

          fireEvent.mouseEnter(container.querySelectorAll('.ant-typography-copy')[0]);

          if (tooltipTexts[1] !== undefined) {
            const expectedInner = tooltipTexts[1] === '' ? tooltipTexts[0] : tooltipTexts[1];
            await waitFor(() => {
              expect(container.querySelector('.ant-tooltip-container')?.textContent).toBe(
                expectedInner,
              );
            });
          }

          if (iconTexts[1] !== undefined) {
            expect(container.querySelectorAll('.ant-typography-copy')[0].textContent).toBe(
              iconTexts[1],
            );
          }

          fireEvent.click(container.querySelectorAll('.ant-typography-copy')[0]);
          await waitFakeTimer();

          unmount();
          jest.useRealTimers();
        });
      }

      const dom = (
        <>
          <span>1</span>2
        </>
      );
      const dom2 = (
        <>
          <span>3</span>4
        </>
      );
      const copy = '.anticon-copy';
      const check = '.anticon-check';

      copyTest({
        name: 'icon basic copy',
        iconClassNames: [copy, check],
        tooltipTexts: ['Copy', 'Copied'],
      });
      copyTest({ name: 'icon true', icon: true, iconClassNames: [copy, check] });
      copyTest({ name: 'icon two true', icon: [true, true], iconClassNames: [copy, check] });
      copyTest({ name: 'icon false', icon: false, iconClassNames: [copy, check] });
      copyTest({ name: 'icon custom text', icon: ['a', 'b'], iconTexts: ['a', 'b'] });
      copyTest({ name: 'icon custom element', icon: [dom, dom2], iconTexts: ['12', '34'] });
      copyTest({
        name: 'icon custom icon',
        icon: <SmileOutlined />,
        iconClassNames: ['.anticon-smile', check],
      });
      copyTest({
        name: 'icon custom icon2',
        icon: [<SmileOutlined key="a" />, <LikeOutlined key="b" />],
        iconClassNames: ['.anticon-smile', '.anticon-like'],
      });
      copyTest({
        name: 'icon custom icon3',
        icon: [
          <React.Fragment key="a">
            <SmileOutlined />
            <SmileOutlined />
          </React.Fragment>,
          <LikeOutlined key="b" />,
        ],
        iconClassNames: ['.anticon-smile', '.anticon-like'],
      });
      it('replaces both icons in a fragment after copying', async () => {
        const icon = (
          <>
            <SmileOutlined />
            <LikeOutlined />
          </>
        );
        const { getByRole } = render(
          <Base component="p" copyable={{ icon }}>
            test copy
          </Base>,
        );
        const button = getByRole('button', { name: 'Copy' });
        expect(button.querySelector('.anticon-smile')).toBeInTheDocument();
        expect(button.querySelector('.anticon-like')).toBeInTheDocument();

        fireEvent.click(button);
        await waitFor(() => expect(button.querySelector(check)).toBeInTheDocument());
        expect(button.querySelector('.anticon-smile, .anticon-like')).toBeNull();
      });
      copyTest({
        name: 'tooltips true',
        tooltips: true,
        tooltipLength: 1,
        tooltipTexts: ['Copy', 'Copied'],
      });
      copyTest({ name: 'tooltips false', tooltips: false, tooltipLength: 0 });
      copyTest({
        name: 'tooltips custom text',
        tooltips: ['a', 'b'],
        tooltipLength: 1,
        tooltipTexts: ['a', 'b'],
      });
      copyTest({
        name: 'tooltips custom element ',
        tooltips: [dom, dom2],
        tooltipTexts: ['12', '34'],
      });
      copyTest({
        name: 'tooltips first empty',
        tooltips: ['', 'xxx'],
        tooltipLength: 0,
      });
      copyTest({
        name: 'tooltips first empty 2',
        tooltips: [''],
        tooltipLength: 0,
      });

      copyTest({
        name: 'tooltips true true',
        tooltips: [true, true],
        tooltipTexts: ['Copy', 'Copied'],
      });
      copyTest({
        name: 'tooltips true false',
        tooltips: [true, false],
        tooltipTexts: ['Copy', ''],
      });

      copyTest({
        name: 'tooltips false true',
        tooltips: [false, true],
        tooltipLength: 0,
      });
    });

    it('passes the click event to onCopy without bubbling to the parent', async () => {
      const onDivClick = jest.fn();
      const onCopy = jest.fn();
      const { getByRole } = render(
        <div onClick={onDivClick}>
          <Base component="p" copyable={{ onCopy }}>
            test copy
          </Base>
        </div>,
      );
      const button = getByRole('button', { name: 'Copy' });
      fireEvent.click(button);
      await waitFor(() => expect(onCopy).toHaveBeenCalledTimes(1));
      expect(onCopy).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'click', target: button }),
      );
      expect(onDivClick).not.toHaveBeenCalled();
    });

    it('copy to clipboard', async () => {
      jest.useFakeTimers();
      const spy = jest.spyOn(copyObj, 'default');
      const originText = 'origin text.';
      const nextText = 'next text.';
      const Test = () => {
        const [dynamicText, setDynamicText] = React.useState(originText);
        React.useEffect(() => {
          const timer = setTimeout(() => {
            setDynamicText(nextText);
          }, 500);

          return () => {
            clearTimeout(timer);
          };
        }, []);
        return (
          <Base component="p" copyable>
            {dynamicText}
          </Base>
        );
      };
      const { container: wrapper } = render(<Test />);
      const copyBtn = wrapper.querySelectorAll('.ant-typography-copy')[0];
      fireEvent.click(copyBtn);
      expect(spy.mock.calls[0][0]).toBe(originText);
      await waitFakeTimer();
      spy.mockReset();
      fireEvent.click(copyBtn);
      expect(spy.mock.calls[0][0]).toBe(nextText);
      jest.useRealTimers();
      spy.mockReset();
    });

    it('copy by async', async () => {
      const spy = jest.spyOn(copyObj, 'default');
      const { container: wrapper } = render(
        <Base
          component="p"
          copyable={{
            text: jest.fn().mockResolvedValueOnce('Request text'),
          }}
        >
          test copy
        </Base>,
      );
      fireEvent.click(wrapper.querySelectorAll('.ant-typography-copy')[0]);
      expect(wrapper.querySelectorAll('.anticon-loading')[0]).toBeTruthy();
      await waitFakeTimer();
      expect(spy.mock.calls[0][0]).toBe('Request text');
      spy.mockReset();
      expect(wrapper.querySelectorAll('.anticon-loading')[0]).toBeFalsy();
    });

    it.each([false, true])(
      'should allow retrying a failed copy after previous success: %s',
      async (previousSuccess) => {
        const onCopy = jest.fn();
        const { container } = render(
          <Base component="p" copyable={{ onCopy }}>
            Text to copy
          </Base>,
        );
        const copyButton = container.querySelector('.ant-typography-copy')!;

        if (previousSuccess) {
          fireEvent.click(copyButton);
          await waitFor(() => {
            expect(onCopy).toHaveBeenCalledTimes(1);
          });
          onCopy.mockClear();
        }

        jest.mocked(copyObj.default).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        fireEvent.click(copyButton);
        await waitFor(() => {
          expect(container.querySelector('.anticon-copy')).not.toBeNull();
        });
        expect(container.querySelector('.anticon-loading')).toBeNull();
        expect(container.querySelector('.anticon-check')).toBeNull();
        expect(onCopy).not.toHaveBeenCalled();

        fireEvent.click(copyButton);
        await waitFor(() => {
          expect(onCopy).toHaveBeenCalledTimes(1);
        });
        expect(container.querySelector('.anticon-check')).not.toBeNull();
      },
    );

    it('keeps the latest copy feedback when an earlier write fails late', async () => {
      let finishFirst!: (success: boolean) => void;
      const firstWrite = new Promise<boolean>((resolve) => {
        finishFirst = resolve;
      });
      jest.mocked(copyObj.default).mockReturnValueOnce(firstWrite);
      const onCopy = jest.fn();
      const { getByRole } = render(
        <Base component="p" copyable={{ onCopy }}>
          Text to copy
        </Base>,
      );
      const button = getByRole('button', { name: 'Copy' });
      fireEvent.click(button);
      fireEvent.click(button);
      await waitFor(() => expect(button).toHaveAccessibleName('Copied'));

      await act(async () => finishFirst(false));
      expect(button).toHaveAccessibleName('Copied');
      expect(onCopy).toHaveBeenCalledTimes(1);
    });

    it('does not overwrite the clipboard with stale async text', async () => {
      let resolveFirst!: (text: string) => void;
      const firstText = new Promise<string>((resolve) => {
        resolveFirst = resolve;
      });
      const text = jest.fn().mockReturnValueOnce(firstText).mockResolvedValueOnce('latest');
      const { getByRole } = render(<Base component="p" copyable={{ text }} />);
      const button = getByRole('button', { name: 'Copy' });
      fireEvent.click(button);
      fireEvent.click(button);
      await waitFor(() => expect(button).toHaveAccessibleName('Copied'));

      await act(async () => resolveFirst('stale'));
      expect(jest.mocked(copyObj.default).mock.calls.map(([value]) => value)).toEqual(['latest']);
    });

    it('useCopyClick error', async () => {
      const { result } = renderHook(() =>
        useCopyClick({
          copyConfig: {
            text: jest.fn().mockRejectedValueOnce('Oops'),
          },
        }),
      );
      await expect(() => result.current?.onClick?.()).rejects.toMatch('Oops');
      expect(result.current?.copyLoading).toBe(false);
    });
  });

  it('not block copy text change', () => {
    const spy = jest.spyOn(copyObj, 'default');

    const renderDemo = (text: string) => (
      <Base copyable={{ text }} component="p">
        Text
      </Base>
    );

    const { container, rerender } = render(renderDemo('Bamboo'));
    rerender(renderDemo('Light'));

    fireEvent.click(container.querySelector('.ant-typography-copy')!);
    expect(spy.mock.calls[0][0]).toBe('Light');

    spy.mockRestore();
  });

  it('dynamic set editable', () => {
    const { container, rerender } = render(<Base component="p">test</Base>);
    expect(container.querySelector('.ant-typography-copy')).toBeFalsy();

    rerender(
      <Base component="p" copyable>
        test
      </Base>,
    );
    expect(container.querySelector('.ant-typography-copy')).toBeTruthy();
  });

  it('tabIndex of copy button', () => {
    const { container } = render(
      <Base component="p" copyable={{ tabIndex: -1 }}>
        test
      </Base>,
    );
    expect(container.querySelector('.ant-typography-copy')?.getAttribute('tabIndex')).toBe('-1');
  });

  it('action bar placement', () => {
    const { container, rerender } = render(
      <Base component="p" copyable editable>
        test
      </Base>,
    );

    const typography = container.querySelector('.ant-typography')!;
    expect(typography.lastElementChild).toHaveClass('ant-typography-actions');
    expect(typography.lastElementChild).not.toHaveClass('ant-typography-actions-start');
    expect(typography.querySelector('.ant-typography-edit')).toBeTruthy();
    expect(typography.querySelector('.ant-typography-copy')).toBeTruthy();

    rerender(
      <Base component="p" copyable editable actions={{ placement: 'start' }}>
        test
      </Base>,
    );

    const updatedTypography = container.querySelector('.ant-typography')!;
    expect(updatedTypography.firstElementChild).toHaveClass('ant-typography-actions');
    expect(updatedTypography.firstElementChild).toHaveClass('ant-typography-actions-start');
    expect(updatedTypography.querySelector('.ant-typography-edit')).toBeTruthy();
    expect(updatedTypography.querySelector('.ant-typography-copy')).toBeTruthy();
  });

  it('locale text for button tooltip', async () => {
    const { container } = render(
      <Base component="p" copyable>
        test
      </Base>,
    );
    fireEvent.mouseEnter(container.querySelectorAll('.ant-typography-copy')[0]);
    await waitFakeTimer(1000, 1000);
    expect(container.querySelector('.ant-tooltip-container')?.textContent).toBe('Copy');

    fireEvent.click(container.querySelectorAll('.ant-typography-copy')[0]);
    await sleep(0);
    expect(container.querySelector('.ant-tooltip-container')?.textContent).toBe('Copied');
  });

  it('copy array children', () => {
    const spy = jest.spyOn(copyObj, 'default');

    const bamboo = 'bamboo';
    const little = 'little';

    const { container } = render(
      <Base component="p" copyable>
        {bamboo}
        {little}
      </Base>,
    );
    fireEvent.click(container.querySelector('.ant-typography-copy')!);

    // Check copy content
    expect(spy.mock.calls[0][0]).toBe(`${bamboo}${little}`);

    spy.mockRestore();
  });
});
