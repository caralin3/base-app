import type { CodeLanguage } from '@/lib/progress/types';

import {
  type CodeRunner,
  errorResult,
  RUN_TIMEOUT_MS,
  type RunRequest,
  type RunResult,
} from './runner';
import { type SandboxRequest, toSandboxRequest } from './sandbox-job';

/** Extra time for the round trip to the WebView. */
export const BRIDGE_GRACE_MS = 2000;
/** How long a run may wait for the WebView to load. */
export const STARTUP_MS = 10_000;

type Send = (id: string, request: SandboxRequest) => void;

export type RunnerBridge = CodeRunner & {
  /** Sets (or clears) how requests reach the sandbox. */
  connect: (send: Send | undefined) => void;
  /** The sandbox has loaded: send anything waiting. */
  setReady: () => void;
  /** A result from the sandbox. */
  resolve: (id: string, result: RunResult) => void;
  /** Settles every pending run; call on unmount. */
  dispose: () => void;
};

const notStarted = () =>
  errorResult(
    'runtime',
    {
      message:
        "The code runner didn't start. Close the problem and open it again.",
    },
    0
  );

/** The sandbox took the run but no answer came back. */
const noAnswer = () =>
  errorResult(
    'runtime',
    { message: "The code runner didn't answer. Try running again." },
    0
  );

/**
 * The app side of the sandbox: gives each run an id, queues runs until the
 * WebView is ready, and resolves each promise when its result comes back.
 * If no result arrives in time, the run resolves with an error, so a screen
 * awaiting `run` never hangs. (Infinite loops are stopped in the sandbox
 * itself and come back as a timeout result.)
 */
export const createRunnerBridge = (
  initialSend?: Send,
  { timeoutMs = RUN_TIMEOUT_MS } = {}
): RunnerBridge => {
  let send = initialSend;
  let ready = false;
  let seq = 0;
  const queue: string[] = [];
  const pending = new Map<
    string,
    {
      request: SandboxRequest;
      resolve: (result: RunResult) => void;
      timer: ReturnType<typeof setTimeout>;
    }
  >();

  const settle = (id: string, result: RunResult) => {
    const entry = pending.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pending.delete(id);
    entry.resolve(result);
  };

  const flush = () => {
    while (ready && send && queue.length) {
      const id = queue.shift()!;
      const entry = pending.get(id);
      if (entry) send(id, entry.request);
    }
  };

  return {
    languages: ['javascript', 'typescript'] satisfies CodeLanguage[],

    run: (request: RunRequest) =>
      new Promise<RunResult>((resolve) => {
        seq += 1;
        const id = `run-${seq}`;
        const wasReady = ready;
        const timer = setTimeout(
          () => settle(id, wasReady || ready ? noAnswer() : notStarted()),
          timeoutMs + BRIDGE_GRACE_MS + (wasReady ? 0 : STARTUP_MS)
        );
        pending.set(id, { request: toSandboxRequest(request), resolve, timer });
        queue.push(id);
        flush();
      }),

    connect: (next) => {
      send = next;
      flush();
    },

    setReady: () => {
      ready = true;
      flush();
    },

    resolve: settle,

    dispose: () => {
      for (const id of [...pending.keys()]) settle(id, notStarted());
      queue.length = 0;
    },
  };
};
