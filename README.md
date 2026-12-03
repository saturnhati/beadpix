# BeadPix

[![CI](https://github.com/saturnhati/beadpix/actions/workflows/ci.yml/badge.svg)](https://github.com/saturnhati/beadpix/actions/workflows/ci.yml)

A desktop pixel-art editor for fuse beads. Draw on a bead grid, build reusable
templates, and trace a reference image. Count the beads you need and export the
result as a PNG or a JSON backup.

**Live demo:** https://beadpix.saturnhati.com (desktop browsers; phones show a notice).

[Italiano](README.it.md)

## Features

- **Bead grid editor**: pencil, eraser, flood fill, color picker, rectangular
  selection with move/copy/cut/paste, undo/redo and clear.
- **Templates and designs**: templates are reusable bead maps; a design can be
  created empty or from a template, which keeps the template shape locked.
- **Image tracing**: load a reference image and move, zoom or fade it under the
  grid. Fit it to the grid or lock it to one image pixel per bead.
- **Artkal C-series palette**: 48 colors with real hex values; add, edit or
  delete colors and filter the palette by brand.
- **Italian and English UI**: the app follows the browser language and remembers
  the choice; switch with the IT / EN buttons in the top bar.
- **Bead count**: per-color totals plus the number of cells still to color.
- **PNG export**: clean image without grid or tracing overlay.
- **JSON backup**: export and re-import the full state (colors, templates,
  designs).
- **Autosave**: every change is stored in the app's `localStorage`.

The interface is currently in Italian.

## Compatibility and trademarks

BeadPix is designed for 5 mm fuse beads and ships with the Artkal C-series
palette. Hama beads share the same 5 mm pitch, but the codes shown are Artkal.

BeadPix is an independent project, not affiliated with or endorsed by Hama,
Malte Haaning Plastic A/S, Artkal or Perler. Brand names describe compatibility
only.

## Download

Prebuilt apps are on the [latest release](https://github.com/saturnhati/beadpix/releases/latest).
Current release: **1.0.5**, with the MIT license included inside every package.

- **macOS**: `.zip` for Apple Silicon or Intel. Unzip it, drag `BeadPix.app` into Applications, then allow it in System Settings > Privacy & Security. The ZIP includes `README.txt` with the full steps.
- **Windows**: `.exe` installer. SmartScreen may warn; choose More info then Run anyway.
- **Linux**: `.AppImage`; make it executable with `chmod +x`.

## Requirements

- Node.js 22.12+ (Electron 41)
- npm
- macOS, Windows or Linux

## Getting started

```bash
git clone https://github.com/saturnhati/beadpix.git
cd beadpix
npm install
npm start
```

`npm start` runs `electron .`; there is no build step and no bundler.

## Building

```bash
npm run dist:mac
npm run dist:win
npm run dist:linux
```

Installers and archives are written to `dist/`. The macOS and Windows builds are unsigned.

## Where your work is stored

All state lives in the Electron renderer's `localStorage` under the key
`beadpix:v1`.

The web demo also ships [privacy.html](privacy.html): no cookies, analytics or third-party requests.
Tracing images are processed locally and never uploaded.

### Profile folders

- macOS: `~/Library/Application Support/BeadPix`
- Windows: `%APPDATA%\BeadPix`
- Linux: `~/.config/BeadPix`

Clearing the app data or the profile folder deletes templates and designs.
Use **Esporta** to download a `beadpix-backup.json` file and **Importa** to
restore it; do this before reinstalling or moving the app to another machine.

## Using the editor

1. Create a **template** with the `+` in the *Template* panel, or a **design**
   with the `+` in the *Design* panel.
2. Pick a color from the palette, then draw on the canvas. In a template the
   pencil marks cells as "to color"; in a design it paints the selected color.
3. Open a template and press `▸` to start a design from it; template cells stay
   locked so the shape cannot be altered.
4. Use **Tracing** to load a reference image and align it under the grid.
5. Press **Conteggio** for the bead list, **PNG** for an image, **Esporta** for a
   JSON backup.
6. Press **Salva** to store the current document (the name field is editable).

Grids can be up to 200 x 200 beads. Zoom runs from 25% to 400%; `#` toggles the
grid.

### Mouse and keyboard

- Right-click a cell to pick its color.
- Double-click or right-click a swatch to edit that palette color.
- Press `Cmd/Ctrl+C` or `Cmd/Ctrl+X` to copy or cut the selection.
- Press `Cmd/Ctrl+V` to paste and `Esc` to cancel.
- Use the mouse wheel to zoom the traced image. Drag with *Sposta* to pan.

## Project structure

```
main.js           Electron main process (window setup)
src/index.html    UI markup
src/style.css     Styles
src/js/palette.js Artkal palette and brands
src/js/core.js    Pure helpers (uid, lines, grid conversion)
src/js/store.js   localStorage and migrations
src/js/history.js Undo/redo snapshots
src/js/modals.js  Prompt and confirm modals
src/js/io.js      JSON and PNG export/import
src/js/i18n.js    Italian/English strings and language switch
src/js/views.js   Toolbar, palette and list rendering
src/js/renderer.js Canvas rendering
src/js/app.js     Editor orchestration (state, events, actions)
```

`package.json` contains the Electron dev dependencies, the build configuration
and the `start` script.

## Tests and lint

```bash
npm install
npx playwright install chromium
npm test
npm run lint
```

The Playwright tests run the web renderer against a local static server on port
4174. They cover startup, drawing, undo/redo, flood fill, clearing, template →
design, language detection and the IT/EN switch, the legacy store migration,
design/template linking, palette migration, JSON and PNG export, JSON import and
invalid files. GitHub Actions runs lint and tests on every push and pull
request.

## Known limitations

- The macOS and Windows builds are unsigned, so the system may warn on first launch.
- State is tied to the app profile, so backups are the only portable format.
- `src/js/app.js` is still the orchestrator; the CSS class cleanup is pending.

## License

[MIT](LICENSE) Copyright (c) 2026 saturnhati

Bundled fonts: VT323 and Press Start 2P, SIL Open Font License (see `src/fonts`).
