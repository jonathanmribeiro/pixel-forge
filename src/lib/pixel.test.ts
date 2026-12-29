import { describe, expect, it } from 'vitest';
import { matrixToRows, parseMatrixText, parseSpriteJson, rowsToMatrix, validateSprite } from './pixel';
import { starterSprite } from './sample';

describe('pixel matrix helpers', () => {
  it('parses compact digit rows and separated numeric codes', () => {
    expect(parseMatrixText('012\n210')).toEqual([[0, 1, 2], [2, 1, 0]]);
    expect(parseMatrixText('0, 12, 3\n4 5 6')).toEqual([[0, 12, 3], [4, 5, 6]]);
  });

  it('rejects invalid matrix codes', () => {
    expect(() => parseMatrixText('01x')).toThrow(/invalid pixel code/i);
  });

  it('converts rows into a numeric matrix and back', () => {
    const matrix = rowsToMatrix(['012', '210']);
    expect(matrix).toEqual([[0, 1, 2], [2, 1, 0]]);
    expect(matrixToRows(matrix)).toEqual(['012', '210']);
  });
});

describe('PixelForge JSON protocol', () => {
  it('imports a self-contained sprite with a custom palette and multiple frames', () => {
    const json = JSON.stringify({
      format: 'pixelforge-sprite',
      formatVersion: 1,
      name: 'Robot',
      width: 2,
      height: 2,
      palette: { 0: null, 1: '#112233', 8: '#abcdef' },
      frames: [[[0, 1], [8, 0]], [[1, 0], [0, 8]]],
    });
    const sprite = parseSpriteJson(json);
    expect(sprite.palette[8]).toBe('#abcdef');
    expect(sprite.frames).toHaveLength(2);
    expect(sprite.frames[0]).toEqual([[0, 1], [8, 0]]);
  });

  it('imports legacy JSON with compact string rows', () => {
    const json = JSON.stringify({ name: 'Legacy', width: 2, height: 2, palette: { 0: null, 1: '#ffffff' }, frames: [['01', '10']] });
    expect(parseSpriteJson(json).frames[0]).toEqual([[0, 1], [1, 0]]);
  });

  it('rejects invalid JSON and invalid palette colors', () => {
    expect(() => parseSpriteJson('{broken')).toThrow(/invalid json/i);
    const invalid = JSON.stringify({ width: 1, height: 1, palette: { 0: null, 1: 'red' }, frames: [[[1]]] });
    expect(() => parseSpriteJson(invalid)).toThrow(/hex colors/i);
  });
});

describe('starter cat animation', () => {
  it('contains two 32×32 frames using the same palette', () => {
    expect(starterSprite.frames).toHaveLength(2);
    for (const frame of starterSprite.frames) {
      expect(frame).toHaveLength(32);
      expect(frame.every((row) => row.length === 32)).toBe(true);
    }
    expect(starterSprite.frames[0]).not.toEqual(starterSprite.frames[1]);
  });

  it('keeps the head and eyes identical between mouth poses', () => {
    const [closed, open] = starterSprite.frames;
    expect(open.slice(0, 21)).toEqual(closed.slice(0, 21));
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