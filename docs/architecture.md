# Architecture

PixelForge is a browser-first, data-driven pixel art editor.

## Core principle

The structured sprite document is the source of truth. Canvas is a renderer, not the source asset.

## Current document format

```json
{
  "format": "pixelforge-sprite",
  "formatVersion": 1,
  "name": "Orange cat",
  "width": 32,
  "height": 32,
  "palette": {
    "0": null,
    "1": "#17191f",
    "2": "#e99442"
  },
  "frames": [
    [[0, 1, 2]],
    [[0, 2, 1]]
  ]
}
```

Frames are ordered numeric matrices that share the same dimensions and palette. The versioned JSON document is self-contained: it declares its format, version, dimensions, palette and every frame. Palette keys are numeric pixel codes; values are six-digit hex colors, while transparency is `null`. Numeric matrices support palette codes beyond single digits.

## JSON clipboard protocol

The clipboard field accepts a complete JSON sprite document using `format: "pixelforge-sprite"` and `formatVersion: 1`. Required data includes `name`, `width`, `height`, `palette` and `frames`. Palette keys are numeric codes and values are six-digit hex colors or `null`. Each frame is a height-by-width matrix of integer palette codes. Copy JSON serializes the complete sprite; Import JSON validates and replaces the current document, including its palette and all frames. Legacy JSON exports with compact string rows remain importable.

## Appearance and theme preference

The editor supports three appearance preferences: `system`, `light`, and `dark`. The default is `system`, which resolves to the operating system's `prefers-color-scheme` setting. An explicit light or dark choice overrides the system setting. The preference is stored in browser local storage under `pixelforge-theme`. While system mode is active, changes to the operating system color scheme are applied live through the `matchMedia` change event.

## Rendering and animation

- The timeline selects the matrix currently displayed on the canvas.
- Editing applies only to the selected frame.
- Playback cycles through frames in order at a fixed preview interval.
- PNG export renders the currently selected frame.
- JSON export preserves the complete frame sequence.

## Layers

- **Document model:** dimensions, shared palette and ordered frames.
- **Validation:** checks dimensions, row lengths and palette references when importing.
- **Renderer:** draws a document frame to Canvas using nearest-neighbor pixel rendering.
- **Editor:** applies deterministic edits to the selected matrix.
- **Timeline:** selects frames and previews them sequentially.
- **Export:** writes native-resolution PNG and portable JSON.

## Planned milestones

1. Matrix editor, Canvas renderer, JSON import/export and PNG export.
2. Multi-frame timeline and playback preview.
3. Undo/redo, resize tools, palette editing and keyboard shortcuts.
4. Spritesheet export.
5. Procedural and AI-assisted matrix generation with validation.
