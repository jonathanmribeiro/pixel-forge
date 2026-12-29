import { describe, expect, it } from 'vitest';
import { matrixToRows, rowsToMatrix, validateSprite } from './pixel';

describe('pixel matrix helpers', () => {
  it('converts rows into a numeric matrix and back', () => {
    const matrix = rowsToMatrix(['012', '210']);
    expect(matrix).toEqual([[0, 1, 2], [2, 1, 0]]);
    expect(matrixToRows(matrix)).toEqual(['012', '210']);
  });
});

describe('sprite validation', () => {
  const validSprite = {
    name: 'Test sprite',
    width: 2,
    height: 2,
    palette: { 0: null, 1: '#ffffff' },
    frames: [[[0, 1], [1, 0]]],
  };

  it('accepts a valid sprite document', () => {
    expect(validateSprite(validSprite)).toEqual(validSprite);
  });

  it('rejects dimensions above the supported limit', () => {
    expect(() => validateSprite({ ...validSprite, width: 129 })).toThrow(/between 1 and 128/);
  });

  it('rejects frames with the wrong number of rows', () => {
    expect(() => validateSprite({ ...validSprite, frames: [[[0, 1]]] })).toThrow(/must have 2 rows/);
  });

  it('rejects pixels that do not exist in the palette', () => {
    expect(() => validateSprite({ ...validSprite, frames: [[[0, 9], [1, 0]]] })).toThrow(/palette/);
  });
});