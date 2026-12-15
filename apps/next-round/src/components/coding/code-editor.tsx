'use dom';

import { javascript } from '@codemirror/lang-javascript';
import {
  HighlightStyle,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import { Compartment, EditorState, type Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { basicSetup } from 'codemirror';
import {
  type DOMImperativeFactory,
  type DOMProps,
  useDOMImperativeHandle,
} from 'expo/dom';
import { type Ref, useEffect, useRef, useState } from 'react';

export type EditorColors = {
  background: string;
  surface: string;
  foreground: string;
  muted: string;
  border: string;
  primary: string;
  primarySoft: string;
};

export type CodeEditorHandle = {
  /** Types `text` at the cursor, for the native symbol keys. */
  insert(text: string): void;
  /** Closes the keyboard. */
  blur(): void;
};

type Props = {
  ref?: Ref<CodeEditorHandle>;
  /** Read on mount only; remount (change `key`) to load other code. */
  initialValue: string;
  /** Read on mount only. */
  typescript: boolean;
  colors: EditorColors;
  dark: boolean;
  readOnly?: boolean;
  onChange: (code: string) => Promise<void>;
  dom?: DOMProps;
};

const SYNTAX = {
  light: {
    keyword: '#7C3AED',
    string: '#047857',
    number: '#B45309',
    comment: '#64748B',
    fn: '#1D4ED8',
    type: '#0E7490',
  },
  dark: {
    keyword: '#C4B5FD',
    string: '#86EFAC',
    number: '#FCD34D',
    comment: '#94A3B8',
    fn: '#93C5FD',
    type: '#67E8F9',
  },
};

const MONO = 'ui-monospace, Menlo, "Roboto Mono", "Droid Sans Mono", monospace';

const themeFor = (c: EditorColors, dark: boolean): Extension => {
  const s = dark ? SYNTAX.dark : SYNTAX.light;
  return [
    EditorView.theme(
      {
        '&': {
          height: '100%',
          backgroundColor: c.background,
          color: c.foreground,
          fontSize: '14px',
        },
        '&.cm-focused': { outline: 'none' },
        '.cm-scroller': { fontFamily: MONO, lineHeight: '1.55' },
        '.cm-content': { caretColor: c.primary, paddingBottom: '48px' },
        '.cm-cursor, .cm-dropCursor': {
          borderLeftColor: c.primary,
          borderLeftWidth: '2px',
        },
        '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground':
          { backgroundColor: c.primarySoft },
        '.cm-gutters': {
          backgroundColor: c.surface,
          color: c.muted,
          border: 'none',
          borderRight: `1px solid ${c.border}`,
        },
        '.cm-activeLine': { backgroundColor: 'transparent' },
        '.cm-activeLineGutter': {
          backgroundColor: c.primarySoft,
          color: c.foreground,
        },
        // Folding isn't useful on short solutions and costs width on phones.
        '.cm-foldGutter': { display: 'none' },
        '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
          backgroundColor: c.primarySoft,
          outline: `1px solid ${c.primary}`,
        },
        '.cm-tooltip': {
          backgroundColor: c.surface,
          color: c.foreground,
          border: `1px solid ${c.border}`,
        },
        '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
          backgroundColor: c.primarySoft,
          color: c.foreground,
        },
      },
      { dark }
    ),
    syntaxHighlighting(
      HighlightStyle.define([
        {
          tag: [t.keyword, t.controlKeyword, t.moduleKeyword],
          color: s.keyword,
        },
        { tag: [t.string, t.special(t.string), t.regexp], color: s.string },
        { tag: [t.number, t.bool, t.null], color: s.number },
        {
          tag: [t.comment, t.lineComment, t.blockComment],
          color: s.comment,
          fontStyle: 'italic',
        },
        {
          tag: [t.function(t.variableName), t.function(t.propertyName)],
          color: s.fn,
        },
        { tag: [t.typeName, t.className, t.namespace], color: s.type },
      ])
    ),
  ];
};

/** A CodeMirror 6 editor for JavaScript and TypeScript, in a WebView. */
export default function CodeEditor({
  ref,
  initialValue,
  typescript,
  colors,
  dark,
  readOnly = false,
  onChange,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const [initial] = useState(() => ({ initialValue, typescript }));
  const [slots] = useState(() => ({
    theme: new Compartment(),
    readOnly: new Compartment(),
  }));

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!host.current) return;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initial.initialValue,
        extensions: [
          basicSetup,
          javascript({ typescript: initial.typescript }),
          indentUnit.of('  '),
          EditorState.tabSize.of(2),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            autocorrect: 'off',
            autocapitalize: 'off',
            spellcheck: 'false',
          }),
          slots.theme.of([]),
          slots.readOnly.of([]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              void onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, [initial, slots]);

  useEffect(() => {
    view.current?.dispatch({
      effects: slots.theme.reconfigure(themeFor(colors, dark)),
    });
  }, [colors, dark, slots]);

  useEffect(() => {
    view.current?.dispatch({
      effects: slots.readOnly.reconfigure([
        EditorState.readOnly.of(readOnly),
        EditorView.editable.of(!readOnly),
      ]),
    });
  }, [readOnly, slots]);

  // The factory type only allows JSONValue parameters; ours are strings.
  useDOMImperativeHandle(
    ref as Ref<DOMImperativeFactory>,
    () =>
      ({
        insert(text: string) {
          const editor = view.current;
          if (!editor || editor.state.readOnly) return;
          editor.dispatch(editor.state.replaceSelection(text));
          editor.focus();
        },
        blur() {
          view.current?.contentDOM.blur();
        },
      }) as unknown as DOMImperativeFactory,
    []
  );

  return (
    <>
      <style>{'html, body, #root { height: 100%; margin: 0; }'}</style>
      <div ref={host} style={{ height: '100%', width: '100%' }} />
    </>
  );
}
