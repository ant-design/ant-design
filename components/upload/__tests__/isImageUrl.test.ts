import { isImageUrl } from '../utils';

describe('Upload image detection', () => {
  const file = { uid: '1', name: 'file.png' };
  it('does not interpret a data payload as a filename', () => {
    expect(isImageUrl({ ...file, url: 'data:text/plain,logo.png' })).toBe(false);
    expect(isImageUrl({ ...file, url: 'data:,logo.jpg' })).toBe(false);
    expect(isImageUrl({ ...file, type: 'image/png', thumbUrl: 'data:text/plain,icon.gif' })).toBe(
      false,
    );
  });
  it('matches image media types case-insensitively and still recognizes ordinary extensions', () => {
    expect(isImageUrl({ ...file, url: 'DATA:IMAGE/SVG+XML,%3Csvg%2F%3E' })).toBe(true);
    expect(isImageUrl({ ...file, type: 'IMAGE/PNG' })).toBe(true);
    expect(isImageUrl({ ...file, url: '/preview.JPG?v=2' })).toBe(true);
    expect(isImageUrl({ ...file, url: '/notes.txt?image=logo.png' })).toBe(false);
  });
});
