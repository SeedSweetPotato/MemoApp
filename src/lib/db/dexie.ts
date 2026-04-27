import Dexie, { Table } from 'dexie';
import type { FileRecord, FolderRecord } from '@/types/file';

class MyNotesDB extends Dexie {
  folders!: Table<FolderRecord, string>;
  files!: Table<FileRecord, string>;
  /** 서버에 sync 가 필요한 작업 큐 */
  outbox!: Table<OutboxEntry, number>;
  /** key/value 설정 (FileSystemFileHandle 등) */
  settings!: Table<SettingsRow, string>;

  constructor() {
    super('my-notes');
    this.version(1).stores({
      folders: 'id, parent_id, user_id, updated_at',
      files: 'id, folder_id, user_id, updated_at',
      outbox: '++id, kind, table, recordId, createdAt',
    });
    this.version(2).stores({
      folders: 'id, parent_id, user_id, updated_at',
      files: 'id, folder_id, user_id, updated_at',
      outbox: '++id, kind, table, recordId, createdAt',
      settings: 'key',
    });
  }
}

export type OutboxEntry = {
  id?: number;
  kind: 'upsert' | 'delete';
  table: 'folders' | 'files';
  recordId: string;
  payload?: unknown;
  createdAt: number;
};

export type SettingsRow = {
  key: string;
  value: unknown;
};

export const db = new MyNotesDB();
