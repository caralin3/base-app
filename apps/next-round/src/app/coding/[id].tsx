import {
  Button,
  IconSymbol,
  Screen,
  ScrollView,
  Text,
  View,
} from '@base-app/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

import { LevelBadge, TopicBadge } from '@/components/badges';
import { Chip } from '@/components/chip';
import { ApproachForm, PlanReview } from '@/components/coding/approach-form';
import CodeEditor, {
  type CodeEditorHandle,
} from '@/components/coding/code-editor';
import { ComplexityDrill } from '@/components/coding/complexity-drill';
import { PatternDrill } from '@/components/coding/pattern-drill';
import { SymbolKeys } from '@/components/coding/symbol-keys';
import { TestResults } from '@/components/coding/test-results';
import { useCodeRunner } from '@/components/coding/use-code-runner';
import { KeyboardScroll } from '@/components/keyboard-scroll';
import { ConceptLinks } from '@/components/library/concept-links';
import { useItemActions } from '@/components/library/item-actions';
import { NoteField } from '@/components/library/note-field';
import { Blocks, CodeBlock, InlineText } from '@/components/rich-text';
import { SegmentedTabs } from '@/components/segmented-tabs';
import { recordCodingEvent } from '@/lib/coding/record-event';
import { type RunResult, testsFor } from '@/lib/coding/runner';
import { bundledContentRepository } from '@/lib/content/repository';
import type { CodeLanguage, CodingRecord } from '@/lib/progress/types';
import { useProgress } from '@/lib/progress/use-progress';
import type { CodingProblem, CodingTest } from '@/lib/types/content';
import { useNextRoundColors } from '@/theme/use-next-round-colors';

type Pane = 'problem' | 'code' | 'results';

type LastRun = { result: RunResult; tests: CodingTest[]; submitted: boolean };

const DRAFT_DELAY_MS = 500;

const LANGUAGES: { value: CodeLanguage; label: string }[] = [
  { value: 'typescript', label: 'TS' },
  { value: 'javascript', label: 'JS' },
];

const savedCode = (problem: CodingProblem, language: CodeLanguage) =>
  useProgress.getState().codingDrafts[problem.id]?.[language] ??
  problem.starter[language];

