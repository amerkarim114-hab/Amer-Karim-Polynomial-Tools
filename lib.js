(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PolyLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  // "1 -6 11 -6" or "1, -6, 11, -6" -> [1,-6,11,-6] (highest power first)
  function parse(str) {
    var parts = String(str).replace(/−/g, '-').split(/[\s,;]+/).filter(function (p) { return p !== ''; });
    if (parts.length < 1) return { ok: false, reason: 'Enter the coefficients, highest power first.' };
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var v = Number(parts[i]);
      if (!fin(v)) return { ok: false, reason: '"' + parts[i] + '" is not a number.' };
      out.push(v);
    }
    while (out.length > 1 && out[0] === 0) out.shift();
    return { ok: true, coefs: out };
  }
  function degree(c) { return c.length - 1; }
  function fmtNum(v) { var r = Math.round(v * 1e6) / 1e6; return String(Object.is(r, -0) ? 0 : r); }
  function toString(c, v) {
    v = v || 'x';
    var n = c.length - 1, out = '';
    for (var i = 0; i < c.length; i++) {
      var k = c[i], p = n - i;
      if (k === 0 && !(n === 0)) continue;
      var abs = Math.abs(k), body;
      if (p === 0) body = fmtNum(abs);
      else body = (abs === 1 ? '' : fmtNum(abs)) + v + (p === 1 ? '' : '^' + p);
      if (out === '') out = (k < 0 ? '−' : '') + body;
      else out += (k < 0 ? ' − ' : ' + ') + body;
    }
    return out === '' ? '0' : out;
  }
  function evalAt(c, x) { var r = 0; for (var i = 0; i < c.length; i++) r = r * x + c[i]; return r; }
  // synthetic division by (x - r): returns quotient and remainder (the value p(r))
  function synthetic(c, r) {
    if (c.length < 2) return { quotient: [0], remainder: c[0], steps: [] };
    var row = [c[0]], steps = [];
    for (var i = 1; i < c.length; i++) {
      var carry = row[i - 1] * r;
      steps.push({ bring: row[i - 1], multiply: carry, sum: c[i] + carry });
      row.push(c[i] + carry);
    }
    return { quotient: row.slice(0, -1), remainder: row[row.length - 1], steps: steps };
  }
  function derivative(c) {
    if (c.length < 2) return [0];
    var n = c.length - 1, out = [];
    for (var i = 0; i < n; i++) out.push(c[i] * (n - i));
    return out;
  }
  function add(a, b) {
    var n = Math.max(a.length, b.length), out = [];
    for (var i = 0; i < n; i++) out.push((a[a.length - n + i] || 0) + (b[b.length - n + i] || 0));
    while (out.length > 1 && out[0] === 0) out.shift();
    return out;
  }
  function multiply(a, b) {
    var out = new Array(a.length + b.length - 1).fill(0);
    for (var i = 0; i < a.length; i++) for (var j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
    return out;
  }
  function divisors(n) {
    n = Math.abs(n); var out = [];
    for (var d = 1; d * d <= n; d++) if (n % d === 0) { out.push(d); if (d * d !== n) out.push(n / d); }
    return out.sort(function (x, y) { return x - y; });
  }
  // rational root theorem for integer coefficients
  function rationalRoots(c) {
    for (var i = 0; i < c.length; i++) if (Math.floor(c[i]) !== c[i]) return { ok: false, reason: 'The rational root test needs whole-number coefficients.' };
    if (c.length < 2) return { ok: false, reason: 'A constant has no roots to find.' };
    var work = c.slice(), zeroRoots = 0;
    while (work.length > 1 && work[work.length - 1] === 0) { work.pop(); zeroRoots++; }
    var roots = [], rest = work.slice();
    if (zeroRoots) roots.push({ root: 0, multiplicity: zeroRoots });
    if (rest.length < 2) return { ok: true, roots: roots, remainder: [1], candidates: [] };
    var p = divisors(rest[rest.length - 1]), q = divisors(rest[0]);
    var cand = {};
    p.forEach(function (pp) { q.forEach(function (qq) { cand[pp / qq] = 1; cand[-pp / qq] = 1; }); });
    var list = Object.keys(cand).map(Number).sort(function (a, b) { return a - b; });
    list.forEach(function (r) {
      var m = 0;
      while (rest.length > 1 && Math.abs(evalAt(rest, r)) < 1e-9 * Math.max(1, Math.abs(rest[0]))) {
        // exact check with fractions: divide and require tiny remainder
        var s = synthetic(rest, r);
        if (Math.abs(s.remainder) > 1e-9) break;
        rest = s.quotient; m++;
      }
      if (m) roots.push({ root: r, multiplicity: m });
    });
    return { ok: true, roots: roots, remainder: rest, candidates: list };
  }
  return { parse: parse, degree: degree, toString: toString, evalAt: evalAt, synthetic: synthetic, derivative: derivative, add: add, multiply: multiply, rationalRoots: rationalRoots, divisors: divisors, fmtNum: fmtNum };
});
