import { loadHarness } from '@/lib/coding/harness';
import { formatArgs, formatValue, passSummary } from '@/lib/coding/format';
import { applyCodingEvent } from '@/lib/coding/progress';
import { recordCodingEvent } from '@/lib/coding/record-event';
import { formatError, RUN_TIMEOUT_MS } from '@/lib/coding/runner';
import {
  BRIDGE_GRACE_MS,
  createRunnerBridge,
  STARTUP_MS,
} from '@/lib/coding/runner-bridge';
import {
  executeJob,
  type SandboxRequest,
  toSandboxRequest,
  type WorkerLike,
} from '@/lib/coding/sandbox-job';
import { prepareCode } from '@/lib/coding/transpile';
import { useProgress } from '@/lib/progress/use-progress';

import { NOW, problem } from './fixtures';

const harness = loadHarness();
const p = problem('sum', { hints: ['one', 'two'] });

type FakeWorker = WorkerLike & { terminated: boolean };

/** Runs the real harness, like the sandbox's worker, or hangs or crashes. */
const fakeWorker = (behavior: 'run' | 'hang' | 'crash' = 'run') => {
  const worker: FakeWorker = {
    terminated: false,
    onmessage: null,
    onerror: null,
    postMessage: (job) => {
      if (behavior === 'hang') return;
      queueMicrotask(() =>
        behavior === 'crash'
          ? worker.onerror?.({ message: 'Out of memory' })
          : worker.onmessage?.({
              data: harness(job.code, job.functionName, job.tests, job.compare),
            })
      );
    },
    terminate: () => {
      worker.terminated = true;
    },
  };
  return worker;
};

const request = (
  code: string,
  over: Partial<SandboxRequest> = {}
): SandboxRequest => ({
  code,
  language: 'typescript',
  functionName: 'sum',
  tests: p.tests,
  compare: 'deep',
  ...over,
});

describe('error line numbers', () => {
  it('points runtime errors at the line in the editor', () => {
    const code = 'function sum(a, b) {\n  const x = null;\n  return x.y + a + b;\n}';
    const r = harness(code, 'sum', p.tests, 'deep');
    expect(r.results[0].error).toEqual({
      message: expect.stringMatching(/null/),
      line: 3,
    });
  });

  it('keeps lines after TypeScript types are removed', () => {
    const ts =
      'type Pair = [number, number];\nfunction sum(a: number, b: number): number {\n  const p: Pair = [a, b];\n  throw new Error("bad " + p[0]);\n}';
    const prepared = prepareCode(ts, 'typescript');
    if ('error' in prepared) throw new Error('should compile');
    expect(harness(prepared.code, 'sum', p.tests, 'deep').results[0].error).toEqual({
      message: 'bad 1',
      line: 4,
    });
  });

  it('reports syntax errors with their line, in both languages', () => {
    expect(prepareCode('function sum(a, b) {\n  return a +;\n}', 'javascript')).toEqual({
      error: { message: 'Unexpected token', line: 2 },
    });
    expect(prepareCode('function sum(a: number {\n}', 'typescript')).toMatchObject({
      error: { line: 1 },
    });
  });

  it('formats errors with and without a line', () => {
    expect(formatError({ message: 'x is not defined', line: 3 })).toBe(
      'Line 3: x is not defined'
    );
    expect(formatError({ message: 'Define a function named sum.' })).toBe(
      'Define a function named sum.'
    );
  });
});

