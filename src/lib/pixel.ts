export type Palette = Record<number, string | null>;

export interface PixelSprite {
  name: string;
  width: number;
  height: number;
  palette: Palette;
  frames: number[][][];
}

export function rowsToMatrix(rows: string[]): number[][] {
  return rows.map((row) => [...row].map((pixel) => Number(pixel)));
}

export function matrixToRows(matrix: number[][]): string[] {
  return matrix.map((row) => row.join(''));
}

export function parseMatrixText(text: string): number[][] {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) throw new Error('Paste a pixel matrix first.');

  return lines.map((line, index) => {
    const values = /[,\s]/.test(line)
      ? line.split(/[,\s]+/).filter(Boolean).map(Number)
      : [...line].map(Number);
    if (values.length === 0 || values.some((value) => !Number.isInteger(value) || value < 0)) {
      throw new Error('Row ' + (index + 1) + ' contains an invalid pixel code.');
    }
    return values;
  });
}

export function parseSpriteJson(text: string): PixelSprite {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON. Paste a complete PixelForge sprite document.');
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('The JSON document must be an object.');

  const candidate = parsed as { frames?: unknown[]; format?: unknown; formatVersion?: unknown; [key: string]: unknown };
  if (candidate.format !== undefined && candidate.format !== 'pixelforge-sprite') {
    throw new Error('Unsupported sprite format.');
  }
  if (candidate.formatVersion !== undefined && candidate.formatVersion !== 1) {
    throw new Error('Unsupported PixelForge format version.');
  }
  const frames = Array.isArray(candidate.frames)
    ? candidate.frames.map((frame) => {
        if (!Array.isArray(frame) || frame.length === 0 || typeof frame[0] !== 'string') return frame;
        return (frame as string[]).map((row) => [...row].map((pixel) => /^\\d$/.test(pixel) ? Number(pixel) : Number.NaN));
      })
    : candidate.frames;
  return validateSprite({ ...candidate, frames });
}

export function validateSprite(value: unknown): PixelSprite {
  if (!value || typeof value !== 'object') {
    throw new Error('The file must contain a JSON object.');
  }

  const candidate = value as Partial<PixelSprite>;
  if (
    typeof candidate.width !== 'number' ||
    typeof candidate.height !== 'number' ||
    !Number.isInteger(candidate.width) ||
    !Number.isInteger(candidate.height) ||
    candidate.width < 1 ||
    candidate.height < 1 ||
    candidate.width > 128 ||
    candidate.height > 128
  ) {
    throw new Error('Sprite dimensions must be whole numbers between 1 and 128.');
  }

  if (!candidate.palette || typeof candidate.palette !== 'object' || Array.isArray(candidate.palette)) {
    throw new Error('The sprite needs a palette object.');
  }
  for (const [code, color] of Object.entries(candidate.palette)) {
    if (!/^\\d+$/.test(code) || (color !== null && (typeof color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(color)))) {
      throw new Error('Palette entries must use numeric codes and six-digit hex colors or null.');
    }
  }

  if (!Array.isArray(candidate.frames) || candidate.frames.length === 0) {
    throw new Error('The sprite needs at least one frame.');
  }

  const frames = candidate.frames.map((frame, frameIndex) => {
    if (!Array.isArray(frame) || frame.length !== candidate.height) {
      throw new Error(`Frame ${frameIndex + 1} must have ${candidate.height} rows.`);
    }

    return frame.map((row, rowIndex) => {
      if (!Array.isArray(row) || row.length !== candidate.width) {
        throw new Error(`Row ${rowIndex + 1} in frame ${frameIndex + 1} must have ${candidate.width} pixels.`);
      }
      return row.map((pixel) => {
        if (!Number.isInteger(pixel) || !(String(pixel) in candidate.palette!)) {
          throw new Error('Every pixel must reference a color code in the palette.');
        }
        return pixel;
      });
    });
  });

  return {
    name: typeof candidate.name === 'string' ? candidate.name : 'Imported sprite',
    width: candidate.width,
    height: candidate.height,
    palette: candidate.palette,
    frames,
  };
}

export function drawSprite(
  context: CanvasRenderingContext2D,
  matrix: number[][],
  palette: Palette,
  cellSize: number,
  showGrid: boolean,
) {
  const height = matrix.length;
  const width = matrix[0]?.length ?? 0;
  context.clearRect(0, 0, width * cellSize, height * cellSize);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const color = palette[matrix[y][x]];
      if (color) {
        context.fillStyle = color;
        context.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
  }

  if (showGrid && cellSize >= 8) {
    context.beginPath();
    context.strokeStyle = 'rgba(255,255,255,0.12)';
    context.lineWidth = 1;
    for (let x = 0; x <= width; x += 1) {
      context.moveTo(x * cellSize + 0.5, 0);
      context.lineTo(x * cellSize + 0.5, height * cellSize);
    }
    for (let y = 0; y <= height; y += 1) {
      context.moveTo(0, y * cellSize + 0.5);
      context.lineTo(width * cellSize, y * cellSize + 0.5);
    }
    context.stroke();
  }
}