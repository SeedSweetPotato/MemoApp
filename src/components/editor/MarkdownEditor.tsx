import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';

type Props = {
  value: string;
  onChange: (next: string) => void;
  onSaveShortcut?: () => void;
};

export function MarkdownEditor({ value, onChange, onSaveShortcut }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onSaveRef = useRef(onSaveShortcut);
  const themeCompartment = useRef(new Compartment());

  onChangeRef.current = onChange;
  onSaveRef.current = onSaveShortcut;

  useEffect(() => {
    if (!hostRef.current) return;

    const isDark =
      typeof document !== 'undefined' &&
      (document.documentElement.classList.contains('dark') ||
        window.matchMedia?.('(prefers-color-scheme: dark)').matches);

    const editorTheme = EditorView.theme(
      {
        '&': {
          height: '100%',
          fontSize: '16px',
          backgroundColor: 'transparent',
          color: 'inherit',
        },
        '.cm-content': { padding: '16px 0' },
        '.cm-gutters': {
          backgroundColor: 'transparent',
          color: 'hsl(var(--muted-foreground))',
          border: 'none',
        },
        '&.cm-focused': { outline: 'none' },
        '.cm-activeLine': {
          backgroundColor: isDark
            ? 'rgba(255,255,255,0.03)'
            : 'rgba(0,0,0,0.03)',
        },
        '.cm-activeLineGutter': { backgroundColor: 'transparent' },
        '.cm-line': { padding: '0 16px' },
      },
      { dark: isDark },
    );

    const updateListener = EditorView.updateListener.of((u) => {
      if (u.docChanged) {
        onChangeRef.current(u.state.doc.toString());
      }
    });

    const saveKeymap = keymap.of([
      {
        key: 'Mod-s',
        preventDefault: true,
        run: () => {
          onSaveRef.current?.();
          return true;
        },
      },
      {
        key: 'Mod-b',
        preventDefault: true,
        run: (view) => wrapAround(view, '**'),
      },
      {
        key: 'Mod-i',
        preventDefault: true,
        run: (view) => wrapAround(view, '*'),
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        history(),
        lineNumbers(),
        highlightActiveLine(),
        markdown(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        saveKeymap,
        EditorView.lineWrapping,
        themeCompartment.current.of(editorTheme),
        updateListener,
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // 마운트 시 1회만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 외부 value 변경 동기화 (다른 기기 sync 등)
  useEffect(() => {
    const v = viewRef.current;
    if (!v) return;
    const cur = v.state.doc.toString();
    if (value !== cur) {
      v.dispatch({
        changes: { from: 0, to: cur.length, insert: value },
      });
    }
  }, [value]);

  return <div ref={hostRef} className="cm-host" />;
}

function wrapAround(view: EditorView, marker: string) {
  const { state } = view;
  const sel = state.selection.main;
  const text = state.sliceDoc(sel.from, sel.to);
  const insert = `${marker}${text || ''}${marker}`;
  view.dispatch({
    changes: { from: sel.from, to: sel.to, insert },
    selection: text
      ? { anchor: sel.from + marker.length, head: sel.from + marker.length + text.length }
      : { anchor: sel.from + marker.length },
  });
  return true;
}
