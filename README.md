# Lispex for Highlight.js

Syntax highlighting for [Lispex](https://www.lispex.com/), a safe language for business rules. It uses the standard Highlight.js scopes, so every existing theme works.

Lispex highlighting uses the [published names](https://www.lispex.com/lispex-names.v1.json) from both 1.21 and 2.0. A file does not declare its edition. Forms take priority over procedures when the editions disagree. The Lispex 2.0 specification is public and the engine awaits its first stable release.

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

## Lispex tokens

The grammar highlights both forms of `define`, parameters, named loops, bindings in `let`, `let*`, `letrec` and `do`, guard variables, module names, imported names and aliases. It recognizes `else` and `=>` in `cond` and `guard` clauses and `rename` in import and export specifications. It does not mark clause keywords in `case`.

Quotes, quasiquotes and vectors keep nested symbols in data scopes. Unquotes inside quasiquotes do not switch back to code. Procedure references use spelling even when a binding shadows a standard name. Highlighting does not validate a program.

## Develop

```sh
npm ci
npm run build
```

Commit the rebuilt `dist/` files with any grammar change.

## Publishing

Use Node.js 20 or later. To update the names, replace `src/lispex-names.v1.json` with the public file, keeping the bytes unchanged. Run `npm publish` from the package directory. The publish hook stops if the file differs or the download fails. Packing builds the browser code with the names included. No client fetch is needed.

## Links

- [Lispex 1.21 documentation](https://www.lispex.com/v1.21/en/docs)
- [Lispex on npm](https://www.npmjs.com/package/lispex)
- [Reader grammar](https://www.lispex.com/v1.21/en/docs/reference/reader-grammar)
- [Exact numbers](https://www.lispex.com/v1.21/en/docs/manual/numbers)

## License

MIT
