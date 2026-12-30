/*
Language: Lispex
Author: STUDIO HAZE
Description: Lispex application decision-rule language.
Website: https://www.lispex.com/
*/

import index from '../lispex-names.v1.json';

export default function lispex() {
  if (index.format !== 'lispex.names/1') throw new Error('Unknown Lispex name index');
  const group = key => new Set(['1.21', '2.0'].flatMap(v => index.versions[v][key]));
  const special = group('specialForms');
  const modules = group('moduleForms');
  const markers = group('clauseKeywords');
  const procedures = group('procedures');
  for (const word of [...special, ...modules]) procedures.delete(word);

  const end = /(?=$|[\p{White_Space}()\[\]{}'`,;"])/u.source;
  function words(names, select = () => true) {
    const alternatives = [...names].filter(select).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return alternatives.length ? new RegExp('(?:' + alternatives.join('|') + ')' + end, 'u') : /(?!)/;
  }

  const name = /(?:\|(?:\\.|[^|\\\n])*\|(?=$|[\p{White_Space}()\[\]{}'`,;"])|[^\p{White_Space}()\[\]{}'`,;"]+)/u;
  const number = new RegExp(/-?(?:0|[1-9]\d*)(?:\/[1-9]\d*|\.\d+(?:[eE][-+]?\d+)?|[eE][-+]?\d+)?/.source + end, 'u');
  const literals = [
    { scope: 'string', begin: /#\\(?:u\{[\da-fA-F]+\}|[xX][\da-fA-F]+|[a-zA-Z]+|[\s\S])/ },
    { scope: 'string', begin: /"/, end: /"/, contains: [{ begin: /\\[\s\S]/ }] },
    { scope: 'literal', begin: new RegExp(/#(?:true|false|t|f)/.source + end, 'u') },
    { scope: 'number', begin: number, relevance: 0 }
  ];
  const prefix = { scope: 'operator', begin: /,@|['`,]/, relevance: 0 };
  const discard = { begin: /#;/, scope: 'comment', end: /(?=\))/ };
  const gap = [
    { scope: 'comment', begin: /#\|/, end: /\|#/, contains: ['self'] },
    { scope: 'comment', begin: /;/, end: /\n/ },
    discard
  ];

  const dot = { begin: new RegExp('\\.' + end, 'u'), relevance: 0 };

  // A prefix consumes one complete datum, including any intervening comments.
  const dataName = { begin: name, scope: 'symbol', relevance: 0 };
  const data = { begin: /(?:#(?:u8)?)?\(/, end: /\)/ };
  data.contains = [...gap, ...literals, prefix, data, dot, dataName];
  const takeData = [...gap, prefix, ...[...literals, data, dataName].map(mode => ({
    ...mode, endsParent: true
  }))];
  discard.contains = takeData;
  const quoted = { begin: /['`]/, beginScope: 'operator', end: /(?=\))/, contains: takeData };
  const vector = { ...data, begin: /#(?:u8)?\(/, beginScope: 'meta' };

  const list = { begin: /\(/, end: /\)/, relevance: 0 };
  const expressions = [
    ...gap, ...literals, quoted, prefix, vector, list,
    { scope: 'built_in', begin: words(procedures) },
    { begin: name, relevance: 0 }
  ];

  // Only the initial mode of a list can dispatch a form. After the target
  // or binding group ends, starts switches to ordinary expressions until ')'.
  const body = { end: /\)/, endsParent: true, contains: expressions };
  const variable = { begin: name, scope: 'variable' };
  const parameters = { begin: /\(/, end: /\)/, endsParent: true, contains: [...gap, dot, variable] };
  const signature = {
    begin: /\(/, end: /(?=\))/, contains: [...gap, { begin: name, scope: 'title.function', endsParent: true }],
    starts: { end: /\)/, endsParent: true, contains: parameters.contains }
  };
  const binding = {
    begin: /\(/, end: /(?=\))/, contains: [...gap, { ...variable, endsParent: true }],
    starts: { end: /\)/, contains: expressions }
  };
  const bindings = { begin: /\(/, end: /\)/, endsParent: true, contains: [...gap, binding] };
  const named = { begin: name, beginScope: 'title.function', endsParent: true,
    end: /(?=\))/, contains: [...gap, bindings] };
  // The next token can be an arrow only after one complete test expression.
  const test = {
    begin: /(?=[^\p{White_Space})])/u, end: /(?=\))/,
    starts: {
      end: /(?=[^\p{White_Space}])/u,
      contains: [...gap, { begin: words(markers, s => s === '=>'), scope: 'keyword', endsParent: true }],
      starts: body
    }
  };
  const clause = {
    begin: /\(/, end: /\)/,
    contains: [...gap, { ...body, begin: words(markers, s => s === 'else'), beginScope: 'keyword' }, test]
  };
  const handler = {
    begin: /\(/, end: /(?=\))/, contains: [...gap, { ...variable, endsParent: true }],
    starts: { end: /\)/, endsParent: true, contains: [...gap, clause] }
  };
  const rename = {
    begin: /\(/, end: /(?=[^\p{White_Space}])/u,
    contains: [...gap, { begin: words(markers, s => s === 'rename'), scope: 'keyword', endsParent: true }],
    // The second name is the one the rename introduces.
    starts: { end: /\)/, contains: [...gap, { begin: name, end: /(?=\))/, contains: [...gap, variable] }] }
  };
  const imports = {
    begin: /\(/, end: /\)/,
    contains: [...gap, { begin: name, end: /(?=\))/, contains: [...gap, rename, variable] }]
  };
  const form = (names, targets, source = special) => ({
    begin: words(source, s => names.includes(s)), beginScope: 'keyword', end: /(?=\))/,
    contains: [...gap, ...targets], starts: body
  });
  const target = { ...variable, endsParent: true };
  list.contains = [
    ...gap,
    form(['define'], [signature, target]),
    form(['module'], [target], modules),
    form(['guard'], [handler]),
    form(['lambda'], [parameters, target]),
    form(['let'], [bindings, named]),
    form(['let*', 'letrec', 'do'], [bindings]),
    { begin: words(special, s => s === 'quote' || s === 'quasiquote'), beginScope: 'keyword',
      end: /\)/, endsParent: true, contains: [...gap, ...literals, data, prefix, dataName] },
    { begin: words(special, s => s === 'cond'), beginScope: 'keyword',
      end: /\)/, endsParent: true, contains: [...gap, clause] },
    { ...body, begin: words(modules, s => s === 'export'), beginScope: 'keyword',
      contains: [...gap, rename, { begin: name }] },
    { ...body, begin: words(modules, s => s === 'import'), beginScope: 'keyword',
      contains: [...gap, imports, { begin: name }] },
    { ...body, begin: words(special), beginScope: 'keyword' },
    { ...body, begin: words(modules), beginScope: 'keyword' },
    { ...body, begin: /(?=[^\p{White_Space})])/u }
  ];

  // Copy the list mode only after its recursive children have been attached.
  test.contains = expressions.slice(gap.length).map(mode => ({ ...mode, endsParent: true }));

  return { name: 'Lispex', aliases: ['lspx'], unicodeRegex: true, contains: expressions };
}
