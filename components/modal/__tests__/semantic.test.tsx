import React from 'react';

import Modal from '..';
import type { ModalProps } from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

const classNames: ModalProps['classNames'] = (info) => {
  return info.props?.width === 520
    ? { root: 'modal-props-width-default' }
    : { root: 'modal-props-width-other' };
};

const styles: ModalProps['styles'] = (info) => {
  return info.props?.width === 520
    ? { root: { backgroundColor: '#fff' } }
    : { root: { backgroundColor: '#000' } };
};

describe('Modal.Semantic', () => {
  const { _InternalPanelDoNotUseOrYouWillBeFired: InternalPanel } = Modal;

  it('should apply custom styles to Modal', () => {
    const customClassNames = {
      root: 'custom-root',
      mask: 'custom-mask',
      wrapper: 'custom-wrapper',
      header: 'custom-header',
      title: 'custom-title',
      body: 'custom-body',
      footer: 'custom-footer',
      close: 'custom-close',
    };

    const customStyles = {
      root: { padding: '10px' },
      mask: { padding: '20px' },
      wrapper: { padding: '30px' },
      header: { padding: '40px' },
      title: { padding: '50px' },
      body: { padding: '60px' },
      footer: { padding: '70px' },
      close: { color: 'rgb(255,255,255)' },
    };

    render(<Modal classNames={customClassNames} styles={customStyles} open title="title" />);

    const rootElement = document.querySelector<HTMLElement>('.ant-modal-root');
    const maskElement = document.querySelector<HTMLElement>('.ant-modal-mask');
    const wrapperElement = document.querySelector<HTMLElement>('.ant-modal-wrap');
    const headerElement = document.querySelector<HTMLElement>('.ant-modal-header');
    const titleElement = document.querySelector<HTMLElement>('.ant-modal-title');
    const bodyElement = document.querySelector<HTMLElement>('.ant-modal-body');
    const footerElement = document.querySelector<HTMLElement>('.ant-modal-footer');
    const closeElement = document.querySelector<HTMLElement>('.ant-modal-close');

    // check classNames
    expect(rootElement).toHaveClass('custom-root');
    expect(maskElement).toHaveClass('custom-mask');
    expect(wrapperElement).toHaveClass('custom-wrapper');
    expect(headerElement).toHaveClass('custom-header');
    expect(titleElement).toHaveClass('custom-title');
    expect(bodyElement).toHaveClass('custom-body');
    expect(footerElement).toHaveClass('custom-footer');
    expect(closeElement).toHaveClass('custom-close');

    // check styles
    expect(rootElement).toHaveStyle({ padding: customStyles.root.padding });
    expect(maskElement).toHaveStyle({ padding: customStyles.mask.padding });
    expect(wrapperElement).toHaveStyle({ padding: customStyles.wrapper.padding });
    expect(headerElement).toHaveStyle({ padding: customStyles.header.padding });
    expect(titleElement).toHaveStyle({ padding: customStyles.title.padding });
    expect(bodyElement).toHaveStyle({ padding: customStyles.body.padding });
    expect(footerElement).toHaveStyle({ padding: customStyles.footer.padding });
    expect(closeElement).toHaveStyle({ color: customStyles.close.color });
  });

  it('Modal should apply dynamic classNames and styles from props function', () => {
    const { rerender } = render(
      <Modal open classNames={classNames} styles={styles}>
        test
      </Modal>,
    );
    const root = document.querySelector<HTMLDivElement>('.ant-modal-root');
    expect(root).toHaveClass('modal-props-width-default');
    expect(root).toHaveStyle({ backgroundColor: '#fff' });
    rerender(
      <Modal open classNames={classNames} styles={styles} width={999}>
        test
      </Modal>,
    );
    expect(root).toHaveClass('modal-props-width-other');
    expect(root).toHaveStyle({ backgroundColor: '#000' });
  });

  it('Modal.PurePanel should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        modal={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <InternalPanel
          title="Test Modal"
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-modal'));
  });

  it('passes the centered inherited from ConfigProvider to semantic functions', () => {
    const renderModal = (centered?: boolean) => (
      <ConfigProvider modal={{ centered: true }}>
        <Modal
          open
          centered={centered}
          classNames={({ props }) => ({ wrapper: `semantic-centered-${props.centered}` })}
          styles={({ props }) => ({ wrapper: { opacity: props.centered ? 0.5 : 1 } })}
        >
          test
        </Modal>
      </ConfigProvider>
    );

    const { rerender } = render(renderModal());
    const wrapper = document.querySelector('.ant-modal-wrap');
    expect(wrapper).toHaveClass('ant-modal-centered', 'semantic-centered-true');
    expect(wrapper).toHaveStyle({ opacity: 0.5 });

    // The own centered comes first
    rerender(renderModal(false));
    expect(wrapper).not.toHaveClass('ant-modal-centered');
    expect(wrapper).toHaveClass('semantic-centered-false');
    expect(wrapper).toHaveStyle({ opacity: 1 });
  });
});
