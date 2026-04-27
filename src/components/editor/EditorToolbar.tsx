import { Eye, Pencil, Columns2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export type EditorMode = 'edit' | 'preview' | 'split';

type Props = {
  mode: EditorMode;
  onChangeMode: (m: EditorMode) => void;
  isMobile?: boolean;
  saveStatus?: string;
};

export function EditorToolbar({ mode, onChangeMode, isMobile, saveStatus }: Props) {
  const Btn = ({
    target,
    label,
    icon: Icon,
  }: {
    target: EditorMode;
    label: string;
    icon: typeof Eye;
  }) => (
    <Button
      variant={mode === target ? 'subtle' : 'ghost'}
      size="sm"
      onClick={() => onChangeMode(target)}
      title={label}
    >
      <Icon className="h-4 w-4" />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );

  return (
    <div className="flex items-center gap-1 px-2 py-1.5 border-b border-border bg-muted/30">
      <Btn target="edit" label="편집" icon={Pencil} />
      <Btn target="preview" label="프리뷰" icon={Eye} />
      {!isMobile && <Btn target="split" label="분할" icon={Columns2} />}
      <span className="flex-1" />
      <span className="text-xs text-muted-foreground pr-2">{saveStatus}</span>
    </div>
  );
}
