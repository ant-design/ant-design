import React from 'react';
import type { PropsWithChildren } from 'react';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isPlainObject } from '../_util/is';
import { useComponentConfig } from '../config-provider/context';
import type { AvatarProps } from './Avatar';
import SkeletonAvatar from './Avatar';
import SkeletonButton from './Button';
import Element from './Element';
import SkeletonImage from './Image';
import SkeletonInput from './Input';
import SkeletonNode from './Node';
import type { SkeletonParagraphProps } from './Paragraph';
import Paragraph from './Paragraph';
import useStyle from './style';
import type { SkeletonTitleProps } from './Title';
import Title from './Title';

/* This only for skeleton internal. */
type SkeletonAvatarProps = Omit<AvatarProps, 'active'>;

export type SkeletonSemanticType = {
  classNames?: {
    root?: string;
    header?: string;
    section?: string;
    avatar?: string;
    title?: string;
    paragraph?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    header?: React.CSSProperties;
    section?: React.CSSProperties;
    avatar?: React.CSSProperties;
    title?: React.CSSProperties;
    paragraph?: React.CSSProperties;
  };
};

export type SkeletonSemanticAllType = GenerateSemantic<SkeletonSemanticType, SkeletonProps>;

export interface SkeletonProps {
  active?: boolean;
  loading?: boolean;
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  style?: React.CSSProperties;
  avatar?: SkeletonAvatarProps | boolean;
  title?: SkeletonTitleProps | boolean;
  paragraph?: SkeletonParagraphProps | boolean;
  round?: boolean;
  classNames?: SkeletonSemanticAllType['classNamesAndFn'];
  styles?: SkeletonSemanticAllType['stylesAndFn'];
}

export interface SkeletonRef {
  nativeElement: HTMLDivElement | null;
}

function getComponentProps<T>(prop?: T | boolean): Partial<T> {
  if (isPlainObject(prop)) {
    return prop;
  }
  return {};
}

function getAvatarBasicProps(hasTitle: boolean, hasParagraph: boolean): SkeletonAvatarProps {
  if (hasTitle && !hasParagraph) {
    // Square avatar
    return { size: 'large', shape: 'square' };
  }

  return { size: 'large', shape: 'circle' };
}

function getTitleBasicProps(hasAvatar: boolean, hasParagraph: boolean): SkeletonTitleProps {
  if (!hasAvatar && hasParagraph) {
    return { width: '38%' };
  }

  if (hasAvatar && hasParagraph) {
    return { width: '50%' };
  }

  return {};
}

function getParagraphBasicProps(hasAvatar: boolean, hasTitle: boolean): SkeletonParagraphProps {
  const basicProps: SkeletonParagraphProps = {};

  // Width
  if (!hasAvatar || !hasTitle) {
    basicProps.width = '61%';
  }

  // Rows
  if (!hasAvatar && hasTitle) {
    basicProps.rows = 3;
  } else {
    basicProps.rows = 2;
  }

  return basicProps;
}

type CompoundedComponent = React.ForwardRefExoticComponent<
  PropsWithChildren<SkeletonProps> & React.RefAttributes<SkeletonRef>
> & {
  Button: typeof SkeletonButton;
  Avatar: typeof SkeletonAvatar;
  Input: typeof SkeletonInput;
  Image: typeof SkeletonImage;
  Node: typeof SkeletonNode;
};

// Tips: ctx.classNames.root < ctx.className < cpns.classNames.root < cpns.className < rootClassName

