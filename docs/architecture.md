# Architecture

PixelForge is a browser-first, data-driven pixel art editor.

## Core principle

The structured sprite document is the source of truth. Canvas is a renderer, not the source asset.

## Current document format

```json
{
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

Frames are ordered matrices that share the same dimensions and palette. JSON export serializes each row as a string for compact, human-readable editing. A transparent palette entry is represented by `null`.

## Matrix clipboard format

The editor accepts plain text with one matrix row per line. Compact digit rows (for palette codes 0–9) and comma- or space-separated integer codes are supported. The pasted matrix must match the sprite dimensions and every code must exist in the shared palette. Applying a matrix replaces only the active frame. The Copy frame action writes the active frame in compact row format to the system clipboard.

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
