import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/dexie';
import {
  applyShapeToLocal,
  clearPersistedHandle,
  downloadShapeAsBackup,
  dumpLocalToShape,
  isFileSystemAccessSupported,
  loadPersistedHandle,
  persistHandle,
  pickOpenFile,
  pickSaveFile,
  readJsonFromHandle,
  verifyPermission,
  writeJsonToHandle,
} from '@/lib/fileSync';

export type FileSyncStatus =
  | 'idle' // 미연결
  | 'loading' // 초기 핸들 복원 중
  | 'connected' // 연결, 권한 OK
  | 'needs-permission' // 핸들은 있으나 권한 필요 (사용자 클릭 필요)
  | 'error';

const AUTO_SAVE_DEBOUNCE_MS = 1000;

export function useFileSync(userId: string | null) {
  const supported = isFileSystemAccessSupported();

  const [handle, setHandle] = useState<FileSystemFileHandle | null>(null);
  const [status, setStatus] = useState<FileSyncStatus>(
    supported ? 'loading' : 'idle',
  );
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const initializedRef = useRef(false);
  const skipNextAutoSaveRef = useRef(false);
  const writingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  // ───── 페이지 시작 시 핸들 복원 + 권한 OK 면 자동 로드 ─────
  useEffect(() => {
    if (!supported || !userId) {
      setStatus('idle');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const h = await loadPersistedHandle();
        if (cancelled) return;
        if (!h) {
          setStatus('idle');
          initializedRef.current = true;
          return;
        }
        setHandle(h);
        // queryPermission 만 (request 안 함 — 사용자 제스처 필요할 수 있음)
        const readOk = await verifyPermission(h, 'read', false);
        if (cancelled) return;
        if (!readOk) {
          setStatus('needs-permission');
          initializedRef.current = true;
          return;
        }
        try {
          const shape = await readJsonFromHandle(h);
          if (cancelled) return;
          skipNextAutoSaveRef.current = true;
          await applyShapeToLocal(userId, shape);
          setStatus('connected');
        } catch (e) {
          setError(`파일 읽기 실패: ${(e as Error).message}`);
          setStatus('error');
        }
        initializedRef.current = true;
      } catch (e) {
        setError(`초기화 실패: ${(e as Error).message}`);
        setStatus('error');
        initializedRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, supported]);

  // ───── 데이터 변경 구독 (auto-save 트리거) ─────
  const folders = useLiveQuery(
    async () => {
      if (!userId) return [];
      return db.folders.where('user_id').equals(userId).toArray();
    },
    [userId],
    [],
  );
  const files = useLiveQuery(
    async () => {
      if (!userId) return [];
      return db.files.where('user_id').equals(userId).toArray();
    },
    [userId],
    [],
  );

  useEffect(() => {
    if (!handle || !userId) return;
    if (!initializedRef.current) return;
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }
    if (status !== 'connected') return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      void runWrite();
    }, AUTO_SAVE_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };

    async function runWrite() {
      if (!handle || !userId) return;
      if (writingRef.current) return; // 중복 방지: 다음 변경에서 다시 트리거됨
      writingRef.current = true;
      setIsSaving(true);
      try {
        const writeOk = await verifyPermission(handle, 'readwrite', false);
        if (!writeOk) {
          setStatus('needs-permission');
          return;
        }
        const shape = await dumpLocalToShape(userId);
        await writeJsonToHandle(handle, shape);
        setLastSavedAt(Date.now());
        setError(null);
      } catch (e) {
        setError(`자동 저장 실패: ${(e as Error).message}`);
        setStatus('error');
      } finally {
        writingRef.current = false;
        setIsSaving(false);
      }
    }
  }, [folders, files, handle, status, userId]);

  // ───── 액션: 새 파일에 연결 (showSaveFilePicker) ─────
  async function connectNewFile() {
    if (!supported || !userId) return;
    try {
      const h = await pickSaveFile();
      // 사용자 제스처 직후이므로 readwrite 권한 요청 가능
      const ok = await verifyPermission(h, 'readwrite', true);
      if (!ok) {
        setError('쓰기 권한이 거부되었습니다.');
        return;
      }
      const shape = await dumpLocalToShape(userId);
      await writeJsonToHandle(h, shape);
      await persistHandle(h);
      setHandle(h);
      setStatus('connected');
      setLastSavedAt(Date.now());
      setError(null);
      initializedRef.current = true;
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError(`연결 실패: ${(e as Error).message}`);
      }
    }
  }

  // ───── 액션: 기존 파일 열기 (showOpenFilePicker) ─────
  async function connectExistingFile() {
    if (!supported || !userId) return;
    try {
      const h = await pickOpenFile();
      const writeOk = await verifyPermission(h, 'readwrite', true);
      if (!writeOk) {
        setError('쓰기 권한이 거부되었습니다. (읽기만 가능)');
      }
      const shape = await readJsonFromHandle(h);
      const ok = window.confirm(
        `이 파일의 데이터로 로컬을 교체합니다.\n` +
          `폴더 ${shape.folders.length}개, 파일 ${shape.files.length}개 가져옴. 계속할까요?\n` +
          `(현재 로컬 데이터는 백업 파일로 다운로드됩니다)`,
      );
      if (!ok) return;
      const cur = await dumpLocalToShape(userId);
      if (cur.folders.length || cur.files.length) {
        downloadShapeAsBackup(cur);
      }
      skipNextAutoSaveRef.current = true;
      await applyShapeToLocal(userId, shape);
      await persistHandle(h);
      setHandle(h);
      setStatus(writeOk ? 'connected' : 'needs-permission');
      setError(null);
      initializedRef.current = true;
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError(`열기 실패: ${(e as Error).message}`);
      }
    }
  }

  // ───── 액션: 권한 요청 (사용자 제스처에서) ─────
  async function grantPermission() {
    if (!handle || !userId) return;
    try {
      const ok = await verifyPermission(handle, 'readwrite', true);
      if (!ok) {
        setError('권한이 거부되었습니다.');
        return;
      }
      // 권한 받은 김에 파일 → 로컬 1회 동기화
      try {
        const shape = await readJsonFromHandle(handle);
        skipNextAutoSaveRef.current = true;
        await applyShapeToLocal(userId, shape);
      } catch (e) {
        // 파일이 비어있거나 형식이 다르면 그냥 패스, 다음 자동 저장이 채움
        setError(`기존 파일 읽기 실패: ${(e as Error).message}`);
      }
      setStatus('connected');
      setError(null);
    } catch (e) {
      setError(`권한 요청 실패: ${(e as Error).message}`);
    }
  }

  // ───── 액션: 즉시 저장 ─────
  async function saveNow() {
    if (!handle || !userId) return;
    try {
      const ok = await verifyPermission(handle, 'readwrite', true);
      if (!ok) {
        setStatus('needs-permission');
        return;
      }
      setIsSaving(true);
      const shape = await dumpLocalToShape(userId);
      await writeJsonToHandle(handle, shape);
      setLastSavedAt(Date.now());
      setStatus('connected');
      setError(null);
    } catch (e) {
      setError(`저장 실패: ${(e as Error).message}`);
      setStatus('error');
    } finally {
      setIsSaving(false);
    }
  }

  // ───── 액션: 연결 해제 ─────
  async function disconnect() {
    await clearPersistedHandle();
    setHandle(null);
    setStatus('idle');
    setLastSavedAt(null);
    setError(null);
  }

  return {
    supported,
    fileName: handle?.name ?? null,
    status,
    lastSavedAt,
    isSaving,
    error,
    connectNewFile,
    connectExistingFile,
    grantPermission,
    saveNow,
    disconnect,
  };
}
