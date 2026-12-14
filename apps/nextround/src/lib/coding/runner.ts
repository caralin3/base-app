import type { CodeLanguage } from '@/lib/progress/types';
import type { CodingProblem } from '@/lib/types/content';

import type { HarnessError, TestResult } from './harness';

export type RunRequest = {
  code: string;
  language: CodeLanguage;
  problem: Pick<CodingProblem, 'functionName' | 'tests' | 'compare'>;
  /** Run hidden tests too (Submit). Run only uses the visible ones. */
  includeHidden: boolean;
};

export type RunResult = {
  ok: boolean;
  results: TestResult[];
  /** Compile error, missing function, or timeout. */
  error?: HarnessError & { kind: 'compile' | 'timeout' | 'runtime' };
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
