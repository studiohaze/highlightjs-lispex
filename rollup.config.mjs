import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const hljsVersion = require('highlight.js/package.json').version;
const banner = `/*! \`lispex\` grammar built with Highlight.js ${hljsVersion} */\n`;

export default {
  input: 'src/languages/lispex.js',
  plugins: [{
    name: 'lispex-name-index',
    transform(source, id) {
      if (id.endsWith('/lispex-names.v1.json')) {
        return { code: 'export default ' + JSON.stringify(JSON.parse(source)), map: null };
      }
    }
  }],
  output: [
    {
      file: 'dist/lispex.es.js',
      format: 'es',
      banner
    },
    {
      file: 'dist/lispex.cjs',
      format: 'cjs',
      exports: 'default',
      banner
    },
    {
      file: 'dist/lispex.js',
      format: 'iife',
      name: 'hljsLispex',
      banner,
      footer: 'hljs.registerLanguage("lispex", hljsLispex);'
    }
  ]
};
