import React from 'react';

import Flex from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render } from '../../../tests/utils';

describe('Flex', () => {
  mountTest(Flex);
  rtlTest(() => (
    <Flex>
      <div>test1</div>
      <div>test2</div>
    </Flex>
  ));

  describe('align', () => {
    it('keeps an explicit stretch alignment in either orientation', () => {
      const { getByText, rerender } = render(<Flex align="stretch">Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ alignItems: 'stretch' });
      rerender(
        <Flex orientation="vertical" align="stretch">
          Content
        </Flex>,
      );
      expect(getByText('Content')).toHaveStyle({ alignItems: 'stretch' });
      rerender(
        <Flex orientation="vertical" align="center">
          Content
        </Flex>,
      );
      expect(getByText('Content')).toHaveStyle({ alignItems: 'center' });
      rerender(<Flex orientation="vertical">Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ alignItems: 'stretch' });
    });

    it('stretches items in a vertical layout unless align is specified', () => {
      const { getByText, rerender } = render(<Flex vertical>Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ flexDirection: 'column', alignItems: 'stretch' });

      rerender(
        <Flex vertical align="center">
          Content
        </Flex>,
      );
      expect(getByText('Content')).toHaveStyle({ alignItems: 'center' });
    });
  });

  describe('component', () => {
    it('renders a div by default and forwards HTML attributes to a custom tag', () => {
      const { container, rerender } = render(<Flex>Content</Flex>);
      expect(container.firstElementChild?.tagName).toBe('DIV');

      rerender(
        <Flex component="span" id="flex-root">
          Content
        </Flex>,
      );
      expect(container.firstElementChild?.tagName).toBe('SPAN');
      expect(container.firstElementChild).toHaveAttribute('id', 'flex-root');
    });

    it('passes children and layout styles to a custom class component', () => {
      class Navigation extends React.Component<React.HTMLAttributes<HTMLElement>> {
        render() {
          return <nav {...this.props} />;
        }
      }

      const { getByRole } = render(<Flex component={Navigation}>Links</Flex>);
      const navigation = getByRole('navigation');
      expect(navigation).toHaveTextContent('Links');
      expect(navigation).toHaveStyle({ display: 'flex' });
    });
  });

  describe('flex', () => {
    it('applies the flex shorthand', () => {
      const { getByText } = render(<Flex flex="2 0 50%">Content</Flex>);
      expect(getByText('Content')).toHaveStyle({
        flexGrow: '2',
        flexShrink: '0',
        flexBasis: '50%',
      });
    });

    it('supports a zero flex value', () => {
      const { getByText } = render(<Flex flex={0}>Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ flex: '0' });
    });
  });

  describe('gap', () => {
    it.each([
      ['4px 8px', '4px 8px'],
      [100, '100px'],
      [0, '0'],
    ] as const)('supports gap={%j}', (gap, expected) => {
      const { getByText } = render(<Flex gap={gap}>Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ gap: expected });
    });
  });

  describe('justify', () => {
    it('centers items along the main axis', () => {
      const { getByText } = render(<Flex justify="center">Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ justifyContent: 'center' });
    });
  });

  describe('orientation', () => {
    it('gives orientation precedence over vertical', () => {
      const { getByText } = render(
        <Flex vertical orientation="horizontal">
          Content
        </Flex>,
      );
      const style = getComputedStyle(getByText('Content'));
      expect(style.display).toBe('flex');
      // jsdom leaves the initial flex-direction and flex-wrap values empty.
      expect(['', 'row']).toContain(style.flexDirection);
    });

    it('stretches items by default in vertical orientation', () => {
      const { getByText } = render(<Flex orientation="vertical">Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ flexDirection: 'column', alignItems: 'stretch' });
    });
  });

  describe('wrap', () => {
    it.each([
      [true, false],
      ['wrap', 'nowrap'],
    ] as const)('stops wrapping when wrap changes from %s to %s', (enabled, disabled) => {
      const { getByText, rerender } = render(<Flex wrap={enabled}>Content</Flex>);
      expect(getByText('Content')).toHaveStyle({ flexWrap: 'wrap' });

      rerender(<Flex wrap={disabled}>Content</Flex>);
      expect(['', 'nowrap']).toContain(getComputedStyle(getByText('Content')).flexWrap);
    });
  });

  describe('ref', () => {
    it('forwards the ref through a custom function component', () => {
      const Link = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<'a'>>(
        (props, ref) => <a {...props} ref={ref} href="#target" />,
      );
      const ref = React.createRef<HTMLAnchorElement>();
      const { getByRole } = render(
        <Flex component={Link} ref={ref}>
          Details
        </Flex>,
      );

      expect(ref.current).toBe(getByRole('link', { name: 'Details' }));
    });
  });
});
