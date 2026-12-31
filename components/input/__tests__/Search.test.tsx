import React from 'react';
import { EditOutlined, UserOutlined } from '@ant-design/icons';
import { createEvent, fireEvent, render } from '@testing-library/react';

import focusTest from '../../../tests/shared/focusTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import Button from '../../button';
import ConfigProvider from '../../config-provider';
import type { InputRef } from '../Input';
import Search from '../Search';
import type { SearchProps } from '../Search';

describe('Input.Search', () => {
  focusTest(Search, { refFocus: true });
  mountTest(Search);
  rtlTest(Search);

  it('should support custom button', () => {
    const { asFragment } = render(<Search enterButton={<button type="button">ok</button>} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should support custom Button', () => {
    const { asFragment } = render(<Search enterButton={<Button>ok</Button>} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should preserve custom Button className', () => {
    const { container } = render(
      <Search enterButton={<Button className="custom-search-button">ok</Button>} />,
    );
    const button = container.querySelector('button');
    expect(button).toHaveClass('ant-input-search-btn');
    expect(button).toHaveClass('custom-search-button');
  });

  it('should support enterButton null', () => {
    expect(() => {
      render(<Search enterButton={null} />);
    }).not.toThrow();
  });

  it.each([false, true, 'Search'])(
    'should support generated button props with %s',
    (enterButton) => {
      const onButtonClick = jest.fn();
      const onSearch = jest.fn();
      const { getByRole } = render(
        <Search
          defaultValue="search text"
          aria-label="Search query"
          enterButton={enterButton}
          enterButtonProps={{
            'aria-label': 'Submit search',
            className: 'custom-search-button',
            onClick: onButtonClick,
          }}
          onSearch={onSearch}
        />,
      );

      const button = getByRole('button', { name: 'Submit search' });
      expect(button).toHaveClass('ant-input-search-btn', 'custom-search-button');
      const input = getByRole('searchbox', { name: 'Search query' });
      expect(input).not.toHaveAttribute('enterButtonProps');

      fireEvent.click(button);
      expect(onButtonClick).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onButtonClick.mock.invocationCallOrder[0]).toBeLessThan(
        onSearch.mock.invocationCallOrder[0],
      );
      expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
    },
  );

  it.each<[SearchProps['enterButtonProps'], string, string]>([
    [{ type: 'dashed' }, 'default', 'dashed'],
    [{ danger: true }, 'dangerous', 'outlined'],
    [{ type: 'primary', danger: true }, 'dangerous', 'solid'],
    [{ type: 'text', color: 'green' }, 'default', 'text'],
    [{ danger: true, variant: 'filled' }, 'dangerous', 'outlined'],
    [{ type: 'dashed', danger: true, color: 'green', variant: 'filled' }, 'green', 'filled'],
  ])('should respect Button style priority for %j', (enterButtonProps, color, variant) => {
    const { getByRole } = render(<Search enterButton enterButtonProps={enterButtonProps} />);
    expect(getByRole('button')).toHaveClass(`ant-btn-color-${color}`, `ant-btn-variant-${variant}`);
  });

  it.each<[SearchProps, string, string]>([
    [{}, 'default', 'outlined'],
    [{ enterButton: true }, 'primary', 'solid'],
    [{ enterButton: 'Search', variant: 'filled' }, 'primary', 'text'],
    [{ enterButton: true, enterButtonProps: { danger: false } }, 'primary', 'solid'],
  ])('should preserve the generated button appearance for %j', (props, color, variant) => {
    const { getByRole } = render(<Search {...props} />);
    expect(getByRole('button')).toHaveClass(`ant-btn-color-${color}`, `ant-btn-variant-${variant}`);
  });

  it('should preserve input focus while calling the generated button mouse handler', () => {
    const onMouseDown = jest.fn((event: React.MouseEvent) => event.defaultPrevented);
    const { getByRole } = render(<Search enterButtonProps={{ onMouseDown }} />);
    const input = getByRole('searchbox');
    input.focus();

    expect(fireEvent.mouseDown(getByRole('button'))).toBe(false);
    expect(input).toHaveFocus();
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(onMouseDown).toHaveReturnedWith(true);
  });

  it('should respect the disabled context and its Search override for the generated button', () => {
    const { getByRole, rerender } = render(<Search enterButtonProps={{ disabled: false }} />, {
      wrapper: ({ children }) => <ConfigProvider componentDisabled>{children}</ConfigProvider>,
    });

    expect(getByRole('button')).toBeDisabled();

    rerender(<Search disabled={false} />);
    expect(getByRole('searchbox')).toBeEnabled();
    expect(getByRole('button')).toBeEnabled();
  });

  it.each(['disabled', 'loading'] as const)(
    'should preserve Search %s when generated button props request false',
    (state) => {
      const onSearch = jest.fn();
      const onClick = jest.fn();
      const { getByRole } = render(
        <Search
          disabled={state === 'disabled'}
          loading={state === 'loading'}
          enterButtonProps={{ disabled: false, loading: false, onClick }}
          onSearch={onSearch}
        />,
      );

      fireEvent.click(getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
      expect(onSearch).not.toHaveBeenCalled();
    },
  );

  it.each(['disabled', 'loading'] as const)(
    'should honor generated button %s independently of the input',
    (state) => {
      const onSearch = jest.fn();
      const onClick = jest.fn();
      const { getByRole } = render(
        <Search
          enterButtonProps={{
            disabled: state === 'disabled',
            loading: state === 'loading',
            onClick,
          }}
          onSearch={onSearch}
        />,
      );

      expect(getByRole('searchbox')).not.toBeDisabled();
      fireEvent.click(getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
      expect(onSearch).not.toHaveBeenCalled();
    },
  );

  it.each(['antd', 'native'])(
    'should keep custom %s button props separate from generated button props',
    (buttonType) => {
      const onCustomClick = jest.fn();
      const onGeneratedClick = jest.fn();
      const onSearch = jest.fn();
      const { getByRole, queryByRole } = render(
        <Search
          enterButton={
            buttonType === 'native' ? (
              <button type="button" onClick={onCustomClick}>
                Custom search
              </button>
            ) : (
              <Button onClick={onCustomClick}>Custom search</Button>
            )
          }
          enterButtonProps={{ 'aria-label': 'Generated search', onClick: onGeneratedClick }}
          onSearch={onSearch}
        />,
      );

      expect(queryByRole('button', { name: 'Generated search' })).toBeNull();
      fireEvent.click(getByRole('button', { name: 'Custom search' }));
      expect(onCustomClick).toHaveBeenCalledTimes(1);
      expect(onGeneratedClick).not.toHaveBeenCalled();
      expect(onSearch).toHaveBeenCalledTimes(1);
    },
  );

  it('should merge Search and enter button semantic styles', () => {
    const { getByRole } = render(
      <Search
        enterButton
        classNames={{ button: { root: 'search-button' } }}
        styles={{ button: { root: { backgroundColor: 'red', color: 'blue' } } }}
        enterButtonProps={{
          classNames: ({ props }) => ({
            root: props.color === 'primary' ? 'custom-button' : 'wrong-button',
          }),
          styles: ({ props }) => ({
            root: { color: props.color === 'primary' ? 'green' : 'black' },
          }),
        }}
      />,
    );

    const button = getByRole('button');
    expect(button).toHaveClass('search-button', 'custom-button');
    expect(button.style.backgroundColor).toBe('red');
    expect(button.style.color).toBe('green');
  });

  it('should support ReactNode suffix without error', () => {
    const { asFragment } = render(<Search suffix={<div>ok</div>} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should disable enter button when disabled prop is true', () => {
    const { container } = render(<Search placeholder="input search text" enterButton disabled />);
    expect(container.querySelectorAll('.ant-btn[disabled]')).toHaveLength(1);
  });

  it('should disable custom Button when disabled prop is true', () => {
    const onSearch = jest.fn();
    const { getByRole } = render(
      <Search disabled enterButton={<Button>ok</Button>} onSearch={onSearch} />,
    );

    const button = getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should disable custom native button when disabled prop is true', () => {
    const onSearch = jest.fn();
    const { getByRole } = render(
      <Search disabled enterButton={<button type="button">ok</button>} onSearch={onSearch} />,
    );

    const button = getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should preserve disabled context for custom Button', () => {
    const onSearch = jest.fn();
    const { getByRole } = render(
      <ConfigProvider componentDisabled>
        <Search enterButton={<Button>ok</Button>} onSearch={onSearch} />
      </ConfigProvider>,
    );

    const button = getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should disable custom native button with disabled context', () => {
    const onSearch = jest.fn();
    const { getByRole } = render(
      <ConfigProvider componentDisabled>
        <Search enterButton={<button type="button">ok</button>} onSearch={onSearch} />
      </ConfigProvider>,
    );

    const button = getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should set custom Button to loading when loading prop is true', () => {
    const onSearch = jest.fn();
    const { getByLabelText, getByRole } = render(
      <Search loading enterButton={<Button>ok</Button>} onSearch={onSearch} />,
    );

    const button = getByRole('button');
    expect(getByLabelText('loading')).toBeInTheDocument();
    fireEvent.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should disable custom native button when loading prop is true', () => {
    const onSearch = jest.fn();
    const { getByRole } = render(
      <Search loading enterButton={<button type="button">ok</button>} onSearch={onSearch} />,
    );

    const button = getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should disable search icon when disabled prop is true', () => {
    const onSearch = jest.fn();
    const { container } = render(
      <Search defaultValue="search text" onSearch={onSearch} disabled />,
    );
    fireEvent.click(container.querySelector('button')!);
    expect(onSearch).toHaveBeenCalledTimes(0);
  });

  it('should trigger onSearch when click search icon', () => {
    const onSearch = jest.fn();
    const { container } = render(<Search defaultValue="search text" onSearch={onSearch} />);
    fireEvent.click(container.querySelector('button')!);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
  });

  it('should trigger onSearch when click search button', () => {
    const onSearch = jest.fn();
    const { container } = render(
      <Search defaultValue="search text" enterButton onSearch={onSearch} />,
    );
    fireEvent.click(container.querySelector('button')!);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
  });

  it('should trigger onSearch when click search button with text', () => {
    const onSearch = jest.fn();
    const { container } = render(
      <Search defaultValue="search text" enterButton="button text" onSearch={onSearch} />,
    );
    fireEvent.click(container.querySelector('button')!);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
  });

  it('should trigger onSearch when click search button with customize button', () => {
    const onSearch = jest.fn();
    const { container } = render(
      <Search
        defaultValue="search text"
        enterButton={<Button>antd button</Button>}
        onSearch={onSearch}
      />,
    );
    fireEvent.click(container.querySelector('button')!);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
  });

  it('should trigger onSearch when click search button of native', () => {
    const onSearch = jest.fn();
    const onButtonClick = jest.fn();
    const { container } = render(
      <Search
        defaultValue="search text"
        enterButton={
          <button type="button" onClick={onButtonClick}>
            antd button
          </button>
        }
        onSearch={onSearch}
      />,
    );
    fireEvent.click(container.querySelector('button')!);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
    expect(onButtonClick).toHaveBeenCalledTimes(1);
  });

  it('should preserve custom button onMouseDown', () => {
    let defaultPrevented: boolean | undefined;
    const onMouseDown = jest.fn((event: React.MouseEvent<HTMLButtonElement>) => {
      defaultPrevented = event.defaultPrevented;
    });
    const ref = React.createRef<InputRef>();
    const { getByRole } = render(
      <Search
        ref={ref}
        enterButton={
          <button type="button" onMouseDown={onMouseDown}>
            search
          </button>
        }
      />,
      { container: document.body },
    );

    ref.current?.focus();
    const event = createEvent.mouseDown(getByRole('button'));
    fireEvent(getByRole('button'), event);
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(defaultPrevented).toBe(false);
    expect(event.defaultPrevented).toBe(true);
  });

  it('should trigger onSearch when press enter', () => {
    const onSearch = jest.fn();
    const { container } = render(<Search defaultValue="search text" onSearch={onSearch} />);
    fireEvent.keyDown(container.querySelector('input')!, { key: 'Enter', keyCode: 13 });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
  });

  // https://github.com/ant-design/ant-design/issues/34844
  it('should not trigger onSearch when press enter using chinese inputting method', () => {
    const onSearch = jest.fn();
    const { container } = render(<Search defaultValue="search text" onSearch={onSearch} />);
    fireEvent.compositionStart(container.querySelector('input')!);
    fireEvent.keyDown(container.querySelector('input')!, { key: 'Enter', keyCode: 13 });
    fireEvent.keyUp(container.querySelector('input')!, { key: 'Enter', keyCode: 13 });
    expect(onSearch).not.toHaveBeenCalled();

    fireEvent.compositionEnd(container.querySelector('input')!);
    fireEvent.keyDown(container.querySelector('input')!, { key: 'Enter', keyCode: 13 });
    fireEvent.keyUp(container.querySelector('input')!, { key: 'Enter', keyCode: 13 });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('search text', expect.anything(), { source: 'input' });
  });

  // https://github.com/ant-design/ant-design/issues/14785
  it('should support addonAfter', () => {
    const addonAfter = <span>Addon After</span>;
    const { asFragment } = render(<Search addonAfter={addonAfter} />);
    const { asFragment: asFragmentWithEnterButton } = render(
      <Search enterButton addonAfter={addonAfter} />,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(asFragmentWithEnterButton().firstChild).toMatchSnapshot();
  });

  // https://github.com/ant-design/ant-design/issues/18729
  it('should trigger onSearch when click clear icon', () => {
    const onSearch = jest.fn();
    const onChange = jest.fn();
    const { container } = render(
      <Search allowClear defaultValue="value" onSearch={onSearch} onChange={onChange} />,
    );
    fireEvent.click(container.querySelector('.ant-input-clear-icon')!);
    expect(onSearch).toHaveBeenLastCalledWith('', expect.anything(), { source: 'clear' });
    expect(onChange).toHaveBeenCalled();
  });

  it('should support loading', () => {
    const { asFragment } = render(<Search loading />);
    const { asFragment: asFragmentWithEnterButton } = render(<Search loading enterButton />);
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(asFragmentWithEnterButton().firstChild).toMatchSnapshot();
  });

  it('should not trigger onSearch when press enter while loading', () => {
    const onSearch = jest.fn();
    const { container } = render(<Search loading onSearch={onSearch} />);
    fireEvent.keyDown(container.querySelector('input')!, { key: 'Enter', keyCode: 13 });
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should support addonAfter and suffix for loading', () => {
    const { asFragment } = render(<Search loading suffix="suffix" addonAfter="addonAfter" />);
    const { asFragment: asFragmentWithEnterButton } = render(
      <Search loading enterButton suffix="suffix" addonAfter="addonAfter" />,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(asFragmentWithEnterButton().firstChild).toMatchSnapshot();
  });

  it('should support invalid suffix', () => {
    const { asFragment } = render(<Search suffix={[]} />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should support invalid addonAfter', () => {
    const { asFragment } = render(<Search addonAfter={[]} enterButton />);
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('should prevent search button mousedown event', () => {
    const ref = React.createRef<InputRef>();
    const { container } = render(<Search ref={ref} enterButton="button text" />, {
      container: document.body,
    });
    ref.current?.focus();
    expect(document.activeElement).toBe(container.querySelector('input'));
    fireEvent.mouseDown(container.querySelector('button')!);
    expect(document.activeElement).toBe(container.querySelector('input'));
  });

  it('not crash when use function ref', () => {
    const ref = jest.fn();
    const { container } = render(<Search ref={ref} enterButton />);
    expect(() => {
      fireEvent.mouseDown(container.querySelector('button')!);
    }).not.toThrow();
  });

  // https://github.com/ant-design/ant-design/issues/27258
  it('Search with allowClear should have one className only', () => {
    const { container } = render(<Search allowClear className="bamboo" />);
    expect(container.querySelectorAll('.bamboo')).toHaveLength(1);
    expect(container.querySelector('.ant-input-search')).toHaveClass('bamboo');
    expect(container.querySelector('.ant-input-affix-wrapper')).not.toHaveClass('bamboo');
  });

  it('Search with allowClear should have one rootClassName only', () => {
    const { container } = render(<Search allowClear rootClassName="bamboo" />);
    expect(container.querySelectorAll('.bamboo')).toHaveLength(1);
    expect(container.querySelector('.ant-input-search')).toHaveClass('bamboo');
    expect(container.querySelector('.ant-input-affix-wrapper')).not.toHaveClass('bamboo');
  });

  // https://github.com/ant-design/ant-design/issues/53897
  it('should trigger onPressEnter when press enter', () => {
    const onPressEnter = jest.fn();
    const { container } = render(<Search onPressEnter={onPressEnter} />);
    fireEvent.keyDown(container.querySelector('input')!, { key: 'Enter', keyCode: 13 });
    expect(onPressEnter).toHaveBeenCalledTimes(1);
  });

  it('support function classNames and styles', () => {
    const functionClassNames = (info: { props: SearchProps }) => {
      const { props } = info;
      const { enterButton, disabled } = props;
      return {
        root: 'dynamic-root',
        input: enterButton ? 'dynamic-input-with-button' : 'dynamic-input-without-button',
        prefix: 'dynamic-prefix',
        suffix: 'dynamic-suffix',
        count: 'dynamic-count',
        button: {
          root: 'dynamic-button-root',
          icon: disabled ? 'dynamic-button-icon-disabled' : 'dynamic-button-icon',
        },
      };
    };
    const functionStyles = (info: { props: SearchProps }) => {
      const { props } = info;
      const { enterButton, disabled } = props;
      return {
        root: { color: 'rgb(255, 0, 0)' },
        input: { color: enterButton ? 'rgb(0, 255, 0)' : 'rgb(255, 0, 0)' },
        prefix: { color: 'rgb(0, 0, 255)' },
        suffix: { color: 'rgb(255, 0, 0)' },
        count: { color: 'rgb(255, 0, 0)' },
        button: {
          root: { color: 'rgb(0, 255, 0)' },
          icon: { color: disabled ? 'rgb(0, 0, 255)' : 'rgb(255, 0, 0)' },
        },
      };
    };
    const { container, rerender } = render(
      <Search
        showCount
        prefix={<UserOutlined />}
        suffix={<EditOutlined />}
        defaultValue="Hello, Ant Design"
        classNames={functionClassNames}
        styles={functionStyles}
        disabled
      />,
    );
    const root = container.querySelector('.ant-input-search');
    const input = container.querySelector('.ant-input');
    const prefix = container.querySelector('.ant-input-prefix');
    const suffix = container.querySelector('.ant-input-suffix');
    const count = container.querySelector('.ant-input-show-count-suffix');
    const button = container.querySelector('.ant-btn');
    const buttonIcon = container.querySelector('.ant-btn-icon');

    expect(root).toHaveClass('dynamic-root');
    expect(input).toHaveClass('dynamic-input-without-button');
    expect(prefix).toHaveClass('dynamic-prefix');
    expect(suffix).toHaveClass('dynamic-suffix');
    expect(count).toHaveClass('dynamic-count');
    expect(button).toHaveClass('dynamic-button-root');
    expect(buttonIcon).toHaveClass('dynamic-button-icon-disabled');

    expect(root).toHaveStyle('color: rgb(255, 0, 0)');
    expect(input).toHaveStyle('color: rgb(255, 0, 0)');
    expect(prefix).toHaveStyle('color: rgb(0, 0, 255)');
    expect(suffix).toHaveStyle('color: rgb(255, 0, 0)');
    expect(count).toHaveStyle('color: rgb(255, 0, 0)');
    expect(button).toHaveStyle('color: rgb(0, 255, 0)');
    expect(buttonIcon).toHaveStyle('color: rgb(0, 0, 255)');

    const objectClassNames = {
      root: 'dynamic-root-default',
      input: 'dynamic-input-default',
      prefix: 'dynamic-prefix-default',
      suffix: 'dynamic-suffix-default',
      count: 'dynamic-count-default',
    };
    const objectStyles = {
      root: { color: 'rgb(255, 0, 0)' },
      input: { color: 'rgb(0, 255, 0)' },
      prefix: { color: 'rgb(0, 0, 255)' },
      suffix: { color: 'rgb(0, 255, 0)' },
      count: { color: 'rgb(0, 255, 0)' },
    };
    const objectButtonClassNames = {
      root: 'dynamic-custom-button-root',
      icon: 'dynamic-custom-button-icon',
      content: 'dynamic-custom-button-content',
    };
    const objectButtonStyles = {
      root: { color: 'rgb(0, 255, 0)' },
      icon: { color: 'rgb(255, 0, 0)' },
      content: { color: 'rgb(0, 255, 0)' },
    };
    rerender(
      <Search
        showCount
        prefix={<UserOutlined />}
        suffix={<EditOutlined />}
        defaultValue="Hello, Ant Design"
        classNames={objectClassNames}
        styles={objectStyles}
        disabled
        enterButton={
          <Button
            classNames={objectButtonClassNames}
            styles={objectButtonStyles}
            icon={<UserOutlined />}
          >
            button text
          </Button>
        }
      />,
    );

    const buttonContent = container.querySelector('.ant-btn > .ant-btn-icon + span');

    expect(root).toHaveClass('dynamic-root-default');
    expect(input).toHaveClass('dynamic-input-default');
    expect(prefix).toHaveClass('dynamic-prefix-default');
    expect(suffix).toHaveClass('dynamic-suffix-default');
    expect(count).toHaveClass('dynamic-count-default');
    expect(button).toHaveClass('dynamic-custom-button-root');
    expect(buttonIcon).toHaveClass('dynamic-custom-button-icon');
    expect(buttonContent).toHaveClass('dynamic-custom-button-content');

    expect(root).toHaveStyle('color: rgb(255, 0, 0)');
    expect(input).toHaveStyle('color: rgb(0, 255, 0)');
    expect(prefix).toHaveStyle('color: rgb(0, 0, 255)');
    expect(suffix).toHaveStyle('color: rgb(0, 255, 0)');
    expect(count).toHaveStyle('color: rgb(0, 255, 0)');
    expect(button).toHaveStyle('color: rgb(0, 255, 0)');
    expect(buttonIcon).toHaveStyle('color: rgb(255, 0, 0)');
    expect(buttonContent).toHaveStyle('color: rgb(0, 255, 0)');
  });

  describe('searchIcon', () => {
    it('should support custom searchIcon', () => {
      const { container } = render(<Search searchIcon={<div>bamboo</div>} />);
      expect(container.querySelector('.ant-input-search-btn')).toHaveTextContent('bamboo');
    });

    it('should support ConfigProvider searchIcon', () => {
      const { container } = render(
        <ConfigProvider inputSearch={{ searchIcon: <div>foobar</div> }}>
          <Search />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-input-search-btn')).toHaveTextContent('foobar');
    });

    it('should prefer prop searchIcon over ConfigProvider searchIcon', () => {
      const { container } = render(
        <ConfigProvider inputSearch={{ searchIcon: <div>foobar</div> }}>
          <Search searchIcon={<div>bamboo</div>} />
        </ConfigProvider>,
      );
      expect(container.querySelector('.ant-input-search-btn')).toHaveTextContent('bamboo');
    });
  });

  it('should support ConfigProvider className and style', () => {
    const { container } = render(
      <ConfigProvider
        inputSearch={{
          className: 'bamboo',
          style: { color: 'rgb(255, 0, 0)', backgroundColor: 'rgb(0, 255, 0)' },
        }}
      >
        <Search style={{ color: 'rgb(0, 0, 255)' }} />
      </ConfigProvider>,
    );

    const root = container.querySelector('.ant-input-search');
    expect(root).toHaveClass('bamboo');
    expect(root).toHaveStyle({
      color: 'rgb(0, 0, 255)',
      backgroundColor: 'rgb(0, 255, 0)',
    });
  });
});
