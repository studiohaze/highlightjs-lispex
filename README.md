# Lispex for Highlight.js

Syntax highlighting for [Lispex](https://www.lispex.com/), a safe language for business rules. It uses the standard Highlight.js scopes, so every existing theme works.

The highlighting rules follow the Lispex 1.21 syntax line. Syntax highlighting is not language validation or a claim of Lispex 2.0 compatibility.

## Install

```sh
npm install highlight.js highlightjs-lispex
```

## Use

```javascript
import hljs from 'highlight.js/lib/core';
import lispex from 'highlightjs-lispex';

hljs.registerLanguage('lispex', lispex);
const html = hljs.highlight(source, { language: 'lispex' }).value;
```

CommonJS works with `require('highlightjs-lispex')`. In a browser, load `dist/lispex.js` after Highlight.js and it registers itself on the global `hljs`. The alias `lspx` works too.

## Develop

```sh
npm ci
npm run build
```

Commit the rebuilt `dist/` files with any grammar change.

## Links

- [Lispex 1.21 documentation](https://www.lispex.com/v1.21/en/docs)
- [Lispex on npm](https://www.npmjs.com/package/lispex)
- [Reader grammar](https://www.lispex.com/v1.21/en/docs/reference/reader-grammar)
- [Exact numbers](https://www.lispex.com/v1.21/en/docs/manual/numbers)

## License

MIT
