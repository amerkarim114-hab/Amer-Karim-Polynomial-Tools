# Amer Karim - Polynomial Tools

The Thanawiya algebra tools for polynomials: Horner evaluation, synthetic division with the working
shown, the derivative, addition, multiplication, the divisors of a number and the rational root test.
Every number on the page comes from `lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Polynomial-Tools/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Polynomial-Tools

## Worked examples the tests assert

- **Coefficients "1 -6 11 -6"** parse to x³ − 6x² + 11x − 6, and it prints back in that form.
- **Horner:** p(1) = p(2) = p(3) = 0, p(0) = −6.
- **Synthetic division by (x − 1):** quotient **x² − 5x + 6**, remainder **0**; by (x − 4) the remainder
  equals p(4), which the tests check.
- **Derivative** of x³ − 6x² + 11x − 6 is **3x² − 12x + 11**.
- **(x + 1)(x − 1) = x² − 1** and **(x + 1)²(x − 1) = x³ + x² − x − 1**.
- **Divisors of 12:** 1, 2, 3, 4, 6, 12.
- **Rational roots:** x³ − 6x² + 11x − 6 has **1, 2, 3**; (x − 2)² gives the root **2 with multiplicity
  2**; x² − 1 gives **±1**; x(x − 1) finds **0 and 1**, including the root at zero; x² + 1 has **no
  rational roots**.

## What the tests also check

- 200 seeded polynomials built by multiplying (x − r) factors: every root the tool reports really
  zeroes the polynomial, and the multiplicities add up to the degree.
- Refusals: an unreadable coefficient list, an empty list, non-integer coefficients in the rational
  root test, and a constant with no roots.

This repo needed no bug fix in the library: the suite passed against the shipped code.

## Tests

```bash
npm test          # node --test, 11 groups
```

## Layout

```
index.html   the page: coefficients in, every tool out
lib.js       the library (browser global PolyLib, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Real coefficients; the rational root test needs whole numbers.
- Only rational roots are found; irrational and complex roots are not searched for.
- Polynomials of any degree, but the root test is limited by how many divisors the ends have.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
