# React Web Components

This project demonstrates how to create React components and export them as Web Components that can be used in any HTML page.

## What's Included

- **Counter Component** - A simple counter with increment/decrement buttons
- **Greeting Component** - A greeting message with show/hide toggle

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## How It Works

- React components are defined in `src/components/`
- `r2wc` library converts React components to Web Components
- Components are registered with `customElements.define()` in `src/main.jsx`

## Usage in HTML

After building, you can use the components in any HTML file:

```html
<script src="dist/json-formatter-dt.umd.js"></script>

<my-counter initial-count="5"></my-counter>
<my-greeting name="Alice"></my-greeting>
```

## Adding New Components

1. Create a new React component in `src/components/`
2. Import it in `src/main.jsx`
3. Wrap it with `r2wc()` and define props
4. Register with `customElements.define()`
