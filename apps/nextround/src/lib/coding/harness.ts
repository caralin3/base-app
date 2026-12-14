import type { CodingProblem } from '@/lib/types/content';

/**
 * The test harness, as JavaScript source. It runs inside the sandbox's Web
 * Worker, and in Jest through `new Function`, so both run the same code.
 * Keep it plain ES2017 with no imports.
 *
 * `__nextroundRun(code, functionName, tests, compare)` compiles the user's
 * (already transpiled) code, calls the function once per test with a fresh
 * copy of the arguments, compares the result, and captures console output.
 */
export const HARNESS_SOURCE = String.raw`
function __nextroundRun(code, functionName, tests, compare) {
  var EPS = 1e-6;
  function clone(v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); }
  function isObj(v) { return v !== null && typeof v === 'object'; }
  function canon(v) {
    if (Array.isArray(v)) {
      return v.map(canon).sort(function (a, b) {
        var x = JSON.stringify(a), y = JSON.stringify(b);
        return x < y ? -1 : x > y ? 1 : 0;
      });
    }
    if (isObj(v)) {
      var out = {};
      Object.keys(v).sort().forEach(function (k) { out[k] = canon(v[k]); });
      return out;
    }
    return v;
  }
  function equal(a, b, float) {
    if (typeof a === 'number' && typeof b === 'number') {
      if (a !== a && b !== b) return true;
      return float ? Math.abs(a - b) <= EPS : a === b;
    }
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (!equal(a[i], b[i], float)) return false;
      return true;
    }
    if (isObj(a) && isObj(b)) {
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      for (var j = 0; j < ka.length; j++) {
        if (!Object.prototype.hasOwnProperty.call(b, ka[j])) return false;
        if (!equal(a[ka[j]], b[ka[j]], float)) return false;
      }
      return true;
    }
    return a === b;
  }
  function matches(actual, expected) {
    if (compare === 'unordered') return equal(canon(actual), canon(expected), false);
    return equal(actual, expected, compare === 'float');
  }
  function fmt(v) {
    if (typeof v === 'string') return v;
    try { return JSON.stringify(v); } catch (e) { return String(v); }
  }
  function lineOf(err) {
    var m = /<anonymous>:(\d+):\d+/.exec((err && err.stack) || '');
    return m ? Number(m[1]) - 3 : undefined;
  }

  var logs = [];
  var fakeConsole = {
    log: function () { logs.push([].slice.call(arguments).map(fmt).join(' ')); },
  };
  fakeConsole.info = fakeConsole.debug = fakeConsole.warn = fakeConsole.error = fakeConsole.log;

  var fn;
  try {
    fn = new Function(
      'console',
      '"use strict";\n' + code + '\n;return typeof ' + functionName +
        " === 'function' ? " + functionName + ' : undefined;'
    )(fakeConsole);
  } catch (err) {
    return { ok: false, error: { message: String(err && err.message || err), line: lineOf(err) }, results: [] };
  }
  if (typeof fn !== 'function') {
    return { ok: false, error: { message: 'Define a function named ' + functionName + '.' }, results: [] };
  }

  var results = tests.map(function (t, index) {
    logs = [];
    var start = Date.now();
    try {
      var actual = fn.apply(null, clone(t.args));
      return {
        index: index, hidden: !!t.hidden, passed: matches(actual, t.expected),
        actual: actual === undefined ? null : clone(actual), expected: t.expected,
        logs: logs, ms: Date.now() - start,
      };
    } catch (err) {
      return {
        index: index, hidden: !!t.hidden, passed: false, actual: null, expected: t.expected,
        logs: logs, ms: Date.now() - start,
        error: { message: String(err && err.message || err), line: lineOf(err) },
      };
    }
  });
  return { ok: results.every(function (r) { return r.passed; }), results: results };
}
`;

export type HarnessError = { message: string; line?: number };

export type TestResult = {
  index: number;
  hidden: boolean;
  passed: boolean;
  actual: unknown;
  expected: unknown;
  logs: string[];
  ms: number;
  error?: HarnessError;
};

export type HarnessResult = {
  ok: boolean;
  /** A compile error or missing function; no tests ran. */
  error?: HarnessError;
  results: TestResult[];
};

export type HarnessFn = (
  code: string,
  functionName: string,
  tests: CodingProblem['tests'],
  compare: CodingProblem['compare']
) => HarnessResult;

/** The harness as a callable function, for Node and tests. */
export const loadHarness = (): HarnessFn =>
  new Function(`${HARNESS_SOURCE}\nreturn __nextroundRun;`)() as HarnessFn;
