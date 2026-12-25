import React from 'react';
import Upload from '..';
import type { UploadFile, UploadRef } from '..';
import { act, fireEvent, render, waitFor } from '../../../tests/utils';

function createFile(): UploadFile {
  return {
    uid: 'photo',
    name: 'photo.png',
    status: 'done',
    originFileObj: Object.assign(new File(['image'], 'photo.png', { type: 'image/png' }), {
      uid: 'photo',
      lastModifiedDate: new Date(),
    }),
  };
}

describe('Upload thumbnails with frozen controlled files', () => {
  it.each(['text', 'picture', 'picture-card', 'picture-circle'] as const)(
    'preserves native File metadata in a frozen %s list',
    (listType) => {
      const file = Object.freeze(
        Object.assign(new File(['image'], 'photo.png', { type: 'image/png', lastModified: 123 }), {
          uid: 'native-file',
          url: '/download/photo.bin',
        }),
      );
      const previewFile = jest.fn();
      const onPreview = jest.fn();
      const { container } = render(
        <Upload
          fileList={[file]}
          listType={listType}
          previewFile={previewFile}
          onPreview={onPreview}
        />,
      );

      const fileName = container.querySelector('.ant-upload-list-item-name')!;
      expect(fileName).toHaveTextContent('photo.png');
      expect(fileName).toHaveAttribute('title', 'photo.png');
      if (listType !== 'text') {
        const thumbnail = container.querySelector('img');
        expect(thumbnail).toHaveAttribute('alt', 'photo.png');
        expect(thumbnail).toHaveAttribute('src', file.url);
      }

      fireEvent.click(fileName);
      expect(onPreview.mock.calls[0][0]).toBe(file);
      // Native File entries without originFileObj must not start thumbnail generation.
      expect(previewFile).not.toHaveBeenCalled();
      expect(file).not.toHaveProperty('thumbUrl');
    },
  );

  it('generates a preview for a mutable file as a control', async () => {
    const previewFile = jest.fn().mockResolvedValue('data:image/png;base64,aW1hZ2U=');
    const { container } = render(
      <Upload fileList={[createFile()]} listType="picture" previewFile={previewFile} />,
    );
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe(
        'data:image/png;base64,aW1hZ2U=',
      ),
    );
    expect(previewFile).toHaveBeenCalledTimes(1);
  });

  it.each(['picture', 'picture-card', 'picture-circle'] as const)(
    'renders %s with a frozen file',
    async (listType) => {
      const file = Object.freeze(createFile());
      const previewFile = jest.fn().mockResolvedValue('data:image/png;base64,aW1hZ2U=');
      const { container } = render(
        <Upload fileList={[file]} listType={listType} previewFile={previewFile} />,
      );
      await waitFor(() =>
        expect(container.querySelector('img')?.getAttribute('src')).toBe(
          'data:image/png;base64,aW1hZ2U=',
        ),
      );
      expect(file.thumbUrl).toBeUndefined();
    },
  );

  it('reuses the thumbnail when the parent replaces the fileList array', async () => {
    const file = Object.freeze(createFile());
    const previewFile = jest.fn().mockResolvedValue('data:image/png;base64,aW1hZ2U=');
    const { container, rerender } = render(
      <Upload fileList={[file]} listType="picture" previewFile={previewFile} />,
    );
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe(
        'data:image/png;base64,aW1hZ2U=',
      ),
    );
    rerender(<Upload fileList={[file]} listType="picture" previewFile={previewFile} />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(
      'data:image/png;base64,aW1hZ2U=',
    );
    expect(previewFile).toHaveBeenCalledTimes(1);
    expect(file.thumbUrl).toBeUndefined();
  });

  it('generates a new thumbnail for a replacement frozen file with the same uid', async () => {
    const file = Object.freeze(createFile());
    const replacement = Object.freeze(createFile());
    const previewFile = jest
      .fn()
      .mockResolvedValueOnce('data:image/png;base64,b2xk')
      .mockResolvedValueOnce('data:image/png;base64,bmV3');
    const { container, rerender } = render(
      <Upload fileList={[file]} listType="picture" previewFile={previewFile} />,
    );
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe(
        'data:image/png;base64,b2xk',
      ),
    );
    rerender(<Upload fileList={[replacement]} listType="picture" previewFile={previewFile} />);
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe(
        'data:image/png;base64,bmV3',
      ),
    );
    expect(previewFile).toHaveBeenCalledTimes(2);
    expect(previewFile).toHaveBeenNthCalledWith(1, file.originFileObj);
    expect(previewFile).toHaveBeenNthCalledWith(2, replacement.originFileObj);
    expect(replacement.thumbUrl).toBeUndefined();
  });

  it('ignores stale pending previews when a frozen file is replaced with the same uid', async () => {
    let resolveFirst!: (url: string) => void;
    let resolveSecond!: (url: string) => void;
    const file = Object.freeze(createFile());
    const replacement = Object.freeze(createFile());
    const previewFile = jest
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<string>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<string>((resolve) => {
            resolveSecond = resolve;
          }),
      );

    const { container, rerender } = render(
      <Upload fileList={[file]} listType="picture" previewFile={previewFile} />,
    );
    expect(previewFile).toHaveBeenCalledTimes(1);

    rerender(<Upload fileList={[replacement]} listType="picture" previewFile={previewFile} />);
    expect(previewFile).toHaveBeenCalledTimes(2);

    await act(async () => {
      resolveFirst('data:image/png;base64,b2xk');
      await Promise.resolve();
    });
    expect(container.querySelector('img')).toBeNull();

    await act(async () => {
      resolveSecond('data:image/png;base64,bmV3');
      await Promise.resolve();
    });
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe(
        'data:image/png;base64,bmV3',
      ),
    );
    expect(file.thumbUrl).toBeUndefined();
    expect(replacement.thumbUrl).toBeUndefined();
  });

  it('uses the cached thumbnail when default isImageUrl evaluates a frozen non-image file', async () => {
    const file: UploadFile = Object.freeze({
      uid: 'report',
      name: 'report.pdf',
      type: 'application/pdf',
      status: 'done',
      originFileObj: Object.assign(new File(['pdf'], 'report.pdf', { type: 'application/pdf' }), {
        uid: 'report',
        lastModifiedDate: new Date(),
      }),
    });
    const previewFile = jest.fn().mockResolvedValue('data:image/png;base64,aW1hZ2U=');
    const { container } = render(
      <Upload fileList={[file]} listType="picture-card" previewFile={previewFile} />,
    );
    await waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toBe(
        'data:image/png;base64,aW1hZ2U=',
      ),
    );
    expect(container.querySelector('a[title="Preview file"]')?.getAttribute('href')).toBe(
      'data:image/png;base64,aW1hZ2U=',
    );
    expect(file.thumbUrl).toBeUndefined();
  });

  it('does not regenerate an empty preview result for a frozen file', async () => {
    const file = Object.freeze(createFile());
    const previewFile = jest.fn().mockResolvedValue('');
    const { container, rerender } = render(
      <Upload fileList={[file]} listType="picture" previewFile={previewFile} />,
    );
    await waitFor(() => expect(previewFile).toHaveBeenCalledTimes(1));
    rerender(<Upload fileList={[file]} listType="picture" previewFile={previewFile} />);
    expect(previewFile).toHaveBeenCalledTimes(1);
    expect(container.querySelector('img')).toBeNull();
    expect(file.thumbUrl).toBeUndefined();
  });

  it('preserves an explicit thumbnail on a frozen file', () => {
    const file = Object.freeze({ ...createFile(), thumbUrl: 'data:image/png;base64,aW1hZ2U=' });
    const previewFile = jest.fn();
    const { container } = render(
      <Upload fileList={[file]} listType="picture" previewFile={previewFile} />,
    );
    expect(container.querySelector('img')?.getAttribute('src')).toBe(file.thumbUrl);
    expect(previewFile).not.toHaveBeenCalled();
  });

  it.each(['picture', 'picture-card', 'picture-circle'] as const)(
    'passes the original frozen file to callbacks for %s',
    async (listType) => {
      const file = Object.freeze(createFile());
      const uploadRef = React.createRef<UploadRef>();
      const onPreview = jest.fn();
      const onDownload = jest.fn();
      const onRemove = jest.fn();
      const previewFile = jest.fn().mockResolvedValue('data:image/png;base64,aW1hZ2U=');
      const Demo = () => {
        const [files, setFiles] = React.useState<UploadFile[]>([file]);
        return (
          <Upload
            ref={uploadRef}
            fileList={files}
            listType={listType}
            previewFile={previewFile}
            showUploadList={{ showDownloadIcon: true }}
            onPreview={onPreview}
            onDownload={onDownload}
            onRemove={(removedFile) => {
              onRemove(removedFile);
              setFiles((current) => current.filter((item) => item !== removedFile));
              return false;
            }}
          />
        );
      };
      const { container } = render(<Demo />);
      await waitFor(() =>
        expect(container.querySelector('img')?.getAttribute('src')).toBe(
          'data:image/png;base64,aW1hZ2U=',
        ),
      );
      fireEvent.click(container.querySelector('.ant-upload-list-item-thumbnail')!);
      expect(onPreview.mock.calls[0][0]).toBe(file);
      fireEvent.click(container.querySelector('button[title="Download file"]')!);
      expect(onDownload.mock.calls[0][0]).toBe(file);
      fireEvent.click(container.querySelector('button[title="Remove file"]')!);
      expect(onRemove.mock.calls[0][0]).toBe(file);
      await waitFor(() => expect(uploadRef.current?.fileList).toEqual([]));
      expect(file.thumbUrl).toBeUndefined();
      expect(file.status).toBe('done');
    },
  );
  it.each(['picture', 'picture-card', 'picture-circle'] as const)(
    'preserves frozen file identity in render callbacks for %s',
    async (listType) => {
      const file = Object.freeze(createFile());
      const files = [file];
      const previewFile = jest.fn().mockResolvedValue('data:image/png;base64,aW1hZ2U=');
      const isImageUrl = jest.fn((candidate: UploadFile) => candidate === file);
      const iconRender = jest.fn((_file: UploadFile) => null);
      const itemRender = jest.fn(
        (node: React.ReactElement, _file: UploadFile, _files: UploadFile[]) => node,
      );
      const showIcon = jest.fn((candidate: UploadFile) => candidate === file);
      const customIcon = jest.fn((_file: UploadFile) => <span>action</span>);
      const extra = jest.fn((_file: UploadFile) => 'extra');
      const { container } = render(
        <Upload
          fileList={files}
          listType={listType}
          previewFile={previewFile}
          isImageUrl={isImageUrl}
          iconRender={iconRender}
          itemRender={itemRender}
          showUploadList={{
            showRemoveIcon: showIcon,
            showDownloadIcon: showIcon,
            showPreviewIcon: showIcon,
            removeIcon: customIcon,
            downloadIcon: customIcon,
            previewIcon: customIcon,
            extra,
          }}
        />,
      );
      await waitFor(() =>
        expect(container.querySelector('img')?.getAttribute('src')).toBe(
          'data:image/png;base64,aW1hZ2U=',
        ),
      );
      expect(container.querySelector('button[title="Remove file"]')).not.toBeNull();
      expect(container.querySelector('button[title="Download file"]')).not.toBeNull();
      [isImageUrl, iconRender, showIcon, customIcon, extra].forEach((callback) => {
        expect(callback).toHaveBeenCalled();
        callback.mock.calls.forEach(([candidate]) => {
          expect(candidate).toBe(file);
        });
      });
      itemRender.mock.calls.forEach(([, candidate, candidates]) => {
        expect(candidate).toBe(file);
        expect(candidates).toBe(files);
      });
      expect(file.thumbUrl).toBeUndefined();
    },
  );
});
