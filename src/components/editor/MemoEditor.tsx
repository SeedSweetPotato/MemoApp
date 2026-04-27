import { useEffect, useState } from 'react';
import { MarkdownEditor } from './MarkdownEditor';
import { MarkdownPreview } from './MarkdownPreview';
import { EditorToolbar, EditorMode } from './EditorToolbar';
import { useDebouncedSave } from '@/hooks/useDebouncedSave';
import { saveFileContent } from '@/lib/db/files';
import { useIsMobile } from '@/hooks/useMediaQuery';
import type { FileRecord, MemoContent } from '@/types/file';
import { isMemoContent } from '@/types/file';

type Props = {
  file: FileRecord;
};

export function MemoEditor({ file }: Props) {
  const isMobile = useIsMobile();
  const [mode, setMode] = useState<EditorMode>(isMobile ? 'edit' : 'split');
  const initial = isMemoContent(file.content) ? file.content.markdown : '';
  const [text, setText] = useState(initial);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // 파일 단위로 컴포넌트가 key={file.id} 로 마운트되므로 초깃값은 useState 가 이미 잡음.
  // Realtime 으로 외부에서 들어온 file.content 변경은 편집 중 덮어쓰기 방지를 위해 자동 sync 하지 않음.
  // (다른 파일을 선택했다가 돌아오면 새 마운트로 최신값 반영)

  // 모드 자동 보정 (모바일에서 split 잠금)
  useEffect(() => {
    if (isMobile && mode === 'split') setMode('edit');
  }, [isMobile, mode]);

  const { flushNow } = useDebouncedSave(
    text,
    async (val) => {
      if (val === initial && savedAt) return;
      setSaving(true);
      try {
        const content: MemoContent = { markdown: val };
        await saveFileContent(file.id, content);
        setSavedAt(Date.now());
      } finally {
        setSaving(false);
      }
    },
    1500,
  );

  // Cmd/Ctrl+S 즉시 저장은 MarkdownEditor 가 onSaveShortcut 으로 호출
  const saveStatus = saving
    ? '저장 중…'
    : savedAt
    ? `저장됨 ${new Date(savedAt).toLocaleTimeString()}`
    : '자동 저장 대기';

  const showEditor = mode === 'edit' || mode === 'split';
  const showPreview = mode === 'preview' || mode === 'split';

  return (
    <div className="flex flex-1 min-h-0 flex-col">
      <EditorToolbar
        mode={mode}
        onChangeMode={setMode}
        isMobile={isMobile}
        saveStatus={saveStatus}
      />
      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        {showEditor && (
          <div className={`flex-1 min-h-0 ${showPreview ? 'md:w-1/2' : ''}`}>
            <MarkdownEditor
              value={text}
              onChange={setText}
              onSaveShortcut={() => flushNow()}
            />
          </div>
        )}
        {showPreview && (
          <div
            className={[
              'flex-1 min-h-0 border-t md:border-t-0 md:border-l border-border bg-card',
              showEditor ? 'md:w-1/2' : '',
            ].join(' ')}
          >
            <MarkdownPreview markdown={text} />
          </div>
        )}
      </div>
    </div>
  );
}
