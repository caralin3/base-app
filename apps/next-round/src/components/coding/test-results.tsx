import { IconSymbol, Text, View } from '@base-app/ui';
import { Platform } from 'react-native';

import { formatArgs, formatValue, passSummary } from '@/lib/coding/format';
import type { TestResult } from '@/lib/coding/harness';
import { formatError, type RunResult } from '@/lib/coding/runner';
import type { CodingTest } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

const ERROR_TITLES = {
  compile: "Your code didn't run",
  timeout: 'Time limit reached',
  runtime: 'The runner stopped',
};

const Mono = ({ children }: { children: string }) => (
  <Text size="sm" selectable style={{ fontFamily: MONO }}>
    {children}
  </Text>
);

const Field = ({ label, value }: { label: string; value: string }) => (
  <View className="gap-0.5">
    <Text size="xs" weight="semibold" variant="muted">
      {label}
    </Text>
    <Mono>{value}</Mono>
  </View>
);

const TestCard = ({
  result,
  test,
}: {
  result: TestResult;
  /** The test's inputs; shown for visible tests only. */
  test?: CodingTest;
}) => {
  const colors = useNextRoundColors();
  const title = `${result.hidden ? 'Hidden test' : 'Test'} ${result.index + 1}`;
  return (
    <View
      accessibilityLabel={`${title}: ${result.passed ? 'passed' : 'failed'}`}
      className="gap-2 rounded-2xl border border-border p-3 dark:border-border-dark"
    >
      <View className="flex-row items-center gap-2">
        <IconSymbol
          name={result.passed ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
          color={result.passed ? colors.success : colors.danger}
          size={20}
        />
        <Text weight="semibold" className="flex-1">
          {title}
        </Text>
        <Text size="xs" variant="muted">
          {result.ms} ms
        </Text>
      </View>
      {!result.hidden && test && (
        <>
          <Field label="Input" value={formatArgs(test.args)} />
          <Field label="Expected" value={formatValue(result.expected)} />
          {!result.error && (
            <Field label="Your output" value={formatValue(result.actual)} />
          )}
        </>
      )}
      {!!result.error && (
        <Text size="sm" style={{ color: colors.danger }}>
          {formatError(result.error)}
        </Text>
      )}
      {result.logs.length > 0 && (
        <View className="gap-0.5 rounded-xl bg-surface p-2 dark:bg-surface-dark">
          <Text size="xs" weight="semibold" variant="muted">
            Console
          </Text>
          <Mono>{result.logs.join('\n')}</Mono>
        </View>
      )}
    </View>
  );
};

/** The outcome of a Run or Submit, test by test. */
export const TestResults = ({
  run,
  tests,
  submitted,
}: {
  run: RunResult;
  /** The tests that ran, in order, so visible inputs can be shown. */
  tests: CodingTest[];
  submitted: boolean;
}) => {
  const colors = useNextRoundColors();

  if (run.error) {
    return (
      <View className="bg-danger-soft dark:bg-danger-soft-dark gap-1 rounded-2xl p-4">
        <Text weight="bold">{ERROR_TITLES[run.error.kind]}</Text>
        <Mono>{formatError(run.error)}</Mono>
      </View>
    );
  }

  const passed = run.results.filter((r) => r.passed).length;
  const accepted = submitted && run.ok;

  return (
    <View className="gap-3">
      <View
        className={`flex-row items-center gap-2 rounded-2xl p-4 ${
          run.ok
            ? 'bg-success-soft dark:bg-success-soft-dark'
            : 'bg-danger-soft dark:bg-danger-soft-dark'
        }`}
      >
        <IconSymbol
          name={run.ok ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
          color={run.ok ? colors.success : colors.danger}
          size={24}
        />
        <View className="flex-1">
          <Text weight="bold">
            {accepted ? 'Accepted' : passSummary(passed, run.results.length)}
          </Text>
          <Text size="sm" variant="muted">
            {accepted
              ? `All ${run.results.length} tests passed, including hidden ones.`
              : submitted
                ? 'Submitted against every test, including hidden ones.'
                : 'Ran the example tests. Submit to run the hidden ones too.'}
          </Text>
        </View>
      </View>
      {run.results.map((r) => (
        <TestCard key={r.index} result={r} test={tests[r.index]} />
      ))}
    </View>
  );
};
