import { useRef } from 'react';
import {
  Download,
  Upload,
  Sun,
  Moon,
  Monitor,
  Save,
  HardDrive,
  FolderOpen,
  Unlink,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useFileTree } from '@/hooks/useFileTree';
import { useTheme } from '@/hooks/useTheme';
import { useFileSync } from '@/hooks/useFileSync';
import { FileTree } from './FileTree';
import { NewItemMenu } from './NewItemMenu';
import { db } from '@/lib/db/dexie';
import type { FileRecord, FolderRecord } from '@/types/file';

type ExportPayload = {
  exportedAt: string;
  userId: string;
  folders: FolderRecord[];
  files: FileRecord[];
};

export function Sidebar() {
  const { tree, userId } = useFileTree();
  const { theme, cycle } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sync = useFileSync(userId);

  async function exportAll() {
    if (!userId) return;
    const folders = await db.folders.where('user_id').equals(userId).toArray();
    const files = await db.files.where('user_id').equals(userId).toArray();
    const payload: ExportPayload = {
      exportedAt: new Date().toISOString(),
      userId,
      folders,
      files,
    };
    downloadJson(
      payload,
      `my-notes-export-${new Date().toISOString().slice(0, 10)}.json`,
    );
  }

  async function importAll(file: File) {
    if (!userId) return;
    const text = await file.text();
    let parsed: ExportPayload;
    try {
      parsed = JSON.parse(text);
    } catch {
      alert('JSON 파싱 실패: 올바른 export 파일이 아닙니다.');
      return;
    }
    if (!Array.isArray(parsed?.folders) || !Array.isArray(parsed?.files)) {
      alert('형식 오류: folders / files 배열이 없습니다.');
      return;
    }

    const curFolders = await db.folders.where('user_id').equals(userId).toArray();
    const curFiles = await db.files.where('user_id').equals(userId).toArray();
    if (curFolders.length || curFiles.length) {
      downloadJson(
        {
          exportedAt: new Date().toISOString(),
          userId,
          folders: curFolders,
          files: curFiles,
        } satisfies ExportPayload,
        `my-notes-backup-${Date.now()}.json`,
      );
    }

    const ok = window.confirm(
      `JSON 으로 교체합니다. (현재 데이터는 백업 파일로 다운로드 됨)\n` +
        `폴더 ${parsed.folders.length}개, 파일 ${parsed.files.length}개를 가져옵니다.`,
    );
    if (!ok) return;

    const folders = parsed.folders.map((f) => ({ ...f, user_id: userId }));
    const files = parsed.files.map((f) => ({ ...f, user_id: userId }));

    await db.transaction('rw', db.folders, db.files, async () => {
      await db.folders.where('user_id').equals(userId).delete();
      await db.files.where('user_id').equals(userId).delete();
      if (folders.length) await db.folders.bulkPut(folders);
      if (files.length) await db.files.bulkPut(files);
    });
  }

  function onFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) void importAll(f);
    e.target.value = '';
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-2 border-b border-border">
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">My Notes</div>
          <div className="text-xs text-muted-foreground truncate">로컬 모드</div>
        </div>
      </div>

      <div className="px-2 py-2 border-b border-border">
        {userId ? <NewItemMenu userId={userId} parentFolderId={null} /> : null}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin">
        {userId ? <FileTree tree={tree} userId={userId} /> : null}
      </div>

      {/* ── 파일 자동 저장 영역 ── */}
      {sync.supported && (
        <div className="border-t border-border px-2 py-2 space-y-1.5 text-xs">
          <FileSyncStatus sync={sync} />
          <FileSyncActions sync={sync} />
        </div>
      )}

      {/* ── 기존 내보내기/불러오기/테마 ── */}
      <div className="border-t border-border px-2 py-2 flex items-center gap-1 safe-bottom">
        <Button variant="ghost" size="sm" onClick={exportAll} title="JSON 다운로드">
          <Download className="h-4 w-4" /> 내보내기
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          title="JSON 선택해 교체"
        >
          <Upload className="h-4 w-4" /> 불러오기
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={onFilePicked}
        />
        <span className="flex-1" />
        <Button
          variant="ghost"
          size="icon"
          onClick={cycle}
          title={`테마: ${theme}`}
          aria-label="테마 변경"
          className="h-8 w-8"
        >
          {theme === 'light' ? (
            <Sun className="h-4 w-4" />
          ) : theme === 'dark' ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Monitor className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

type SyncReturn = ReturnType<typeof useFileSync>;

function FileSyncStatus({ sync }: { sync: SyncReturn }) {
  const { status, fileName, lastSavedAt, isSaving, error } = sync;

  let label: string;
  let tone: 'idle' | 'ok' | 'warn' | 'error' = 'idle';

  switch (status) {
    case 'idle':
      label = '저장 파일 미연결';
      tone = 'idle';
      break;
    case 'loading':
      label = '저장 파일 확인 중…';
      tone = 'idle';
      break;
    case 'connected':
      label = isSaving
        ? '저장 중…'
        : lastSavedAt
        ? `저장됨 ${new Date(lastSavedAt).toLocaleTimeString()}`
        : '연결됨';
      tone = 'ok';
      break;
    case 'needs-permission':
      label = '권한 필요 — "권한 허용" 클릭';
      tone = 'warn';
      break;
    case 'error':
      label = error ?? '오류';
      tone = 'error';
      break;
  }

  const dotClass =
    tone === 'ok'
      ? 'bg-emerald-500'
      : tone === 'warn'
      ? 'bg-amber-500'
      : tone === 'error'
      ? 'bg-destructive'
      : 'bg-muted-foreground/40';

  return (
    <div className="flex items-center gap-1.5 min-w-0" title={fileName ?? undefined}>
      <span className={`h-2 w-2 rounded-full shrink-0 ${dotClass}`} />
      <HardDrive className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      {fileName && (
        <span className="truncate text-foreground" title={fileName}>
          {fileName}
        </span>
      )}
      <span className="truncate text-muted-foreground">
        {fileName ? `· ${label}` : label}
      </span>
    </div>
  );
}

function FileSyncActions({ sync }: { sync: SyncReturn }) {
  const {
    status,
    connectNewFile,
    connectExistingFile,
    grantPermission,
    saveNow,
    disconnect,
  } = sync;

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void connectNewFile()}
          title="새 JSON 파일을 만들고 자동 저장 연결"
        >
          <Save className="h-4 w-4" /> 새 파일에 연결
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void connectExistingFile()}
          title="기존 JSON 파일을 열어 데이터를 가져오고 자동 저장 연결"
        >
          <FolderOpen className="h-4 w-4" /> 기존 파일 열기
        </Button>
      </div>
    );
  }

  if (status === 'needs-permission') {
    return (
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void grantPermission()}
          title="이 파일에 대한 읽기/쓰기 권한 요청"
          className="text-amber-600 dark:text-amber-400"
        >
          <AlertCircle className="h-4 w-4" /> 권한 허용
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void disconnect()}
          title="저장 파일 연결 해제"
        >
          <Unlink className="h-4 w-4" /> 해제
        </Button>
      </div>
    );
  }

  // connected / error
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Button variant="ghost" size="sm" onClick={() => void saveNow()} title="지금 저장">
        <Save className="h-4 w-4" /> 저장
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => void disconnect()}
        title="저장 파일 연결 해제"
      >
        <Unlink className="h-4 w-4" /> 해제
      </Button>
    </div>
  );
}

function downloadJson(payload: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
