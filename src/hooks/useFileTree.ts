import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/dexie';
import { buildTree } from '@/lib/utils/tree';
import { useAuth } from '@/hooks/useAuth';
import type { FileRecord, FolderRecord } from '@/types/file';

export function useFileTree() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const folders = useLiveQuery(
    async (): Promise<FolderRecord[]> => {
      if (!userId) return [];
      return db.folders.where('user_id').equals(userId).toArray();
    },
    [userId],
    [] as FolderRecord[],
  );

  const files = useLiveQuery(
    async (): Promise<FileRecord[]> => {
      if (!userId) return [];
      return db.files.where('user_id').equals(userId).toArray();
    },
    [userId],
    [] as FileRecord[],
  );

  const tree = useMemo(
    () => buildTree(folders ?? [], files ?? []),
    [folders, files],
  );

  return {
    tree,
    folders: folders ?? [],
    files: files ?? [],
    userId,
  };
}