describe('executeJob', () => {
  afterEach(() => jest.useRealTimers());

  it('runs the code in a worker and terminates it', async () => {
    const worker = fakeWorker();
    const r = await executeJob(
      request('function sum(a: number, b: number) { return a + b; }'),
      () => worker
    );
    expect(r.ok).toBe(true);
    expect(r.results).toHaveLength(2);
    expect(worker.terminated).toBe(true);
  });

  it('returns compile errors without starting a worker', async () => {
    const create = jest.fn(() => fakeWorker());
    const r = await executeJob(request('function sum( {'), create);
    expect(r.error).toMatchObject({ kind: 'compile', line: 1 });
    expect(create).not.toHaveBeenCalled();
  });

  it('treats a missing function as a compile error', async () => {
    const r = await executeJob(request('const total = 1;'), () => fakeWorker());
    expect(r.error).toMatchObject({ kind: 'compile', message: expect.stringMatching(/sum/) });
  });

  it('stops an infinite loop at the time limit', async () => {
    jest.useFakeTimers();
    const worker = fakeWorker('hang');
    const pending = executeJob(request('function sum() { while (true) {} }'), () => worker);
    jest.advanceTimersByTime(RUN_TIMEOUT_MS);
    const r = await pending;
    expect(r.error).toMatchObject({ kind: 'timeout' });
    expect(r.error?.message).toMatch(/3 s/);
    expect(worker.terminated).toBe(true);
  });

  it('reports a crashed worker', async () => {
    const r = await executeJob(request('function sum() { return 1; }'), () =>
      fakeWorker('crash')
    );
    expect(r.error).toMatchObject({ kind: 'runtime', message: 'Out of memory' });
  });
});

