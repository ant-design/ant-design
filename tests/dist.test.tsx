import React from 'react';

import { version as packageVersion } from '../package.json';
import { render } from './utils';

const { LIB_DIR } = process.env;
const distTest = LIB_DIR === 'dist' || LIB_DIR === 'dist-min' ? it : it.skip;

function loadBundle() {
  return jest.requireActual<typeof import('../components')>(
    LIB_DIR === 'dist-min' ? '../dist/antd.min' : '../dist/antd',
  );
}

describe('antd dist files', () => {
  // https://github.com/ant-design/ant-design/issues/1638
  // https://github.com/ant-design/ant-design/issues/1968
  distTest('matches the named exports of the source entry', () => {
    // The UMD bundle can also expose a default export.
    const namedExports = (entry: object) =>
      Object.keys(entry)
        .filter((key) => key !== 'default')
        .sort();
    expect(namedExports(loadBundle())).toEqual(namedExports(jest.requireActual('../components')));
  });

  // https://github.com/ant-design/ant-design/issues/1970
  // https://github.com/ant-design/ant-design/issues/1804
  distTest('exports the package version', () => {
    expect(loadBundle().version).toBe(packageVersion);
  });

  // https://github.com/ant-design/ant-design/issues/56021
  distTest('should keep Form hook order stable after rerender', () => {
    const { Form } = loadBundle();

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const Test: React.FC = () => {
      const [count, setCount] = React.useState<number>(0);

      React.useEffect(() => {
        setCount(1);
      }, []);

      return <Form>{count}</Form>;
    };

    try {
      const { container } = render(<Test />);
      expect(container).toHaveTextContent('1');
      expect(errorSpy.mock.calls.flat().join(' ')).not.toContain('change in the order of Hooks');
    } finally {
      errorSpy.mockRestore();
    }
  });
});
