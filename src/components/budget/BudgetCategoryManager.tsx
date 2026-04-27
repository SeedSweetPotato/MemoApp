import { useState } from 'react';
import { nanoid } from 'nanoid';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import type { BudgetCategory, BudgetContent } from '@/types/file';

type Props = {
  open: boolean;
  onClose: () => void;
  content: BudgetContent;
  onChange: (next: BudgetContent) => void;
};

const COLORS = [
  '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6',
  '#ec4899', '#14b8a6', '#a855f7', '#64748b',
];

export function BudgetCategoryManager({ open, onClose, content, onChange }: Props) {
  const [draftName, setDraftName] = useState('');
  const [draftColor, setDraftColor] = useState(COLORS[0]);

  function add() {
    if (!draftName.trim()) return;
    const cat: BudgetCategory = {
      id: nanoid(8),
      name: draftName.trim(),
      color: draftColor,
    };
    onChange({ ...content, categories: [...content.categories, cat] });
    setDraftName('');
  }

  function update(id: string, patch: Partial<BudgetCategory>) {
    onChange({
      ...content,
      categories: content.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  }

  function remove(id: string) {
    // 해당 카테고리 행은 미분류(null)로 이동
    onChange({
      ...content,
      categories: content.categories.filter((c) => c.id !== id),
      rows: content.rows.map((r) =>
        r.categoryId === id ? { ...r, categoryId: null } : r,
      ),
    });
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="카테고리 관리"
      sheet
      footer={
        <Button onClick={onClose}>닫기</Button>
      }
    >
      <div className="space-y-3">
        <div className="space-y-2">
          {content.categories.length === 0 && (
            <div className="text-sm text-muted-foreground">아직 카테고리가 없습니다.</div>
          )}
          {content.categories.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <span
                className="h-5 w-5 rounded-full border border-border shrink-0"
                style={{ backgroundColor: c.color ?? '#9ca3af' }}
              />
              <Input
                value={c.name}
                onChange={(e) => update(c.id, { name: e.target.value })}
                className="flex-1 h-9"
              />
              <select
                value={c.color ?? COLORS[0]}
                onChange={(e) => update(c.id, { color: e.target.value })}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              >
                {COLORS.map((col) => (
                  <option key={col} value={col} style={{ backgroundColor: col }}>
                    {col}
                  </option>
                ))}
              </select>
              <Button variant="ghost" size="icon" onClick={() => remove(c.id)} className="h-9 w-9 text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="border-t border-border pt-3 space-y-2">
          <div className="text-sm font-medium">새 카테고리</div>
          <div className="flex items-center gap-2">
            <Input
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="예: 식비, 교통, 고정지출…"
              onKeyDown={(e) => e.key === 'Enter' && add()}
              className="h-9"
            />
            <select
              value={draftColor}
              onChange={(e) => setDraftColor(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            >
              {COLORS.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
            <Button size="sm" onClick={add}>
              <Plus className="h-4 w-4" /> 추가
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
