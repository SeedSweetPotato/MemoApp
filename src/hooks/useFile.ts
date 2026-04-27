import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db/dexie';
import type { FileRecord } from '@/types/file';

export function useFile(id: string | null | undefined) {
  const file = useLiveQuery<FileRecord | undefined>(
    async () => {
      if (!id) return undefined;
      return db.files.get(id);
    },
    [id],
  );
  return file;
}
