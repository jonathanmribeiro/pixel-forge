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
    [[0, 1, 2]]
  ]
}
```

Frames can be represented as arrays of numeric pixel codes in memory. JSON export serializes each row as a string for compact, human-readable editing. A transparent palette entry is represented by `null`.

## Layers

- **Document model:** dimensions, palette and frames.
- **Validation:** checks dimensions, row lengths and palette references when importing.
- **Renderer:** draws a document frame to Canvas using nearest-neighbor pixel rendering.
- **Editor:** applies deterministic edits to the underlying matrix.
- **Export:** writes native-resolution PNG and portable JSON.

## Planned milestones

1. Matrix editor, Canvas renderer, JSON import/export and PNG export.
2. Undo/redo, resize tools, palette editing and keyboard shortcuts.
3. Multi-frame timeline and spritesheet export.
4. Procedural and AI-assisted matrix generation with validation.