export default function ProblemScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = id ? bundledContentRepository.getById(id) : undefined;

  if (item?.kind !== 'coding') {
    return (
      <Screen headerProps={{ title: 'Coding' }}>
        <View className="gap-4 p-4">
          <Text variant="muted">This problem isn’t available.</Text>
          <Button label="Back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }
  return <Problem key={item.id} problem={item} />;
}

const Problem = ({ problem }: { problem: CodingProblem }) => {
  const actions = useItemActions(problem.id);
  const record = useProgress((s) => s.coding[problem.id]);
  const { runner, sandbox } = useCodeRunner();
  const [pane, setPane] = useState<Pane>('problem');
  const [running, setRunning] = useState<'run' | 'submit'>();
  const [lastRun, setLastRun] = useState<LastRun>();

  const passed = lastRun ? lastRun.result.results.filter((r) => r.passed) : [];
  const resultsLabel = running
    ? 'Results …'
    : lastRun && !lastRun.result.error
      ? `Results ${passed.length}/${lastRun.result.results.length}`
      : 'Results';

  const run = async (code: string, language: CodeLanguage, submit: boolean) => {
    setRunning(submit ? 'submit' : 'run');
    const request = { code, language, problem, includeHidden: submit };
    const result = await runner.run(request);
    setRunning(undefined);
    setLastRun({ result, tests: testsFor(request), submitted: submit });
    setPane('results');
    // A compile error or timeout isn't a judged submission.
    if (submit && !result.error) {
      recordCodingEvent(problem, { type: 'submit', passed: result.ok });
    }
  };

  return (
    <Screen
      headerProps={{
        title: problem.title,
        right: actions,
      }}
    >
      {sandbox}
      <SegmentedTabs
        value={pane}
        onChange={setPane}
        options={[
          { value: 'problem', label: 'Problem' },
          { value: 'code', label: 'Code' },
          { value: 'results', label: resultsLabel },
        ]}
      />
      {/* Every pane stays mounted, so the editor keeps its state. */}
      <View className={pane === 'problem' ? 'flex-1' : 'hidden'}>
        <ProblemPane problem={problem} record={record} />
      </View>
      <View className={pane === 'code' ? 'flex-1' : 'hidden'}>
        <CodePane
          problem={problem}
          running={running}
          onRun={(code, language) => run(code, language, false)}
          onSubmit={(code, language) => run(code, language, true)}
        />
      </View>
      <View className={pane === 'results' ? 'flex-1' : 'hidden'}>
        <ResultsPane
          problem={problem}
          lastRun={lastRun}
          running={!!running}
          solved={!!record?.solved}
          onSeeSolution={() => setPane('problem')}
          onEdit={() => setPane('code')}
        />
      </View>
    </Screen>
  );
};

const ProblemPane = ({
  problem,
  record,
}: {
  problem: CodingProblem;
  record?: CodingRecord;
}) => {
  const colors = useNextRoundColors();
  const hintsShown = record?.hintsUsed ?? 0;
  const solutionShown = !!record?.solved || !!record?.viewedSolution;

  const revealSolution = () =>
    Alert.alert(
      'Show the solution?',
      'This problem will count as a miss in your focus areas. You can still solve it afterwards.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Show solution',
          onPress: () => recordCodingEvent(problem, { type: 'reveal' }),
        },
      ]
    );

  return (
    <KeyboardScroll
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="gap-5 p-4 pb-10"
    >
      <View className="flex-row flex-wrap items-center gap-2">
        <TopicBadge topic={problem.topic} />
        <LevelBadge level={problem.level} />
        {record?.solved && (
          <View className="flex-row items-center gap-1">
            <IconSymbol
              name="checkmark.circle.fill"
              color={colors.success}
              size={16}
            />
            <Text size="xs" weight="semibold" style={{ color: colors.success }}>
              Solved
            </Text>
          </View>
        )}
      </View>

      <Blocks blocks={problem.description} />

      <View className="gap-3">
        <Text weight="bold">Examples</Text>
        {problem.examples.map((ex, i) => (
          <View
            key={i}
            className="gap-1 rounded-2xl bg-surface p-3 dark:bg-surface-dark"
          >
            <InlineText text={`Input: \`${ex.input}\``} />
            <InlineText text={`Output: \`${ex.output}\``} />
            {!!ex.explanation && (
              <InlineText variant="muted" text={ex.explanation} />
            )}
          </View>
        ))}
      </View>

      {problem.constraints.length > 0 && (
        <View className="gap-1">
          <Text weight="bold">Constraints</Text>
          {problem.constraints.map((c) => (
            <InlineText key={c} variant="muted" text={`• ${c}`} />
          ))}
        </View>
      )}

      <PatternDrill problem={problem} />

      <View className="gap-2">
        <Text weight="bold">Hints</Text>
        {problem.hints.slice(0, hintsShown).map((hint, i) => (
          <View
            key={i}
            className="bg-warning-soft dark:bg-warning-soft-dark flex-row gap-2 rounded-2xl p-3"
          >
            <IconSymbol name="lightbulb" color={colors.warning} size={20} />
            <InlineText className="flex-1" text={hint} />
          </View>
        ))}
        {hintsShown < problem.hints.length ? (
          <Button
            variant="outline"
            size="sm"
            fullWidth={false}
            label={`Show hint ${hintsShown + 1} of ${problem.hints.length}`}
            onPress={() => recordCodingEvent(problem, { type: 'hint' })}
          />
        ) : (
          <Text size="sm" variant="muted">
            That’s every hint.
          </Text>
        )}
      </View>

      {solutionShown ? (
        <View className="gap-3">
          <Text weight="bold">Solution</Text>
          {!!record?.plan && <PlanReview plan={record.plan} />}
          {!!record?.plan && (
            <Text size="xs" weight="semibold" variant="muted">
              Reference approach
            </Text>
          )}
          <InlineText text={problem.solution.approach} />
          <CodeBlock code={problem.solution.typescript.trimEnd()} />
          <InlineText text={problem.solution.explanation} />
          <View className="flex-row gap-4">
            <InlineText text={`Time: \`${problem.solution.time}\``} />
            <InlineText text={`Space: \`${problem.solution.space}\``} />
          </View>
        </View>
      ) : (
        <Button
          variant="ghost"
          label="Show solution"
          onPress={revealSolution}
        />
      )}

      <ConceptLinks item={problem} />
      <NoteField itemId={problem.id} />
    </KeyboardScroll>
  );
};

