import { transform } from 'sucrase';

import type { CodeLanguage } from '@/lib/progress/types';

import type { HarnessError } from './harness';

/**
 * Strips TypeScript types so the harness can run the code. Modern syntax is
 * left alone: the WebView and Node both run it natively. Line numbers are
 * preserved, so runtime errors point at the user's own lines.
 */
export const transpileTs = (code: string) =>
  transform(code, {
    transforms: ['typescript'],
    disableESTransforms: true,
  }).code;

export type PreparedCode = { code: string } | { error: HarnessError };

/**
 * Turns the editor's code into plain JavaScript for the harness. JavaScript
 * goes through the parser too: it reports syntax errors with a line number,
 * which `new Function` does not.
 */
export const prepareCode = (
  code: string,
  language: CodeLanguage
): PreparedCode => {
  try {
    return {
      code: transform(code, {
        transforms: language === 'typescript' ? ['typescript'] : [],
        disableESTransforms: true,
      }).code,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const loc = /\((\d+):\d+\)\s*$/.exec(message);
    return {
      error: {
        message: message.replace(/\s*\(\d+:\d+\)\s*$/, ''),
        line: loc ? Number(loc[1]) : undefined,
      },
    };
  }
};
