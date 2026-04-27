import {
  ChevronRight,
  ChevronDown,
  Folder as FolderIcon,
  FolderOpen,
  FileText,
  Sheet,
  Plus,
} from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';
import { deleteFile, renameFile } from '@/lib/db/files';
import { deleteFolder, renameFolder } from '@/lib/db/folders';
import { FileTreeContextMenu } from './FileTreeContextMenu';
import type { TreeNode } from '@/types/tree';
import { NewItemMenu } from './NewItemMenu';

type Props = {
  node: TreeNode;
  depth: number;
  userId: string;
};

export function FileTreeItem({ node, depth, userId }: Props) {
  const expanded = useUIStore((s) => s.expandedFolderIds);
  const toggleExpanded = useUIStore((s) => s.toggleFolderExpanded);
  const selectedId = useUIStore((s) => s.selectedFileId);
  const setSelected = useUIStore((s) => s.setSelectedFileId);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  const isExpanded = node.kind === 'folder' && expanded.has(node.id);
  const isSelected = node.kind === 'file' && selectedId === node.id;

  const padding = { paddingLeft: 8 + depth * 14 };

  if (node.kind === 'folder') {
    return (
      <div className="relative group">
        <div
          className="flex items-center gap-1 pr-1 rounded hover:bg-[hsl(var(--sidebar-hover))] cursor-pointer"
          style={padding}
          onClick={() => toggleExpanded(node.id)}
        >
          <span className="text-muted-foreground">
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </span>
          <span className="text-amber-600 dark:text-amber-400">
            {isExpanded ? <FolderOpen className="h-4 w-4" /> : <FolderIcon className="h-4 w-4" />}
          </span>
          <span className="flex-1 truncate text-sm py-1.5">{node.name}</span>

          <span className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 flex items-center gap-0.5">
            <NewItemMenuInline userId={userId} parentFolderId={node.id} />
            <FileTreeContextMenu
              name={node.name}
              onRename={(n) => renameFolder(node.id, n)}
              onDelete={() => deleteFolder(node.id)}
            />
          </span>
        </div>
        {isExpanded && (
          <div>
            {node.children.map((child) => (
              <FileTreeItem
                key={`${child.kind}-${child.id}`}
                node={child}
                depth={depth + 1}
                userId={userId}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // file
  const Icon = node.type === 'memo' ? FileText : Sheet;
  return (
    <div
      className={[
        'group relative flex items-center gap-1 pr-1 rounded cursor-pointer',
        isSelected
          ? 'bg-[hsl(var(--sidebar-active))] text-white'
          : 'hover:bg-[hsl(var(--sidebar-hover))]',
      ].join(' ')}
      style={padding}
      onClick={() => {
        setSelected(node.id);
        setSidebarOpen(false);
      }}
    >
      <span className="w-4" />
      <span className={isSelected ? 'text-white' : 'text-muted-foreground'}>
        <Icon className="h-4 w-4" />
      </span>
      <span className="flex-1 truncate text-sm py-1.5">{node.name}</span>
      <span className={['flex items-center', isSelected ? '' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'].join(' ')}>
        <FileTreeContextMenu
          name={node.name}
          onRename={(n) => renameFile(node.id, n)}
          onDelete={async () => {
            await deleteFile(node.id);
            if (isSelected) setSelected(null);
          }}
        />
      </span>
    </div>
  );
}

function NewItemMenuInline({
  userId,
  parentFolderId,
}: {
  userId: string;
  parentFolderId: string | null;
}) {
  // compact + 클릭 전파 방지 래핑
  return (
    <span onClick={(e) => e.stopPropagation()}>
      <NewItemMenu userId={userId} parentFolderId={parentFolderId} compact />
      {/* visually-hidden 라벨 */}
      <span className="sr-only">
        <Plus className="h-3 w-3" /> add inside folder
      </span>
    </span>
  );
}
