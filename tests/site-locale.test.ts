import { runInNewContext } from 'node:vm';
import config from '../.dumirc';
import { isString } from '../components/_util/is';

jest.mock('dumi', () => ({ defineConfig: (config: unknown) => config }));
jest.mock('../.dumi/rehypeChangelog', () => ({}));

describe('site locale redirects', () => {
  const script = config.headScripts?.find(
    (entry: unknown) => isString(entry) && entry.includes('ANT_LOCAL_TYPE_KEY'),
  );

  function redirect(pathname: string) {
    const location = { pathname, search: '?locale=zh-CN' };
    const localStorage = { getItem: () => JSON.stringify('en-US') };

    runInNewContext(String(script), {
      document: { documentElement: { className: '' } },
      location,
      localStorage,
      navigator: { language: 'zh-CN' },
      window: { localStorage },
    });

    return location.pathname;
  }

  it('keeps the saved homepage language after following a legacy link', () => {
    expect(redirect('/index-cn')).toBe('/');
    expect(redirect('/')).toBe('/');
  });

  it('still honors the legacy locale on component pages', () => {
    expect(redirect('/components/button/')).toBe('/components/button-cn/');
  });
});
