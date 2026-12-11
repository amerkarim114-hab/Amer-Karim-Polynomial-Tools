import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const P = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("parsing coefficients", () => {
  assert.deepEqual(P.parse("1 -6 11 -6").coefs, [1, -6, 11, -6]);
  assert.deepEqual(P.parse("1, -6; 11").coefs, [1, -6, 11]);
  assert.deepEqual(P.parse("0 0 5 -3").coefs, [5, -3], "leading zeros dropped");
  assert.deepEqual(P.parse("0").coefs, [0], "the zero polynomial keeps one term");
  assert.deepEqual(P.parse("−1 2").coefs, [-1, 2], "typographic minus");
  assert.equal(P.parse("1 x").ok, false);
  assert.equal(P.parse("").ok, false);
});

test("degree and printing", () => {
  assert.equal(P.degree([1, -6, 11, -6]), 3);
  assert.equal(P.toString([1, -6, 11, -6]), "x^3 − 6x^2 + 11x − 6");
  assert.equal(P.toString([2, 0, -3]), "2x^2 − 3");
  assert.equal(P.toString([1, 2, 1]), "x^2 + 2x + 1");
  assert.equal(P.toString([5]), "5");
  assert.equal(P.toString([0]), "0");
  assert.equal(P.toString([-1, 1]), "−x + 1");
});

test("Horner evaluation", () => {
  const c = [1, -6, 11, -6];
  close(P.evalAt(c, 1), 0, 1e-12, "p(1) = 0");
  close(P.evalAt(c, 2), 0, 1e-12, "p(2) = 0");
  close(P.evalAt(c, 3), 0, 1e-12, "p(3) = 0");
  close(P.evalAt(c, 0), -6, 1e-12, "p(0) is the constant term");
  close(P.evalAt([2, 0, -3], 2), 5, 1e-12, "2x^2 - 3 at 2");
});

test("synthetic division by (x - r)", () => {
  const s = P.synthetic([1, -6, 11, -6], 1);
  close(s.remainder, 0, 1e-12, "dividing by a root leaves no remainder");
  assert.deepEqual(s.quotient, [1, -5, 6], "quotient x^2 - 5x + 6");
  const s2 = P.synthetic([1, -6, 11, -6], 4);
  close(s2.remainder, P.evalAt([1, -6, 11, -6], 4), 1e-12, "the remainder is p(r)");
  assert.ok(s.steps.length >= 3, "steps are recorded for the page");
});

test("derivative", () => {
  assert.deepEqual(P.derivative([1, -6, 11, -6]), [3, -12, 11]);
  assert.deepEqual(P.derivative([5]), [0]);
  assert.deepEqual(P.derivative([2, 0, -3]), [4, 0]);
});

test("addition and multiplication", () => {
  assert.deepEqual(P.add([1, 2], [3, 4]), [4, 6]);
  assert.deepEqual(P.add([1, 2, 3], [1]), [1, 2, 4], "different degrees line up from the right");
  assert.deepEqual(P.multiply([1, 1], [1, -1]), [1, 0, -1], "(x+1)(x-1) = x^2 - 1");
  assert.deepEqual(P.multiply([1, 2, 1], [1, -1]), [1, 1, -1, -1], "(x+1)^2 (x-1)");
});

test("divisors", () => {
  assert.deepEqual(P.divisors(12), [1, 2, 3, 4, 6, 12]);
  assert.deepEqual(P.divisors(7), [1, 7]);
  assert.deepEqual(P.divisors(-6), [1, 2, 3, 6], "the sign does not matter");
});

test("rational roots of x^3 - 6x^2 + 11x - 6", () => {
  const r = P.rationalRoots([1, -6, 11, -6]);
  assert.equal(r.ok, true);
  const roots = r.roots.map(x => x.root).sort((a, b) => a - b);
  assert.deepEqual(roots, [1, 2, 3]);
  assert.ok(r.roots.every(x => x.multiplicity === 1), "all simple roots");
});

test("a repeated root and a root at zero", () => {
  const sq = P.rationalRoots([1, -4, 4]);
  assert.deepEqual(sq.roots.map(x => [x.root, x.multiplicity]), [[2, 2]], "(x-2)^2");
  const zero = P.rationalRoots([1, 0, -1]);
  assert.deepEqual(zero.roots.map(x => x.root).sort((a, b) => a - b), [-1, 1]);
  const withZero = P.rationalRoots([1, -1, 0]);
  assert.deepEqual(withZero.roots.map(x => [x.root, x.multiplicity]), [[0, 1], [1, 1]], "x(x-1)");
});

test("rational roots refusals", () => {
  assert.equal(P.rationalRoots([1.5, 2]).ok, false, "non-integer coefficients");
  assert.equal(P.rationalRoots([5]).ok, false, "a constant has no roots");
  const none = P.rationalRoots([1, 0, 1]);
  assert.equal(none.ok, true);
  assert.deepEqual(none.roots, [], "x^2 + 1 has no rational roots");
});

test("every root found really is a root, over 200 seeded polynomials", () => {
  let seed = 4711;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let checked = 0;
  for (let i = 0; i < 200; i += 1) {
    const roots = [];
    const n = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k += 1) roots.push(Math.round(rnd() * 10 - 5));
    let c = [1];
    for (const r of roots) c = P.multiply(c, [1, -r]);
    const found = P.rationalRoots(c);
    assert.equal(found.ok, true);
    for (const f of found.roots) {
      close(P.evalAt(c, f.root), 0, 1e-6, `p(${f.root}) = 0 for ${JSON.stringify(c)}`);
    }
    const totalMultiplicity = found.roots.reduce((s, f) => s + f.multiplicity, 0);
    assert.equal(totalMultiplicity, n, "as many roots as the degree");
    checked += 1;
  }
  assert.ok(checked === 200);
});
