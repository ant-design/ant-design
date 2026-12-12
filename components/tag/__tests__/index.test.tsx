import React from 'react';
import { darkAlgorithm } from '@ant-design/compatible';
import { createCache, StyleProvider } from '@ant-design/cssinjs';
import { CheckCircleOutlined, CloseCircleOutlined, LinkedinOutlined } from '@ant-design/icons';

import Tag from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, createEvent, fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

(global as any).isVisible = true;

jest.mock('@rc-component/util', () => {
  const util = jest.requireActual('@rc-component/util');
  return {
    ...util,
    isVisible: () => (global as any).isVisible,
  };
});

function waitRaf() {
  act(() => {
    jest.advanceTimersByTime(100);
  });
}

describe('Tag', () => {
  mountTest(Tag);
  mountTest(() => <Tag.CheckableTag checked={false} />);
  rtlTest(Tag);
  rtlTest(() => <Tag.CheckableTag checked={false} />);

  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('should be closable', () => {
    const onClose = jest.fn();
    const { container } = render(<Tag closable onClose={onClose} />);
    expect(container.querySelectorAll('.anticon-close').length).toBe(1);
    expect(container.querySelectorAll('.ant-tag:not(.ant-tag-hidden)').length).toBe(1);
    fireEvent.click(container.querySelectorAll('.anticon-close')[0]);
    expect(onClose).toHaveBeenCalled();
    act(() => {
      jest.runAllTimers();
    });
    expect(container.querySelectorAll('.ant-tag:not(.ant-tag-hidden)').length).toBe(0);
  });

  it('should not be closed when prevent default', () => {
    const onClose = (e: React.MouseEvent<HTMLElement>) => {
      e.preventDefault();
    };
    const { container } = render(<Tag closable onClose={onClose} />);
    expect(container.querySelectorAll('.anticon-close').length).toBe(1);
    expect(container.querySelectorAll('.ant-tag:not(.ant-tag-hidden)').length).toBe(1);
    fireEvent.click(container.querySelectorAll('.anticon-close')[0]);
    act(() => {
      jest.runAllTimers();
    });
    expect(container.querySelectorAll('.ant-tag:not(.ant-tag-hidden)').length).toBe(1);
  });

  it('should prevent navigation when closing a link tag', () => {
    const onClose = jest.fn();
    const { container } = render(
      <Tag href="#target" closable onClose={onClose}>
        Link
      </Tag>,
    );
    const closeIcon = container.querySelector('.ant-tag-close-icon')!;
    const clickEvent = createEvent.click(closeIcon);

    fireEvent(closeIcon, clickEvent);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(container.querySelector('.ant-tag-hidden')).toBeTruthy();
  });

  it('show close button by closeIcon', () => {
    const { container } = render(
      <>
        <Tag className="tag1" closable closeIcon="close" />
        <Tag className="tag2" closable closeIcon />
        <Tag className="tag3" closable closeIcon={false} />
        <Tag className="tag4" closable closeIcon={null} />
        <Tag className="tag5" closable={false} closeIcon="close" />
        <Tag className="tag6" closable={false} closeIcon />
        <Tag className="tag7" closable={false} closeIcon={false} />
        <Tag className="tag8" closable={false} closeIcon={null} />
        <Tag className="tag9" closeIcon="close" />
        <Tag className="tag10" closeIcon />
        <Tag className="tag11" closeIcon={false} />
        <Tag className="tag12" closeIcon={null} />
      </>,
    );

    expect(container.querySelectorAll('.ant-tag-close-icon').length).toBe(6);
    ['tag1', 'tag2', 'tag3', 'tag4', 'tag9', 'tag10'].forEach((tag) => {
      expect(container.querySelector(`.${tag} .ant-tag-close-icon`)).toBeTruthy();
    });
    ['tag5', 'tag6', 'tag7', 'tag8', 'tag11', 'tag12'].forEach((tag) => {
      expect(container.querySelector(`.${tag} .ant-tag-close-icon`)).toBeFalsy();
    });
  });

  it('should trigger onClick on Tag', () => {
    const onClick = jest.fn();
    const { container } = render(<Tag onClick={onClick} />);
    const tagElement = container.querySelector<HTMLSpanElement>('.ant-tag')!;
    fireEvent.click(tagElement);
    expect(onClick).toHaveBeenCalled();
  });

  it('should trigger onClick on Tag.CheckableTag', () => {
    const onClick = jest.fn();
    const { container } = render(<Tag.CheckableTag checked={false} onClick={onClick} />);
    const tagElement = container.querySelector<HTMLSpanElement>('.ant-tag')!;
    fireEvent.click(tagElement);
    expect(onClick).toHaveBeenCalled();
  });

  // https://github.com/ant-design/ant-design/issues/20344
  it('should not trigger onClick when click close icon', () => {
    const onClose = jest.fn();
    const onClick = jest.fn();
    const { container } = render(<Tag closable onClose={onClose} onClick={onClick} />);
    fireEvent.click(container.querySelectorAll('.anticon-close')[0]);
    expect(onClose).toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('should only render icon when no children', () => {
    const { container } = render(<Tag icon={<CheckCircleOutlined />} />);
    expect(container.querySelector('.ant-tag ')?.childElementCount).toBe(1);
  });

  describe('disabled', () => {
    it('should not trigger onClick when disabled', () => {
      const onClick = jest.fn();
      const { container } = render(<Tag disabled onClick={onClick} />);
      fireEvent.click(container.querySelector('.ant-tag')!);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should not trigger onClose when disabled', () => {
      const onClose = jest.fn();
      const { container } = render(<Tag disabled closable onClose={onClose} />);
      fireEvent.click(container.querySelector('.ant-tag-close-icon')!);
      expect(onClose).not.toHaveBeenCalled();
    });

    it("should prevent children's event when disabled", () => {
      const onClick = jest.fn();
      const { container } = render(
        <Tag disabled>
          <a href="https://ant.design" aria-label="Ant Design website" onClick={onClick}>
            Link
          </a>
        </Tag>,
      );
      const link = container.querySelector('a')!;
      expect(link).toHaveStyle({ pointerEvents: 'none' });
    });

    it('should render correctly when disabled', () => {
      const { container } = render(<Tag disabled>Disabled Tag</Tag>);
      expect(container.querySelector('.ant-tag-disabled')).toBeTruthy();
    });

    it('should not trigger onClose and onClick when click closeIcon and disabled', () => {
      const onClose = jest.fn();
      const onClick = jest.fn();
      const { container } = render(
        <Tag
          disabled
          closable
          closeIcon={<CloseCircleOutlined />}
          onClose={onClose}
          onClick={onClick}
        />,
      );

      fireEvent.click(container.querySelector('.ant-tag-close-icon')!);
      expect(onClose).not.toHaveBeenCalled();
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should render numeric 0 inside content span when icon is present', () => {
      const { container } = render(<Tag icon={<span className="my-icon" />}>{0}</Tag>);
      expect(container.querySelector('.ant-tag')?.textContent).toContain('0');
      expect(container.querySelector('.ant-tag > span:not(.my-icon)')?.textContent).toBe('0');
    });
  });

  describe('CheckableTag', () => {
    it('support onChange', () => {
      const onChange = jest.fn();
      const { container } = render(<Tag.CheckableTag checked={false} onChange={onChange} />);
      fireEvent.click(container.querySelectorAll('.ant-tag')[0]);
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it('should have checkbox aria attributes', () => {
      const { container, rerender } = render(<Tag.CheckableTag checked={false} />);
      expect(container.querySelector('.ant-tag')).toHaveAttribute('role', 'checkbox');
      expect(container.querySelector('.ant-tag')).toHaveAttribute('aria-checked', 'false');

      rerender(<Tag.CheckableTag checked />);
      expect(container.querySelector('.ant-tag')).toHaveAttribute('aria-checked', 'true');
    });

    it('should trigger onChange by Space key', () => {
      const onChange = jest.fn();
      const { container } = render(<Tag.CheckableTag checked={false} onChange={onChange} />);
      fireEvent.keyDown(container.querySelector('.ant-tag')!, { key: ' ' });
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it('should ignore repeated Space key activation', () => {
      const onChange = jest.fn();
      const { container } = render(<Tag.CheckableTag checked={false} onChange={onChange} />);
      const tag = container.querySelector('.ant-tag')!;
      const keyDownEvent = createEvent.keyDown(tag, { key: ' ', repeat: true });

      fireEvent(tag, keyDownEvent);

      expect(onChange).not.toHaveBeenCalled();
      expect(keyDownEvent.defaultPrevented).toBe(true);
    });

    it('should not trigger onChange when key event is prevented', () => {
      const onChange = jest.fn();
      const onKeyDown = jest.fn((e: React.KeyboardEvent<HTMLSpanElement>) => {
        e.preventDefault();
      });
      const { container } = render(
        <Tag.CheckableTag checked={false} onChange={onChange} onKeyDown={onKeyDown} />,
      );

      fireEvent.keyDown(container.querySelector('.ant-tag')!, { key: ' ' });

      expect(onKeyDown).toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should support ref', () => {
      const ref = React.createRef<HTMLSpanElement>();
      const { container } = render(
        <Tag.CheckableTag checked={false} ref={ref}>
          Tag Text
        </Tag.CheckableTag>,
      );
      const refElement = ref.current;
      const queryTarget = container.querySelector('.ant-tag');
      expect(refElement instanceof HTMLSpanElement).toBe(true);
      expect(refElement?.textContent).toBe('Tag Text');
      expect(queryTarget?.textContent).toBe('Tag Text');
      expect(refElement).toBe(queryTarget);
    });

    it('should render icon', () => {
      const { container } = render(<Tag.CheckableTag icon={<LinkedinOutlined />} checked />);
      expect(container.querySelector('.anticon')).toBeInTheDocument();
    });

    it('should render custom icon', () => {
      const { container } = render(
        <Tag.CheckableTag icon={<div className="custom-icon">custom icon</div>} checked />,
      );
      expect(container.querySelector('.custom-icon')).toBeInTheDocument();
    });

    it('not render icon', () => {
      const { container } = render(<Tag.CheckableTag checked />);
      expect(container.querySelector('.anticon')).not.toBeInTheDocument();
    });

    it('should not trigger onChange when disabled', () => {
      const onChange = jest.fn();
      const { container } = render(
        <Tag.CheckableTag disabled checked={false} onChange={onChange}>
          Checkable
        </Tag.CheckableTag>,
      );
      fireEvent.click(container.querySelector('.ant-tag')!);
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should render correctly for disabled CheckableTag', () => {
      const { container, rerender } = render(
        <Tag.CheckableTag disabled checked={false}>
          Checkable
        </Tag.CheckableTag>,
      );
      expect(container.querySelector('.ant-tag-checkable-disabled')).toBeTruthy();

      // Test checked state
      rerender(
        <Tag.CheckableTag disabled checked>
          Checkable
        </Tag.CheckableTag>,
      );
      expect(container.querySelector('.ant-tag-checkable-checked')).toBeTruthy();
      expect(container.querySelector('.ant-tag-checkable-disabled')).toBeTruthy();
    });

    it('should support preset color when checked', () => {
      // Unchecked on its own registers no preset color rule
      document.head.innerHTML = '';
      const { container: uncheckedContainer } = render(
          <StyleProvider cache={createCache()}>
              <Tag.CheckableTag checked={false} color="blue">
              Checkable
              </Tag.CheckableTag>
          </StyleProvider>,
    );
      expect(uncheckedContainer.querySelector('.ant-tag-blue')).toBeFalsy();
      expect(document.head.innerHTML).not.toContain('.ant-tag-blue');
      expect(document.head.innerHTML).not.toMatch(/\.ant-tag-blue[^{]*\.ant-tag-solid/);
      document.head.innerHTML = '';
      const { container, rerender } = render(
          <StyleProvider cache={createCache()}>
          <Tag.CheckableTag checked color="blue">
            Checkable
          </Tag.CheckableTag>,
          </StyleProvider>,
      );
      expect(container.querySelector('.ant-tag-blue')).toBeTruthy();
      expect(container.querySelector('.ant-tag-solid')).toBeTruthy();
      // Preset color styles are registered, not just class names
      expect(document.head.innerHTML).toContain('.ant-tag-blue');
      expect(document.head.innerHTML).toMatch(/\.ant-tag-blue[^{]*\.ant-tag-solid/);

      // Unchecked: no color classes, stays transparent
      rerender(
          <StyleProvider cache={createCache()}>
          <Tag.CheckableTag checked={false} color="blue">
            Checkable
          </Tag.CheckableTag>,
          </StyleProvider>,
      );
      expect(container.querySelector('.ant-tag-blue')).toBeFalsy();
      expect(container.querySelector('.ant-tag-solid')).toBeFalsy();
    });

    it('should support preset status color when checked', () => {
      // Unchecked on its own registers no status color rule
      document.head.innerHTML = '';
      const { container: uncheckedContainer } = render(
          <StyleProvider cache={createCache()}>
              <Tag.CheckableTag checked={false} color="success">
              Checkable
              </Tag.CheckableTag>
          </StyleProvider>,
    );
      expect(uncheckedContainer.querySelector('.ant-tag-success')).toBeFalsy();
      expect(document.head.innerHTML).not.toContain('.ant-tag-success');
      expect(document.head.innerHTML).not.toMatch(/\.ant-tag-success[^{]*\.ant-tag-solid/);
      document.head.innerHTML = '';
      const { container } = render(
          <StyleProvider cache={createCache()}>
          <Tag.CheckableTag checked color="success">
            Checkable
          </Tag.CheckableTag>,
          </StyleProvider>,
      );
      expect(container.querySelector('.ant-tag-success')).toBeTruthy();
      expect(container.querySelector('.ant-tag-solid')).toBeTruthy();
      // Status color styles are registered, not just class names
      expect(document.head.innerHTML).toContain('.ant-tag-success');
      expect(document.head.innerHTML).toMatch(/\.ant-tag-success[^{]*\.ant-tag-solid/);
    });

    it('should support custom color when checked', () => {
      const { container, rerender } = render(
        <Tag.CheckableTag checked color="#f50">
          Checkable
        </Tag.CheckableTag>,
      );
      expect(container.querySelector('.ant-tag')).toHaveStyle({ backgroundColor: '#f50' });

      // Unchecked: no inline background
      rerender(
        <Tag.CheckableTag checked={false} color="#f50">
          Checkable
        </Tag.CheckableTag>,
      );
      expect(container.querySelector('.ant-tag')).not.toHaveStyle({ backgroundColor: '#f50' });
    });

    it('should not apply color when disabled', () => {
      const { container } = render(
        <Tag.CheckableTag disabled checked color="blue">
          Checkable
        </Tag.CheckableTag>,
      );
      expect(container.querySelector('.ant-tag-blue')).toBeFalsy();
      expect(container.querySelector('.ant-tag-solid')).toBeFalsy();
    });

    it('should handle context disabled state', () => {
      const onChange = jest.fn();
      const Demo = () => (
        <ConfigProvider componentDisabled>
          <Tag.CheckableTag checked={false} onChange={onChange}>
            Checkable
          </Tag.CheckableTag>
        </ConfigProvider>
      );
      const { container } = render(<Demo />);
      expect(container.querySelector('.ant-tag-checkable-disabled')).toBeTruthy();
      fireEvent.click(container.querySelector('.ant-tag')!);
      expect(onChange).not.toHaveBeenCalled();
    });
  });
  it('should onClick is undefined', async () => {
    const { container } = render(<Tag onClick={undefined} />);
    fireEvent.click(container.querySelectorAll('.ant-tag')[0]);
    waitRaf();
    expect(document.querySelector('.ant-wave')).toBeFalsy();
  });
  it('should support aria-* in closable', () => {
    const { container } = render(<Tag closable={{ closeIcon: 'X', 'aria-label': 'CloseBtn' }} />);
    expect(container.querySelector('.ant-tag-close-icon')?.getAttribute('aria-label')).toBe(
      'CloseBtn',
    );
    expect(container.querySelector('.ant-tag-close-icon')).toHaveAttribute('role', 'button');
    expect(container.querySelector('.ant-tag-close-icon')?.textContent).toBe('X');
  });

  it.each(['Enter', ' '])('should close by %s key', (key) => {
    const onClose = jest.fn();
    const { container } = render(<Tag closable onClose={onClose} />);
    expect(container.querySelector('.ant-tag-close-icon')).toHaveAttribute('role', 'button');
    expect(container.querySelectorAll('.ant-tag:not(.ant-tag-hidden)').length).toBe(1);

    fireEvent.keyDown(container.querySelector('.ant-tag-close-icon')!, { key });

    expect(onClose).toHaveBeenCalled();
    expect(onClose.mock.calls[0][0].type).toBe('click');
    expect(container.querySelectorAll('.ant-tag:not(.ant-tag-hidden)').length).toBe(0);
  });

  it.each(['Enter', ' '])('should ignore repeated %s key activation on close controls', (key) => {
    const onClose = jest.fn();
    const { container } = render(<Tag closable onClose={onClose} />);
    const closeIcon = container.querySelector('.ant-tag-close-icon')!;
    const keyDownEvent = createEvent.keyDown(closeIcon, { key, repeat: true });

    fireEvent(closeIcon, keyDownEvent);

    expect(onClose).not.toHaveBeenCalled();
    expect(container.querySelectorAll('.ant-tag:not(.ant-tag-hidden)').length).toBe(1);
    expect(keyDownEvent.defaultPrevented).toBe(true);
  });
  it('should not close when closeIcon key event is prevented', () => {
    const onClose = jest.fn();
    const onKeyDown = jest.fn((e: React.KeyboardEvent<HTMLSpanElement>) => {
      e.preventDefault();
    });
    const { container } = render(
      <Tag closable closeIcon={<span onKeyDown={onKeyDown}>X</span>} onClose={onClose} />,
    );

    fireEvent.keyDown(container.querySelector('.ant-tag-close-icon')!, { key: 'Enter' });

    expect(onKeyDown).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
  it('should apply classNames and styles correctly', () => {
    const customClassNames = {
      root: 'custom-root',
      icon: 'custom-icon',
      content: 'custom-content',
    };

    const customStyles = {
      root: { backgroundColor: 'rgb(0, 255, 0)' },
      icon: { color: 'rgb(255, 0, 0)' },
      content: { backgroundColor: 'rgb(0, 0, 255)' },
    };
    const { container } = render(
      <Tag icon={<CheckCircleOutlined />} classNames={customClassNames} styles={customStyles}>
        ant
      </Tag>,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-tag');

    expect(rootElement).toHaveClass('custom-root');
    expect(rootElement).toHaveStyle({ backgroundColor: 'rgb(0, 255, 0)' });
    expect(container.querySelector<HTMLElement>('.custom-icon')).toHaveStyle({
      color: 'rgb(255, 0, 0)',
    });
    expect(container.querySelector<HTMLElement>('.custom-content')).toHaveStyle({
      backgroundColor: 'rgb(0, 0, 255)',
    });
  });
  it('should handle invalid icon gracefully', () => {
    const { container } = render(<Tag icon="">tag</Tag>);
    const iconElement = container.querySelector('svg');
    expect(container).not.toBeNull();
    expect(iconElement).toBeNull();
  });

  it('should have variant className', () => {
    const { container } = render(
      <Tag color="#66ccff" variant="solid">
        tag
      </Tag>,
    );
    const tagElement = container.querySelector('.ant-tag-solid');
    expect(tagElement).not.toBeNull();
  });

  it('solid variant should provide default color', () => {
    const { container } = render(<Tag variant="solid">tag</Tag>);

    expect(container.querySelector('.ant-tag')).toHaveClass('ant-tag-solid');
    expect(container.querySelector('.ant-tag')).toHaveClass('ant-tag-default');
  });

  it('ConfigProvider tag variant should provide default color', () => {
    const { container } = render(
      <ConfigProvider tag={{ variant: 'solid' }}>
        <Tag>tag</Tag>
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-tag')).toHaveClass('ant-tag-solid');
    expect(container.querySelector('.ant-tag')).toHaveClass('ant-tag-default');
  });

  it('non-solid variant should not provide default color', () => {
    const { container } = render(<Tag variant="outlined">tag</Tag>);

    expect(container.querySelector('.ant-tag')).toHaveClass('ant-tag-outlined');
    expect(container.querySelector('.ant-tag')).not.toHaveClass('ant-tag-default');
  });

  it('legacy color inverse', () => {
    const { container } = render(<Tag color="green-inverse">tag</Tag>);

    expect(container.querySelector('.ant-tag-green')).toHaveClass('ant-tag-solid');
  });

  describe('CheckableTagGroup', () => {
    it('should check single tag in group', async () => {
      const onChange = jest.fn();

      const { container } = render(
        <Tag.CheckableTagGroup defaultValue="foo" options={['foo', 'bar']} onChange={onChange} />,
      );
      const checked = container.querySelector('.ant-tag-checkable-checked');
      expect(checked).not.toBeNull();

      // Click
      fireEvent.click(container.querySelectorAll('.ant-tag-checkable')[1]);
      expect(onChange).toHaveBeenCalledWith('bar');

      // Click again
      fireEvent.click(container.querySelectorAll('.ant-tag-checkable')[1]);
      expect(onChange).toHaveBeenCalledWith(null);
    });

    it('should check multiple tag in group', async () => {
      const onChange = jest.fn();

      const { container } = render(
        <Tag.CheckableTagGroup
          multiple
          defaultValue={['foo', 'bar']}
          options={[
            { value: 'foo', label: 'Foo' },
            { value: 'bar', label: 'Bar' },
          ]}
          onChange={onChange}
        />,
      );
      const checked = container.querySelector('.ant-tag-checkable-checked');
      expect(checked).not.toBeNull();

      // Click
      fireEvent.click(container.querySelectorAll('.ant-tag-checkable')[1]);
      expect(onChange).toHaveBeenCalledWith(['foo']);

      // Click again
      fireEvent.click(container.querySelectorAll('.ant-tag-checkable')[1]);
      expect(onChange).toHaveBeenCalledWith(['foo', 'bar']);
    });

    it('should apply option className and style in single mode', () => {
      const { container } = render(
        <Tag.CheckableTagGroup
          defaultValue="foo"
          options={[
            {
              value: 'foo',
              label: 'Foo',
              className: 'foo-option',
              style: { borderColor: 'rgb(255, 0, 0)' },
            },
            {
              value: 'bar',
              label: 'Bar',
              className: 'bar-option',
              style: { borderColor: 'rgb(0, 0, 255)' },
            },
          ]}
        />,
      );

      const itemElements = container.querySelectorAll('.ant-tag-checkable');

      expect(itemElements[0]).toHaveClass('foo-option');
      expect(itemElements[0]).toHaveStyle({ borderColor: 'rgb(255, 0, 0)' });
      expect(itemElements[0]).toHaveClass('ant-tag-checkable-checked');

      expect(itemElements[1]).toHaveClass('bar-option');
      expect(itemElements[1]).toHaveStyle({ borderColor: 'rgb(0, 0, 255)' });
      expect(itemElements[1]).not.toHaveClass('ant-tag-checkable-checked');
    });

    it('should apply option className and style in multiple mode', () => {
      const defaultValue: Array<string | number> = ['foo'];

      const { container } = render(
        <Tag.CheckableTagGroup
          multiple
          defaultValue={defaultValue}
          options={[
            {
              value: 'foo',
              label: 'Foo',
              className: 'foo-option',
              style: { borderColor: 'rgb(255, 0, 0)' },
            },
            {
              value: 'bar',
              label: 'Bar',
              className: 'bar-option',
              style: { borderColor: 'rgb(0, 0, 255)' },
            },
          ]}
        />,
      );

      const itemElements = container.querySelectorAll('.ant-tag-checkable');

      expect(itemElements[0]).toHaveClass('foo-option');
      expect(itemElements[0]).toHaveStyle({ borderColor: 'rgb(255, 0, 0)' });
      expect(itemElements[0]).toHaveClass('ant-tag-checkable-checked');

      expect(itemElements[1]).toHaveClass('bar-option');
      expect(itemElements[1]).toHaveStyle({ borderColor: 'rgb(0, 0, 255)' });
      expect(itemElements[1]).not.toHaveClass('ant-tag-checkable-checked');
    });

    it('should allow option style to override group item styles', () => {
      const { container } = render(
        <Tag.CheckableTagGroup
          styles={{
            item: {
              color: 'rgb(0, 0, 255)',
              borderRadius: '4px',
            },
          }}
          options={[
            {
              value: 'foo',
              label: 'Foo',
              style: { color: 'rgb(255, 0, 0)' },
            },
            { value: 'bar', label: 'Bar' },
          ]}
        />,
      );

      const itemElements = container.querySelectorAll('.ant-tag-checkable');

      expect(itemElements[0]).toHaveStyle({
        color: 'rgb(255, 0, 0)',
        borderRadius: '4px',
      });
      expect(itemElements[1]).toHaveStyle({
        color: 'rgb(0, 0, 255)',
        borderRadius: '4px',
      });
    });

    it('should still support primitive options in multiple mode', () => {
      const onChange = jest.fn();

      const { container } = render(
        <Tag.CheckableTagGroup
          multiple
          defaultValue={['foo']}
          options={['foo', 'bar']}
          onChange={onChange}
        />,
      );

      fireEvent.click(container.querySelectorAll('.ant-tag-checkable')[1]);
      expect(onChange).toHaveBeenCalledWith(['foo', 'bar']);
      fireEvent.click(container.querySelectorAll('.ant-tag-checkable')[0]);
      expect(onChange).toHaveBeenCalledWith(['bar']);
    });

    it('id', () => {
      const { container } = render(<Tag.CheckableTagGroup id="test-id" />);

      expect(container.querySelector('.ant-tag-checkable-group')?.id).toBe('test-id');
    });

    it('distinguishes numeric and string option values when options are reordered', () => {
      const zero = { value: 0, label: 'Zero' };
      const numberOne = { value: 1, label: 'Number one' };
      const textOne = { value: '1', label: 'Text one' };
      const two = { value: 2, label: 'Two' };
      const { getAllByRole, rerender } = render(
        <Tag.CheckableTagGroup<string | number> options={[zero, numberOne, textOne, two]} />,
      );

      rerender(<Tag.CheckableTagGroup<string | number> options={[two, textOne]} />);

      expect(getAllByRole('checkbox').map((tag) => tag.textContent)).toEqual(['Two', 'Text one']);
    });
  });

  it('dark theme default', () => {
    document.head.innerHTML = '';

    render(
      <StyleProvider cache={createCache()}>
        <ConfigProvider
          theme={{
            algorithm: darkAlgorithm,
          }}
        >
          <Tag variant="solid" color="default">
            Tag
          </Tag>
        </ConfigProvider>
      </StyleProvider>,
    );

    expect(document.head.innerHTML).toContain('--ant-tag-solid-text-color:#000;');
  });

  it('legacy bordered={false}', () => {
    const { container } = render(<Tag bordered={false}>Tag</Tag>);
    expect(container.querySelector('.ant-tag-filled')).toBeTruthy();
  });

  it('should not override aria-label in custom closeIcon', () => {
    const { getByRole } = render(
      <Tag
        closable
        closeIcon={
          <button type="button" aria-label="Remove This Filter">
            x
          </button>
        }
      >
        Filter
      </Tag>,
    );
    expect(getByRole('button')).toHaveAttribute('aria-label', 'Remove This Filter');
  });

  it('support classNames and styles as objects', () => {
    const { container } = render(
      <Tag
        icon={<CheckCircleOutlined />}
        classNames={{
          root: 'custom-tag-root',
          icon: 'custom-tag-icon',
          content: 'custom-tag-content',
        }}
        styles={{
          root: {
            backgroundColor: 'lightblue',
            border: '2px solid blue',
          },
          icon: {
            color: 'red',
            fontSize: '16px',
          },
          content: {
            backgroundColor: 'yellow',
            color: 'green',
          },
        }}
      >
        Test Tag
      </Tag>,
    );

    const tagElement = container.querySelector('.ant-tag');
    const iconElement = container.querySelector('.custom-tag-icon');
    const contentElement = container.querySelector('.custom-tag-content');

    expect(tagElement).toHaveClass('custom-tag-root');
    expect(tagElement).toHaveAttribute('style');
    const rootStyle = tagElement?.getAttribute('style');
    expect(rootStyle).toContain('background-color: lightblue');
    expect(rootStyle).toContain('border: 2px solid blue');

    expect(iconElement).toHaveAttribute('style');
    const iconStyle = iconElement?.getAttribute('style');
    expect(iconStyle).toContain('color: red');
    expect(iconStyle).toContain('font-size: 16px');

    expect(contentElement).toHaveClass('custom-tag-content');
    expect(contentElement).toHaveAttribute('style');
    const contentStyle = contentElement?.getAttribute('style');
    expect(contentStyle).toContain('background-color: yellow');
    expect(contentStyle).toContain('color: green');
  });
});