const Skeleton = React.forwardRef<SkeletonRef, PropsWithChildren<SkeletonProps>>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    loading,
    className,
    rootClassName,
    classNames,
    style,
    styles,
    children,
    avatar = false,
    title = true,
    paragraph = true,
    active,
    round,
  } = props;

  const {
    getPrefixCls,
    direction,
    className: contextClassName,
    style: contextStyle,
    classNames: contextClassNames,
    styles: contextStyles,
  } = useComponentConfig('skeleton');

  const prefixCls = getPrefixCls('skeleton', customizePrefixCls);

  const [hashId, cssVarCls] = useStyle(prefixCls);

  const mergedProps: SkeletonProps = {
    ...props,
    avatar,
    title,
    paragraph,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    SkeletonSemanticAllType['classNames'],
    SkeletonSemanticAllType['styles'],
    SkeletonProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  const nativeElementRef = React.useRef<HTMLDivElement>(null);

  React.useImperativeHandle(ref, () => ({
    nativeElement: nativeElementRef.current,
  }));

  if (loading || !('loading' in props)) {
    const hasAvatar = !!avatar;
    const hasTitle = !!title;
    const hasParagraph = !!paragraph;

    // Avatar
    let avatarNode: React.ReactNode;
    if (hasAvatar) {
      const avatarConfig = getComponentProps(avatar);
      const avatarProps: SkeletonAvatarProps = {
        prefixCls: `${prefixCls}-avatar`,
        ...getAvatarBasicProps(hasTitle, hasParagraph),
        ...avatarConfig,
        className: clsx(mergedClassNames.avatar, avatarConfig.className),
        style: { ...mergedStyles.avatar, ...avatarConfig.style },
      };
      // We direct use SkeletonElement as avatar in skeleton internal.
      avatarNode = (
        <div
          className={clsx(mergedClassNames.header, `${prefixCls}-header`)}
          style={mergedStyles.header}
        >
          <Element {...avatarProps} />
        </div>
      );
    }

    let contentNode: React.ReactNode;
    if (hasTitle || hasParagraph) {
      // Title
      let $title: React.ReactNode;
      if (hasTitle) {
        const titleConfig = getComponentProps(title);
        const titleProps: SkeletonTitleProps = {
          prefixCls: `${prefixCls}-title`,
          ...getTitleBasicProps(hasAvatar, hasParagraph),
          ...titleConfig,
          className: clsx(mergedClassNames.title, titleConfig.className),
          style: { ...mergedStyles.title, ...titleConfig.style },
        };

        $title = <Title {...titleProps} />;
      }

      // Paragraph
      let paragraphNode: React.ReactNode;
      if (hasParagraph) {
        const paragraphConfig = getComponentProps(paragraph);
        const paragraphProps: SkeletonParagraphProps = {
          prefixCls: `${prefixCls}-paragraph`,
          ...getParagraphBasicProps(hasAvatar, hasTitle),
          ...paragraphConfig,
          className: clsx(mergedClassNames.paragraph, paragraphConfig.className),
          style: { ...mergedStyles.paragraph, ...paragraphConfig.style },
        };

        paragraphNode = <Paragraph {...paragraphProps} />;
      }

      contentNode = (
        <div
          className={clsx(mergedClassNames.section, `${prefixCls}-section`)}
          style={mergedStyles.section}
        >
          {$title}
          {paragraphNode}
        </div>
      );
    }

    const cls = clsx(
      prefixCls,
      {
        [`${prefixCls}-with-avatar`]: hasAvatar,
        [`${prefixCls}-active`]: active,
        [`${prefixCls}-rtl`]: direction === 'rtl',
        [`${prefixCls}-round`]: round,
      },
      mergedClassNames.root,
      contextClassName,
      className,
      rootClassName,
      hashId,
      cssVarCls,
    );

    return (
      <div ref={nativeElementRef} className={cls} style={mergedStyles.root}>
        {avatarNode}
        {contentNode}
      </div>
    );
  }
  return children ?? null;
}) as CompoundedComponent;

Skeleton.Button = SkeletonButton;
Skeleton.Avatar = SkeletonAvatar;
Skeleton.Input = SkeletonInput;
Skeleton.Image = SkeletonImage;
Skeleton.Node = SkeletonNode;

if (process.env.NODE_ENV !== 'production') {
  Skeleton.displayName = 'Skeleton';
}

export default Skeleton;
