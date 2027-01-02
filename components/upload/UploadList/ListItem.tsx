import * as React from 'react';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import CSSMotion from '@rc-component/motion';
import { isReactRenderable, useDelayState } from '@rc-component/util';
import { clsx } from 'clsx';

import { isFunction, isString } from '../../_util/is';
import { devUseWarning } from '../../_util/warning';
import Button from '../../button/Button';
import { ConfigContext } from '../../config-provider/context';
import Progress from '../../progress';
import Tooltip from '../../tooltip';
import type {
  ItemRender,
  UploadFile,
  UploadListProgressProps,
  UploadListType,
  UploadLocale,
  UploadSemanticAllType,
} from '../interface';

export interface ListItemProps {
  prefixCls: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: UploadSemanticAllType['classNames'];
  styles?: UploadSemanticAllType['styles'];
  locale: UploadLocale;
  file: UploadFile;
  items: UploadFile[];
  listType?: UploadListType;
  isImgUrl?: (file: UploadFile) => boolean;
  showRemoveIcon?: boolean | ((file: UploadFile) => boolean);
  showDownloadIcon?: boolean | ((file: UploadFile) => boolean);
  showPreviewIcon?: boolean | ((file: UploadFile) => boolean);
  removeIcon?: React.ReactNode | ((file: UploadFile) => React.ReactNode);
  downloadIcon?: React.ReactNode | ((file: UploadFile) => React.ReactNode);
  previewIcon?: React.ReactNode | ((file: UploadFile) => React.ReactNode);
  extra?: React.ReactNode | ((file: UploadFile) => React.ReactNode);
  iconRender: (file: UploadFile) => React.ReactNode;
  actionIconRender: (
    customIcon: React.ReactNode,
    callback: () => void,
    prefixCls: string,
    title?: string,
    acceptUploadDisabled?: boolean,
  ) => React.ReactNode;
  itemRender?: ItemRender;
  onPreview: (file: UploadFile, e: React.SyntheticEvent<HTMLElement>) => void;
  hasPreview?: boolean;
  onClose: (file: UploadFile) => void;
  onDownload: (file: UploadFile) => void;
  progress?: UploadListProgressProps;
}

