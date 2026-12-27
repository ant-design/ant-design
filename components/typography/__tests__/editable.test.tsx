import React from 'react';
import { spyElementPrototypes } from '@rc-component/util';

import { fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Base from '../Base';

jest.mock('copy-to-clipboard');

jest.mock('../../_util/styleChecker', () => ({
  isStyleSupport: () => true,
}));

describe('Typography.Editable', () => {
  const LINE_STR_COUNT = 20;
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  let mockRectSpy: ReturnType<typeof spyElementPrototypes>;

  beforeAll(() => {
    mockRectSpy = spyElementPrototypes(HTMLElement, {
      offsetHeight: {
        get() {
          let html = (this as any).innerHTML;
          html = html.replace(/<[^>]*>/g, '');
          const lines = Math.ceil(html.length / LINE_STR_COUNT);
          return lines * 16;
        },
      },
      getBoundingClientRect() {
        let html: any = this.innerHTML;
        html = html.replace(/<[^>]*>/g, '');
        const lines = Math.ceil(html.length / LINE_STR_COUNT);
        return { height: lines * 16 };
      },
    });
  });

  afterAll(() => {
    errorSpy.mockRestore();
    mockRectSpy.mockRestore();
  });

  const fullStr =
    'Bamboo is Little Light Bamboo is Little Light Bamboo is Little Light Bamboo is Little Light Bamboo is Little Light';

  it('should use editConfig.text over children in editing mode ', async () => {
    const suffix = '--The information is very important';
    const ref = React.createRef<HTMLElement>();
    const { container: wrapper, unmount } = render(
      <Base
        ellipsis={{ rows: 1, suffix }}
        component="p"
        editable={{ text: fullStr + suffix }}
        ref={ref}
      >
        {fullStr}
      </Base>,
    );

    fireEvent.click(wrapper.querySelector('.ant-typography-edit')!);

    expect(wrapper.querySelector('textarea')?.textContent).toBe(fullStr + suffix);

    unmount();
  });

  it('should use children as the fallback of editConfig.text in editing mode', async () => {
    const suffix = '--The information is very important';
    const ref = React.createRef<HTMLElement>();
    const { container: wrapper, unmount } = render(
      <Base ellipsis={{ rows: 1, suffix }} component="p" ref={ref} editable>
        {fullStr}
      </Base>,
    );

    fireEvent.click(wrapper.querySelector('.ant-typography-edit')!);

    expect(wrapper.querySelector('textarea')?.textContent).toBe(fullStr);

    unmount();
  });

  it('dynamic set editable', () => {
    const { container, rerender } = render(<Base component="p">test</Base>);
    expect(container.querySelector('.ant-typography-edit')).toBeFalsy();

    rerender(
      <Base component="p" editable>
        test
      </Base>,
    );
    expect(container.querySelector('.ant-typography-edit')).toBeTruthy();
  });

  it('should update the edit button when the editable config changes', () => {
    const onStartA = jest.fn();
    const onStartB = jest.fn();
    const renderDemo = (name: string, onStart: () => void) => (
      <Base
        component="p"
        editable={{ icon: <span className={`icon-${name}`} />, tooltip: name, onStart }}
      >
        test
      </Base>
    );

    const { container, rerender } = render(renderDemo('a', onStartA));
    rerender(renderDemo('b', onStartB));

    const editBtn = container.querySelector('.ant-typography-edit')!;
    expect(editBtn).toHaveAttribute('aria-label', 'b');
    expect(container.querySelector('.icon-a')).toBeFalsy();
    expect(container.querySelector('.icon-b')).toBeTruthy();

    fireEvent.click(editBtn);
    expect(onStartA).not.toHaveBeenCalled();
    expect(onStartB).toHaveBeenCalledTimes(1);
  });

  it('does not expose the default edit icon as a second button', () => {
    const { getAllByRole } = render(
      <Base component="p" editable>
        test
      </Base>,
    );

    expect(getAllByRole('button')).toHaveLength(1);
  });

  it('names the edit button from the locale when the tooltip is not a string', () => {
    const { container } = render(
      <Base component="p" editable={{ tooltip: <span>Click to edit</span> }}>
        test
      </Base>,
    );

    expect(container.querySelector('.ant-typography-edit')).toHaveAttribute('aria-label', 'Edit');
  });

  it('does not name the edit button from a locale that is not a string', () => {
    const { container } = render(
      <ConfigProvider locale={{ locale: 'en', Text: { edit: <span>Edit</span> } }}>
        <Base component="p" editable={{ tooltip: <span>Click to edit</span> }}>
          test
        </Base>
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-typography-edit')).toHaveAttribute('aria-label', '');
  });

  it('tabIndex of edit button', () => {
    const { container, rerender } = render(<Base component="p">test</Base>);
    expect(container.querySelector('.ant-typography-edit')).toBeFalsy();

    rerender(
      <Base component="p" editable={{ tabIndex: -1 }}>
        test
      </Base>,
    );
    expect(container.querySelector('.ant-typography-edit')?.getAttribute('tabIndex')).toBe('-1');
  });
});
