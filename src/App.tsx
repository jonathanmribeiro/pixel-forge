import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, MouseEvent } from 'react';
import {
  Braces, Check, ChevronDown, Download, FileImage, FileJson, Grid2X2,
  Image as ImageIcon, Layers, Maximize2, MousePointer2, Palette,
  Pencil, Plus, RotateCcw, Upload, ZoomIn, ZoomOut,
} from 'lucide-react';
import { drawSprite, matrixToRows, validateSprite, type PixelSprite } from './lib/pixel';
import { starterSprite } from './lib/sample';

const CELL_SIZE = 16;

function App() {
  const [sprite, setSprite] = useState<PixelSprite>(starterSprite);
  const [selectedColor, setSelectedColor] = useState(2);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [showMatrix, setShowMatrix] = useState(false);
  const [notice, setNotice] = useState('All changes are local to this browser.');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeMatrix = sprite.frames[0];
  const pixelCount = useMemo(
    () => activeMatrix.flat().filter((pixel) => pixel !== 0).length,
    [activeMatrix],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    drawSprite(context, activeMatrix, sprite.palette, CELL_SIZE, showGrid);
  }, [activeMatrix, sprite.palette, showGrid]);

  function paintPixel(event: MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - bounds.left) / bounds.width) * sprite.width);
    const y = Math.floor(((event.clientY - bounds.top) / bounds.height) * sprite.height);
    if (x < 0 || y < 0 || x >= sprite.width || y >= sprite.height) return;

    setSprite((current) => {
      const nextFrame = current.frames[0].map((row) => [...row]);
      nextFrame[y][x] = selectedColor;
      return { ...current, frames: [nextFrame, ...current.frames.slice(1)] };
    });
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJson() {
    downloadBlob(
      new Blob([JSON.stringify({ ...sprite, frames: sprite.frames.map(matrixToRows) }, null, 2)], {
        type: 'application/json',
      }),
      'pixelforge-sprite.json',
    );
    setNotice('Sprite JSON exported.');
  }

  function exportPng() {
    if (!canvasRef.current) return;
    const output = document.createElement('canvas');
    output.width = sprite.width;
    output.height = sprite.height;
    const context = output.getContext('2d');
    if (!context) return;

    const image = context.createImageData(sprite.width, sprite.height);
    activeMatrix.forEach((row, y) => row.forEach((code, x) => {
      const color = sprite.palette[code];
      if (!color) return;
      const hex = color.replace('#', '');
      const offset = (y * sprite.width + x) * 4;
      image.data[offset] = parseInt(hex.slice(0, 2), 16);
      image.data[offset + 1] = parseInt(hex.slice(2, 4), 16);
      image.data[offset + 2] = parseInt(hex.slice(4, 6), 16);
      image.data[offset + 3] = 255;
    }));
    context.putImageData(image, 0, 0);
    output.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, 'pixelforge-sprite.png');
        setNotice('PNG exported at native resolution.');
      }
    });
  }

  async function importJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const imported = validateSprite({
        ...parsed,
        frames: parsed.frames?.map((frame: string[] | number[][]) =>
          typeof frame[0] === 'string'
            ? (frame as string[]).map((row) => [...row].map(Number))
            : frame,
        ),
      });
      setSprite(imported);
      setSelectedColor(Number(Object.keys(imported.palette).find((key) => imported.palette[Number(key)] !== null) ?? 1));
      setNotice(`Imported ${imported.name} successfully.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not import this file.');
    } finally {
      event.target.value = '';
    }
  }

  function resetSprite() {
    setSprite(starterSprite);
    setSelectedColor(2);
    setNotice('Starter sprite restored.');
  }

  const rows = matrixToRows(activeMatrix);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="PixelForge home">
          <span className="brand-mark"><Grid2X2 size={20} strokeWidth={2.5} /></span>
          <span>pixel<span className="brand-accent">forge</span></span>
          <span className="version">EARLY ACCESS</span>
        </a>
        <div className="topbar-center"><span className="status-dot" /> Local project <span className="crumb">/</span> {sprite.name}</div>
        <div className="topbar-actions">
          <button className="button button-quiet" onClick={() => fileInputRef.current?.click()}><Upload size={15} /> Import</button>
          <button className="button button-quiet" onClick={exportJson}><FileJson size={15} /> JSON</button>
          <button className="button button-primary" onClick={exportPng}><Download size={15} /> Export PNG</button>
          <input ref={fileInputRef} className="visually-hidden" type="file" accept=".json,application/json" onChange={importJson} />
        </div>
      </header>

      <section className="workspace">
        <aside className="left-panel panel">
          <div className="panel-heading"><span>TOOLS</span><span className="muted-label">01</span></div>
          <button className="tool-button active"><Pencil size={17} /><span>Pixel brush</span><kbd>B</kbd></button>
          <button className="tool-button" onClick={() => setSelectedColor(0)}><MousePointer2 size={17} /><span>Eraser</span><kbd>E</kbd></button>
          <div className="panel-divider" />
          <div className="section-title"><span>COLOR PALETTE</span><button className="icon-button" title="Add color (coming soon)"><Plus size={15} /></button></div>
          <div className="palette-list">
            {Object.entries(sprite.palette).map(([code, color]) => (
              <button
                key={code}
                className={`palette-item ${selectedColor === Number(code) ? 'selected' : ''}`}
                onClick={() => setSelectedColor(Number(code))}
              >
                <span className={`swatch ${color === null ? 'transparent-swatch' : ''}`} style={color ? { backgroundColor: color } : undefined} />
                <span className="palette-code">#{code.padStart(2, '0')}</span>
                <span className="palette-name">{color === null ? 'Transparent' : color.toUpperCase()}</span>
                {selectedColor === Number(code) && <Check size={14} className="selected-check" />}
              </button>
            ))}
          </div>
          <div className="panel-divider" />
          <div className="section-title"><span>CANVAS</span></div>
          <div className="setting-row"><span>Show pixel grid</span><button className={`toggle ${showGrid ? 'on' : ''}`} onClick={() => setShowGrid(!showGrid)} aria-label="Toggle pixel grid"><span /></button></div>
          <div className="setting-row"><span>Canvas size</span><span className="setting-value">{sprite.width} × {sprite.height}</span></div>
          <div className="setting-row"><span>Zoom level</span><span className="setting-value">{Math.round(zoom * 100)}%</span></div>
          <div className="zoom-control">
            <button className="icon-button" onClick={() => setZoom(Math.max(0.5, zoom - 0.25))} aria-label="Zoom out"><ZoomOut size={15} /></button>
            <input aria-label="Zoom" type="range" min="0.5" max="2.5" step="0.25" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
            <button className="icon-button" onClick={() => setZoom(Math.min(2.5, zoom + 0.25))} aria-label="Zoom in"><ZoomIn size={15} /></button>
          </div>
          <div className="sidebar-bottom">
            <button className="tool-button" onClick={resetSprite}><RotateCcw size={16} /><span>Reset example</span></button>
          </div>
        </aside>

        <section className="editor-area">
          <div className="editor-toolbar">
            <div className="document-title"><span className="file-icon"><ImageIcon size={15} /></span><strong>{sprite.name}</strong><ChevronDown size={14} className="muted-icon" /></div>
            <div className="editor-tools">
              <span className="dimension-pill">{sprite.width} × {sprite.height} PX</span>
              <button className="icon-button" title="Fit to view" onClick={() => setZoom(1)}><Maximize2 size={15} /></button>
              <button className={`icon-button ${showMatrix ? 'icon-active' : ''}`} title="Toggle matrix data" onClick={() => setShowMatrix(!showMatrix)}><Braces size={16} /></button>
            </div>
          </div>

          <div className="canvas-stage">
            <div className="canvas-wrap" style={{ width: `min(100%, ${512 * zoom}px)` }}>
              <canvas
                ref={canvasRef}
                width={sprite.width * CELL_SIZE}
                height={sprite.height * CELL_SIZE}
                className="pixel-canvas"
                style={{ width: '100%', aspectRatio: `${sprite.width} / ${sprite.height}` }}
                onClick={paintPixel}
                onContextMenu={(event) => { event.preventDefault(); setSelectedColor(0); }}
                aria-label="Pixel art canvas. Click a pixel to paint with the selected color."
              />
            </div>
            {showMatrix && <div className="matrix-panel"><div className="matrix-heading"><Braces size={14} /> FRAME 01 · MATRIX DATA</div><pre>{rows.map((row, index) => <span key={index}><i>{String(index).padStart(2, '0')}</i>{row}{'\n'}</span>)}</pre></div>}
          </div>

          <footer className="editor-footer">
            <div className="footer-group"><span className="footer-indicator" /> <span>{notice}</span></div>
            <div className="footer-group"><span>{pixelCount.toLocaleString()} colored pixels</span><span className="footer-separator">·</span><span>{Object.keys(sprite.palette).length} palette entries</span></div>
          </footer>
        </section>

        <aside className="right-panel panel">
          <div className="panel-heading"><span>INSPECTOR</span><span className="muted-label">PROPERTIES</span></div>
          <section className="inspector-section">
            <div className="inspector-title"><Layers size={15} /><span>Sprite details</span></div>
            <label className="field-label" htmlFor="sprite-name">Name</label>
            <input id="sprite-name" className="text-input" value={sprite.name} onChange={(event) => setSprite({ ...sprite, name: event.target.value })} />
            <div className="two-fields">
              <div><label className="field-label">Width</label><div className="read-only-field">{sprite.width} px</div></div>
              <div><label className="field-label">Height</label><div className="read-only-field">{sprite.height} px</div></div>
            </div>
          </section>
          <section className="inspector-section">
            <div className="inspector-title"><Palette size={15} /><span>Selected color</span></div>
            <div className="selected-color-card">
              <span className={`large-swatch ${sprite.palette[selectedColor] === null ? 'transparent-swatch' : ''}`} style={sprite.palette[selectedColor] ? { backgroundColor: sprite.palette[selectedColor] ?? undefined } : undefined} />
              <div><strong>Color #{selectedColor}</strong><small>{sprite.palette[selectedColor] ?? 'Transparent / erase'}</small></div>
            </div>
            <p className="helper-text">Choose a palette color, then click any pixel on the canvas to paint it.</p>
          </section>
          <section className="inspector-section">
            <div className="inspector-title"><FileImage size={15} /><span>Export settings</span></div>
            <div className="setting-row"><span>Format</span><span className="setting-value">PNG</span></div>
            <div className="setting-row"><span>Scale</span><span className="setting-value">1× native</span></div>
            <div className="setting-row"><span>Background</span><span className="setting-value">Transparent</span></div>
            <button className="button button-outline full-button" onClick={exportPng}><Download size={15} /> Download sprite</button>
          </section>
          <div className="inspector-note"><span className="note-mark">i</span><span>Your sprite is represented by structured pixel data. The canvas is only its visual renderer.</span></div>
        </aside>
      </section>
      <div className="bottom-bar"><span>PIXELFORGE <span className="bottom-muted">· BUILD 0.1.0</span></span><span>MADE FOR PIXEL-PERFECT WORLDS</span></div>
    </main>
  );
}

export default App;