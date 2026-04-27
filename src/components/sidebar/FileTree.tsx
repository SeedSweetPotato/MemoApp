import { FileTreeItem } from './FileTreeItem';
import type { TreeNode } from '@/types/tree';

type Props = {
  tree: TreeNode[];
  userId: string;
};

export function FileTree({ tree, userId }: Props) {
  if (tree.length === 0) {
    return (
      <div className="px-3 py-6 text-sm text-muted-foreground">
        아직 폴더와 파일이 없습니다. 위 “새로 만들기” 버튼으로 추가해보세요.
      </div>
    );
  }

  return (
    <div className="py-1 px-1.5">
      {tree.map((node) => (
        <FileTreeItem key={`${node.kind}-${node.id}`} node={node} depth={0} userId={userId} />
      ))}
    </div>
  );
}
