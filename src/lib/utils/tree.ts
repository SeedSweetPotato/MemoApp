import type { FileRecord, FolderRecord } from '@/types/file';
import type { TreeNode, TreeFolderNode, TreeFileNode } from '@/types/tree';

export function buildTree(
  folders: FolderRecord[],
  files: FileRecord[],
): TreeNode[] {
  const folderById = new Map<string, TreeFolderNode>();
  for (const f of folders) {
    folderById.set(f.id, {
      kind: 'folder',
      id: f.id,
      name: f.name,
      parentId: f.parent_id,
      position: f.position ?? 0,
      children: [],
      raw: f,
    });
  }

  const roots: TreeNode[] = [];

  for (const node of folderById.values()) {
    if (node.parentId && folderById.has(node.parentId)) {
      folderById.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  for (const f of files) {
    const node: TreeFileNode = {
      kind: 'file',
      id: f.id,
      name: f.name,
      parentId: f.folder_id,
      position: f.position ?? 0,
      type: f.type,
      raw: f,
    };
    if (node.parentId && folderById.has(node.parentId)) {
      folderById.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  // 정렬: 폴더 먼저, position, 그다음 이름
  const sortFn = (a: TreeNode, b: TreeNode) => {
    if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1;
    if (a.position !== b.position) return a.position - b.position;
    return a.name.localeCompare(b.name);
  };

  const sortRecursive = (nodes: TreeNode[]) => {
    nodes.sort(sortFn);
    for (const n of nodes) {
      if (n.kind === 'folder') sortRecursive(n.children);
    }
  };

  sortRecursive(roots);
  return roots;
}

export function findFile(
  files: FileRecord[],
  id: string | null | undefined,
): FileRecord | undefined {
  if (!id) return undefined;
  return files.find((f) => f.id === id);
}

export function getFolderPath(
  folders: FolderRecord[],
  folderId: string | null,
): FolderRecord[] {
  if (!folderId) return [];
  const byId = new Map(folders.map((f) => [f.id, f]));
  const path: FolderRecord[] = [];
  let cur = byId.get(folderId);
  let depth = 0;
  while (cur && depth < 32) {
    path.unshift(cur);
    cur = cur.parent_id ? byId.get(cur.parent_id) : undefined;
    depth++;
  }
  return path;
}
