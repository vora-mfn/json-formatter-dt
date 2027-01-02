# Architecture

High-level overview of **json-formatter-dt**: a free, client-side JSON formatter / validator / minifier,
published at <https://json-formatter-dt.vercel.app> and monetized with Google AdSense.

Everything runs in the user's browser. There is no backend, no database, and the user's JSON is never uploaded.

## Stack

| Concern            | Choice                                                    |
| ------------------ | --------------------------------------------------------- |
| UI                 | React 18 (function components + hooks)                    |
| Packaging          | `r2wc` turns React components into Web Components         |
| Build / dev server | Vite 5 (`@vitejs/plugin-react`)                           |
| Styling            | Plain CSS with design tokens (`variables.css`), `clsx`    |
| Hosting            | Vercel (static site)                                      |
| Monetization / SEO | AdSense, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt` |

## 1. System context

```mermaid
flowchart LR
    user([User's browser])
    subgraph vercel[Vercel - static hosting]
        html[index.html + JS/CSS bundle]
        static[public/: ads.txt, robots.txt,<br/>sitemap.xml, favicon, og-image]
    end
    adsense[(Google AdSense<br/>pagead2.googlesyndication.com)]
    crawler([Search engines / social crawlers])

    user -- "GET /" --> html
    html --> user
    user -- "loads ad script, requests ads" --> adsense
    crawler -- "reads meta, JSON-LD, sitemap" --> html
    crawler --> static
```

The only third-party runtime dependency is AdSense. The JSON the user types stays inside the page.

## 2. Runtime structure (in the browser)

```mermaid
flowchart TB
    subgraph host[index.html - host page]
        seo[SEO: meta, Open Graph, JSON-LD]
        layout[Layout: nav sidebar placeholder, main, ad banner]
        tag["&lt;json-formatter theme='dark'&gt;"]
        boot["&lt;script type=module src=/src/main.jsx&gt;"]
    end

    boot --> main[main.jsx<br/>bootstrap]
    main --> registry[registry.js<br/>component catalog]
    registry -- "lazy import()" --> comp[JsonFormatter.jsx]
    main -- "r2wc(Component, props)" --> wc[Custom element class]
    wc -- "customElements.define('json-formatter')" --> tag
    tag -- "createRoot(element) - light DOM" --> comp
    main --> css[styles/variables.css + common.css]
    comp --> ccss[JsonFormatter.css]
```

Key points:

- `registry.js` is the single source of truth for components: tag name, category, observed props and a lazy
  `import()`. `main.jsx` loops over it and registers every entry, so adding a tool means adding one entry.
- `r2wc` is used **without shadow DOM**: React mounts directly into the custom element (light DOM). Global CSS
  from the host page can reach the component, and the component's CSS is global too.
- Attributes map to props by dashed name (`showLineNumbers` -> `show-line-numbers`, `readOnly` -> `read-only`).
  Attribute changes are observed with a `MutationObserver` and re-render the React tree.

## 3. Component internals (JsonFormatter)

```mermaid
flowchart TB
    ta[/textarea: input/] -- onChange --> state["useState: input"]
    state --> parse["useMemo: parseInput(input)"]

    parse --> strict{"JSON.parse<br/>strict"}
    strict -- ok --> valid[valid]
    strict -- fails and text has ' --> conv["convertSingleQuotes()<br/>then JSON.parse"]
    conv -- ok --> valid2["valid<br/>(convertedQuotes = true)"]
    conv -- fails --> invalid[invalid: original error message]
    strict -- fails, no quote --> invalid
    parse --> empty[empty input]

    valid --> btns[Format / Minify enabled]
    valid2 --> btns
    invalid --> err[error message shown]

    btns -- Format --> res["useState: result<br/>{ text, source }"]
    btns -- Minify --> res
    res --> stale{"result.source !== input ?"}
    stale -- yes --> warn[warning banner + dimmed output]
    stale -- no --> ok[fresh output]
    res --> hl["highlightJson(): escape & &lt; &gt;,<br/>wrap tokens in span.json-*"]
    hl --> pre["&lt;pre dangerouslySetInnerHTML&gt;"]
```

Design decisions:

- **Input is never rewritten** by Format / Minify; they only write to the output panel.
- **Validation is live** and derived (`useMemo`), not stored.
- **Stale detection** compares the input that produced the output (`source`) with the current input.
- **Highlighting** escapes HTML first and only then injects `<span>`s, so the output of
  `dangerouslySetInnerHTML` only contains markup the code generated itself.

## 4. Build and deploy

```mermaid
flowchart LR
    src[src/ + index.html + public/]
    src -- "npm run build" --> site["dist/: demo site<br/>(index.html + hashed assets)"]
    src -- "npm run build:lib<br/>(vite --mode lib)" --> lib["dist/: json-formatter-dt.umd.js / .es.js + style.css"]
    site -- "Vercel deploy" --> prod[(json-formatter-dt.vercel.app)]
    lib -. "manual / future: embed in other sites" .-> other[Any HTML page]
```

- `vite build` produces the site that Vercel serves.
- `vite build --mode lib` produces a distributable Web Component bundle with React bundled in
  (`external: []`). Both builds write to `dist/`, so they overwrite each other.

## 5. Folder structure

```
.
├── index.html                  host page: SEO, layout, AdSense, <json-formatter>
├── vite.config.js              aliases (@, @components, @styles) + lib mode
├── public/                     ads.txt, robots.txt, sitemap.xml, favicon.svg, og-image.png
├── docs/ARCHITECTURE.md        this file
└── src/
    ├── main.jsx                bootstrap: registers custom elements from the registry
    ├── registry.js             component catalog (name, category, props, lazy import)
    ├── styles/
    │   ├── variables.css       design tokens
    │   └── common.css          shared .tool-* classes
    └── components/
        └── code-tools/
            └── JsonFormatter/  JsonFormatter.jsx + JsonFormatter.css
```

## 6. Extending: adding a new tool

1. Create `src/components/<category>/<Tool>/<Tool>.jsx` (and its CSS), reusing the `.tool-*` classes.
2. Add an entry to `src/registry.js`:

   ```js
   {
     name: 'base64-encoder',
     category: 'encoding-decoding',
     component: () => import('./components/encoding-decoding/Base64Encoder/Base64Encoder'),
     props: { value: 'string', mode: 'string' },
     description: 'Encode and decode base64 strings'
   }
   ```

3. Use `<base64-encoder></base64-encoder>` in a page. No other wiring is needed.

The empty `.nav-sidebar` in `index.html` is reserved for a future navigation menu across tools.

## 7. Known constraints

- **Light DOM**: the component's CSS is global and can collide with a host page's styles when the lib bundle is
  embedded elsewhere.
- **Lib bundle needs its CSS**: `style.css` is emitted next to the JS bundle and must be included by the host page.
- **Bundled React**: the lib bundle ships its own copy of React (~480 KB, ~150 KB gzipped), which is heavy if the
  host page already uses React.
- **No automated tests**: behavior is verified manually.
