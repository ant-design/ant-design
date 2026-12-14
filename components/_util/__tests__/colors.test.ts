import { getSolidTextColor } from '../colors';

describe('getSolidTextColor', () => {
  it.each([
    ['', '#000'],
    ['rgba(0, 0, 0, 0.5)', '#000'],
    ['rgba(0, 0, 0, 0.51)', '#fff'],
    ['#c0c0c0', '#fff'],
    ['#c1c1c1', '#000'],
    ['hsb(60, 100%, 100%)', '#000'],
  ])('preserves the text color for background "%s"', (background, expected) => {
    expect(getSolidTextColor(background)).toBe(expected);
  });
});
