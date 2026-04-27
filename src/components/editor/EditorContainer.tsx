import { useUIStore } from '@/stores/uiStore';
import { useFile } from '@/hooks/useFile';
import { MemoEditor } from './MemoEditor';
import { BudgetEditor } from '@/components/budget/BudgetEditor';

export function EditorContainer() {
  const selectedId = useUIStore((s) => s.selectedFileId);
  const file = useFile(selectedId);

  if (!selectedId) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground p-6 text-center">
        왼쪽 사이드바에서 파일을 선택하거나 새로 만들어주세요.
      </div>
    );
  }

  if (!file) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground p-6 text-center">
        파일을 불러오는 중…
      </div>
    );
  }

  if (file.type === 'memo') return <MemoEditor key={file.id} file={file} />;
  if (file.type === 'budget') return <BudgetEditor key={file.id} file={file} />;

  return (
    <div className="flex flex-1 items-center justify-center text-muted-foreground">
      알 수 없는 파일 타입입니다.
    </div>
  );
}
