import * as React from 'react';
import { flushSync } from 'react-dom';
import type { UploadProps as RcUploadProps } from '@rc-component/upload';
import RcUpload from '@rc-component/upload';
import { useControlledState, useEvent } from '@rc-component/util';
import { clsx } from 'clsx';

import fallbackProp from '../_util/fallbackProp';
import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import { isFunction, isPlainObject } from '../_util/is';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import DisabledContext from '../config-provider/DisabledContext';
import { useLocale } from '../locale';
import defaultLocale from '../locale/en_US';
import type {
  InternalUploadFile,
  RcFile,
  ShowUploadListInterface,
  UploadChangeParam,
  UploadFile,
  UploadProps,
  UploadSemanticAllType,
} from './interface';
import useStyle from './style';
import UploadList from './UploadList';
import { file2Obj, getFileItem, removeFileItem, updateFileList } from './utils';

export const LIST_IGNORE = `__LIST_IGNORE_${Date.now()}__`;

export type { UploadProps };

export interface UploadRef<T = any> {
  onBatchStart: RcUploadProps['onBatchStart'];
  onSuccess: (response: any, file: RcFile, xhr: any) => void;
  onProgress: (e: { percent: number }, file: RcFile) => void;
  onError: (error: Error, response: any, file: RcFile) => void;
  fileList: UploadFile<T>[];
  upload: RcUpload | null;
  /**
   * Get native element for wrapping upload
   * @since 5.17.0
   */
  nativeElement: HTMLSpanElement | null;
}

// Repeat trigger `onChange` with a fresh `File` when `beforeUpload` returns false
const cloneOriginFile = (fileObj: InternalUploadFile): UploadFile => {
  const { originFileObj } = fileObj;
  let clone: UploadFile;

  try {
    clone = new File([originFileObj], originFileObj.name, {
      lastModified: originFileObj.lastModified,
      type: originFileObj.type,
    }) as any as UploadFile;
  } catch {
    clone = new Blob([originFileObj], {
      type: originFileObj.type,
    }) as any as UploadFile;
    clone.name = originFileObj.name;
    clone.lastModified = originFileObj.lastModified ?? Date.now();
    clone.lastModifiedDate = originFileObj.lastModifiedDate ?? new Date(clone.lastModified);
  }

  if (originFileObj.webkitRelativePath) {
    Object.defineProperty(clone, 'webkitRelativePath', {
      value: originFileObj.webkitRelativePath,
    });
  }
  clone.uid = fileObj.uid;
  return clone;
};

