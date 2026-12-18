import type * as React from 'react';

export const semanticRootStylePriority = {
  contextStyles: {
    root: {
      backgroundColor: 'rgb(255, 0, 0)',
      marginTop: '1px',
      paddingTop: '1px',
      marginInlineStart: '4px',
    },
  },
  contextStyle: {
    backgroundColor: 'rgb(0, 0, 255)',
    marginTop: '2px',
    paddingTop: '2px',
  },
  styles: {
    root: {
      backgroundColor: 'rgb(0, 128, 0)',
      marginTop: '3px',
    },
  },
  style: {
    backgroundColor: 'rgb(255, 255, 0)',
  },
} satisfies {
  contextStyles: { root: React.CSSProperties };
  contextStyle: React.CSSProperties;
  styles: { root: React.CSSProperties };
  style: React.CSSProperties;
};

export const expectSemanticRootStylePriority = (element: Element | null) => {
  expect(element).toHaveStyle({
    marginInlineStart: semanticRootStylePriority.contextStyles.root.marginInlineStart,
    backgroundColor: semanticRootStylePriority.style.backgroundColor,
    marginTop: semanticRootStylePriority.styles.root.marginTop,
    paddingTop: semanticRootStylePriority.contextStyle.paddingTop,
  });
};

export const expectSemanticRootStyleWithRootStylePriority = (element: Element | null) => {
  expect(element).toHaveStyle({
    marginInlineStart: semanticRootStylePriority.contextStyles.root.marginInlineStart,
    backgroundColor: semanticRootStylePriority.style.backgroundColor,
    marginTop: semanticRootStylePriority.styles.root.marginTop,
    paddingTop: semanticRootStylePriority.contextStyles.root.paddingTop,
  });
};
