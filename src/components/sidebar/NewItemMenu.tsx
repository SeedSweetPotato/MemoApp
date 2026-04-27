import { useState } from 'react';
import { Plus, FolderPlus, FileText, Sheet } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Label } from '@/components/ui/Input';
import { createFolder } from '@/lib/db/folders';
import { createFile } from '@/lib/db/files';
import { useUIStore } from '@/stores/uiStore';
import type { FileType } from '@/types/file';

type Props = {
  userId: string;
  parentFolderId: string | null;
  /** 작은 아이콘 버튼 모드 (트리 항목 옆) */
  compact?: boolean;
};

export function NewItemMenu({ userId, parentFolderId, compact = false }: Props) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'folder' | FileType | null>(null);
  const [name, setName] = useState('');
  const setSelectedFileId = useUIStore((s) => s.setSelectedFileId);
  const setExpanded = useUIStore((s) => s.setExpandedFolderIds);
  const expanded = useUIStore((s) => s.expandedFolderIds);

  function reset() {
    setMode(null);
    setName('');
  }

  async function submit() {
    if (!mode || !name.trim()) return;
    if (mode === 'folder') {
      const created = await createFolder({
        userId,
        name: name.trim(),
        parentId: parentFolderId,
      });
      // 부모 폴더 자동 펼침
      if (parentFolderId) {
        const next = new Set(expanded);
        next.add(parentFolderId);
        setExpanded(next);
      }
      setOpen(false);
      reset();
      // 폴더 자체는 선택 대상 아님
      void created;
    } else {
      const created = await createFile({
        userId,
        folderId: parentFolderId,
        name: name.trim(),
        type: mode,
      });
      if (parentFolderId) {
        const next = new Set(expanded);
        next.add(parentFolderId);
        setExpanded(next);
      }
      setSelectedFileId(created.id);
      setOpen(false);
      reset();
    }
  }

  return (
    <>
      <Button
        variant={compact ? 'ghost' : 'subtle'}
        size={compact ? 'sm' : 'md'}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        title="새 항목 추가"
        aria-label="새 항목 추가"
        className={compact ? 'h-7 w-7 p-0' : ''}
      >
        <Plus className="h-4 w-4" />
        {!compact && <span className="text-sm">새로 만들기</span>}
      </Button>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          reset();
        }}
        title="새 항목"
        sheet
        footer={
          mode ? (
            <>
              <Button variant="ghost" onClick={() => reset()}>
                뒤로
              </Button>
              <Button onClick={submit} disabled={!name.trim()}>
                만들기
              </Button>
            </>
          ) : null
        }
      >
        {!mode ? (
          <div className="grid grid-cols-1 gap-2">
            <Button variant="outline" size="lg" className="justify-start" onClick={() => setMode('folder')}>
              <FolderPlus className="h-5 w-5" /> 폴더
            </Button>
            <Button variant="outline" size="lg" className="justify-start" onClick={() => setMode('memo')}>
              <FileText className="h-5 w-5" /> 메모 (마크다운)
            </Button>
            <Button variant="outline" size="lg" className="justify-start" onClick={() => setMode('budget')}>
              <Sheet className="h-5 w-5" /> 예산표
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="new-name">이름</Label>
            <Input
              id="new-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void submit();
              }}
              placeholder={mode === 'folder' ? '폴더 이름' : '파일 이름'}
            />
          </div>
        )}
      </Dialog>
    </>
  );
}
