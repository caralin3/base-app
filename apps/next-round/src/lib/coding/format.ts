/** A test value as code-like text: strings quoted, `undefined` spelled out. */
export const formatValue = (value: unknown): string => {
  if (value === undefined) return 'undefined';
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};

/** A test's arguments, as they'd appear in a call. */
export const formatArgs = (args: unknown[]) => args.map(formatValue).join(', ');

/** "2 of 3 tests passed". */
export const passSummary = (passed: number, total: number) =>
  `${passed} of ${total} ${total === 1 ? 'test' : 'tests'} passed`;
