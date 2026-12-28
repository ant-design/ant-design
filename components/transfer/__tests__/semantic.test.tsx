import React from 'react';

import Transfer from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';

describe('Transfer.Semantic', () => {
  it('semantic structure', () => {
    const mockData = Array.from({ length: 20 }).map((_, i) => ({
      key: i,
      title: `content ${i + 1}`,
    }));

    const classNames = {
      root: 'custom-root',
      section: 'custom-section',
      header: 'custom-header',
      title: 'custom-title',
      body: 'custom-body',
      list: 'custom-list',
      item: 'custom-item',
      itemIcon: 'custom-item-icon',
      itemContent: 'custom-item-content',
      footer: 'custom-footer',
      actions: 'custom-actions',
    };

    const semanticsStructure: Record<string, [selector: string, count: number]> = {
      root: ['.ant-transfer', 1],
      section: ['.ant-transfer-section', 2],
      header: ['.ant-transfer-list-header', 2],
      title: ['.ant-transfer-list-title', 2],
      body: ['.ant-transfer-list-body', 2],
      list: ['.ant-transfer-list-content', 2],
      item: ['.ant-transfer-list-item', mockData.length],
      itemIcon: ['.ant-transfer-list-item-icon', mockData.length],
      itemContent: ['.ant-transfer-list-item-content', mockData.length],
      footer: ['.ant-transfer-list-footer', 2],
      actions: ['.ant-transfer-action', 1],
    };

    const styles = {
      root: {
        backgroundColor: 'rgb(255, 0, 0)',
      },
      section: {
        backgroundColor: 'rgb(0, 0, 255)',
      },
      header: {
        backgroundColor: 'rgb(0, 128, 0)',
      },
      title: {
        backgroundColor: 'rgb(128, 128, 128)',
      },
      body: {
        backgroundColor: 'rgb(255, 255, 0)',
      },
      list: {
        backgroundColor: 'rgb(128, 0, 128)',
      },
      item: {
        backgroundColor: 'rgb(255, 165, 0)',
      },
      itemIcon: {
        backgroundColor: 'rgb(173, 216, 230)',
      },
      itemContent: {
        backgroundColor: 'rgb(144, 238, 144)',
      },
      footer: {
        backgroundColor: 'rgb(255, 192, 203)',
      },
      actions: {
        backgroundColor: 'rgb(255, 0, 0)',
      },
    };

    const { container } = render(
      <Transfer
        showSearch
        dataSource={mockData}
        selectedKeys={[]}
        targetKeys={[3, 9]}
        render={(item) => item.title}
        footer={() => <div style={{ padding: 8 }}>Custom Footer</div>}
        classNames={classNames}
        styles={styles}
      />,
    );

    Object.keys(classNames).forEach((key) => {
      const eleList = container.querySelectorAll(`.${classNames[key as keyof typeof classNames]}`);
      expect(eleList[0]).toHaveStyle(styles[key as keyof typeof styles]);

      const structureInfo = semanticsStructure[key as keyof typeof semanticsStructure];
      expect(eleList).toHaveLength(structureInfo[1]);
    });
  });

  it('preserves global source class names when the local source is undefined', () => {
    const { container } = render(
      <ConfigProvider transfer={{ classNames: { source: { header: 'global-header' } } }}>
        <Transfer classNames={{ source: undefined }} />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-transfer-list-header')).toHaveClass('global-header');
  });

  it('semantic source and target sections', () => {
    const mockData = Array.from({ length: 20 }).map((_, i) => ({
      key: i,
      title: `content ${i + 1}`,
    }));

    const classNames = {
      source: {
        section: 'custom-source-section',
        header: 'custom-source-header',
      },
      target: {
        section: 'custom-target-section',
        header: 'custom-target-header',
      },
    };

    const styles = {
      source: {
        section: {
          backgroundColor: 'rgb(255, 0, 255)',
        },
        header: {
          backgroundColor: 'rgb(255, 128, 255)',
        },
      },
      target: {
        section: {
          backgroundColor: 'rgb(0, 255, 255)',
        },
        header: {
          backgroundColor: 'rgb(128, 255, 255)',
        },
      },
    };

    const { container } = render(
      <Transfer
        dataSource={mockData}
        selectedKeys={[]}
        targetKeys={[3, 9]}
        render={(item) => item.title}
        classNames={classNames}
        styles={styles}
      />,
    );

    const sourceSectionEle = container.querySelectorAll('.custom-source-section');
    const targetSectionEle = container.querySelectorAll('.custom-target-section');
    const sourceHeaderEle = container.querySelectorAll('.custom-source-header');
    const targetHeaderEle = container.querySelectorAll('.custom-target-header');

    expect(sourceSectionEle).toHaveLength(1);
    expect(targetSectionEle).toHaveLength(1);
    expect(sourceHeaderEle).toHaveLength(1);
    expect(targetHeaderEle).toHaveLength(1);

    expect(sourceSectionEle[0]).toHaveStyle(styles.source.section);
    expect(targetSectionEle[0]).toHaveStyle(styles.target.section);
    expect(sourceHeaderEle[0]).toHaveStyle(styles.source.header);
    expect(targetHeaderEle[0]).toHaveStyle(styles.target.header);
  });
  it('should follow root style priority', () => {
    const mockData = Array.from({ length: 2 }).map((_, i) => ({
      key: i,
      title: `content ${i + 1}`,
    }));

    const { container } = render(
      <ConfigProvider
        transfer={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <Transfer
          dataSource={mockData}
          targetKeys={[1]}
          render={(item) => item.title}
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-transfer'));
  });

  it('passes the status inherited from Form.Item to semantic functions', () => {
    const renderTransfer = (status?: 'warning') => (
      <Form.Item validateStatus="error">
        <Transfer
          status={status}
          classNames={({ props }) => ({ root: `semantic-status-${props.status}` })}
          styles={({ props }) => ({ root: { opacity: props.status === 'error' ? 0.5 : 1 } })}
        />
      </Form.Item>
    );

    const { container, rerender } = render(renderTransfer());
    const root = container.querySelector('.ant-transfer');
    expect(root).toHaveClass('semantic-status-error', 'ant-transfer-status-error');
    expect(root).toHaveStyle({ opacity: 0.5 });

    // The own status comes first
    rerender(renderTransfer('warning'));
    expect(root).toHaveClass('semantic-status-warning', 'ant-transfer-status-warning');
    expect(root).toHaveStyle({ opacity: 1 });
  });
});
