import React from 'react';
import { warning } from '@rc-component/util';

import Drawer from '..';
import type { DrawerProps } from '..';
import {
  expectSemanticRootStylePriority,
  expectSemanticRootStyleWithRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

const { resetWarned } = warning;

describe('Drawer.Semantic', () => {
  it('should apply custom classnames & styles to Drawer', () => {
    const customClassNames: DrawerProps['classNames'] = {
      root: 'custom-root',
      mask: 'custom-mask',
      header: 'custom-header',
      title: 'custom-title',
      extra: 'custom-extra',
      section: 'custom-section',
      body: 'custom-body',
      footer: 'custom-footer',
      close: 'custom-close',
    };

    const customStyles: DrawerProps['styles'] = {
      root: { fontSize: '24px' },
      mask: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
      header: { borderBottom: '1px solid rgb(232, 232, 232)' },
      title: { fontWeight: 700 },
      extra: { color: 'rgb(255, 0, 0)' },
      section: { padding: '24px' },
      body: { color: 'rgb(0, 255, 0)' },
      footer: { color: 'rgb(255, 255, 0)' },
      close: { color: 'rgb(0, 0, 255)' },
    };

    const { container } = render(
      <Drawer
        open
        classNames={customClassNames}
        styles={customStyles}
        title="title"
        placement="right"
        footer={'Footer'}
        getContainer={false}
        extra={'Cancel'}
      >
        test
      </Drawer>,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-drawer');
    const maskElement = container.querySelector<HTMLElement>('.ant-drawer-mask');
    const headerElement = container.querySelector<HTMLElement>('.ant-drawer-header');
    const titleElement = container.querySelector<HTMLElement>('.ant-drawer-title');
    const extraElement = container.querySelector<HTMLElement>('.ant-drawer-extra');
    const sectionElement = container.querySelector<HTMLElement>('.ant-drawer-section');
    const bodyElement = container.querySelector<HTMLElement>('.ant-drawer-body');
    const footerElement = container.querySelector<HTMLElement>('.ant-drawer-footer');
    const closeElement = container.querySelector<HTMLElement>('.ant-drawer-close');

    // check classNames
    expect(rootElement).toHaveClass('custom-root');
    expect(maskElement).toHaveClass('custom-mask');
    expect(headerElement).toHaveClass('custom-header');
    expect(titleElement).toHaveClass('custom-title');
    expect(extraElement).toHaveClass('custom-extra');
    expect(sectionElement).toHaveClass('custom-section');
    expect(bodyElement).toHaveClass('custom-body');
    expect(footerElement).toHaveClass('custom-footer');
    expect(closeElement).toHaveClass('custom-close');

    // check styles
    expect(rootElement).toHaveStyle({ 'font-size': '24px' });
    expect(maskElement).toHaveStyle({ 'background-color': 'rgba(0, 0, 0, 0.5)' });
    expect(headerElement).toHaveStyle({ 'border-bottom': '1px solid rgb(232, 232, 232)' });
    expect(titleElement).toHaveStyle({ fontWeight: 700 });
    expect(extraElement).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    expect(sectionElement).toHaveStyle({ padding: '24px' });
    expect(bodyElement).toHaveStyle({ color: 'rgb(0, 255, 0)' });
    expect(footerElement).toHaveStyle({ color: 'rgb(255, 255, 0)' });
    expect(closeElement).toHaveStyle({ color: 'rgb(0, 0, 255)' });
  });

  it('should apply custom classnames & styles function to Drawer', () => {
    const customClassNames: DrawerProps['classNames'] = (info) => {
      return info?.props?.size === 'default'
        ? {
            root: 'custom-root-default',
            mask: 'custom-mask-default',
            header: 'custom-header-default',
            title: 'custom-title-default',
            extra: 'custom-extra-default',
            section: 'custom-section-default',
            body: 'custom-body-default',
            footer: 'custom-footer-default',
            close: 'custom-close-default',
          }
        : {
            root: 'custom-root-large',
            mask: 'custom-mask-large',
            header: 'custom-header-large',
            title: 'custom-title-large',
            extra: 'custom-extra-large',
            section: 'custom-section-large',
            body: 'custom-body-large',
            footer: 'custom-footer-large',
            close: 'custom-close-large',
          };
    };

    const customStyles: DrawerProps['styles'] = (info) => {
      return info?.props?.size === 'default'
        ? {
            root: { padding: '20px' },
            mask: { backgroundColor: 'rgba(0, 0, 0, 0.8)' },
            header: { borderBottom: '1px solid rgb(250, 250, 250)' },
            title: { fontWeight: 400 },
            extra: { color: 'rgb(0, 0, 255)' },
            section: { padding: '18px' },
            body: { color: 'rgb(0, 200, 0)' },
            footer: { color: 'rgb(100, 0, 0)' },
            close: { color: 'rgb(80, 0, 0)' },
          }
        : {
            root: { padding: '24px' },
            mask: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
            header: { borderBottom: '1px solid rgb(232, 232, 232)' },
            title: { fontWeight: 700 },
            extra: { color: 'rgb(255, 0, 0)' },
            section: { padding: '22px' },
            body: { color: 'rgb(0, 255, 0)' },
            footer: { color: 'rgb(255, 255, 0)' },
            close: { color: 'rgb(90, 0, 0)' },
          };
    };

    const { container, rerender } = render(
      <Drawer
        open
        size="default"
        classNames={customClassNames}
        styles={customStyles}
        title="title"
        placement="right"
        footer={'Footer'}
        getContainer={false}
        extra={'Cancel'}
      >
        test
      </Drawer>,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-drawer');
    const maskElement = container.querySelector<HTMLElement>('.ant-drawer-mask');
    const headerElement = container.querySelector<HTMLElement>('.ant-drawer-header');
    const titleElement = container.querySelector<HTMLElement>('.ant-drawer-title');
    const extraElement = container.querySelector<HTMLElement>('.ant-drawer-extra');
    const sectionElement = container.querySelector<HTMLElement>('.ant-drawer-section');
    const bodyElement = container.querySelector<HTMLElement>('.ant-drawer-body');
    const footerElement = container.querySelector<HTMLElement>('.ant-drawer-footer');
    const closeElement = container.querySelector<HTMLElement>('.ant-drawer-close');

    // check classNames
    expect(rootElement).toHaveClass('custom-root-default');
    expect(maskElement).toHaveClass('custom-mask-default');
    expect(headerElement).toHaveClass('custom-header-default');
    expect(titleElement).toHaveClass('custom-title-default');
    expect(extraElement).toHaveClass('custom-extra-default');
    expect(sectionElement).toHaveClass('custom-section-default');
    expect(bodyElement).toHaveClass('custom-body-default');
    expect(footerElement).toHaveClass('custom-footer-default');
    expect(closeElement).toHaveClass('custom-close-default');

    // check styles
    expect(rootElement).toHaveStyle({ padding: '20px' });
    expect(maskElement).toHaveStyle({ 'background-color': 'rgba(0, 0, 0, 0.8)' });
    expect(headerElement).toHaveStyle({ 'border-bottom': '1px solid rgb(250, 250, 250)' });
    expect(titleElement).toHaveStyle({ fontWeight: 400 });
    expect(extraElement).toHaveStyle({ color: 'rgb(0, 0, 255)' });
    expect(sectionElement).toHaveStyle({ padding: '18px' });
    expect(bodyElement).toHaveStyle({ color: 'rgb(0, 200, 0)' });
    expect(footerElement).toHaveStyle({ color: 'rgb(100, 0, 0)' });
    expect(closeElement).toHaveStyle({ color: 'rgb(80, 0, 0)' });

    rerender(
      <Drawer
        open
        size="large"
        classNames={customClassNames}
        styles={customStyles}
        title="title"
        placement="right"
        footer={'Footer'}
        getContainer={false}
        extra={'Cancel'}
      >
        test
      </Drawer>,
    );

    // check classNames
    expect(rootElement).toHaveClass('custom-root-large');
    expect(maskElement).toHaveClass('custom-mask-large');
    expect(headerElement).toHaveClass('custom-header-large');
    expect(titleElement).toHaveClass('custom-title-large');
    expect(extraElement).toHaveClass('custom-extra-large');
    expect(sectionElement).toHaveClass('custom-section-large');
    expect(bodyElement).toHaveClass('custom-body-large');
    expect(footerElement).toHaveClass('custom-footer-large');
    expect(closeElement).toHaveClass('custom-close-large');

    // check styles
    expect(rootElement).toHaveStyle({ padding: '24px' });
    expect(maskElement).toHaveStyle({ 'background-color': 'rgba(0, 0, 0, 0.5)' });
    expect(headerElement).toHaveStyle({ 'border-bottom': '1px solid rgb(232, 232, 232)' });
    expect(titleElement).toHaveStyle({ fontWeight: 700 });
    expect(extraElement).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    expect(sectionElement).toHaveStyle({ padding: '22px' });
    expect(bodyElement).toHaveStyle({ color: 'rgb(0, 255, 0)' });
    expect(footerElement).toHaveStyle({ color: 'rgb(255, 255, 0)' });
    expect(closeElement).toHaveStyle({ color: 'rgb(90, 0, 0)' });
  });

  it('warning with both deprecated classNames.content and styles.content props', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    resetWarned();

    render(
      <Drawer
        open
        classNames={{ content: 'custom-content' }}
        styles={{ content: { color: 'red' } }}
      >
        Here is content of Drawer
      </Drawer>,
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Drawer] `classNames.content and styles.content` is deprecated. Please use `classNames.section and styles.section` instead.',
    );

    errorSpy.mockRestore();
  });

  it('should apply deprecated classNames.content and styles.content to section', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { container } = render(
      <Drawer
        open
        getContainer={false}
        classNames={{ content: 'custom-content', section: 'custom-section' }}
        styles={{
          content: { color: 'rgb(255, 0, 0)', padding: '10px' },
          section: { padding: '20px' },
        }}
      >
        test
      </Drawer>,
    );

    const section = container.querySelector('.ant-drawer-section');
    expect(section).toHaveClass('custom-content', 'custom-section');
    expect(section).toHaveStyle({ color: 'rgb(255, 0, 0)', padding: '20px' });

    errorSpy.mockRestore();
  });

  it('should follow section style priority', () => {
    const { container } = render(
      <ConfigProvider
        drawer={{
          styles: { section: semanticRootStylePriority.contextStyles.root },
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Drawer
          open
          getContainer={false}
          styles={{ section: semanticRootStylePriority.styles.root }}
          style={semanticRootStylePriority.style}
        >
          test
        </Drawer>
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-drawer-section'));
  });

  it('should let rootStyle override semantic root style', () => {
    const { container } = render(
      <ConfigProvider
        drawer={{
          styles: semanticRootStylePriority.contextStyles,
        }}
      >
        <Drawer
          open
          getContainer={false}
          styles={semanticRootStylePriority.styles}
          rootStyle={semanticRootStylePriority.style}
        >
          test
        </Drawer>
      </ConfigProvider>,
    );

    expectSemanticRootStyleWithRootStylePriority(container.querySelector('.ant-drawer'));
  });
});
