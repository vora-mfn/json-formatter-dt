# JSON Formatter

Free online JSON formatter, validator and minifier. It runs entirely in the browser, so your JSON is never uploaded.

The tool is a React component exported as a Web Component (`<json-formatter>`) with [`r2wc`](https://www.npmjs.com/package/r2wc), so it can be used in any HTML page.

Live site: <https://json-formatter-dt.vercel.app>

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the architecture overview.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Build the site for production (output in `dist/`, deployed on Vercel):
```bash
npm run build
```

4. Build the distributable Web Component bundle (UMD/ES + `style.css` in `dist/`):
```bash
npm run build:lib
```

## How It Works

- React components live in `src/components/<category>/<Tool>/`
- `src/registry.js` is the catalog of components (tag name, observed props, lazy import)
- `src/main.jsx` reads the registry, wraps each component with `r2wc` and calls `customElements.define()`

## Usage in HTML

After `npm run build:lib`, include the bundle and its stylesheet:

```html
<link rel="stylesheet" href="dist/style.css" />
<script src="dist/json-formatter-dt.umd.js"></script>

<json-formatter theme="dark" show-line-numbers="true"></json-formatter>
```

Boolean attributes need an explicit value (`"true"`, `"yes"`, `"1"`); a bare attribute is ignored.

### Attributes

| Attribute           | Type    | Default | Description                           |
| ------------------- | ------- | ------- | ------------------------------------- |
| `code`              | string  | `''`    | Initial JSON shown in the input       |
| `theme`             | string  | `light` | `light` or `dark`                     |
| `show-line-numbers` | boolean | `false` | Show line numbers in the output       |
| `read-only`         | boolean | `false` | Make the input read-only              |

## Adding New Components

1. Create a new React component in `src/components/<category>/<Tool>/`
2. Add an entry to `src/registry.js` with the tag `name`, the observed `props` and a lazy `component` import

No other wiring is needed: `src/main.jsx` registers everything in the registry.
