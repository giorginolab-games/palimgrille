// Tests the pure logic between the /*logic*/ and /*end*/ markers in index.html.
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const src = html.split('/*logic*/')[1].split('/*end*/')[0];
const { build, pack, unpack, encode, decode, clean } = new Function(src + ';return{build,pack,unpack,encode,decode,clean}')();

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
console.log('All tests passed');
