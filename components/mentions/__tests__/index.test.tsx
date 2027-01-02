import React from 'react';

import Mentions, { Option } from '..';
import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Form from '../../form';

const { getMentions } = Mentions;

function simulateInput(wrapper: ReturnType<typeof render>, text: string, keyEvent?: Event): void {
  const lastChar = text[text.length - 1];
  const myKeyEvent = keyEvent || {
    which: lastChar.charCodeAt(0),
    key: lastChar,
    target: {
      value: text,
      selectionStart: text.length,
    },
  };

  fireEvent.keyDown(wrapper.container.querySelector('textarea')!, myKeyEvent);

  const textareaInstance = wrapper.container.querySelector('textarea');

  if (textareaInstance) {
    textareaInstance.value = text;
    textareaInstance.selectionStart = text.length;
    textareaInstance.selectionStart = text.length;
  }

  if (!keyEvent) {
    fireEvent.change(wrapper.container.querySelector('textarea')!, { target: { value: text } });
  }
  fireEvent.keyUp(wrapper.container.querySelector('textarea')!, myKeyEvent);
}

describe('Mentions', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('extracts mentions from separate lines of a textarea', () => {
    expect(getMentions('Review:\n@alice\r\n@bob #release', { prefix: ['@', '#'] })).toEqual([
      { prefix: '@', value: 'alice' },
      { prefix: '@', value: 'bob' },
      { prefix: '#', value: 'release' },
    ]);
    expect(getMentions('@Mary Jane|@Ada', { split: '|' })).toEqual([
      { prefix: '@', value: 'Mary Jane' },
      { prefix: '@', value: 'Ada' },
    ]);
  });

  it('preserves tabs in mention values with an explicit space separator', () => {
    expect(getMentions('@Mary\tJane @Ada\r\n@Bob', { split: ' ' })).toEqual([
      { prefix: '@', value: 'Mary\tJane' },
      { prefix: '@', value: 'Ada' },
      { prefix: '@', value: 'Bob' },
    ]);
  });

  it('extracts mentions from tab-separated text with the default separator', () => {
    expect(getMentions('Review:\t@alice\t\t@bob')).toEqual([
      { prefix: '@', value: 'alice' },
      { prefix: '@', value: 'bob' },
    ]);
    expect(getMentions('@Mary\tJane|@Ada', { split: '|' })).toEqual([
      { prefix: '@', value: 'Mary\tJane' },
      { prefix: '@', value: 'Ada' },
    ]);
  });

  it('getMentions', () => {
    const mentions = getMentions('@light #bamboo cat', { prefix: ['@', '#'] });
    expect(mentions).toEqual([
      { prefix: '@', value: 'light' },
      { prefix: '#', value: 'bamboo' },
    ]);
  });

  it('focus', () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();

    const { container } = render(<Mentions onFocus={onFocus} onBlur={onBlur} />);
    fireEvent.focus(container.querySelector('textarea')!);
    expect(container.querySelector('.ant-mentions')).toHaveClass('ant-mentions-focused');
    expect(onFocus).toHaveBeenCalled();
    fireEvent.blur(container.querySelector('textarea')!);
    act(() => {
      jest.runAllTimers();
    });
    expect(container.querySelector('.ant-mentions')).not.toHaveClass('ant-mentions-focused');
    expect(onBlur).toHaveBeenCalled();
  });

  focusTest(Mentions, { refFocus: true });
  mountTest(Mentions);
  rtlTest(Mentions);

  it('loading', () => {
    const wrapper = render(<Mentions loading />);
    simulateInput(wrapper, '@');
    expect(wrapper.container.querySelectorAll('li.ant-mentions-dropdown-menu-item').length).toBe(1);
    expect(wrapper.container.querySelectorAll('.ant-spin').length).toBeTruthy();
  });

  it('notFoundContent', () => {
    const wrapper = render(<Mentions notFoundContent={<span className="bamboo-light" />} />);
    simulateInput(wrapper, '@');
    expect(wrapper.container.querySelectorAll('li.ant-mentions-dropdown-menu-item').length).toBe(1);
    expect(wrapper.container.querySelectorAll('.bamboo-light').length).toBeTruthy();
  });

  it('should pass Mentions to ConfigProvider renderEmpty', () => {
    const renderEmpty = jest.fn((name) => name === 'Mentions' && <span>mentions empty</span>);
    const wrapper = render(
      <ConfigProvider renderEmpty={renderEmpty}>
        <Mentions />
      </ConfigProvider>,
    );
    simulateInput(wrapper, '@');

    expect(renderEmpty).toHaveBeenCalledWith('Mentions');
    expect(wrapper.container.querySelector('.ant-mentions-dropdown')).toHaveTextContent(
      'mentions empty',
    );
  });

  it('allowClear', () => {
    const wrapper = render(<Mentions allowClear defaultValue="111" />);
    const textareaInstance = wrapper.container.querySelector('textarea')!;
    expect(textareaInstance.value).toBe('111');
    fireEvent.click(wrapper.container.querySelector('.ant-mentions-clear-icon')!);
    expect(textareaInstance.value).toBe('');
  });

  it('should support allowClear.disabled', () => {
    const { container, rerender } = render(
      <Mentions allowClear={{ clearIcon: 'clear', disabled: true }} defaultValue="111" />,
    );
    expect(container.querySelector('.ant-mentions-clear-icon')).not.toBeInTheDocument();

    rerender(<Mentions allowClear={{ clearIcon: 'clear', disabled: false }} defaultValue="111" />);
    expect(container.querySelector('.ant-mentions-clear-icon-hidden')).toBeFalsy();
  });

  it('should support custom clearIcon', () => {
    const { container } = render(<Mentions allowClear={{ clearIcon: 'clear' }} />);
    expect(container.querySelector('.ant-mentions-clear-icon')?.textContent).toBe('clear');
  });

  describe('allowClear with ConfigProvider', () => {
    it('should inherit allowClear from ConfigProvider when prop is undefined', () => {
      const { container } = render(
        <ConfigProvider mentions={{ allowClear: true }}>
          <Mentions defaultValue="111" />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-mentions-clear-icon')).toBeTruthy();
      expect(container.querySelector('.ant-mentions-clear-icon-hidden')).toBeFalsy();
    });

    it('should override ConfigProvider allowClear when prop is false', () => {
      const { container } = render(
        <ConfigProvider mentions={{ allowClear: true }}>
          <Mentions defaultValue="111" allowClear={false} />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-mentions-clear-icon')).toBeFalsy();
    });
  });

  it('warning if use Mentions.Option', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <Mentions style={{ width: '100%' }} defaultValue="@afc163">
        <Option value="afc163">afc163</Option>
        <Option value="zombieJ">zombieJ</Option>
        <Option value="yesmeck">yesmeck</Option>
      </Mentions>,
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Mentions] `Mentions.Option` is deprecated. Please use `options` instead.',
    );
  });

  it('do not lose label when use children Option', () => {
    const wrapper = render(
      <Mentions style={{ width: '100%' }}>
        <Mentions.Option value="afc163">Afc163</Mentions.Option>
        <Mentions.Option value="zombieJ">ZombieJ</Mentions.Option>
        <Mentions.Option value="yesmeck">Yesmeck</Mentions.Option>
      </Mentions>,
    );
    simulateInput(wrapper, '@');
    const { container } = wrapper;
    fireEvent.mouseEnter(container.querySelector('li.ant-mentions-dropdown-menu-item:last-child')!);
    fireEvent.focus(container.querySelector('textarea')!);
    act(() => {
      jest.runAllTimers();
    });
    expect(
      wrapper.container.querySelector('.ant-mentions-dropdown-menu-item-active')?.textContent,
    ).toBe('Yesmeck');
  });

  describe('form disabled', () => {
    it('set Input enabled', () => {
      const { container } = render(
        <Form disabled>
          <ConfigProvider componentDisabled={false}>
            <Form.Item name="textarea1" label="启用">
              <Mentions />
            </Form.Item>
          </ConfigProvider>
          <Form.Item name="textarea" label="禁用">
            <Mentions />
          </Form.Item>
        </Form>,
      );

      expect(container.querySelector('#textarea1[disabled]')).toBeFalsy();
      expect(container.querySelector('#textarea[disabled]')).toBeTruthy();
    });
  });

  describe('Custom Style', () => {
    it('support classNames and styles', () => {
      const customClassNames = {
        root: 'test-root',
        popup: 'test-popup',
        textarea: 'test-textarea',
      };
      const styles = {
        root: { background: 'red' },
        popup: { background: 'green' },
        textarea: { background: 'blue' },
      };
      const wrapper = render(
        <Mentions styles={styles} classNames={customClassNames}>
          <Mentions.Option value="afc163">Afc163</Mentions.Option>
          <Mentions.Option value="zombieJ">ZombieJ</Mentions.Option>
          <Mentions.Option value="yesmeck">Yesmeck</Mentions.Option>
        </Mentions>,
      );
      simulateInput(wrapper, '@');
      const { container } = wrapper;
      fireEvent.mouseEnter(
        container.querySelector('li.ant-mentions-dropdown-menu-item:last-child')!,
      );
      fireEvent.focus(container.querySelector('textarea')!);
      act(() => {
        jest.runAllTimers();
      });
      const root = container.querySelector('.ant-mentions');
      const popup = container.querySelector('.ant-mentions-dropdown');
      const textarea = container.querySelector('.rc-textarea');
      expect(root).toHaveClass(customClassNames.root);
      expect(popup).toHaveClass(customClassNames.popup);
      expect(textarea).toHaveClass(customClassNames.textarea);
      expect(root).toHaveStyle(styles.root);
      expect(popup).toHaveStyle(styles.popup);
      expect(textarea).toHaveStyle(styles.textarea);
    });
  });
});
