import { useState } from 'react';
import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Label } from '@/components/ui/Input';

type Props = {
  name: string;
  onRename: (newName: string) => void | Promise<void>;
  onDelete: () => void | Promise<void>;
  /** 트리 행 안에 있을 때 stop propagation */
  inline?: boolean;
};

export function FileTreeContextMenu({ name, onRename, onDelete, inline = true }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [newName, setNewName] = useState(name);

  return (
    <>
      <button
        type="button"
        className="tap h-7 w-7 rounded hover:bg-[hsl(var(--sidebar-hover))] text-muted-foreground"
        onClick={(e) => {
          if (inline) e.stopPropagation();
          setMenuOpen((o) => !o);
        }}
        aria-label="메뉴"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={(e) => {
              if (inline) e.stopPropagation();
              setMenuOpen(false);
            }}
          />
          <div
            className="absolute right-0 top-7 z-50 w-44 rounded-md border border-border bg-background shadow-lg py-1"
            onClick={(e) => inline && e.stopPropagation()}
          >
            <button
              className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
              onClick={() => {
                setMenuOpen(false);
                setNewName(name);
                setRenameOpen(true);
              }}
            >
              <Pencil className="h-4 w-4" /> 이름 바꾸기
            </button>
            <button
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-accent"
              onClick={() => {
                setMenuOpen(false);
                setConfirmDel(true);
              }}
            >
              <Trash2 className="h-4 w-4" /> 삭제
            </button>
          </div>
        </>
      )}

      <Dialog
        open={renameOpen}
        onClose={() => setRenameOpen(false)}
        title="이름 바꾸기"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              취소
            </Button>
            <Button
              onClick={async () => {
                if (newName.trim() && newName !== name) {
                  await onRename(newName.trim());
                }
                setRenameOpen(false);
              }}
            >
              저장
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          <Label htmlFor="rename-input">새 이름</Label>
          <Input
            id="rename-input"
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={async (e) => {
              if (e.key === 'Enter') {
                if (newName.trim() && newName !== name) await onRename(newName.trim());
                setRenameOpen(false);
              }
            }}
          />
        </div>
      </Dialog>

      <Dialog
        open={confirmDel}
        onClose={() => setConfirmDel(false)}
        title="정말 삭제할까요?"
        description={`"${name}" 항목이 삭제됩니다. 폴더라면 안의 모든 파일도 함께 삭제됩니다.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDel(false)}>
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                await onDelete();
                setConfirmDel(false);
              }}
            >
              삭제
            </Button>
          </>
        }
      >
        <div className="text-sm text-muted-foreground">이 작업은 되돌릴 수 없습니다.</div>
      </Dialog>
    </>
  );
}