const ListItem = React.forwardRef<HTMLDivElement, ListItemProps>(
  (
    {
      prefixCls,
      className,
      style,
      classNames: itemClassNames,
      styles,
      locale,
      listType,
      file,
      items,
      progress: progressProps,
      iconRender,
      actionIconRender,
      itemRender,
      isImgUrl,
      showPreviewIcon,
      showRemoveIcon,
      showDownloadIcon,
      previewIcon: customPreviewIcon,
      removeIcon: customRemoveIcon,
      downloadIcon: customDownloadIcon,
      extra: customExtra,
      onPreview,
      hasPreview,
      onDownload,
      onClose,
    },
    ref,
  ) => {
    // Status: which will ignore `removed` status
    const { status } = file;
    const [mergedStatus, setMergedStatus] = React.useState(status);
    React.useEffect(() => {
      if (status !== 'removed') {
        setMergedStatus(status);
      }
    }, [status]);

    // Delay to show the progress bar
    const [showProgress, setShowProgress] = useDelayState(false);
    React.useEffect(() => {
      setShowProgress(true, { ms: 300 });
    }, []);

    const iconNode = iconRender(file);
    let icon = <div className={`${prefixCls}-icon`}>{iconNode}</div>;
    if (listType === 'picture' || listType === 'picture-card' || listType === 'picture-circle') {
      if (mergedStatus === 'uploading' || (!file.thumbUrl && !file.url)) {
        const uploadingClassName = clsx(`${prefixCls}-list-item-thumbnail`, {
          [`${prefixCls}-list-item-file`]: mergedStatus !== 'uploading',
        });
        icon = <div className={uploadingClassName}>{iconNode}</div>;
      } else {
        const thumbnail = isImgUrl?.(file) ? (
          <img
            src={file.thumbUrl || file.url}
            alt={file.name}
            className={`${prefixCls}-list-item-image`}
            crossOrigin={file.crossOrigin}
          />
        ) : (
          iconNode
        );
        const aClassName = clsx(`${prefixCls}-list-item-thumbnail`, {
          [`${prefixCls}-list-item-file`]: isImgUrl && !isImgUrl(file),
        });
        icon = (
          <a
            className={aClassName}
            onClick={(e) => onPreview(file, e)}
            href={file.url || file.thumbUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {thumbnail}
          </a>
        );
      }
    }

    const listItemClassName = clsx(
      `${prefixCls}-list-item`,
      `${prefixCls}-list-item-${mergedStatus}`,
      itemClassNames?.item,
    );
    let linkProps = file.linkProps;
    let invalidLinkProps = false;
    if (isString(linkProps)) {
      try {
        linkProps = JSON.parse(linkProps);
      } catch {
        linkProps = {};
        invalidLinkProps = true;
      }
    }

    if (process.env.NODE_ENV !== 'production') {
      const warning = devUseWarning('Upload');
      warning(
        !invalidLinkProps,
        'usage',
        '`linkProps` is not a valid JSON string. It will be ignored.',
      );
    }

    const removeIcon = (isFunction(showRemoveIcon) ? showRemoveIcon(file) : showRemoveIcon)
      ? actionIconRender(
          (isFunction(customRemoveIcon) ? customRemoveIcon(file) : customRemoveIcon) || (
            <DeleteOutlined />
          ),
          () => onClose(file),
          prefixCls,
          locale.removeFile,
          // acceptUploadDisabled is true, only remove icon will follow Upload disabled prop
          // https://github.com/ant-design/ant-design/issues/46171
          true,
        )
      : null;

    const downloadIcon =
      (isFunction(showDownloadIcon) ? showDownloadIcon(file) : showDownloadIcon) &&
      mergedStatus === 'done'
        ? actionIconRender(
            (isFunction(customDownloadIcon) ? customDownloadIcon(file) : customDownloadIcon) || (
              <DownloadOutlined />
            ),
            () => onDownload(file),
            prefixCls,
            locale.downloadFile,
          )
        : null;
    const extraContent = isFunction(customExtra) ? customExtra(file) : customExtra;
    const extra = isReactRenderable(extraContent) && (
      <span className={`${prefixCls}-list-item-extra`}>{extraContent}</span>
    );

    const listItemNameClass = clsx(`${prefixCls}-list-item-name`);
    const onPreviewKeyDown: React.KeyboardEventHandler<HTMLSpanElement> = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) {
          onPreview(file, e);
        }
      }
    };
    const spanProps: React.HTMLAttributes<HTMLSpanElement> = hasPreview
      ? {
          role: 'button',
          tabIndex: 0,
          onClick: (e) => onPreview(file, e),
          onKeyDown: onPreviewKeyDown,
        }
      : {};
    const fileName = file.url ? (
      <a
        key="view"
        target="_blank"
        rel="noopener noreferrer"
        className={listItemNameClass}
        title={file.name}
        {...linkProps}
        href={file.url}
        onClick={(e) => {
          linkProps?.onClick?.(e);
          if (!e.defaultPrevented) {
            onPreview(file, e);
          }
        }}
      >
        {file.name}
        {extra}
      </a>
    ) : (
      <span key="view" className={listItemNameClass} {...spanProps} title={file.name}>
        {file.name}
        {extra}
      </span>
    );

    const isCard = listType === 'picture-card' || listType === 'picture-circle';
    const renderPreviewIcon = () => {
      const visible = isFunction(showPreviewIcon)
        ? showPreviewIcon(file)
        : (showPreviewIcon ?? isCard);
      const url = file.url || file.thumbUrl || undefined;
      const href = !isCard && url && /^\s*data:/i.test(url) ? undefined : url;
      if (!visible || mergedStatus === 'uploading' || (!href && (isCard || !hasPreview))) {
        return null;
      }

      const preview = isFunction(customPreviewIcon)
        ? customPreviewIcon(file)
        : customPreviewIcon || <EyeOutlined />;
      const isIcon = React.isValidElement(preview);
      const previewProps = {
        ...(href ? { href, target: '_blank', rel: 'noopener noreferrer' } : {}),
        onClick: (e: React.MouseEvent<HTMLElement>) => onPreview(file, e),
        title: locale.previewFile,
        'aria-label': locale.previewFile || undefined,
      };

      return isCard ? (
        <a {...previewProps}>{preview}</a>
      ) : (
        <Button
          {...previewProps}
          type="text"
          size="small"
          disabled={false}
          className={`${prefixCls}-list-item-action`}
          icon={isIcon ? preview : undefined}
        >
          {isIcon ? null : <span>{preview}</span>}
        </Button>
      );
    };

    const actions = (!isCard || mergedStatus !== 'uploading') && (
      <span className={clsx(`${prefixCls}-list-item-actions`, { picture: listType === 'picture' })}>
        {renderPreviewIcon()}
        {downloadIcon}
        {removeIcon}
      </span>
    );

    const { getPrefixCls } = React.useContext(ConfigContext);
    const rootPrefixCls = getPrefixCls();

    const dom = (
      <div className={listItemClassName} style={styles?.item}>
        {icon}
        {fileName}
        {actions}
        {showProgress && (
          <CSSMotion
            motionName={`${rootPrefixCls}-fade`}
            visible={mergedStatus === 'uploading'}
            motionDeadline={2000}
          >
            {({ className: motionClassName }) => {
              // show loading icon if upload progress listener is disabled
              const loadingProgress =
                'percent' in file ? (
                  <Progress
                    type="line"
                    percent={file.percent}
                    aria-label={file['aria-label']}
                    aria-labelledby={file['aria-labelledby']}
                    {...progressProps}
                  />
                ) : null;

              return (
                <div className={clsx(`${prefixCls}-list-item-progress`, motionClassName)}>
                  {loadingProgress}
                </div>
              );
            }}
          </CSSMotion>
        )}
      </div>
    );

    const message =
      file.response && typeof file.response === 'string'
        ? file.response
        : file.error?.statusText || file.error?.message || locale.uploadError;
    const item =
      mergedStatus === 'error' ? (
        <Tooltip title={message} getPopupContainer={(node) => node.parentNode as HTMLElement}>
          {dom}
        </Tooltip>
      ) : (
        dom
      );

    return (
      <div className={clsx(`${prefixCls}-list-item-container`, className)} style={style} ref={ref}>
        {itemRender
          ? itemRender(item, file, items, {
              download: onDownload.bind(null, file),
              preview: onPreview.bind(null, file) as any,
              remove: onClose.bind(null, file),
            })
          : item}
      </div>
    );
  },
);

export default ListItem;
