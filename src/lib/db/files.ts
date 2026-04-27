import { nanoid } from 'nanoid';
import { db } from './dexie';
import type {
  FileContent,
  FileRecord,
  FileType,
} from '@/types/file';
import { emptyBudgetContent, emptyMemoContent } from '@/types/file';

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return nanoid();
}
function nowIso() {
  return new Date().toISOString();
}

export async function listFilesLocal(userId: string): Promise<FileRecord[]> {
  return db.files.where('user_id').equals(userId).toArray();
}

export async function createFile(args: {
  userId: string;
  folderId: string | null;
  name: string;
  type: FileType;
}): Promise<FileRecord> {
  const content =
    args.type === 'memo' ? emptyMemoContent() : emptyBudgetContent();
  const rec: FileRecord = {
    id: uuid(),
    user_id: args.userId,
    folder_id: args.folderId,
    name: args.name,
    type: args.type,
    content,
    position: 0,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  await db.files.put(rec);
  return rec;
}

export async function renameFile(id: string, name: string): Promise<void> {
  await db.files.update(id, { name, updated_at: nowIso() });
}

export async function deleteFile(id: string): Promise<void> {
  await db.files.delete(id);
}

export async function moveFile(id: string, folderId: string | null): Promise<void> {
  await db.files.update(id, { folder_id: folderId, updated_at: nowIso() });
}

export async function saveFileContent(id: string, content: FileContent): Promise<void> {
  await db.files.update(id, { content, updated_at: nowIso() });
}

export async function getFileLocal(id: string): Promise<FileRecord | undefined> {
  return db.files.get(id);
}
