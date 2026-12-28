import type { ComponentProps } from 'react';
import React, { useMemo } from 'react';
import type { Tab } from '@rc-component/tabs';
import { Tabs, Typography } from 'antd';
import { createStyles } from 'antd-style';
import SourceCode from 'dumi/theme-default/builtins/SourceCode';

import DemoContext from '../slots/DemoContext';
import LiveCode from './LiveCode';

const useStyle = createStyles(({ cssVar, token, css }) => {
  const { antCls } = token;

  return {
    code: css`
      position: relative;
      margin-top: calc(-1 * ${cssVar.margin});

      // 由 CodePreview 自己渲染复制按钮，并移除 dumi 源码块自带的复制按钮与语言标签
      .dumi-default-source-code-copy,
      .dumi-default-source-code-language {
        display: none;
      }
    `,

    copyButton: css`
      color: ${cssVar.colorIcon};
      position: absolute;
      z-index: 2;
      top: 16px;
      inset-inline-end: ${cssVar.padding};
      width: 32px;
      text-align: center;
      padding: 0;
    `,

    copyIcon: css`
      ${antCls}-typography-copy {
        position: relative;
        margin-inline-start: 0;

        // expand clickable area
        &::before {
          content: '';
          display: block;
          position: absolute;
          top: -5px;
          inset-inline-start: -9px;
          bottom: -5px;
          inset-inline-end: -9px;
        }
      }
      ${antCls}-typography-copy:not(${antCls}-typography-copy-success) {
        color: ${cssVar.colorIcon};

        &:hover {
          color: ${cssVar.colorIcon};
        }
      }
    `,
  };
});

const LANGS = {
  tsx: 'TypeScript',
  jsx: 'JavaScript',
  style: 'CSS',
};

interface CodePreviewProps
  extends Omit<ComponentProps<typeof LiveCode>, 'initialValue' | 'lang' | 'onChange'> {
  sourceCode?: string;
  jsxCode?: string;
  styleCode?: string;
  entryName: string;
  onSourceChange?: (source: Record<string, string>) => void;
}

type CodeType = 'tsx' | 'jsx' | 'style';

type Codes = Partial<Record<CodeType, string>>;

const CodePreview: React.FC<CodePreviewProps> = (props) => {
  const { sourceCode = '', jsxCode = '', styleCode = '', entryName, error, onSourceChange } = props;

  const { codeType, setCodeType } = React.use(DemoContext);

  const sourceCodes = useMemo<Codes>(() => {
    const codes: Codes = {};
    if (sourceCode) {
      codes.tsx = sourceCode.trim();
    }
    if (jsxCode) {
      codes.jsx = jsxCode.trim();
    }
    if (styleCode) {
      codes.style = styleCode.trim();
    }
    return codes;
  }, [sourceCode, jsxCode, styleCode]);

  const codeTypes = useMemo<CodeType[]>(() => {
    const types: CodeType[] = [];
    if (sourceCodes.tsx) {
      types.push('tsx');
    }
    if (sourceCodes.jsx) {
      types.push('jsx');
    }
    if (sourceCodes.style) {
      types.push('style');
    }
    return types;
  }, [sourceCodes]);

  const { styles } = useStyle();

  const memoizedItems = useMemo<Tab[]>(() => {
    return codeTypes.map((lang) => ({
      label: LANGS[lang],
      key: lang,
      children: (
        <div className={styles.code}>
          {lang === 'tsx' ? (
            <LiveCode
              error={error}
              lang={lang}
              initialValue={sourceCodes[lang] ?? ''}
              onChange={(code: string) => {
                onSourceChange?.({ [entryName]: code });
              }}
            />
          ) : (
            <SourceCode lang={lang === 'style' ? 'css' : 'jsx'}>
              {sourceCodes[lang] ?? ''}
            </SourceCode>
          )}
          {/* button 嵌套 button 会导致水合失败，这里需要用 div 标签，不能用 button */}
          <div className={styles.copyButton}>
            <Typography.Text className={styles.copyIcon} copyable={{ text: sourceCodes[lang] }} />
          </div>
        </div>
      ),
    }));
  }, [entryName, error, codeTypes, sourceCodes, styles.code, styles.copyButton, styles.copyIcon]);

  if (!codeTypes.length) {
    return null;
  }

  if (codeTypes.length === 1) {
    return (
      <LiveCode
        error={error}
        lang={codeTypes[0]}
        initialValue={sourceCodes[codeTypes[0]] ?? ''}
        onChange={(code: string) => {
          onSourceChange?.({ [entryName]: code });
        }}
      />
    );
  }

  return (
    <Tabs
      centered
      className="highlight"
      activeKey={codeType}
      onChange={setCodeType}
      items={memoizedItems}
    />
  );
};

export default CodePreview;
