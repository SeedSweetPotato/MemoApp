import { nanoid } from 'nanoid';
import { db } from './dexie';
import type { FolderRecord } from '@/types/file';

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return nanoid();
}

function nowIso() {
  return new Date().toISOString();
}

export async function listFoldersLocal(userId: string): Promise<FolderRecord[]> {
  return db.folders.where('user_id').equals(userId).toArray();
}

export async function createFolder(args: {
  userId: string;
  name: string;
  parentId: string | null;
}): Promise<FolderRecord> {
  const rec: FolderRecord = {
    id: uuid(),
    user_id: args.userId,
    parent_id: args.parentId,
    name: args.name,
    position: 0,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  await db.folders.put(rec);
  return rec;
}

export async function renameFolder(id: string, name: string): Promise<void> {
  await db.folders.update(id, { name, updated_at: nowIso() });
}

export async function deleteFolder(id: string): Promise<void> {
  await db.folders.delete(id);
  await db.folders.where('parent_id').equals(id).delete();
  await db.files.where('folder_id').equals(id).delete();
}

export async function moveFolder(id: string, parentId: string | null): Promise<void> {
  await db.folders.update(id, { parent_id: parentId, updated_at: nowIso() });
}
