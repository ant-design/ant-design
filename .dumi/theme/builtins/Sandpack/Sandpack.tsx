import React from 'react';
import {
  getSandpackCssText,
  Sandpack as OriginSandpack,
  SANDBOX_TEMPLATES,
} from '@codesandbox/sandpack-react';
import type { SandpackProps } from '@codesandbox/sandpack-react';
import { useServerInsertedHTML } from 'dumi';

const template = 'vite-react-ts';

// TypeScript 6 rejects the deprecated compiler options in this template.
const tsconfigFiles = Object.fromEntries(
  (['/tsconfig.json', '/tsconfig.node.json'] as const).map((file) => {
    const config = JSON.parse(SANDBOX_TEMPLATES[template].files[file].code);
    config.compilerOptions.moduleResolution = 'Bundler';
    delete config.compilerOptions.esModuleInterop;
    return [file, JSON.stringify(config, null, 2)] as const;
  }),
);

const Sandpack: React.FC<SandpackProps> = (props) => {
  const { files, ...rest } = props;

  useServerInsertedHTML(() => (
    <style
      data-sandpack="true"
      id="sandpack"
      dangerouslySetInnerHTML={{ __html: getSandpackCssText() }}
    />
  ));

  return <OriginSandpack {...rest} template={template} files={{ ...tsconfigFiles, ...files }} />;
};

export default Sandpack;
