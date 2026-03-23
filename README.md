# vite-plugin-css-editor

Vite plugin for live SCSS editing. Edit CSS values directly in the browser and save back to SCSS source files.

## Install

```bash
yarn add -D vite-plugin-css-editor
```

## Setup

### vite.config.js

```js
import cssEditor from 'vite-plugin-css-editor'

export default defineConfig({
  plugins: [
    cssEditor(),
    // ... other plugins
  ],
})
```

### Options

```js
cssEditor({
  stylesDir: 'src/assets/styles', // SCSS source directory (default)
})
```

### WordPress projects (PHP pages)

Since `transformIndexHtml` doesn't work with PHP, add this to your main JS entry:

```js
// script.js
import("vite-plugin-css-editor/src/panel.js").catch(() => {});
```

Or load directly:
```js
import("/__css-editor/panel.js").catch(() => {});
```

## Usage

- **Ctrl+Shift+E** - Toggle panel
- **Cmd+Click** (Mac) - Select element
- **Selector input** - Type `.class-name` and Enter
- **Arrow Up/Down** - Change value by 1
- **Shift+Arrow** - Change value by 10
- **Save button** - Write changes to SCSS files (HMR auto-refreshes)

### Features

- Real-time preview of CSS changes
- `calc(X * var(--to-rem))` values shown as editable numbers
- Multi-value properties (e.g. `padding: calc(43) calc(80)`) split into individual inputs
- Add/delete properties
- PC/SP (media query) toggle for adding properties
- Auto-creates `@include mq()` blocks when adding SP properties
- Document Picture-in-Picture mode (always on top, works with PerfectPixel)
- Dock mode, minimize, drag to move

## Dev only

The plugin only runs in `serve` mode (`yarn dev`). It is completely excluded from production builds.
