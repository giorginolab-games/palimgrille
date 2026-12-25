// Tests the pure logic between the /*logic*/ and /*end*/ markers in index.html.
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const src = html.split('/*logic*/')[1].split('/*end*/')[0];
const { build, pack, unpack, encode, decode, clean, packer, embed, shape, gridPage, maskPage, pdf } = new Function(src + ';return{build,pack,unpack,encode,decode,clean,packer,embed,shape,gridPage,maskPage,pdf}')();

const cases = [
  [['Meet me at midnight', 'The tree hides a key', 'Trust nobody here'], 8, 8],
  [['Perché "no"?\nsì', '', 'Straße {x}'], 5, 7],
  [['Καλημέρα', 'привет'], 4, 5],
];
for (const [texts, rows, cols] of cases) for (const ov of [0, 3, 60]) for (let i = 0; i < 50; i++) {
  const made = build(texts, rows * cols, ov);
  assert(made);
  texts.forEach((t, k) => {
    const { p } = decode(encode(made.masks[k], rows, cols));
    assert.equal(p.map(c => made.grid[c]).join(''), clean(t).join(''));
  });
  if (!ov) assert.equal(new Set(made.masks.flat()).size, made.masks.flat().length);
  assert.deepEqual(unpack(pack({ n: texts.length, rows, cols, ov, texts, ...made })), { n: texts.length, rows, cols, ov, texts, ...made });
}

assert.equal(build(['abcdef'], 4, 3), null);
const good = pack({ n: 1, rows: 3, cols: 3, ov: 0, texts: ['abc'], ...build(['abc'], 9, 0) });
for (const bad of ['', 'hello', good.slice(0, 60), good.replace('"abc"', '"abd"'), good.replace('"rows": 3', '"rows": 4')])
  assert.throws(() => unpack(bad));
// Exact shortest common supersequence length, by dynamic programming over all prefixes.
function exact(ms) {
  const d = ms.map(m => m.length + 1), st = []; let n = 1;
  for (const x of d) { st.push(n); n *= x; }
  const D = new Uint16Array(n);
  for (let k = 1; k < n; k++) {
    const p = d.map((x, i) => Math.floor(k / st[i]) % x); let b = 1e4;
    for (const c of new Set(p.flatMap((q, i) => q ? [ms[i][q - 1]] : []))) {
      let q = k; p.forEach((v, i) => { if (v && ms[i][v - 1] === c) q -= st[i]; }); b = Math.min(b, D[q] + 1);
    }
    D[k] = b;
  }
  return D[n - 1];
}
for (const texts of [
  ['Meet me at midnight', 'The tree hides a key'],
  ['Meet me at midnight', 'The tree hides a key', 'Trust nobody here'],
  ['Meet at noon', 'Bring the map', 'Trust no one', 'Leave by train'],
  ['Meet at noon', 'Bring the map', 'Trust no one', 'Leave by train', 'Burn this note'],
  ['same', 'same', ''], ['', ''],
]) {
  const msgs = texts.map(clean), best = exact(msgs), found = [];
  for (let i = 0; i < 5; i++) {
    const p = packer(msgs); p.step(1000); found.push(p.best.length);
    const [r, c] = shape(p.best.length), x = embed(p.best, msgs, r * c);
    assert(p.best.length >= best && p.best.length <= r * c);
    x.masks.forEach((m, k) => { assert(m.every((v, j) => !j || v > m[j - 1])); assert.equal(m.map(q => x.grid[q]).join(''), msgs[k].join('')); });
  }
  console.log(`${msgs.flat().length} letters: minimum ${best}, found ${found.join(' ')}`);
  assert(Math.min(...found) <= best + 1);
}
// PDFs: every xref offset points at its object, one page per mask, one style of letters per grid.
{
  const glyph = () => ({ size: 1, hex: '00' }), x = build(['abc', 'cab'], 9, 0);
  const g = pdf([gridPage(x.grid, 3, 3, glyph)], 'g'), m = pdf(x.masks.map((p, k) => maskPage(p, k, 3, 3, '#c93420')), 'm');
  for (const f of [g, m]) [...f.matchAll(/^(\d{10}) 00000 n $/gm)].forEach((q, i) => assert(f.slice(+q[1]).startsWith(`${i + 1} 0 obj`)));
  assert.match(m, /\/Count 2 /);
  assert.equal((g.match(/\/F1 [\d.]+ Tf/g) || []).length, 9);
  assert.doesNotMatch(gridPage([...'ABCDΣFGHI'], 3, 3, glyph).content, /\/F1/);
}
console.log('All tests passed');
