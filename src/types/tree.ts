import type { FileRecord, FolderRecord } from './file';

export type TreeFolderNode = {
  kind: 'folder';
  id: string;
  name: string;
  parentId: string | null;
  position: number;
  children: TreeNode[];
  raw: FolderRecord;
};

export type TreeFileNode = {
  kind: 'file';
  id: string;
  name: string;
  parentId: string | null;
  position: number;
  type: FileRecord['type'];
  raw: FileRecord;
};

export type TreeNode = TreeFolderNode | TreeFileNode;
