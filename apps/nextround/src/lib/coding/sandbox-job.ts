import type { CodeLanguage } from '@/lib/progress/types';
import type { CodingProblem } from '@/lib/types/content';

import { HARNESS_SOURCE, type HarnessResult } from './harness';
import {
  errorResult,
  RUN_TIMEOUT_MS,
  type RunRequest,
  type RunResult,
  type SandboxJob,
  testsFor,
  timeoutResult,
  toRunResult,
} from './runner';
import { prepareCode } from './transpile';

/** What the app sends to the sandbox: plain JSON, only the tests to run. */
export type SandboxRequest = {
  code: string;
  language: CodeLanguage;
  functionName: string;
  tests: CodingProblem['tests'];
  compare: CodingProblem['compare'];
};

export const toSandboxRequest = (request: RunRequest): SandboxRequest => ({
  code: request.code,
  language: request.language,
  functionName: request.problem.functionName,
  tests: testsFor(request),
  compare: request.problem.compare,
});

/** The Web Worker's script: the harness plus a message handler. */
export const WORKER_SOURCE = `${HARNESS_SOURCE}
self.onmessage = function (e) {
  var j = e.data;
  self.postMessage(__nextroundRun(j.code, j.functionName, j.tests, j.compare));
};
`;

/** The parts of a Web Worker the sandbox uses, so tests can fake one. */
export type WorkerLike = {
  postMessage: (job: SandboxJob) => void;
  terminate: () => void;
  onmessage: ((event: { data: HarnessResult }) => void) | null;
  onerror: ((event: { message?: string }) => void) | null;
};

/**
 * Runs one request: transpiles, then runs the harness in a fresh worker.
 * The worker is terminated after `timeoutMs`, which stops infinite loops
 * without freezing the page.
 */
export const executeJob = (
  request: SandboxRequest,
  createWorker: () => WorkerLike,
  { timeoutMs = RUN_TIMEOUT_MS, now = Date.now } = {}
): Promise<RunResult> =>
  new Promise((resolve) => {
    const start = now();
    const prepared = prepareCode(request.code, request.language);
    if ('error' in prepared) {
      resolve(errorResult('compile', prepared.error, 0));
      return;
    }

    let worker: WorkerLike;
    try {
      worker = createWorker();
    } catch {
      resolve(
        errorResult('runtime', { message: 'Could not start the runner.' }, 0)
      );
      return;
    }

    let done = false;
    const finish = (result: RunResult) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = setTimeout(() => finish(timeoutResult(timeoutMs)), timeoutMs);

    worker.onmessage = (event) =>
      finish(toRunResult(event.data, now() - start));
    worker.onerror = (event) =>
      finish(
        errorResult(
          'runtime',
          { message: event.message || 'The runner stopped unexpectedly.' },
          now() - start
        )
      );
    worker.postMessage({
      code: prepared.code,
      functionName: request.functionName,
      tests: request.tests,
      compare: request.compare,
    });
  });