const CodePane = ({
  problem,
  running,
  onRun,
  onSubmit,
}: {
  problem: CodingProblem;
  running?: 'run' | 'submit';
  onRun: (code: string, language: CodeLanguage) => void;
  onSubmit: (code: string, language: CodeLanguage) => void;
}) => {
  const colors = useNextRoundColors();
  const { colorScheme } = useColorScheme();
  const saveDraft = useProgress((s) => s.saveDraft);
  const updatePrefs = useProgress((s) => s.updatePrefs);
  const updateCoding = useProgress((s) => s.updateCoding);
  const plan = useProgress((s) => s.coding[problem.id]?.plan);
  const editor = useRef<CodeEditorHandle>(null);
  // Interview mode locks the editor until there's a plan.
  const [interview, setInterview] = useState(
    () => useProgress.getState().prefs.approachFirstDefault
  );
  const locked = interview && !plan;
  const [language, setLanguage] = useState(
    () => useProgress.getState().prefs.language
  );
  const [initialCode, setInitialCode] = useState(() =>
    savedCode(problem, language)
  );
  // Remounts the editor after a language switch or reset.
  const [editorKey, setEditorKey] = useState(0);
  const code = useRef(initialCode);
  const pendingSave = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flushDraft = () => {
    if (!pendingSave.current) return;
    clearTimeout(pendingSave.current);
    pendingSave.current = undefined;
    saveDraft(problem.id, language, code.current);
  };

  // Saves the last keystrokes when leaving the screen.
  const flushRef = useRef(flushDraft);
  useEffect(() => {
    flushRef.current = flushDraft;
  });
  useEffect(() => () => flushRef.current(), []);

  const onChange = async (next: string) => {
    code.current = next;
    clearTimeout(pendingSave.current);
    pendingSave.current = setTimeout(() => {
      pendingSave.current = undefined;
      saveDraft(problem.id, language, next);
    }, DRAFT_DELAY_MS);
  };

  const load = (nextLanguage: CodeLanguage, nextCode: string) => {
    code.current = nextCode;
    setLanguage(nextLanguage);
    setInitialCode(nextCode);
    setEditorKey((k) => k + 1);
  };

  const switchLanguage = (next: CodeLanguage) => {
    if (next === language) return;
    flushDraft();
    updatePrefs({ language: next });
    load(next, savedCode(problem, next));
  };

  const reset = () =>
    Alert.alert(
      'Reset your code?',
      'This replaces your code with the starter code.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            clearTimeout(pendingSave.current);
            pendingSave.current = undefined;
            saveDraft(problem.id, language, problem.starter[language]);
            load(language, problem.starter[language]);
          },
        },
      ]
    );

  const start = (submit: boolean) => {
    flushDraft();
    editor.current?.blur();
    (submit ? onSubmit : onRun)(code.current, language);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <View className="flex-row items-center gap-2 px-4 pb-2">
        {LANGUAGES.map((l) => (
          <Chip
            key={l.value}
            label={l.label}
            selected={language === l.value}
            onPress={() => switchLanguage(l.value)}
          />
        ))}
        <Chip
          label="Interview mode"
          selected={interview}
          onPress={() => setInterview(!interview)}
        />
        <View className="flex-1" />
        {!locked && (
          <Button
            variant="link"
            size="sm"
            fullWidth={false}
            label="Reset"
            onPress={reset}
          />
        )}
      </View>
      {locked ? (
        <View className="flex-1 border-t border-border dark:border-border-dark">
          <ApproachForm
            onStart={(next) => updateCoding(problem.id, { plan: next })}
          />
        </View>
      ) : (
        <CodeArea
          editorRef={editor}
          editorKey={`${language}-${editorKey}`}
          initialCode={initialCode}
          language={language}
          colors={colors}
          dark={colorScheme === 'dark'}
          running={running}
          onChange={onChange}
          onStart={start}
        />
      )}
    </KeyboardAvoidingView>
  );
};

