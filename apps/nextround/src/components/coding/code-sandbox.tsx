'use dom';

import {
  type DOMImperativeFactory,
  type DOMProps,
  useDOMImperativeHandle,
} from 'expo/dom';
import { type Ref, useEffect } from 'react';

import type { RunResult } from '@/lib/coding/runner';
import {
  executeJob,
  type SandboxRequest,
  WORKER_SOURCE,
  type WorkerLike,
} from '@/lib/coding/sandbox-job';

export type CodeSandboxHandle = {
  /** `request` is a JSON-encoded `SandboxRequest`. */
  run(id: string, request: string): void;
};

type Props = {
  ref?: Ref<CodeSandboxHandle>;
  onReady: () => Promise<void>;
  onResult: (id: string, result: RunResult) => Promise<void>;
  dom?: DOMProps;
};

let workerUrl: string | undefined;

/** Each run gets a fresh worker from one Blob URL. */
const createWorker = () => {
  workerUrl ??= URL.createObjectURL(
    new Blob([WORKER_SOURCE], { type: 'text/javascript' })
  );
  return new Worker(workerUrl) as unknown as WorkerLike;
};

/**
 * Runs code in a Web Worker inside a hidden WebView, away from the app's own
 * JavaScript. Mount it once per screen; `useCodeRunner` talks to it.
 */
export default function CodeSandbox({ ref, onReady, onResult }: Props) {
  // The factory type only allows JSONValue parameters; ours are strings.
  useDOMImperativeHandle(
    ref as Ref<DOMImperativeFactory>,
    () =>
      ({
        run(id: string, request: string) {
          const parsed = JSON.parse(request) as SandboxRequest;
          void executeJob(parsed, createWorker).then((result) =>
            onResult(id, result)
          );
        },
      }) as unknown as DOMImperativeFactory,
    [onResult]
  );

  useEffect(() => {
    void onReady();
  }, [onReady]);

  return null;
}
