import React from 'react';
import * as RcImage from '@rc-component/image';

import Image from '..';
import { fireEvent, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

describe('Image preview.viewTransition', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe.each(['Image', 'PreviewGroup'])('%s', (type) => {
    it.each([
      { global: undefined, local: undefined, motion: true, expected: false },
      { global: true, local: undefined, motion: true, expected: true },
      { global: true, local: false, motion: true, expected: false },
      { global: false, local: true, motion: true, expected: true },
      { global: true, local: true, motion: false, expected: false },
    ])('global=$global local=$local motion=$motion', ({ global, local, motion, expected }) => {
      const component =
        type === 'Image'
          ? jest.spyOn(RcImage, 'default')
          : jest.spyOn(RcImage.default, 'PreviewGroup');
      const preview = local === undefined ? undefined : { viewTransition: local };
      const { getByRole } = render(
        <ConfigProvider
          image={{ preview: { viewTransition: global } }}
          theme={{ token: { motion } }}
        >
          {type === 'Image' ? (
            <Image src="test.png" preview={preview} />
          ) : (
            <Image.PreviewGroup preview={preview}>
              <Image src="test.png" />
            </Image.PreviewGroup>
          )}
        </ConfigProvider>,
      );

      expect(component.mock.calls[0][0].preview).toMatchObject({
        viewTransition: expected,
      });

      // The preview must still open without the browser's View Transition API.
      fireEvent.click(getByRole('img'));
      expect(getByRole('dialog').querySelector('img')).toHaveAttribute('src', 'test.png');
    });
  });
});