/** The editor, its symbol keys, and Run / Submit. */
const CodeArea = ({
  editorRef: editor,
  editorKey,
  initialCode,
  language,
  colors,
  dark,
  running,
  onChange,
  onStart: start,
}: {
  editorRef: React.RefObject<CodeEditorHandle | null>;
  editorKey: string;
  initialCode: string;
  language: CodeLanguage;
  colors: ReturnType<typeof useNextRoundColors>;
  dark: boolean;
  running?: 'run' | 'submit';
  onChange: (code: string) => Promise<void>;
  onStart: (submit: boolean) => void;
}) => {
  return (
    <>
      <View className="flex-1 border-t border-border dark:border-border-dark">
        <CodeEditor
          key={editorKey}
          ref={editor}
          initialValue={initialCode}
          typescript={language === 'typescript'}
          colors={colors}
          dark={dark}
          onChange={onChange}
          dom={{ style: { flex: 1, backgroundColor: colors.background } }}
        />
      </View>
      <SymbolKeys
        onKey={(text) => editor.current?.insert(text)}
        onDismiss={() => editor.current?.blur()}
      />
      <View className="flex-row gap-3 p-3">
        <View className="flex-1">
          <Button
            variant="outline"
            label="Run"
            loading={running === 'run'}
            disabled={!!running}
            onPress={() => start(false)}
          />
        </View>
        <View className="flex-1">
          <Button
            label="Submit"
            loading={running === 'submit'}
            disabled={!!running}
            onPress={() => start(true)}
          />
        </View>
      </View>
    </>
  );
};

const ResultsPane = ({
  problem,
  lastRun,
  running,
  solved,
  onSeeSolution,
  onEdit,
}: {
  problem: CodingProblem;
  lastRun?: LastRun;
  running: boolean;
  solved: boolean;
  onSeeSolution: () => void;
  onEdit: () => void;
}) => {
  const colors = useNextRoundColors();

  if (running) {
    return (
      <View className="flex-1 items-center justify-center gap-3">
        <ActivityIndicator color={colors.primary} />
        <Text variant="muted">Running tests…</Text>
      </View>
    );
  }

  if (!lastRun) {
    return (
      <View className="gap-4 p-4">
        <Text variant="muted">
          Run your code to check it against the examples. Submit runs the hidden
          tests too.
        </Text>
        <Button variant="outline" label="Go to code" onPress={onEdit} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerClassName="gap-4 p-4 pb-10">
      <TestResults
        run={lastRun.result}
        tests={lastRun.tests}
        submitted={lastRun.submitted}
      />
      {lastRun.submitted && lastRun.result.ok && (
        <ComplexityDrill problem={problem} />
      )}
      {lastRun.submitted && lastRun.result.ok && solved ? (
        <Button label="See the reference solution" onPress={onSeeSolution} />
      ) : (
        <Button variant="outline" label="Back to code" onPress={onEdit} />
      )}
    </ScrollView>
  );
};