describe('runner bridge', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const runRequest = (includeHidden: boolean) => ({
    code: 'function sum(a, b) { return a + b; }',
    language: 'javascript' as const,
    problem: p,
    includeHidden,
  });

  it('sends only the tests to run', () => {
    expect(toSandboxRequest(runRequest(false)).tests).toHaveLength(1);
    expect(toSandboxRequest(runRequest(true)).tests).toHaveLength(2);
  });

  it('queues runs until the sandbox is ready, then resolves by id', async () => {
    const send = jest.fn();
    const bridge = createRunnerBridge(send);
    const first = bridge.run(runRequest(false));
    expect(send).not.toHaveBeenCalled();

    bridge.setReady();
    expect(send).toHaveBeenCalledWith('run-1', expect.objectContaining({ functionName: 'sum' }));

    const second = bridge.run(runRequest(true));
    expect(send).toHaveBeenLastCalledWith('run-2', expect.anything());

    const ok = { ok: true, results: [], durationMs: 5 };
    bridge.resolve('run-2', ok);
    bridge.resolve('run-1', { ...ok, durationMs: 9 });
    await expect(second).resolves.toBe(ok);
    await expect(first).resolves.toMatchObject({ durationMs: 9 });
  });

  it('gives up, without blaming the code, when no result comes back', async () => {
    const bridge = createRunnerBridge(jest.fn());
    bridge.setReady();
    const pending = bridge.run(runRequest(false));
    jest.advanceTimersByTime(RUN_TIMEOUT_MS + BRIDGE_GRACE_MS);
    await expect(pending).resolves.toMatchObject({
      error: { kind: 'runtime', message: expect.stringMatching(/didn't answer/) },
    });
    // A late answer is ignored.
    bridge.resolve('run-1', { ok: true, results: [], durationMs: 1 });
  });

  it('gives up if the sandbox never loads', async () => {
    const bridge = createRunnerBridge(jest.fn());
    const pending = bridge.run(runRequest(false));
    jest.advanceTimersByTime(RUN_TIMEOUT_MS + BRIDGE_GRACE_MS + STARTUP_MS);
    await expect(pending).resolves.toMatchObject({
      error: { kind: 'runtime', message: expect.stringMatching(/didn't start/) },
    });
  });

  it('settles pending runs on dispose', async () => {
    const bridge = createRunnerBridge(jest.fn());
    const pending = bridge.run(runRequest(false));
    bridge.dispose();
    await expect(pending).resolves.toMatchObject({ ok: false });
  });
});

describe('coding progress', () => {
  const opts = { totalHints: 2, at: NOW };

  it('scores a first-try solve once', () => {
    expect(applyCodingEvent(undefined, { type: 'submit', passed: true }, opts)).toEqual({
      patch: { solved: true, solvedAt: NOW },
      signal: { score: 1 },
    });
    const solved = { solved: true, failedSubmits: 0, hintsUsed: 0, viewedSolution: false };
    expect(applyCodingEvent(solved, { type: 'submit', passed: true }, opts)).toEqual({ patch: {} });
    expect(applyCodingEvent(solved, { type: 'submit', passed: false }, opts)).toEqual({ patch: {} });
  });

  it('counts failed submits and gives partial credit after them', () => {
    const failed = applyCodingEvent(undefined, { type: 'submit', passed: false }, opts);
    expect(failed).toEqual({ patch: { failedSubmits: 1 } });
    const prev = { solved: false, failedSubmits: 1, hintsUsed: 0, viewedSolution: false };
    expect(applyCodingEvent(prev, { type: 'submit', passed: true }, opts).signal).toEqual({
      score: 0.5,
    });
  });

  it('caps hints and counts using every hint as a miss', () => {
    const prev = { solved: false, failedSubmits: 0, hintsUsed: 2, viewedSolution: false };
    expect(applyCodingEvent(prev, { type: 'hint' }, opts).patch).toEqual({ hintsUsed: 2 });
    expect(applyCodingEvent(prev, { type: 'submit', passed: true }, opts).signal).toEqual({
      score: 0,
    });
  });

  it('scores revealing the solution before solving as a miss, once', () => {
    expect(applyCodingEvent(undefined, { type: 'reveal' }, opts)).toEqual({
      patch: { viewedSolution: true },
      signal: { score: 0 },
    });
    const viewed = { solved: false, failedSubmits: 0, hintsUsed: 0, viewedSolution: true };
    expect(applyCodingEvent(viewed, { type: 'reveal' }, opts)).toEqual({ patch: {} });
    expect(applyCodingEvent(viewed, { type: 'submit', passed: true }, opts)).toEqual({
      patch: { solved: true, solvedAt: NOW },
      signal: undefined,
    });
  });

  it('reveals after solving without scoring again', () => {
    const solved = { solved: true, failedSubmits: 0, hintsUsed: 0, viewedSolution: false };
    expect(applyCodingEvent(solved, { type: 'reveal' }, opts)).toEqual({
      patch: { viewedSolution: true },
      signal: undefined,
    });
  });

  it('saves the record and the attempt to progress', () => {
    useProgress.getState().reset();
    recordCodingEvent(p, { type: 'hint' }, NOW);
    recordCodingEvent(p, { type: 'submit', passed: false }, NOW);
    recordCodingEvent(p, { type: 'submit', passed: true }, NOW);
    const s = useProgress.getState();
    expect(s.coding.sum).toMatchObject({ solved: true, hintsUsed: 1, failedSubmits: 1 });
    expect(s.attempts.sum).toMatchObject({ seen: 1, lastScore: 0.5 });
  });
});

describe('result formatting', () => {
  it('formats values and arguments like code', () => {
    expect(formatArgs([[1, 2], 'a', null, undefined])).toBe('[1,2], "a", null, undefined');
    expect(formatValue({ a: 1 })).toBe('{"a":1}');
    expect(passSummary(1, 1)).toBe('1 of 1 test passed');
    expect(passSummary(2, 3)).toBe('2 of 3 tests passed');
  });
});

describe('runner bridge connection', () => {
  it('waits for both a connection and the ready signal', async () => {
    const bridge = createRunnerBridge();
    const pending = bridge.run({
      code: 'function sum(a, b) { return a + b; }',
      language: 'javascript',
      problem: p,
      includeHidden: false,
    });
    bridge.setReady();
    const send = jest.fn();
    bridge.connect(send);
    expect(send).toHaveBeenCalledWith('run-1', expect.anything());
    bridge.resolve('run-1', { ok: true, results: [], durationMs: 1 });
    await expect(pending).resolves.toMatchObject({ ok: true });
  });
});