const InternalUpload: React.ForwardRefRenderFunction<UploadRef, UploadProps> = (props, ref) => {
  const config = useComponentConfig('upload');
  const {
    fileList,
    defaultFileList,
    onRemove,
    showUploadList = true,
    listType = 'text',
    onPreview,
    onDownload,
    onChange,
    onDrop,
    onFocus,
    previewFile,
    disabled: customDisabled,
    locale: propLocale,
    iconRender,
    isImageUrl,
    progress: customProgress,
    prefixCls: customizePrefixCls,
    className,
    type = 'select',
    children,
    style,
    itemRender,
    maxCount,
    data = {},
    multiple = false,
    hasControlInside = true,
    action = '',
    accept: customAccept,
    supportServerRender = true,
    rootClassName,
    styles,
    classNames,
  } = props;

  // ===================== Disabled =====================
  const disabled = React.useContext(DisabledContext);
  const mergedDisabled = customDisabled ?? disabled;

  const customRequest = props.customRequest || config.customRequest;
  const mergedProgress =
    config.progress || customProgress ? { ...config.progress, ...customProgress } : undefined;
  const mergedAccept = fallbackProp(customAccept, config.accept, '');

  const [internalFileList, setMergedFileList] = useControlledState(defaultFileList, fileList);
  const mergedFileList = internalFileList || [];
  const getMergedFileList = useEvent(() => mergedFileList);
  const [dragState, setDragState] = React.useState<string>('drop');

  const uploadRef = React.useRef<RcUpload>(null);
  const wrapRef = React.useRef<HTMLSpanElement>(null);

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Upload');

    warning(
      'fileList' in props || !('value' in props),
      'usage',
      '`value` is not a valid prop, do you mean `fileList`?',
    );
  }

  // Control mode will auto fill file uid if not provided
  React.useMemo(() => {
    const timestamp = Date.now();
    (fileList || []).forEach((file, index) => {
      if (!file.uid && !Object.isFrozen(file)) {
        file.uid = `__AUTO__${timestamp}_${index}__`;
      }
    });
  }, [fileList]);

  const getNextFileList = (changedFileList: UploadFile[]) => {
    let cloneList = [...changedFileList];
    const exceedMaxCount = !!maxCount && cloneList.length > maxCount;

    // Cut to match count
    if (maxCount === 1) {
      cloneList = cloneList.slice(-1);
    } else if (maxCount) {
      cloneList = cloneList.slice(0, maxCount);
    }

    return {
      cloneList,
      validUidSet: exceedMaxCount ? new Set(cloneList.map((f) => f.uid)) : undefined,
    };
  };

  const triggerChange = (
    file: UploadFile,
    cloneList: UploadFile[],
    {
      event,
      validUidSet,
    }: {
      event?: { percent: number };
      validUidSet?: Set<string>;
    },
  ) => {
    const changeInfo: UploadChangeParam<UploadFile> = {
      file: file as UploadFile,
      fileList: cloneList,
    };

    if (event) {
      changeInfo.event = event;
    }

    if (
      !validUidSet ||
      file.status === 'removed' ||
      // We should ignore event if current file is exceed `maxCount`
      validUidSet.has(file.uid)
    ) {
      onChange?.(changeInfo);
    }
  };

  const onInternalChange = (
    file: UploadFile,
    changedFileList: UploadFile[],
    event?: { percent: number },
  ) => {
    const { cloneList, validUidSet } = getNextFileList(changedFileList);

    // Prevent React18 auto batch since input[upload] trigger process at same time
    // which makes fileList closure problem
    // eslint-disable-next-line react-dom/no-flush-sync
    flushSync(() => {
      setMergedFileList(cloneList);
    });

    // eslint-disable-next-line react-dom/no-flush-sync
    flushSync(() => {
      triggerChange(file, cloneList, { event, validUidSet });
    });
  };

  const mergedBeforeUpload = async (file: RcFile, fileListArgs: RcFile[]) => {
    const { beforeUpload } = props;

    let parsedFile: File | Blob | string = file;
    if (beforeUpload) {
      const result = await beforeUpload(file, fileListArgs);

      if (result === false) {
        return false;
      }

      // Hack for LIST_IGNORE, we add additional info to remove from the list
      delete (file as any)[LIST_IGNORE];
      if ((result as any) === LIST_IGNORE) {
        Object.defineProperty(file, LIST_IGNORE, { value: true, configurable: true });
        return false;
      }

      if (isPlainObject(result)) {
        parsedFile = result as File;
      }
    }

    return parsedFile as RcFile;
  };

  const onBatchStart: RcUploadProps['onBatchStart'] = (batchFileInfoList) => {
    // Skip file which marked as `LIST_IGNORE`, these file will not add to file list
    const filteredFileInfoList = batchFileInfoList.filter(
      (info) => !(info.file as any)[LIST_IGNORE],
    );

    // Nothing to do since no file need upload
    if (!filteredFileInfoList.length) {
      return;
    }

    const objectFileList = filteredFileInfoList.map((info) => file2Obj(info.file as RcFile));

    // Concat new files with prev files
    let newFileList = [...mergedFileList];
    objectFileList.forEach((fileObj) => {
      // Replace file if exist
      newFileList = updateFileList(fileObj, newFileList);
    });

    const markUploading = (fileObj: InternalUploadFile, index: number) => {
      if (filteredFileInfoList[index].parsedFile) {
        fileObj.status = 'uploading';
      }
    };
    // `beforeUpload` returned false: report a clone of the origin file instead of the list item
    const getTriggerFile = (fileObj: InternalUploadFile, index: number): UploadFile =>
      filteredFileInfoList[index].parsedFile ? fileObj : cloneOriginFile(fileObj);

    const { cloneList, validUidSet } = getNextFileList(newFileList);

    // Reuse the same `cloneList` so repeated commits bail out when nothing changed
    const commitFileList = () => {
      // eslint-disable-next-line react-dom/no-flush-sync
      flushSync(() => {
        setMergedFileList(cloneList);
      });
    };
    const reportFile = (fileObj: InternalUploadFile, index: number) => {
      triggerChange(getTriggerFile(fileObj, index), [...cloneList], { validUidSet });
    };

    // Controlled: commit and report per file, so the k-th `onChange` sees what the previous
    // one committed and only the first k files as `uploading`. Committing between callbacks
    // also keeps consecutive commits from reaching React's nested update limit (50).
    if (fileList !== undefined) {
      objectFileList.forEach((fileObj, index) => {
        markUploading(fileObj, index);
        commitFileList();
        // eslint-disable-next-line react-dom/no-flush-sync
        flushSync(() => {
          reportFile(fileObj, index);
        });
      });
      return;
    }

    // Uncontrolled: commit the whole batch once, then report each file
    objectFileList.forEach(markUploading);
    commitFileList();
    // eslint-disable-next-line react-dom/no-flush-sync
    flushSync(() => {
      objectFileList.forEach(reportFile);
    });
  };

  const onSuccess = (response: any, file: RcFile, xhr: any) => {
    try {
      if (typeof response === 'string') {
        response = JSON.parse(response);
      }
    } catch {
      /* do nothing */
    }

    // removed
    if (!getFileItem(file, mergedFileList)) {
      return;
    }

    const targetItem = file2Obj(file);
    targetItem.status = 'done';
    targetItem.percent = 100;
    targetItem.response = response;
    targetItem.xhr = xhr;

    const nextFileList = updateFileList(targetItem, mergedFileList);

    onInternalChange(targetItem, nextFileList);
  };

  const onProgress = (e: { percent: number }, file: RcFile) => {
    // removed
    if (!getFileItem(file, mergedFileList)) {
      return;
    }

    const targetItem = file2Obj(file);
    targetItem.status = 'uploading';
    targetItem.percent = e.percent;

    const nextFileList = updateFileList(targetItem, mergedFileList);

    onInternalChange(targetItem, nextFileList, e);
  };

  const onError = (error: Error, response: any, file: RcFile) => {
    // removed
    if (!getFileItem(file, mergedFileList)) {
      return;
    }

    const targetItem = file2Obj(file);
    targetItem.error = error;
    targetItem.response = response;
    targetItem.status = 'error';

    const nextFileList = updateFileList(targetItem, mergedFileList);

    onInternalChange(targetItem, nextFileList);
  };

  const handleRemove = (file: UploadFile) => {
    let currentFile: UploadFile;
    Promise.resolve(isFunction(onRemove) ? onRemove(file) : onRemove)
      .catch(() => false)
      .then((ret) => {
        // Prevent removing file
        if (ret === false) {
          return;
        }

        const currentFileList = getMergedFileList();
        const removedFileList = removeFileItem(file, currentFileList);

        if (removedFileList) {
          currentFile = { ...file, status: 'removed' };
          currentFileList.forEach((item) => {
            const matchKey = currentFile.uid !== undefined ? 'uid' : 'name';
            if (item[matchKey] === currentFile[matchKey] && !Object.isFrozen(item)) {
              item.status = 'removed';
            }
          });
          uploadRef.current?.abort(currentFile as RcFile);

          onInternalChange(currentFile, removedFileList);
        }
      });
  };

  const onFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    setDragState(e.type);

    if (e.type === 'drop') {
      onDrop?.(e);
    }
  };

  // Test needs
  React.useImperativeHandle(ref, () => ({
    onBatchStart,
    onSuccess,
    onProgress,
    onError,
    fileList: mergedFileList,
    upload: uploadRef.current,
    nativeElement: wrapRef.current,
  }));

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('upload');

  const prefixCls = getPrefixCls('upload', customizePrefixCls);

  // =========== Merged Props for Semantic ==========
  const mergedProps: UploadProps = {
    ...props,
    listType,
    showUploadList,
    type,
    multiple,
    hasControlInside,
    supportServerRender,
    disabled: mergedDisabled,
  };

  const contextTriggerStyle = useSemanticRootStyle(contextStyle, 'trigger');
  const triggerStyle = useSemanticRootStyle(style, 'trigger');

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    UploadSemanticAllType['classNames'],
    UploadSemanticAllType['styles'],
    UploadProps
  >([contextClassNames, classNames], [contextStyles, contextTriggerStyle, styles, triggerStyle], {
    props: mergedProps,
  });

  const rcUploadProps = {
    onBatchStart,
    onError,
    onProgress,
    onSuccess,
    ...props,
    customRequest,
    data,
    multiple,
    action,
    accept: mergedAccept,
    supportServerRender,
    prefixCls,
    disabled: mergedDisabled,
    beforeUpload: mergedBeforeUpload,
    onChange: undefined,
    hasControlInside,
  } as any;

  delete rcUploadProps.className;
  delete rcUploadProps.onFocus;
  delete rcUploadProps.style;

  // Remove id to avoid open by label when trigger is hidden
  // !children: https://github.com/ant-design/ant-design/issues/14298
  // disabled: https://github.com/ant-design/ant-design/issues/16478
  //           https://github.com/ant-design/ant-design/issues/24197
  if (!children || mergedDisabled) {
    delete rcUploadProps.id;
  }

  const wrapperCls = `${prefixCls}-wrapper`;
  const [hashId, cssVarCls] = useStyle(prefixCls, wrapperCls);

  const [contextLocale] = useLocale('Upload', defaultLocale.Upload);

  const {
    showRemoveIcon,
    showPreviewIcon,
    showDownloadIcon,
    removeIcon,
    previewIcon,
    downloadIcon,
    extra,
  } = typeof showUploadList === 'boolean' ? ({} as ShowUploadListInterface) : showUploadList;

  // use showRemoveIcon if it is specified explicitly
  const realShowRemoveIcon =
    typeof showRemoveIcon === 'undefined' ? !mergedDisabled : showRemoveIcon;

  const renderUploadList = (button?: React.ReactNode, buttonVisible?: boolean) => {
    if (!showUploadList) {
      return button;
    }
    return (
      <UploadList
        classNames={mergedClassNames}
        styles={mergedStyles}
        prefixCls={prefixCls}
        listType={listType}
        items={mergedFileList}
        previewFile={previewFile}
        onPreview={onPreview}
        onDownload={onDownload}
        onRemove={handleRemove}
        showRemoveIcon={realShowRemoveIcon}
        showPreviewIcon={showPreviewIcon}
        showDownloadIcon={showDownloadIcon}
        removeIcon={removeIcon}
        previewIcon={previewIcon}
        downloadIcon={downloadIcon}
        iconRender={iconRender}
        extra={extra}
        locale={{ ...contextLocale, ...propLocale }}
        isImageUrl={isImageUrl}
        progress={mergedProgress}
        appendAction={button}
        appendActionVisible={buttonVisible}
        itemRender={itemRender}
        disabled={mergedDisabled}
      />
    );
  };

  const mergedRootCls = clsx(
    wrapperCls,
    className,
    rootClassName,
    hashId,
    cssVarCls,
    contextClassName,
    mergedClassNames.root,
    {
      [`${prefixCls}-rtl`]: direction === 'rtl',
      [`${prefixCls}-picture-card-wrapper`]: listType === 'picture-card',
      [`${prefixCls}-picture-circle-wrapper`]: listType === 'picture-circle',
    },
  );
  const mergedRootStyle: React.CSSProperties = { ...mergedStyles.root };

  // ======================== Render ========================

  if (type === 'drag') {
    const dragCls = clsx(
      hashId,
      prefixCls,
      `${prefixCls}-drag`,
      {
        [`${prefixCls}-drag-uploading`]: mergedFileList.some((file) => file.status === 'uploading'),
        [`${prefixCls}-drag-hover`]: dragState === 'dragover',
        [`${prefixCls}-disabled`]: mergedDisabled,
        [`${prefixCls}-rtl`]: direction === 'rtl',
      },
      mergedClassNames.trigger,
    );

    return (
      <span className={mergedRootCls} ref={wrapRef} style={mergedRootStyle} onFocus={onFocus}>
        <div
          className={dragCls}
          style={mergedStyles.trigger}
          onDrop={onFileDrop}
          onDragOver={onFileDrop}
          onDragLeave={onFileDrop}
        >
          <RcUpload {...rcUploadProps} ref={uploadRef} className={`${prefixCls}-btn`}>
            <div className={`${prefixCls}-drag-container`}>{children}</div>
          </RcUpload>
        </div>
        {renderUploadList()}
      </span>
    );
  }

  const uploadBtnCls = clsx(
    prefixCls,
    `${prefixCls}-select`,
    {
      [`${prefixCls}-disabled`]: mergedDisabled,
      [`${prefixCls}-hidden`]: !children,
    },
    mergedClassNames.trigger,
  );

  const uploadButton = (
    <div className={uploadBtnCls} style={mergedStyles.trigger}>
      <RcUpload {...rcUploadProps} ref={uploadRef} />
    </div>
  );

  if (listType === 'picture-card' || listType === 'picture-circle') {
    return (
      <span className={mergedRootCls} ref={wrapRef} style={mergedRootStyle} onFocus={onFocus}>
        {renderUploadList(uploadButton, !!children)}
      </span>
    );
  }

  return (
    <span className={mergedRootCls} ref={wrapRef} style={mergedRootStyle} onFocus={onFocus}>
      {uploadButton}
      {renderUploadList()}
    </span>
  );
};

const Upload = React.forwardRef<UploadRef, UploadProps>(InternalUpload);

if (process.env.NODE_ENV !== 'production') {
  Upload.displayName = 'Upload';
}

export default Upload;
