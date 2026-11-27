/* Writes Exam Practice's numeric questions (100 seeds per kind) and the objective banks, for tests/expected_exam.py. */
'use strict';
for (const f of ['money', 'accounts', 'actions', 'books', 'business', 'errors', 'rectify', 'depreciation', 'provisions', 'daybooks', 'gst', 'brs', 'adjust']) require(`../engine/${f}.js`);
require('../packs/class11.js'); require('../packs/generator.js'); require('../packs/exam.js'); require('../packs/traps.js'); require('../packs/labquiz.js');
const E = globalThis.AU.exam, num = [];
for (const k of Object.keys(E.NUM)) for (let s = 1; s <= 100; s++) { const x = E.num(k, s); num.push({key: k, seed: s, p: x.p, ans: x.ans, wrong: x.wrong, ch: x.ch}); }
process.stdout.write(JSON.stringify({num, traps: E.TRAPS, labq: E.LABQ, mistakes: Object.keys(E.MISTAKES)}));
