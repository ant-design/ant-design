import React from 'react';
import userEvent from '@testing-library/user-event';

import type { UploadProps } from '..';
import Upload from '..';
import { fireEvent, render, screen } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import zhTW from '../../locale/zh_TW';

const fileList: UploadProps['fileList'] = [
  {
    uid: 'report',
    name: 'report.pdf',
    status: 'done',
    url: '/report.pdf',
  },
];

describe('Upload accessibility', () => {
  it.each<[string, Pick<UploadProps, 'type' | 'listType'>]>([
    ['select', {}],
    ['drag', { type: 'drag' }],
    ['picture-card', { listType: 'picture-card' }],
  ])('forwards focus events from the %s layout', (_, uploadProps) => {
    const onFocus = jest.fn();

    render(
      <Upload {...uploadProps} onFocus={onFocus}>
        <button type="button">Upload trigger</button>
      </Upload>,
    );

    fireEvent.focus(screen.getByRole('button', { name: 'Upload trigger' }));

    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('does not make a file without a preview focusable', () => {
    render(
      <Upload
        defaultFileList={[{ uid: 'report', name: 'report.txt', status: 'done' }]}
        showUploadList={{ showRemoveIcon: false }}
      />,
    );

    const fileName = screen.getByText('report.txt');
    expect(fileName).not.toHaveAttribute('role');
    expect(fileName).not.toHaveAttribute('tabindex');
  });

  it.each(['Enter', ' '])('previews a file only once while holding %s', (key) => {
    const onPreview = jest.fn();
    render(
      <Upload
        defaultFileList={[{ uid: 'report', name: 'report.txt', status: 'done' }]}
        onPreview={onPreview}
      />,
    );

    const fileName = screen.getByRole('button', { name: 'report.txt' });
    fireEvent.keyDown(fileName, { key });
    expect(fireEvent.keyDown(fileName, { key, repeat: true })).toBe(false);
    expect(onPreview).toHaveBeenCalledTimes(1);

    fireEvent.keyUp(fileName, { key });
    fireEvent.keyDown(fileName, { key });
    expect(onPreview).toHaveBeenCalledTimes(2);
  });

  it('uses the merged locale for default file actions', () => {
    render(
      <Upload
        fileList={fileList}
        listType="picture-card"
        locale={{ removeFile: 'Localized remove' }}
        showUploadList={{ showDownloadIcon: true }}
      />,
    );

    expect(screen.getByRole('link', { name: 'Preview file' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download file' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Localized remove' })).toBeInTheDocument();
  });

  it('keeps localized action names when custom icons have their own names', () => {
    render(
      <ConfigProvider locale={zhTW}>
        <Upload
          fileList={fileList}
          listType="picture-card"
          showUploadList={{
            showDownloadIcon: true,
            removeIcon: () => <span role="img" aria-label="Remove icon" />,
            previewIcon: () => <span role="img" aria-label="Preview icon" />,
            downloadIcon: () => <span role="img" aria-label="Download icon" />,
          }}
        />
      </ConfigProvider>,
    );

    expect(screen.getByRole('button', { name: '移除檔案' })).toHaveAttribute('title', '移除檔案');
    expect(screen.getByRole('link', { name: '預覽檔案' })).toHaveAttribute('title', '預覽檔案');
    expect(screen.getByRole('button', { name: '下載檔案' })).toHaveAttribute('title', '下載檔案');
  });

  it('keeps the icon fallback when an action locale is empty', () => {
    render(
      <Upload
        fileList={fileList}
        listType="picture-card"
        locale={{ removeFile: '', previewFile: '' }}
      />,
    );

    expect(screen.getByRole('button', { name: 'delete' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('link', { name: 'eye' })).not.toHaveAttribute('aria-label');
  });

  it.each(['picture-card', 'picture-circle'] as const)(
    'generates focus-within and rounded preview link focus styles for %s',
    (listType) => {
      render(<Upload listType={listType} fileList={fileList} />);

      const cssText = Array.from(document.head.querySelectorAll('style'))
        .map((style) => style.textContent || style.innerHTML)
        .join('');

      expect(cssText).toMatch(
        /\.ant-upload-list-item:focus-within::before[^{]*\{[^}]*opacity:\s*1/,
      );
      expect(cssText).toMatch(
        /\.ant-upload-list-item:focus-within\s+\.ant-upload-list-item-actions(?![\w-])[^{]*\{[^}]*opacity:\s*1/,
      );
      expect(cssText).toMatch(
        /\.ant-upload-list-item:focus-within\s+\.ant-upload-list-item-action(?![\w-])[^{]*\{[^}]*opacity:\s*1/,
      );
      expect(cssText).toMatch(/\.ant-upload-list-item-actions\s*>\s*a[^{]*\{[^}]*border-radius:/);
      expect(cssText).toMatch(
        /\.ant-upload-list-item-actions\s*>\s*a:focus-visible[^{]*\{[^}]*outline:/,
      );
    },
  );

  it.each(['picture-card', 'picture-circle'] as const)(
    'supports keyboard navigation and isolates preview link from global button config in %s',
    async (listType) => {
      const user = userEvent.setup();
      const onPreview = jest.fn();
      const onRemove = jest.fn();

      const imageFileList: UploadProps['fileList'] = [
        {
          uid: 'photo',
          name: 'photo.png',
          status: 'done',
          url: '/photo.png',
        },
      ];

      const { container } = render(
        <ConfigProvider button={{ className: 'global-custom-btn' }}>
          <Upload
            listType={listType}
            defaultFileList={imageFileList}
            onPreview={onPreview}
            onRemove={onRemove}
            showUploadList={{ showDownloadIcon: true }}
          >
            <button type="button">Upload trigger</button>
          </Upload>
        </ConfigProvider>,
      );

      const previewLink = screen.getByRole('link', { name: 'Preview file' });
      const downloadBtn = screen.getByRole('button', { name: 'Download file' });
      const removeBtn = screen.getByRole('button', { name: 'Remove file' });
      const item = container.querySelector<HTMLElement>('.ant-upload-list-item')!;

      expect(previewLink.tagName).toBe('A');
      expect(previewLink).not.toHaveClass('ant-btn');
      expect(previewLink).not.toHaveClass('global-custom-btn');
      expect(removeBtn).toHaveClass('global-custom-btn');

      // Focus the thumbnail link first, then Tab into the action bar preview link.
      // (Note: jsdom may not apply cssinjs display:none reliably for tabbing, so focus previewLink
      // directly after verifying Tab enters the item.)
      await user.tab();
      expect(item.contains(document.activeElement)).toBe(true);

      previewLink.focus();
      expect(previewLink).toHaveFocus();

      await user.keyboard('{Enter}');
      expect(onPreview).toHaveBeenCalledTimes(1);
      expect(onPreview).toHaveBeenCalledWith(expect.objectContaining({ uid: 'photo' }));

      await user.tab();
      expect(downloadBtn).toHaveFocus();

      await user.tab();
      expect(removeBtn).toHaveFocus();

      await user.tab({ shift: true });
      expect(downloadBtn).toHaveFocus();

      await user.tab({ shift: true });
      expect(previewLink).toHaveFocus();

      await user.tab();
      await user.tab();
      expect(removeBtn).toHaveFocus();

      await user.tab();
      expect(item.contains(document.activeElement)).toBe(false);

      await user.tab({ shift: true });
      expect(removeBtn).toHaveFocus();

      await user.keyboard('{Enter}');
      expect(onRemove).toHaveBeenCalledTimes(1);
      expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ uid: 'photo' }));
    },
  );
});
