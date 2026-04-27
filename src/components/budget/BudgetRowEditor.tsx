import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Label, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { currentMonth, listMonthOptions } from '@/lib/utils/format';
import type { BudgetRow, BudgetContent } from '@/types/file';

type Props = {
  open: boolean;
  onClose: () => void;
  content: BudgetContent;
  /** 수정할 row id (없으면 새로 생성) */
  editingId: string | null;
  onSubmit: (row: BudgetRow) => void;
};

export function BudgetRowEditor({
  open,
  onClose,
  content,
  editingId,
  onSubmit,
}: Props) {
  const editing = editingId ? content.rows.find((r) => r.id === editingId) : null;

  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [month, setMonth] = useState(currentMonth());
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCategoryId(editing.categoryId);
      setMonth(editing.month);
      setItem(editing.item);
      setAmount(editing.amount);
      setNote(editing.note ?? '');
    } else {
      setCategoryId(content.categories[0]?.id ?? null);
      setMonth(currentMonth());
      setItem('');
      setAmount(0);
      setNote('');
    }
  }, [open, editing, content.categories]);

  function submit() {
    if (!item.trim()) return;
    const row: BudgetRow = {
      id: editing?.id ?? nanoid(8),
      categoryId,
      month,
      item: item.trim(),
      amount: Number.isFinite(amount) ? amount : 0,
      note: note.trim() || undefined,
    };
    onSubmit(row);
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? '행 수정' : '새 행'}
      sheet
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            취소
          </Button>
          <Button onClick={submit} disabled={!item.trim()}>
            저장
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="brow-cat">카테고리</Label>
          <Select
            id="brow-cat"
            value={categoryId ?? ''}
            onChange={(e) => setCategoryId(e.target.value || null)}
          >
            <option value="">미분류</option>
            {content.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brow-month">월</Label>
          <Select
            id="brow-month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            {listMonthOptions(24).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brow-item">항목</Label>
          <Input
            id="brow-item"
            value={item}
            autoFocus
            onChange={(e) => setItem(e.target.value)}
            placeholder="점심 (회사 근처)"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brow-amount">금액 (원)</Label>
          <Input
            id="brow-amount"
            type="number"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brow-note">메모</Label>
          <Textarea
            id="brow-note"
            value={note}
            rows={2}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>
    </Dialog>
  );
}
