import { complexityOptions, patternOptions } from '@/lib/coding/drills';
import { loadHarness } from '@/lib/coding/harness';
import { testsFor } from '@/lib/coding/runner';
import { transpileTs } from '@/lib/coding/transpile';

import { problem } from './fixtures';

const run = loadHarness();

describe('coding harness', () => {
  const p = problem('sum');

  it('passes the reference solution after transpiling TypeScript', () => {
    const r = run(transpileTs(p.solution.typescript), p.functionName, p.tests, p.compare);
    expect(r.ok).toBe(true);
    expect(r.results.map((t) => t.passed)).toEqual([true, true]);
  });

  it('fails the starter code', () => {
    const r = run(transpileTs(p.starter.typescript), p.functionName, p.tests, p.compare);
    expect(r.ok).toBe(false);
    expect(r.results[0]).toMatchObject({ passed: false, actual: 0, expected: 3 });
  });

  it('reports a missing function and compile errors', () => {
    expect(run('const x = 1;', 'sum', p.tests, 'deep').error?.message).toMatch(/sum/);
    expect(run('function sum( {', 'sum', p.tests, 'deep').error).toBeDefined();
  });

  it('reports runtime errors per test, with console output', () => {
    const code = 'function sum(a, b) {\n  console.log("a is", a, [1]);\n  if (a < 0) throw new Error("neg");\n  return a + b;\n}';
    const r = run(code, 'sum', p.tests, 'deep');
    expect(r.results[0].logs).toEqual(['a is 1 [1]']);
    expect(r.results[1].passed).toBe(false);
    expect(r.results[1].error?.message).toBe('neg');
  });

  it('gives each test a fresh copy of its arguments', () => {
    const tests = [
      { args: [[3, 1, 2]], expected: [1, 2, 3] },
      { args: [[3, 1, 2]], expected: [1, 2, 3] },
    ];
    const code = 'function sortIt(a) { return a.sort((x, y) => x - y); }';
    expect(run(code, 'sortIt', tests, 'deep').ok).toBe(true);
    expect(tests[0].args[0]).toEqual([3, 1, 2]);
  });

  it('compares unordered and float results', () => {
    const code = 'function f(x) { return x; }';
    expect(
      run(code, 'f', [{ args: [[[2, 1], [3]]], expected: [[3], [1, 2]] }], 'unordered').ok
    ).toBe(true);
    expect(run(code, 'f', [{ args: [[1, 2]], expected: [2, 1] }], 'deep').ok).toBe(false);
    expect(run(code, 'f', [{ args: [0.1 + 0.2], expected: 0.3 }], 'float').ok).toBe(true);
    expect(run(code, 'f', [{ args: [0.1 + 0.2], expected: 0.3 }], 'deep').ok).toBe(false);
    expect(run(code, 'f', [{ args: [{ a: 1, b: [1] }], expected: { b: [1], a: 1 } }], 'deep').ok).toBe(true);
  });

  it('runs only visible tests unless submitting', () => {
    const req = { code: '', language: 'javascript' as const, problem: p };
    expect(testsFor({ ...req, includeHidden: false })).toHaveLength(1);
    expect(testsFor({ ...req, includeHidden: true })).toHaveLength(2);
  });

  it('builds pattern and complexity drill options', () => {
    const opts = patternOptions(p);
    expect(opts).toHaveLength(4);
    expect(opts.filter((o) => o.correct)).toHaveLength(1);
    const c = complexityOptions(p);
    expect(c.time).toContain(c.correctTime);
    expect(c.space).toContain(c.correctSpace);
  });
});
