import type { CodeLanguage } from '@/lib/progress/types';
import type { CodingProblem } from '@/lib/types/content';

import type { HarnessError, HarnessResult, TestResult } from './harness';

export type RunRequest = {
  code: string;
  language: CodeLanguage;
  problem: Pick<CodingProblem, 'functionName' | 'tests' | 'compare'>;
  /** Run hidden tests too (Submit). Run only uses the visible ones. */
  includeHidden: boolean;
};

export type RunErrorKind = 'compile' | 'timeout' | 'runtime';

export type RunResult = {
  ok: boolean;
  results: TestResult[];
  /** Compile error, missing function, or timeout. */
  error?: HarnessError & { kind: RunErrorKind };
  durationMs: number;
};

/**
 * Runs code against a problem's tests. v1 runs JS/TS on the device in a
 * sandboxed WebView; other languages can be added behind this interface
 * (for example Pyodide, or a hosted runner for Java and C++).
 */
export interface CodeRunner {
  languages: CodeLanguage[];
  run(request: RunRequest): Promise<RunResult>;
}

/** The tests a request should run. */
export const testsFor = (request: RunRequest) =>
  request.includeHidden
    ? request.problem.tests
    : request.problem.tests.filter((t) => !t.hidden);

export const RUN_TIMEOUT_MS = 3000;

/** What the sandbox posts to its worker: everything is plain JSON. */
export type SandboxJob = {
  code: string;
  functionName: string;
  tests: CodingProblem['tests'];
  compare: CodingProblem['compare'];
};

export const errorResult = (
  kind: RunErrorKind,
  error: HarnessError,
  durationMs: number
): RunResult => ({
  ok: false,
  results: [],
  error: { ...error, kind },
  durationMs,
});

export const timeoutResult = (durationMs = RUN_TIMEOUT_MS): RunResult =>
  errorResult(
    'timeout',
    {
      message: `Stopped after ${durationMs / 1000} s. Look for a loop that never ends.`,
    },
    durationMs
  );

/** Maps the harness's answer to a run result. */
export const toRunResult = (
  result: HarnessResult,
  durationMs: number
): RunResult =>
  result.error
    ? errorResult('compile', result.error, durationMs)
    : { ok: result.ok, results: result.results, durationMs };

/** "Line 3: x is not defined", or just the message when there's no line. */
export const formatError = (error: HarnessError) =>
  error.line ? `Line ${error.line}: ${error.message}` : error.message;
