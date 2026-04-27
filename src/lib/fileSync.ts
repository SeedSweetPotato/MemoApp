import { db } from './db/dexie';
import type { FileRecord, FolderRecord } from '@/types/file';

export type ExportShape = {
  exportedAt: string;
  userId: string;
  folders: FolderRecord[];
  files: FileRecord[];
};

const HANDLE_KEY = 'fileHandle';

export const isFileSystemAccessSupported = (): boolean =>
  typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function';

export async function persistHandle(handle: FileSystemFileHandle): Promise<void> {
  await db.settings.put({ key: HANDLE_KEY, value: handle });
}

export async function loadPersistedHandle(): Promise<FileSystemFileHandle | null> {
  const rec = await db.settings.get(HANDLE_KEY);
  return (rec?.value as FileSystemFileHandle | undefined) ?? null;
}

export async function clearPersistedHandle(): Promise<void> {
  await db.settings.delete(HANDLE_KEY);
}

export async function pickSaveFile(): Promise<FileSystemFileHandle> {
  if (!window.showSaveFilePicker) throw new Error('파일 시스템 API 미지원');
  return await window.showSaveFilePicker({
    suggestedName: 'my-notes.json',
    types: [
      {
        description: 'My Notes JSON',
        accept: { 'application/json': ['.json'] },
      },
    ],
  });
}

export async function pickOpenFile(): Promise<FileSystemFileHandle> {
  if (!window.showOpenFilePicker) throw new Error('파일 시스템 API 미지원');
  const [handle] = await window.showOpenFilePicker({
    multiple: false,
    types: [
      {
        description: 'My Notes JSON',
        accept: { 'application/json': ['.json'] },
      },
    ],
  });
  return handle;
}

export async function verifyPermission(
  handle: FileSystemFileHandle,
  mode: 'read' | 'readwrite',
  request: boolean,
): Promise<boolean> {
  if (!handle.queryPermission) return true; // legacy / 폴리필 환경에선 통과
  const cur = await handle.queryPermission({ mode });
  if (cur === 'granted') return true;
  if (!request || !handle.requestPermission) return false;
  const next = await handle.requestPermission({ mode });
  return next === 'granted';
}

export async function writeJsonToHandle(
  handle: FileSystemFileHandle,
  data: ExportShape,
): Promise<void> {
  const writable = await handle.createWritable();
  try {
    await writable.write(JSON.stringify(data, null, 2));
  } finally {
    await writable.close();
  }
}

export async function readJsonFromHandle(
  handle: FileSystemFileHandle,
): Promise<ExportShape> {
  const file = await handle.getFile();
  const text = await file.text();
  const parsed = JSON.parse(text) as ExportShape;
  if (!Array.isArray(parsed?.folders) || !Array.isArray(parsed?.files)) {
    throw new Error('형식 오류: folders/files 배열이 없습니다.');
  }
  return parsed;
}

export async function dumpLocalToShape(userId: string): Promise<ExportShape> {
  const folders = await db.folders.where('user_id').equals(userId).toArray();
  const files = await db.files.where('user_id').equals(userId).toArray();
  return {
    exportedAt: new Date().toISOString(),
    userId,
    folders,
    files,
  };
}

export async function applyShapeToLocal(
  userId: string,
  shape: ExportShape,
): Promise<void> {
  const folders = shape.folders.map((f) => ({ ...f, user_id: userId }));
  const files = shape.files.map((f) => ({ ...f, user_id: userId }));
  await db.transaction('rw', db.folders, db.files, async () => {
    await db.folders.where('user_id').equals(userId).delete();
    await db.files.where('user_id').equals(userId).delete();
    if (folders.length) await db.folders.bulkPut(folders);
    if (files.length) await db.files.bulkPut(files);
  });
}

export function downloadShapeAsBackup(shape: ExportShape): void {
  const blob = new Blob([JSON.stringify(shape, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `my-notes-backup-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
