import { transform } from 'sucrase';

/**
 * Strips TypeScript types so the harness can run the code. Modern syntax is
 * left alone: the WebView and Node both run it natively.
 */
export const transpileTs = (code: string) =>
  transform(code, {
    transforms: ['typescript'],
    disableESTransforms: true,
  }).code;
